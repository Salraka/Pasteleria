<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductoRequest extends FormRequest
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
     * El estado "agotado" no se envía: lo asigna el servidor según las existencias.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $regla = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'codigo' => [$regla, 'string', 'max:30', Rule::unique('productos', 'codigo')->ignore($this->route('producto'))],
            'nombre' => $regla.'|string|min:3|max:150',
            'descripcion' => 'nullable|string|max:1000',
            'categoria_id' => $regla.'|integer|exists:categorias,id',
            'precio' => $regla.'|numeric|min:0.01|max:99999.99',
            'existencias' => $regla.'|integer|min:0|max:9999',
            'imagen' => 'nullable|string|max:255',
            'estado' => 'sometimes|in:disponible,descontinuado',
        ];
    }
}
