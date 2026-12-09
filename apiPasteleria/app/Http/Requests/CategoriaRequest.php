<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoriaRequest extends FormRequest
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
     * En actualizaciones se usa "sometimes": el campo solo se valida si viene en la solicitud.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $regla = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'nombre' => [$regla, 'string', 'min:3', 'max:80', Rule::unique('categorias', 'nombre')->ignore($this->route('categoria'))],
            'descripcion' => 'nullable|string|max:255',
        ];
    }
}
