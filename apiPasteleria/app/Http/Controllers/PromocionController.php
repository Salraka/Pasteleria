<?php

namespace App\Http\Controllers;

use App\Http\Requests\PromocionRequest;
use App\Http\Resources\PromocionCollection;
use App\Http\Resources\PromocionResource;
use App\Http\Responses\ApiResponse;
use App\Models\Promocion;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PromocionController extends Controller
{
    /**
     * Display a listing of the resource.
     * Con ?vigentes=1 devuelve solo las que se pueden aplicar hoy a un pedido.
     */
    public function index(Request $request)
    {
        try {
            $porPagina = min(max((int) $request->query('per_page', 15), 1), 100);
            $consulta = Promocion::orderByDesc('fecha_inicio');
            if ($request->boolean('vigentes')) {
                $consulta->vigentes();
            }

            return ApiResponse::success('Listado de promociones', 200, new PromocionCollection($consulta->paginate($porPagina)));
        } catch (Exception $e) {
            Log::error('Error al listar promociones', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el listado de promociones', 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PromocionRequest $request)
    {
        try {
            $promocion = Promocion::create($request->validated())->refresh();

            return ApiResponse::success('Promoción creada correctamente', 201, new PromocionResource($promocion));
        } catch (Exception $e) {
            Log::error('Error al crear promoción', ['exception' => $e]);

            return ApiResponse::error('No se pudo crear la promoción', 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Promocion $promocion)
    {
        try {
            return ApiResponse::success('Información de la promoción', 200, new PromocionResource($promocion));
        } catch (Exception $e) {
            Log::error('Error al consultar promoción', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener la promoción', 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PromocionRequest $request, Promocion $promocion)
    {
        try {
            $promocion->update($request->validated());

            return ApiResponse::success('Promoción actualizada correctamente', 200, new PromocionResource($promocion->refresh()));
        } catch (Exception $e) {
            Log::error('Error al actualizar promoción', ['exception' => $e]);

            return ApiResponse::error('No se pudo actualizar la promoción', 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     * Los pedidos que la usaron conservan el descuento ya calculado (la llave foránea queda en null).
     */
    public function destroy(Promocion $promocion)
    {
        try {
            $promocion->delete();

            return ApiResponse::success('Promoción eliminada correctamente', 200);
        } catch (Exception $e) {
            Log::error('Error al eliminar promoción', ['exception' => $e]);

            return ApiResponse::error('No se pudo eliminar la promoción', 500);
        }
    }
}
