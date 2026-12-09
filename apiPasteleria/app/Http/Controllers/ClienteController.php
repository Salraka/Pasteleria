<?php

namespace App\Http\Controllers;

use App\Http\Requests\ClienteRequest;
use App\Http\Resources\ClienteCollection;
use App\Http\Resources\ClienteResource;
use App\Http\Responses\ApiResponse;
use App\Models\Cliente;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ClienteController extends Controller
{
    /**
     * Display a listing of the resource.
     * Acepta ?buscar= para filtrar por nombre o teléfono.
     */
    public function index(Request $request)
    {
        try {
            $buscar = trim((string) $request->query('buscar', ''));
            $porPagina = min(max((int) $request->query('per_page', 15), 1), 100);

            $consulta = Cliente::withCount('pedidos')->orderBy('nombre');
            if ($buscar !== '') {
                $consulta->where(function ($q) use ($buscar) {
                    $q->where('nombre', 'like', "%{$buscar}%")
                        ->orWhere('telefono', 'like', "%{$buscar}%");
                });
            }

            return ApiResponse::success('Listado de clientes', 200, new ClienteCollection($consulta->paginate($porPagina)));
        } catch (Exception $e) {
            Log::error('Error al listar clientes', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el listado de clientes', 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ClienteRequest $request)
    {
        try {
            $cliente = Cliente::create($request->validated())->refresh();

            return ApiResponse::success('Cliente registrado correctamente', 201, new ClienteResource($cliente->loadCount('pedidos')));
        } catch (Exception $e) {
            Log::error('Error al crear cliente', ['exception' => $e]);

            return ApiResponse::error('No se pudo registrar el cliente', 500);
        }
    }

    /**
     * Display the specified resource, con su historial de pedidos (del más reciente al más antiguo).
     */
    public function show(Cliente $cliente)
    {
        try {
            $cliente->loadCount('pedidos')->load([
                'pedidos' => fn ($q) => $q->with('detalles.producto')->orderByDesc('created_at'),
            ]);

            return ApiResponse::success('Información del cliente', 200, new ClienteResource($cliente));
        } catch (Exception $e) {
            Log::error('Error al consultar cliente', ['exception' => $e]);

            return ApiResponse::error('No se pudo obtener el cliente', 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ClienteRequest $request, Cliente $cliente)
    {
        try {
            $cliente->update($request->validated());

            return ApiResponse::success('Cliente actualizado correctamente', 200, new ClienteResource($cliente->refresh()->loadCount('pedidos')));
        } catch (Exception $e) {
            Log::error('Error al actualizar cliente', ['exception' => $e]);

            return ApiResponse::error('No se pudo actualizar el cliente', 500);
        }
    }

    /**
     * Remove the specified resource from storage. Un cliente con pedidos no se elimina (409).
     */
    public function destroy(Cliente $cliente)
    {
        try {
            if ($cliente->pedidos()->exists()) {
                return ApiResponse::error('No se puede eliminar un cliente con pedidos registrados', 409);
            }
            $cliente->delete();

            return ApiResponse::success('Cliente eliminado correctamente', 200);
        } catch (Exception $e) {
            Log::error('Error al eliminar cliente', ['exception' => $e]);

            return ApiResponse::error('No se pudo eliminar el cliente', 500);
        }
    }
}
