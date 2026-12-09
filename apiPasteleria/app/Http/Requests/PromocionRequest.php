<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PromocionRequest extends FormRequest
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
     * Las dos fechas se envían siempre juntas para poder compararlas.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $regla = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'titulo' => $regla.'|string|min:3|max:150',
            'descripcion' => $regla.'|string|min:3|max:1000',
            'descuento' => $regla.'|numeric|min:1|max:100',
            'imagen' => 'nullable|string|max:255',
            'fecha_inicio' => 'required|date_format:Y-m-d',
            'fecha_fin' => 'required|date_format:Y-m-d|after_or_equal:fecha_inicio',
            'activa' => 'sometimes|boolean',
        ];
    }
}
