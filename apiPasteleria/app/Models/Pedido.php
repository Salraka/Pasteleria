<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pedido extends Model
{
    const PENDIENTE = 'pendiente';
    const EN_PREPARACION = 'en_preparacion';
    const LISTO = 'listo';
    const ENTREGADO = 'entregado';
    const CANCELADO = 'cancelado';

    /** Estados en los que el pedido todavía no termina (se puede entregar o cancelar). */
    const ABIERTOS = [self::PENDIENTE, self::EN_PREPARACION, self::LISTO];

    protected $fillable = [
        'cliente_id',
        'promocion_id',
        'fecha_entrega',
        'metodo_pago',
        'observaciones',
        'estado',
        'subtotal',
        'descuento_porcentaje',
        'descuento',
        'total',
        'entregado_at',
        'cancelado_at',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'descuento_porcentaje' => 'decimal:2',
        'descuento' => 'decimal:2',
        'total' => 'decimal:2',
        'entregado_at' => 'datetime',
        'cancelado_at' => 'datetime',
    ];

    public function cliente()
    {
        return $this->belongsTo(Cliente::class);
    }

    public function promocion()
    {
        return $this->belongsTo(Promocion::class);
    }

    public function productos()
    {
        return $this->belongsToMany(Producto::class, 'detalle_pedidos')
            ->using(DetallePedido::class)
            ->withPivot('id', 'cantidad', 'precio_unitario', 'subtotal')
            ->withTimestamps();
    }

    public function detalles()
    {
        return $this->hasMany(DetallePedido::class);
    }

    public function estaAbierto(): bool
    {
        return in_array($this->estado, self::ABIERTOS, true);
    }
}
