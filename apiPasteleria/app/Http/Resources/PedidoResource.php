<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PedidoResource extends JsonResource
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
            // Número de pedido legible, por ejemplo PED-0007.
            'folio' => 'PED-'.str_pad((string) $this->id, 4, '0', STR_PAD_LEFT),
            'cliente_id' => $this->cliente_id,
            'cliente' => new ClienteResource($this->whenLoaded('cliente')),
            'promocion_id' => $this->promocion_id,
            'promocion' => new PromocionResource($this->whenLoaded('promocion')),
            'fecha_registro' => $this->created_at?->toDateString(),
            'fecha_entrega' => $this->fecha_entrega,
            'metodo_pago' => $this->metodo_pago,
            'observaciones' => $this->observaciones,
            'estado' => $this->estado,
            'subtotal' => (float) $this->subtotal,
            'descuento_porcentaje' => (float) $this->descuento_porcentaje,
            'descuento' => (float) $this->descuento,
            'total' => (float) $this->total,
            'detalles' => new DetallePedidoCollection($this->whenLoaded('detalles')),
            'entregado_at' => $this->entregado_at,
            'cancelado_at' => $this->cancelado_at,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
