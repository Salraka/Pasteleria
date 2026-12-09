<?php

namespace App\Http\Controllers;

use App\Http\Requests\CategoriaRequest;
use App\Http\Resources\CategoriaCollection;
use App\Http\Resources\CategoriaResource;
use App\Http\Responses\ApiResponse;
use App\Models\Categoria;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CategoriaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            $porPagina = min(max((int) $request->query('per_page', 15), 1), 100);
            $categorias = new CategoriaCollection(
                Categoria::withCount('productos')->orderBy('nombre')->paginate($porPagina)
            );

            return ApiResponse::success('Listado de categorías', 200, $categorias);
        } catch (Exception $e) {
            Log::error('Error al listar categorías', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el listado de categorías', 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CategoriaRequest $request)
    {
        try {
            $categoria = Categoria::create($request->validated())->refresh();

            return ApiResponse::success('Categoría creada correctamente', 201, new CategoriaResource($categoria));
        } catch (Exception $e) {
            Log::error('Error al crear categoría', ['exception' => $e]);

            return ApiResponse::error('No se pudo crear la categoría', 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Categoria $categoria)
    {
        try {
            return ApiResponse::success('Información de la categoría', 200, new CategoriaResource($categoria->loadCount('productos')));
        } catch (Exception $e) {
            Log::error('Error al consultar categoría', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener la categoría', 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(CategoriaRequest $request, Categoria $categoria)
    {
        try {
            $categoria->update($request->validated());

            return ApiResponse::success('Categoría actualizada correctamente', 200, new CategoriaResource($categoria->refresh()));
        } catch (Exception $e) {
            Log::error('Error al actualizar categoría', ['exception' => $e]);

            return ApiResponse::error('No se pudo actualizar la categoría', 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Categoria $categoria)
    {
        try {
            if ($categoria->productos()->exists()) {
                return ApiResponse::error('No se puede eliminar una categoría que tiene productos', 409);
            }
            $categoria->delete();

            return ApiResponse::success('Categoría eliminada correctamente', 200);
        } catch (Exception $e) {
            Log::error('Error al eliminar categoría', ['exception' => $e]);

            return ApiResponse::error('No se pudo eliminar la categoría', 500);
        }
    }
}
