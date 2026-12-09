<?php

namespace App\Http\Controllers;

use App\Exceptions\ReglaNegocioException;
use App\Http\Requests\CancelacionRequest;
use App\Http\Requests\PedidoEstadoRequest;
use App\Http\Requests\PedidoRequest;
use App\Http\Resources\PedidoCollection;
use App\Http\Resources\PedidoResource;
use App\Http\Responses\ApiResponse;
use App\Models\DetallePedido;
use App\Models\Pedido;
use App\Models\Producto;
use App\Models\Promocion;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Equivale a PrestamoController del manual. Todas las operaciones que mueven existencias
 * se hacen dentro de DB::transaction y bloquean los registros con lockForUpdate, para que dos
 * solicitudes simultáneas no vendan la misma pieza ni restauren existencias dos veces.
 */
class PedidoController extends Controller
{
    const RELACIONES = ['cliente', 'promocion', 'detalles.producto'];

    /**
     * Display a listing of the resource.
     * Filtros: ?estado=, ?cliente_id=, ?buscar= (folio o nombre del cliente), ?desde= y ?hasta= (fecha de entrega).
     */
    public function index(Request $request)
    {
        try {
            $porPagina = min(max((int) $request->query('per_page', 15), 1), 100);
            $consulta = Pedido::with(self::RELACIONES)->orderByDesc('created_at')->orderByDesc('id');

            if ($request->query('estado') === 'abiertos') {
                $consulta->whereIn('estado', Pedido::ABIERTOS);
            } elseif ($request->filled('estado')) {
                $consulta->where('estado', $request->query('estado'));
            }
            if ($request->filled('cliente_id')) {
                $consulta->where('cliente_id', (int) $request->query('cliente_id'));
            }
            if ($request->filled('desde')) {
                $consulta->where('fecha_entrega', '>=', $request->query('desde'));
            }
            if ($request->filled('hasta')) {
                $consulta->where('fecha_entrega', '<=', $request->query('hasta'));
            }
            $buscar = trim((string) $request->query('buscar', ''));
            if ($buscar !== '') {
                $folio = (int) preg_replace('/\D/', '', $buscar);
                $consulta->where(function ($q) use ($buscar, $folio) {
                    $q->whereHas('cliente', fn ($c) => $c->where('nombre', 'like', "%{$buscar}%"));
                    if ($folio > 0) {
                        $q->orWhere('id', $folio);
                    }
                });
            }

            return ApiResponse::success('Listado de pedidos', 200, new PedidoCollection($consulta->paginate($porPagina)));
        } catch (Exception $e) {
            Log::error('Error al listar pedidos', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el listado de pedidos', 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     * Descuenta las existencias y calcula los importes en el servidor.
     */
    public function store(PedidoRequest $request)
    {
        try {
            $datos = $request->validated();
            $pedido = DB::transaction(function () use ($datos) {
                $porcentaje = $this->porcentajePromocion($datos['promocion_id'] ?? null);
                $pedido = Pedido::create([
                    'cliente_id' => $datos['cliente_id'],
                    'promocion_id' => $datos['promocion_id'] ?? null,
                    'fecha_entrega' => $datos['fecha_entrega'],
                    'metodo_pago' => $datos['metodo_pago'],
                    'observaciones' => $datos['observaciones'] ?? null,
                    'estado' => Pedido::PENDIENTE,
                ]);
                $this->guardarDetalles($pedido, $datos['productos'], $porcentaje);

                return $pedido;
            });

            return ApiResponse::success('Pedido registrado correctamente', 201, new PedidoResource($pedido->refresh()->load(self::RELACIONES)));
        } catch (ReglaNegocioException $e) {
            return ApiResponse::error($e->getMessage(), $e->status);
        } catch (Exception $e) {
            Log::error('Error al registrar pedido', ['exception' => $e]);

            return ApiResponse::error('No se pudo registrar el pedido', 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Pedido $pedido)
    {
        try {
            return ApiResponse::success('Información del pedido', 200, new PedidoResource($pedido->load(self::RELACIONES)));
        } catch (Exception $e) {
            Log::error('Error al consultar pedido', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el pedido', 500);
        }
    }

    /**
     * Update the specified resource in storage. Solo pedidos pendientes.
     * Devuelve al inventario las piezas anteriores y aparta las nuevas, todo en una transacción.
     */
    public function update(PedidoRequest $request, Pedido $pedido)
    {
        try {
            $datos = $request->validated();
            DB::transaction(function () use ($pedido, $datos) {
                $pedido = Pedido::lockForUpdate()->findOrFail($pedido->id);
                if ($pedido->estado !== Pedido::PENDIENTE) {
                    throw new ReglaNegocioException('Solo se pueden modificar pedidos pendientes.', 409);
                }
                $porcentaje = $this->porcentajePromocion($datos['promocion_id'] ?? null);
                $this->liberarExistencias($pedido);
                $pedido->detalles()->delete();
                $pedido->update([
                    'cliente_id' => $datos['cliente_id'],
                    'promocion_id' => $datos['promocion_id'] ?? null,
                    'fecha_entrega' => $datos['fecha_entrega'],
                    'metodo_pago' => $datos['metodo_pago'],
                    'observaciones' => $datos['observaciones'] ?? null,
                ]);
                $this->guardarDetalles($pedido, $datos['productos'], $porcentaje);
            });

            return ApiResponse::success('Pedido actualizado correctamente', 200, new PedidoResource($pedido->refresh()->load(self::RELACIONES)));
        } catch (ReglaNegocioException $e) {
            return ApiResponse::error($e->getMessage(), $e->status);
        } catch (Exception $e) {
            Log::error('Error al actualizar pedido', ['exception' => $e]);

            return ApiResponse::error('No se pudo actualizar el pedido', 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     * Un pedido entregado no se elimina (es historial de ventas). Si estaba abierto, sus piezas vuelven al inventario.
     */
    public function destroy(Pedido $pedido)
    {
        try {
            DB::transaction(function () use ($pedido) {
                $pedido = Pedido::lockForUpdate()->findOrFail($pedido->id);
                if ($pedido->estado === Pedido::ENTREGADO) {
                    throw new ReglaNegocioException('No se puede eliminar un pedido entregado: forma parte del historial de ventas.', 409);
                }
                if ($pedido->estaAbierto()) {
                    $this->liberarExistencias($pedido);
                }
                $pedido->delete();
            });

            return ApiResponse::success('Pedido eliminado correctamente', 200);
        } catch (ReglaNegocioException $e) {
            return ApiResponse::error($e->getMessage(), $e->status);
        } catch (Exception $e) {
            Log::error('Error al eliminar pedido', ['exception' => $e]);

            return ApiResponse::error('No se pudo eliminar el pedido', 500);
        }
    }

    /**
     * Cambia el avance de un pedido abierto: pendiente, en preparación o listo para entregar.
     */
    public function estado(PedidoEstadoRequest $request, Pedido $pedido)
    {
        try {
            $nuevo = $request->validated()['estado'];
            DB::transaction(function () use ($pedido, $nuevo) {
                $pedido = Pedido::lockForUpdate()->findOrFail($pedido->id);
                $this->exigirAbierto($pedido);
                $pedido->update(['estado' => $nuevo]);
            });

            return ApiResponse::success('Estado del pedido actualizado', 200, new PedidoResource($pedido->refresh()->load(self::RELACIONES)));
        } catch (ReglaNegocioException $e) {
            return ApiResponse::error($e->getMessage(), $e->status);
        } catch (Exception $e) {
            Log::error('Error al cambiar estado del pedido', ['exception' => $e]);

            return ApiResponse::error('No se pudo cambiar el estado del pedido', 500);
        }
    }

    /**
     * Confirma la entrega del pedido (equivale a la devolución del manual). Después ya no se modifica.
     */
    public function entrega(CancelacionRequest $request, Pedido $pedido)
    {
        try {
            $nota = $request->validated()['motivo'] ?? null;
            DB::transaction(function () use ($pedido, $nota) {
                $pedido = Pedido::lockForUpdate()->findOrFail($pedido->id);
                $this->exigirAbierto($pedido);
                $pedido->update([
                    'estado' => Pedido::ENTREGADO,
                    'entregado_at' => now(),
                    'observaciones' => $this->agregarNota($pedido->observaciones, $nota ? "Entrega: {$nota}" : null),
                ]);
            });

            return ApiResponse::success('Entrega registrada correctamente', 200, new PedidoResource($pedido->refresh()->load(self::RELACIONES)));
        } catch (ReglaNegocioException $e) {
            return ApiResponse::error($e->getMessage(), $e->status);
        } catch (Exception $e) {
            Log::error('Error al registrar entrega', ['exception' => $e]);

            return ApiResponse::error('No se pudo registrar la entrega', 500);
        }
    }

    /**
     * Cancela un pedido no entregado y regresa sus piezas al inventario.
     * El bloqueo del pedido y la revisión de su estado impiden restaurar existencias dos veces.
     */
    public function cancelacion(CancelacionRequest $request, Pedido $pedido)
    {
        try {
            $motivo = $request->validated()['motivo'] ?? null;
            DB::transaction(function () use ($pedido, $motivo) {
                $pedido = Pedido::lockForUpdate()->findOrFail($pedido->id);
                $this->exigirAbierto($pedido);
                $this->liberarExistencias($pedido);
                $pedido->update([
                    'estado' => Pedido::CANCELADO,
                    'cancelado_at' => now(),
                    'observaciones' => $this->agregarNota($pedido->observaciones, $motivo ? "Cancelación: {$motivo}" : null),
                ]);
            });

            return ApiResponse::success('Pedido cancelado; las existencias se restauraron', 200, new PedidoResource($pedido->refresh()->load(self::RELACIONES)));
        } catch (ReglaNegocioException $e) {
            return ApiResponse::error($e->getMessage(), $e->status);
        } catch (Exception $e) {
            Log::error('Error al cancelar pedido', ['exception' => $e]);

            return ApiResponse::error('No se pudo cancelar el pedido', 500);
        }
    }

    // ---------------------------------------------------------------- reglas internas

    /** Un pedido entregado o cancelado ya no admite cambios (409). */
    private function exigirAbierto(Pedido $pedido): void
    {
        if ($pedido->estado === Pedido::ENTREGADO) {
            throw new ReglaNegocioException('El pedido ya fue entregado y no se puede modificar.', 409);
        }
        if ($pedido->estado === Pedido::CANCELADO) {
            throw new ReglaNegocioException('El pedido ya fue cancelado y no se puede modificar.', 409);
        }
    }

    /** Porcentaje de la promoción, revisado otra vez dentro de la transacción. */
    private function porcentajePromocion(?int $promocionId): float
    {
        if ($promocionId === null) {
            return 0;
        }
        $promocion = Promocion::vigentes()->find($promocionId);
        if (! $promocion) {
            throw new ReglaNegocioException('La promoción no existe o no está vigente.', 422);
        }

        return (float) $promocion->descuento;
    }

    /**
     * Bloquea los productos, comprueba existencias, las descuenta, crea las líneas del pedido
     * con el precio actual de la base de datos y guarda subtotal, descuento y total.
     *
     * @param  array<int, array{producto_id:int, cantidad:int}>  $lineas
     */
    private function guardarDetalles(Pedido $pedido, array $lineas, float $porcentaje): void
    {
        $productos = Producto::whereIn('id', array_column($lineas, 'producto_id'))
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        $subtotal = 0;
        foreach ($lineas as $linea) {
            $producto = $productos[$linea['producto_id']];
            $cantidad = (int) $linea['cantidad'];

            if ($producto->estado === Producto::DESCONTINUADO) {
                throw new ReglaNegocioException("El producto \"{$producto->nombre}\" está descontinuado y no se puede vender.", 422);
            }
            if ($producto->existencias < $cantidad) {
                throw new ReglaNegocioException(
                    "No hay existencias suficientes de \"{$producto->nombre}\": disponibles {$producto->existencias}, solicitadas {$cantidad}.",
                    422,
                );
            }

            $producto->existencias -= $cantidad;   // el modelo cambia el estado a "agotado" si llega a 0
            $producto->save();

            $importe = round((float) $producto->precio * $cantidad, 2);
            $subtotal += $importe;
            DetallePedido::create([
                'pedido_id' => $pedido->id,
                'producto_id' => $producto->id,
                'cantidad' => $cantidad,
                'precio_unitario' => $producto->precio,
                'subtotal' => $importe,
            ]);
        }

        $descuento = round($subtotal * $porcentaje / 100, 2);
        $pedido->update([
            'subtotal' => $subtotal,
            'descuento_porcentaje' => $porcentaje,
            'descuento' => $descuento,
            'total' => round($subtotal - $descuento, 2),
        ]);
    }

    /** Regresa al inventario las piezas de un pedido (al cancelarlo, editarlo o eliminarlo). */
    private function liberarExistencias(Pedido $pedido): void
    {
        $detalles = $pedido->detalles()->get();
        $productos = Producto::whereIn('id', $detalles->pluck('producto_id'))
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        foreach ($detalles as $detalle) {
            $producto = $productos[$detalle->producto_id];
            $producto->existencias += $detalle->cantidad;   // si estaba "agotado" vuelve a "disponible"
            $producto->save();
        }
    }

    private function agregarNota(?string $observaciones, ?string $nota): ?string
    {
        if (! $nota) {
            return $observaciones;
        }

        return mb_substr(trim(($observaciones ? $observaciones.' | ' : '').$nota), 0, 255);
    }
}
