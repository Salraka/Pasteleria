<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategoriaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categorias = [
            ['Pasteles de chocolate', 'Pasteles con bizcocho y cobertura de chocolate'],
            ['Pasteles de tres leches', 'Bizcocho bañado en la mezcla de tres leches'],
            ['Pasteles personalizados', 'Diseños a la medida para cumpleaños, bodas y eventos'],
            ['Cheesecakes', 'Pays de queso horneados'],
            ['Cupcakes', 'Panquecitos decorados'],
            ['Galletas', 'Galletas artesanales por caja o pieza'],
            ['Brownies', 'Brownies de chocolate'],
            ['Postres individuales', 'Flanes, mousses y postres en vaso'],
        ];

        foreach ($categorias as [$nombre, $descripcion]) {
            DB::table('categorias')->insert([
                'nombre' => $nombre,
                'descripcion' => $descripcion,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ]);
        }
    }
}
