<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PromocionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titulo' => $this->titulo,
            'descripcion' => $this->descripcion,
            'descuento' => (float) $this->descuento,
            'imagen' => $this->imagen,
            'fecha_inicio' => $this->fecha_inicio,
            'fecha_fin' => $this->fecha_fin,
            'activa' => $this->activa,
            // Activa y con el día de hoy dentro de su periodo: se puede aplicar a un pedido.
            'vigente' => $this->vigente,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
