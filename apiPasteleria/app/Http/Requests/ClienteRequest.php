<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ClienteRequest extends FormRequest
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
     * Las reglas unique ignoran al cliente que se está editando.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $regla = $this->isMethod('POST') ? 'required' : 'sometimes|required';

        return [
            'nombre' => $regla.'|string|min:3|max:150',
            'telefono' => [$regla, 'regex:/^\d{10}$/', Rule::unique('clientes', 'telefono')->ignore($this->route('cliente'))],
            'email' => ['nullable', 'email', 'max:150', Rule::unique('clientes', 'email')->ignore($this->route('cliente'))],
            'direccion' => 'nullable|string|max:255',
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
            'telefono.regex' => 'El teléfono debe tener 10 dígitos, sin espacios ni guiones.',
        ];
    }
}
