<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations. El número de pedido es el id y la fecha de registro es created_at.
     * Los importes se guardan ya calculados por el servidor para conservar el historial,
     * aunque después cambie el precio del producto o se elimine la promoción.
     */
    public function up(): void
    {
        Schema::create('pedidos', function (Blueprint $table) {
            $table->engine = 'InnoDB';
            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_unicode_ci';
            $table->id();
            $table->unsignedBigInteger('cliente_id');
            $table->unsignedBigInteger('promocion_id')->nullable();
            $table->date('fecha_entrega');                 // fecha programada
            $table->enum('metodo_pago', ['efectivo', 'tarjeta', 'transferencia']);
            $table->string('observaciones')->nullable();
            $table->enum('estado', ['pendiente', 'en_preparacion', 'listo', 'entregado', 'cancelado'])
                ->default('pendiente');
            $table->decimal('subtotal', 10, 2)->default(0);
            $table->decimal('descuento_porcentaje', 5, 2)->default(0);
            $table->decimal('descuento', 10, 2)->default(0);
            $table->decimal('total', 10, 2)->default(0);
            $table->dateTime('entregado_at')->nullable();
            $table->dateTime('cancelado_at')->nullable();
            $table->foreign('cliente_id')
                ->references('id')
                ->on('clientes')
                ->onUpdate('cascade')
                ->onDelete('restrict');
            $table->foreign('promocion_id')
                ->references('id')
                ->on('promociones')
                ->onUpdate('cascade')
                ->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pedidos');
    }
};
