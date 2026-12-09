<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('productos', function (Blueprint $table) {
            $table->engine = 'InnoDB';
            $table->charset = 'utf8mb4';
            $table->collation = 'utf8mb4_unicode_ci';
            $table->id();
            $table->string('codigo', 30)->unique();
            $table->string('nombre', 150);
            $table->text('descripcion')->nullable();
            $table->unsignedBigInteger('categoria_id');
            $table->decimal('precio', 10, 2);              // pesos mexicanos
            $table->unsignedInteger('existencias')->default(0);
            $table->string('imagen')->nullable();          // nombre del archivo o URL
            // agotado lo asigna el servidor cuando las existencias llegan a 0.
            $table->enum('estado', ['disponible', 'agotado', 'descontinuado'])->default('disponible');
            $table->foreign('categoria_id')
                ->references('id')
                ->on('categorias')
                ->onUpdate('cascade')
                ->onDelete('restrict');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('productos');
    }
};
