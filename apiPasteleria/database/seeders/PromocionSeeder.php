<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PromocionSeeder extends Seeder
{
    /**
     * Run the database seeds. Las fechas son relativas a hoy para que existan promociones vigentes.
     */
    public function run(): void
    {
        $hoy = Carbon::today();

        // [titulo, descripcion, descuento %, imagen, inicio, fin, activa]
        $promociones = [
            ['Martes de cupcakes', '15 % de descuento en tu pedido. ¡Endulza la semana!', 15, 'cupcake.svg', $hoy->copy()->subDays(20), $hoy->copy()->addDays(30), true],
            ['Mes de cumpleañeros', '10 % de descuento en pedidos de pasteles para tu celebración.', 10, 'personalizado.svg', $hoy->copy()->subDays(5), $hoy->copy()->addDays(25), true],
            ['Temporada navideña', '20 % de descuento en pedidos de temporada.', 20, 'galletas.svg', $hoy->copy()->subDays(2), $hoy->copy()->addDays(24), true],
            ['Día de las madres', '12 % de descuento en pasteles para mamá.', 12, 'tres-leches.svg', $hoy->copy()->addMonths(5), $hoy->copy()->addMonths(5)->addDays(10), false],
        ];

        foreach ($promociones as [$titulo, $descripcion, $descuento, $imagen, $inicio, $fin, $activa]) {
            DB::table('promociones')->insert([
                'titulo' => $titulo,
                'descripcion' => $descripcion,
                'descuento' => $descuento,
                'imagen' => $imagen,
                'fecha_inicio' => $inicio->toDateString(),
                'fecha_fin' => $fin->toDateString(),
                'activa' => $activa,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ]);
        }
    }
}
