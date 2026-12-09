<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class Promocion extends Model
{
    // Laravel pluralizaría en inglés ("promocions"), por eso se indica la tabla.
    protected $table = 'promociones';

    protected $fillable = [
        'titulo',
        'descripcion',
        'descuento',
        'imagen',
        'fecha_inicio',
        'fecha_fin',
        'activa',
    ];

    protected $casts = [
        'descuento' => 'decimal:2',
        'activa' => 'boolean',
    ];

    public function pedidos()
    {
        return $this->hasMany(Pedido::class);
    }

    /** Promociones activas cuyo periodo incluye el día de hoy. */
    public function scopeVigentes(Builder $query): Builder
    {
        $hoy = Carbon::today()->toDateString();

        return $query->where('activa', true)
            ->where('fecha_inicio', '<=', $hoy)
            ->where('fecha_fin', '>=', $hoy);
    }

    public function getVigenteAttribute(): bool
    {
        $hoy = Carbon::today()->toDateString();

        return $this->activa && $this->fecha_inicio <= $hoy && $this->fecha_fin >= $hoy;
    }
}
