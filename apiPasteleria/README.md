# apiPasteleria · API REST de Dulce Encanto

API con Laravel 13 y MySQL/MariaDB para administrar promociones, clientes, categorías, productos, pedidos y ventas.

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve            # http://127.0.0.1:8000/api
```

La guía completa (requisitos, endpoints, diagrama entidad-relación, reglas de negocio y pruebas) está en `../README.md`.
