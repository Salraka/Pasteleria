<?php

use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\PedidoController;
use App\Http\Controllers\ProductoController;
use App\Http\Controllers\PromocionController;
use App\Http\Controllers\ReporteController;
use Illuminate\Support\Facades\Route;

// CRUD de cada recurso: GET, POST, GET {id}, PUT/PATCH {id}, DELETE {id}.
Route::apiResource('/promocion', PromocionController::class)->parameters(['promocion' => 'promocion']);
Route::apiResource('/cliente', ClienteController::class);
Route::apiResource('/categoria', CategoriaController::class)->parameters(['categoria' => 'categoria']);
Route::apiResource('/producto', ProductoController::class);
Route::apiResource('/pedido', PedidoController::class);

// Acciones personalizadas de un pedido (equivalen a la "devolución" del manual).
Route::patch('pedido/{pedido}/estado', [PedidoController::class, 'estado']);
Route::post('pedido/{pedido}/entrega', [PedidoController::class, 'entrega']);
Route::post('pedido/{pedido}/cancelacion', [PedidoController::class, 'cancelacion']);

// Consultas de solo lectura para la pantalla de inicio y el historial de ventas.
Route::get('resumen', [ReporteController::class, 'resumen']);
Route::get('venta', [ReporteController::class, 'ventas']);
