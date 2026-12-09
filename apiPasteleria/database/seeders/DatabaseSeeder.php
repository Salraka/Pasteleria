<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * Primero las tablas sin dependencias y al final los pedidos.
     */
    public function run(): void
    {
        // Usuario preparado para cuando se active la autenticación con Sanctum.
        DB::table('users')->insert([
            'name' => 'Administrador',
            'email' => 'admin@dulceencanto.test',
            'password' => Hash::make('password'),
            'created_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
        ]);

        $this->call(CategoriaSeeder::class);
        $this->call(ClienteSeeder::class);
        $this->call(ProductoSeeder::class);
        $this->call(PromocionSeeder::class);
        $this->call(PedidoSeeder::class);
    }
}
