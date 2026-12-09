<?php

namespace App\Http\Controllers;

use App\Http\Resources\PedidoResource;
use App\Http\Resources\ProductoResource;
use App\Http\Resources\PromocionResource;
use App\Http\Responses\ApiResponse;
use App\Models\Cliente;
use App\Models\Pedido;
use App\Models\Producto;
use App\Models\Promocion;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/** Consultas de solo lectura: resumen de la pantalla de inicio e historial de ventas. */
class ReporteController extends Controller
{
    /**
     * GET /api/resumen: totales, productos destacados, promociones vigentes y próximas entregas.
     */
    public function resumen()
    {
        try {
            // Destacados: los más vendidos que hoy se pueden comprar; si no hay ventas, los más recientes.
            $destacados = Producto::with('categoria')
                ->where('estado', Producto::DISPONIBLE)
                ->withSum(['detalles as vendidos' => fn ($q) => $q->whereHas('pedido', fn ($p) => $p->where('estado', Pedido::ENTREGADO))], 'cantidad')
                ->orderByDesc('vendidos')
                ->orderByDesc('id')
                ->limit(6)
                ->get();

            $datos = [
                'totales' => [
                    'productos' => Producto::count(),
                    'clientes' => Cliente::count(),
                    'pedidos_pendientes' => Pedido::whereIn('estado', Pedido::ABIERTOS)->count(),
                    'pedidos_entregados' => Pedido::where('estado', Pedido::ENTREGADO)->count(),
                    'ventas_mes' => (float) Pedido::where('estado', Pedido::ENTREGADO)
                        ->where('entregado_at', '>=', Carbon::now()->startOfMonth())
                        ->sum('total'),
                ],
                'destacados' => ProductoResource::collection($destacados),
                'promociones' => PromocionResource::collection(Promocion::vigentes()->orderBy('fecha_fin')->limit(5)->get()),
                'proximas_entregas' => PedidoResource::collection(
                    Pedido::with('cliente')->whereIn('estado', Pedido::ABIERTOS)->orderBy('fecha_entrega')->limit(5)->get()
                ),
            ];

            return ApiResponse::success('Resumen de la pastelería', 200, $datos);
        } catch (Exception $e) {
            Log::error('Error al obtener resumen', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el resumen', 500);
        }
    }

    /**
     * GET /api/venta?desde=AAAA-MM-DD&hasta=AAAA-MM-DD (por omisión, los últimos 30 días).
     * Las ventas cuentan por fecha de entrega real; las cancelaciones por fecha de cancelación.
     */
    public function ventas(Request $request)
    {
        $filtros = $request->validate([
            'desde' => 'nullable|date_format:Y-m-d',
            'hasta' => 'nullable|date_format:Y-m-d|after_or_equal:desde',
        ]);

        try {
            $desde = Carbon::parse($filtros['desde'] ?? Carbon::today()->subDays(29))->startOfDay();
            $hasta = Carbon::parse($filtros['hasta'] ?? Carbon::today())->endOfDay();

            $entregados = Pedido::where('estado', Pedido::ENTREGADO)->whereBetween('entregado_at', [$desde, $hasta]);
            $cancelados = Pedido::where('estado', Pedido::CANCELADO)->whereBetween('cancelado_at', [$desde, $hasta]);

            $numeroEntregados = (clone $entregados)->count();
            $totalVentas = (float) (clone $entregados)->sum('total');

            $porFecha = (clone $entregados)
                ->selectRaw('DATE(entregado_at) as fecha, COUNT(*) as pedidos, SUM(total) as total')
                ->groupBy(DB::raw('DATE(entregado_at)'))
                ->orderBy('fecha')
                ->get()
                ->map(fn ($fila) => ['fecha' => $fila->fecha, 'pedidos' => (int) $fila->pedidos, 'total' => (float) $fila->total]);

            $vendidos = DB::table('detalle_pedidos')
                ->join('pedidos', 'pedidos.id', '=', 'detalle_pedidos.pedido_id')
                ->join('productos', 'productos.id', '=', 'detalle_pedidos.producto_id')
                ->where('pedidos.estado', Pedido::ENTREGADO)
                ->whereBetween('pedidos.entregado_at', [$desde, $hasta])
                ->groupBy('productos.id', 'productos.codigo', 'productos.nombre', 'productos.imagen')
                ->selectRaw('productos.id, productos.codigo, productos.nombre, productos.imagen, SUM(detalle_pedidos.cantidad) as cantidad, SUM(detalle_pedidos.subtotal) as importe')
                ->orderByDesc('cantidad')
                ->get()
                ->map(fn ($fila) => [
                    'producto_id' => $fila->id,
                    'codigo' => $fila->codigo,
                    'nombre' => $fila->nombre,
                    'imagen' => $fila->imagen,
                    'cantidad' => (int) $fila->cantidad,
                    'importe' => (float) $fila->importe,
                ]);

            $datos = [
                'desde' => $desde->toDateString(),
                'hasta' => $hasta->toDateString(),
                'resumen' => [
                    'pedidos_entregados' => $numeroEntregados,
                    'pedidos_cancelados' => (clone $cancelados)->count(),
                    'total_ventas' => $totalVentas,
                    'total_descuentos' => (float) (clone $entregados)->sum('descuento'),
                    'productos_vendidos' => (int) $vendidos->sum('cantidad'),
                    'ticket_promedio' => $numeroEntregados > 0 ? round($totalVentas / $numeroEntregados, 2) : 0,
                ],
                'por_fecha' => $porFecha,
                'mas_vendidos' => $vendidos->take(10)->values(),
                'entregados' => PedidoResource::collection((clone $entregados)->with('cliente')->orderByDesc('entregado_at')->limit(50)->get()),
                'cancelados' => PedidoResource::collection((clone $cancelados)->with('cliente')->orderByDesc('cancelado_at')->limit(50)->get()),
            ];

            return ApiResponse::success('Historial de ventas', 200, $datos);
        } catch (Exception $e) {
            Log::error('Error al obtener ventas', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el historial de ventas', 500);
        }
    }
}
