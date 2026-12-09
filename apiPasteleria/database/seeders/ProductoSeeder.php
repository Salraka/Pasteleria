<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductoSeeder extends Seeder
{
    /**
     * Run the database seeds. Precios en pesos mexicanos.
     * La imagen es el nombre de un archivo de src/assets/images/postres de la aplicación.
     */
    public function run(): void
    {
        // [codigo, nombre, descripcion, categoria_id, precio, existencias, imagen, estado]
        $productos = [
            ['CHO-001', 'Pastel de chocolate clásico', 'Bizcocho de chocolate con ganache semiamargo. 12 porciones.', 1, 450, 6, 'pastel-chocolate.svg', 'disponible'],
            ['CHO-002', 'Pastel selva negra', 'Chocolate, crema chantillí y cerezas. 12 porciones.', 1, 520, 4, 'pastel-chocolate.svg', 'disponible'],
            ['TRL-001', 'Pastel tres leches tradicional', 'Bizcocho de vainilla bañado en tres leches con merengue.', 2, 420, 5, 'tres-leches.svg', 'disponible'],
            ['TRL-002', 'Pastel tres leches de fresa', 'Tres leches con fresas naturales y crema.', 2, 460, 3, 'tres-leches.svg', 'disponible'],
            ['PER-001', 'Pastel personalizado de cumpleaños', 'Diseño temático con fondant. Se pide con 3 días de anticipación.', 3, 850, 2, 'personalizado.svg', 'disponible'],
            ['PER-002', 'Pastel de boda de dos pisos', 'Fondant blanco con flores de azúcar. 40 porciones.', 3, 2400, 1, 'personalizado.svg', 'disponible'],
            ['CHE-001', 'Cheesecake New York', 'Cheesecake horneado con base de galleta.', 4, 380, 4, 'cheesecake.svg', 'disponible'],
            ['CHE-002', 'Cheesecake de frutos rojos', 'Cheesecake con coulis de zarzamora y frambuesa.', 4, 410, 0, 'cheesecake.svg', 'agotado'],
            ['CUP-001', 'Cupcake de vainilla', 'Panquecito de vainilla con betún de mantequilla.', 5, 35, 30, 'cupcake.svg', 'disponible'],
            ['CUP-002', 'Cupcake red velvet', 'Red velvet con betún de queso crema.', 5, 38, 24, 'cupcake.svg', 'disponible'],
            ['GAL-001', 'Caja de galletas con chispas (12 pzas)', 'Galletas de mantequilla con chispas de chocolate.', 6, 120, 15, 'galletas.svg', 'disponible'],
            ['GAL-002', 'Galletas decoradas de temporada', 'Galletas con glaseado real. Edición limitada.', 6, 90, 10, 'galletas.svg', 'descontinuado'],
            ['BRO-001', 'Brownie de nuez', 'Brownie húmedo con nuez pecana.', 7, 45, 20, 'brownie.svg', 'disponible'],
            ['BRO-002', 'Brownie con cajeta', 'Brownie con cajeta de Celaya.', 7, 50, 12, 'brownie.svg', 'disponible'],
            ['POS-001', 'Flan napolitano individual', 'Flan cremoso con caramelo.', 8, 60, 10, 'postre.svg', 'disponible'],
            ['POS-002', 'Mousse de maracuyá', 'Mousse ligero de maracuyá en vaso.', 8, 65, 8, 'postre.svg', 'disponible'],
        ];

        foreach ($productos as [$codigo, $nombre, $descripcion, $categoria, $precio, $existencias, $imagen, $estado]) {
            DB::table('productos')->insert([
                'codigo' => $codigo,
                'nombre' => $nombre,
                'descripcion' => $descripcion,
                'categoria_id' => $categoria,
                'precio' => $precio,
                'existencias' => $existencias,
                'imagen' => $imagen,
                'estado' => $estado,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ]);
        }
    }
}
