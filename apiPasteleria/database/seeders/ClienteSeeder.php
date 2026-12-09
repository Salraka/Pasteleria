<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ClienteSeeder extends Seeder
{
    /**
     * Run the database seeds. Datos ficticios de ejemplo.
     */
    public function run(): void
    {
        $clientes = [
            ['María Fernanda López Ruiz', '9711234501', 'mafer.lopez@ejemplo.com', 'Av. Tampico 120, Centro, Salina Cruz', 40],
            ['José Luis Martínez Peña', '9711234502', 'joseluis.mtz@ejemplo.com', 'Calle Ávila Camacho 45, Salina Cruz', 32],
            ['Ana Sofía Hernández Núñez', '9711234503', null, 'Col. Petrolera, Salina Cruz', 25],
            ['Carlos Eduardo Ñáñez Toledo', '9711234504', 'carlos.nanez@ejemplo.com', 'Barrio Espinal, Salina Cruz', 18],
            ['Lucía Guadalupe Santiago Cruz', '9711234505', 'lucia.santiago@ejemplo.com', null, 10],
        ];

        foreach ($clientes as [$nombre, $telefono, $email, $direccion, $diasAtras]) {
            $fecha = Carbon::now()->subDays($diasAtras);
            DB::table('clientes')->insert([
                'nombre' => $nombre,
                'telefono' => $telefono,
                'email' => $email,
                'direccion' => $direccion,
                'created_at' => $fecha,
                'updated_at' => $fecha,
            ]);
        }
    }
}
