<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Producto extends Model
{
    const DISPONIBLE = 'disponible';
    const AGOTADO = 'agotado';
    const DESCONTINUADO = 'descontinuado';

    protected $fillable = [
        'codigo',
        'nombre',
        'descripcion',
        'categoria_id',
        'precio',
        'existencias',
        'imagen',
        'estado',
    ];

    protected $casts = [
        'precio' => 'decimal:2',
        'existencias' => 'integer',
    ];

    /**
     * Antes de guardar, el estado se ajusta a las existencias:
     * sin existencias queda "agotado" y con existencias vuelve a "disponible".
     * Un producto "descontinuado" conserva ese estado hasta que el usuario lo cambie.
     */
    protected static function booted(): void
    {
        static::saving(function (Producto $producto) {
            if ($producto->estado !== self::DESCONTINUADO) {
                $producto->estado = $producto->existencias > 0 ? self::DISPONIBLE : self::AGOTADO;
            }
        });
    }

    public function categoria()
    {
        return $this->belongsTo(Categoria::class);
    }

    public function detalles()
    {
        return $this->hasMany(DetallePedido::class);
    }

    public function pedidos()
    {
        return $this->belongsToMany(Pedido::class, 'detalle_pedidos')
            ->using(DetallePedido::class)
            ->withPivot('id', 'cantidad', 'precio_unitario', 'subtotal')
            ->withTimestamps();
    }
}
