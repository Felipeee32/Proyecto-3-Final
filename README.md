# Reserva de Hotel

Sistema web full-stack para administrar habitaciones y reservas de hotel.

## Stack

- Node.js + Express
- Sequelize
- SQLite local por defecto y PostgreSQL listo mediante `DATABASE_URL`
- JWT para autenticacion
- Cliente web en `client/` consumiendo la API real

## Ejecucion local

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm start
```

Abrir `http://localhost:3000`.

Usuario de prueba:

- Email: `admin@hotel.test`
- Password: `Admin1234`

## Variables de entorno

```env
DATABASE_URL=sqlite:./database.sqlite
JWT_SECRET=cambiar_por_un_secreto_largo_y_seguro
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000
```

Para Railway/PostgreSQL usar una URL como:

```env
DATABASE_URL=postgresql://usuario:password@host:5432/db?sslmode=require
```

## Scripts

- `npm run db:migrate`: ejecuta migraciones versionadas.
- `npm run db:seed`: crea usuario y habitaciones demo.
- `npm start`: inicia API y cliente web.
- `npm test`: valida reglas de fechas, solapamiento y calculo de total.

## Endpoints principales

Prefijo: `/api/v1`

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /rooms`
- `POST /rooms`
- `GET /rooms/:id`
- `PUT /rooms/:id`
- `DELETE /rooms/:id`
- `GET /reservations`
- `POST /reservations`
- `GET /reservations/:id`
- `PUT /reservations/:id`
- `DELETE /reservations/:id`
- `GET /availability?checkIn=2026-07-01&checkOut=2026-07-04&guests=2`
- `GET /reports/dashboard`

Las rutas de dominio requieren `Authorization: Bearer <token>`.

## Requisitos cubiertos

- GEN-01: estructura, README y scripts ejecutables.
- GEN-02: `.env.example` sin secretos reales.
- GEN-03: conexion BD y migraciones Sequelize.
- GEN-04: registro de usuario en API y web.
- GEN-05: login JWT en API y web.
- GEN-06: middleware de autenticacion en rutas protegidas.
- GEN-07: restablecimiento de password con token de desarrollo.
- GEN-08: errores JSON centralizados.
- GEN-09: CRUD REST y pantallas web para habitaciones y reservas.
- GEN-10: validaciones de entrada y codigos HTTP 400, 401, 404, 409, 422.
- GEN-11: coleccion Postman en `postman/ReservaHotel.postman_collection.json`.
- GEN-12: migracion AC `004-add-cleaning-status-to-rooms.js`.
- GEN-13: preparado para deploy con `DATABASE_URL`, `PORT` y `CORS_ORIGIN`.

## Requisitos de dominio

- rq-01: entidad principal `Room`.
- rq-02: entidad secundaria `Reservation`.
- rq-03: CRUD de habitaciones.
- rq-04: CRUD de reservas.
- rq-05: `check_out` posterior a `check_in`, error 422.
- rq-06: sin solapamiento activo por habitacion, error 409.
- rq-07: disponibilidad por rango y capacidad.
- rq-08: panel de habitaciones y ocupacion.
- rq-09: flujo para crear reserva validando fechas.
- rq-10: precio por noche, temporada alta y extras opcionales.

## Deploy

1. Crear servicio PostgreSQL en Railway.
2. Configurar `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGIN` y `PUBLIC_APP_URL`.
3. Ejecutar `npm run db:migrate` y `npm run db:seed`.
4. Desplegar el servicio Node. El mismo servidor publica la API y el cliente web.

Completar aqui las URLs finales:

- API: pendiente
- Frontend: pendiente
