<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductoRequest;
use App\Http\Resources\ProductoCollection;
use App\Http\Resources\ProductoResource;
use App\Http\Responses\ApiResponse;
use App\Models\Producto;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ProductoController extends Controller
{
    /**
     * Display a listing of the resource.
     * Filtros opcionales: ?buscar= (nombre, código o descripción), ?categoria_id=, ?estado=, ?per_page=.
     */
    public function index(Request $request)
    {
        try {
            $buscar = trim((string) $request->query('buscar', ''));
            $porPagina = min(max((int) $request->query('per_page', 15), 1), 100);

            $consulta = Producto::with('categoria')->orderBy('nombre');
            if ($buscar !== '') {
                $consulta->where(function ($q) use ($buscar) {
                    $q->where('nombre', 'like', "%{$buscar}%")
                        ->orWhere('codigo', 'like', "%{$buscar}%")
                        ->orWhere('descripcion', 'like', "%{$buscar}%");
                });
            }
            if ($request->filled('categoria_id')) {
                $consulta->where('categoria_id', (int) $request->query('categoria_id'));
            }
            if (in_array($request->query('estado'), [Producto::DISPONIBLE, Producto::AGOTADO, Producto::DESCONTINUADO], true)) {
                $consulta->where('estado', $request->query('estado'));
            }

            return ApiResponse::success('Listado de productos', 200, new ProductoCollection($consulta->paginate($porPagina)));
        } catch (Exception $e) {
            Log::error('Error al listar productos', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el listado de productos', 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ProductoRequest $request)
    {
        try {
            $producto = Producto::create($request->validated())->refresh();

            return ApiResponse::success('Producto registrado correctamente', 201, new ProductoResource($producto->load('categoria')));
        } catch (Exception $e) {
            Log::error('Error al crear producto', ['exception' => $e]);

            return ApiResponse::error('No se pudo registrar el producto', 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Producto $producto)
    {
        try {
            return ApiResponse::success('Información del producto', 200, new ProductoResource($producto->load('categoria')));
        } catch (Exception $e) {
            Log::error('Error al consultar producto', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el producto', 500);
        }
    }

    /**
     * Update the specified resource in storage. También sirve para actualizar existencias.
     */
    public function update(ProductoRequest $request, Producto $producto)
    {
        try {
            $producto->update($request->validated());

            return ApiResponse::success('Producto actualizado correctamente', 200, new ProductoResource($producto->refresh()->load('categoria')));
        } catch (Exception $e) {
            Log::error('Error al actualizar producto', ['exception' => $e]);

            return ApiResponse::error('No se pudo actualizar el producto', 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     * Un producto que aparece en algún pedido no se elimina: forma parte del historial (409).
     */
    public function destroy(Producto $producto)
    {
        try {
            if ($producto->detalles()->exists()) {
                return ApiResponse::error('No se puede eliminar un producto que forma parte del historial de pedidos. Puede marcarlo como descontinuado.', 409);
            }
            $producto->delete();

            return ApiResponse::success('Producto eliminado correctamente', 200);
        } catch (Exception $e) {
            Log::error('Error al eliminar producto', ['exception' => $e]);

            return ApiResponse::error('No se pudo eliminar el producto', 500);
        }
    }
}
