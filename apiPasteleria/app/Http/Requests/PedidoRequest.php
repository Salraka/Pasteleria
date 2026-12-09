<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class PedidoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     * Se usa igual para crear (POST) y para editar (PUT/PATCH) un pedido pendiente:
     * siempre se envía el pedido completo, porque el servidor recalcula los importes.
     * Los precios NO se reciben del cliente: se toman de la base de datos.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $hoy = Carbon::today()->toDateString();

        return [
            'cliente_id' => 'required|integer|exists:clientes,id',
            'promocion_id' => [
                'nullable',
                'integer',
                // Solo promociones activas y dentro de su periodo de vigencia.
                Rule::exists('promociones', 'id')
                    ->where('activa', true)
                    ->where(fn ($query) => $query->where('fecha_inicio', '<=', $hoy)->where('fecha_fin', '>=', $hoy)),
            ],
            'fecha_entrega' => 'required|date_format:Y-m-d|after_or_equal:today',
            'metodo_pago' => 'required|in:efectivo,tarjeta,transferencia',
            'observaciones' => 'nullable|string|max:255',
            'productos' => 'required|array|min:1|max:30',
            'productos.*.producto_id' => 'required|integer|distinct|exists:productos,id',
            'productos.*.cantidad' => 'required|integer|min:1|max:500',
        ];
    }

    /**
     * Get the custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'promocion_id.exists' => 'La promoción no existe o no está vigente.',
            'fecha_entrega.after_or_equal' => 'La fecha de entrega no puede ser anterior a hoy.',
            'productos.required' => 'Agrega al menos un producto al pedido.',
            'productos.min' => 'Agrega al menos un producto al pedido.',
            'productos.*.producto_id.distinct' => 'Un producto aparece dos veces; cambia su cantidad en lugar de repetirlo.',
            'productos.*.producto_id.exists' => 'El producto seleccionado no existe.',
            'productos.*.cantidad.min' => 'La cantidad debe ser mayor a cero.',
            'productos.*.cantidad.integer' => 'La cantidad debe ser un número entero.',
        ];
    }
}
