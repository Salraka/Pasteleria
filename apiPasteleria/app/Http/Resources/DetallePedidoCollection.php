<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class DetallePedidoCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     * Los detalles no se paginan: son las líneas de un solo pedido.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return parent::toArray($request);
    }
}
