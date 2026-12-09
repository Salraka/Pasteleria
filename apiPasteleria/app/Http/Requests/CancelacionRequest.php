<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Cuerpo opcional para entregar o cancelar un pedido: una nota que se agrega a las observaciones. */
class CancelacionRequest extends FormRequest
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
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'motivo' => 'nullable|string|max:150',
        ];
    }
}
