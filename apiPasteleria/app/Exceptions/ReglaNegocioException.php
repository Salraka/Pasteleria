<?php

namespace App\Exceptions;

use Exception;

/**
 * Se lanza dentro de una transacción cuando no se cumple una regla del negocio
 * (por ejemplo, no hay existencias suficientes). Al lanzarse, DB::transaction
 * deshace todos los cambios y el controlador responde con el mensaje y el código indicados.
 */
class ReglaNegocioException extends Exception
{
    public function __construct(string $message, public readonly int $status = 409)
    {
        parent::__construct($message);
    }
}
