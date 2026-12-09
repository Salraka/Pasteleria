<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PedidoSeeder extends Seeder
{
    /**
     * Run the database seeds. Pedidos en distintos estados. Los importes se calculan aquí
     * igual que en el controlador: subtotal = suma de (cantidad × precio), descuento = subtotal × % / 100.
     * Las existencias de ProductoSeeder ya representan el inventario después de estos pedidos.
     */
    public function run(): void
    {
        $hoy = Carbon::today();

        // [cliente, promocion, estado, metodo, dias de entrega desde hoy, observaciones, [[producto_id, cantidad], ...]]
        $pedidos = [
            [1, null, 'pendiente', 'efectivo', 2, 'Escribir "Feliz cumpleaños Sofi" en el pastel', [[1, 1], [9, 6]]],
            [2, 2, 'en_preparacion', 'tarjeta', 1, null, [[3, 1], [11, 1]]],
            [3, null, 'listo', 'transferencia', 0, 'Recoge en sucursal', [[7, 2]]],
            [4, null, 'entregado', 'efectivo', -3, 'Decoración de superhéroes', [[5, 1], [13, 4]]],
            [5, 1, 'entregado', 'tarjeta', -6, null, [[10, 12]]],
            [1, null, 'cancelado', 'efectivo', -2, 'El cliente canceló por cambio de fecha', [[15, 2]]],
            [2, null, 'entregado', 'transferencia', -10, null, [[1, 2], [16, 4]]],
        ];

        foreach ($pedidos as [$cliente, $promocion, $estado, $metodo, $dias, $observaciones, $lineas]) {
            $entrega = $hoy->copy()->addDays($dias);
            $registro = $entrega->copy()->subDays(3)->setTime(10, 30);
            $porcentaje = $promocion ? (float) DB::table('promociones')->where('id', $promocion)->value('descuento') : 0;

            $subtotal = 0;
            $detalles = [];
            foreach ($lineas as [$producto, $cantidad]) {
                $precio = (float) DB::table('productos')->where('id', $producto)->value('precio');
                $importe = round($precio * $cantidad, 2);
                $subtotal += $importe;
                $detalles[] = [
                    'producto_id' => $producto,
                    'cantidad' => $cantidad,
                    'precio_unitario' => $precio,
                    'subtotal' => $importe,
                    'created_at' => $registro,
                    'updated_at' => $registro,
                ];
            }
            $descuento = round($subtotal * $porcentaje / 100, 2);

            $pedidoId = DB::table('pedidos')->insertGetId([
                'cliente_id' => $cliente,
                'promocion_id' => $promocion,
                'fecha_entrega' => $entrega->toDateString(),
                'metodo_pago' => $metodo,
                'observaciones' => $observaciones,
                'estado' => $estado,
                'subtotal' => $subtotal,
                'descuento_porcentaje' => $porcentaje,
                'descuento' => $descuento,
                'total' => $subtotal - $descuento,
                'entregado_at' => $estado === 'entregado' ? $entrega->copy()->setTime(17, 0) : null,
                'cancelado_at' => $estado === 'cancelado' ? $registro->copy()->addDay() : null,
                'created_at' => $registro,
                'updated_at' => $registro,
            ]);

            foreach ($detalles as $detalle) {
                DB::table('detalle_pedidos')->insert($detalle + ['pedido_id' => $pedidoId]);
            }
        }
    }
}
