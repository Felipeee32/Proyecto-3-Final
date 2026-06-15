# Informe hito 3 - Entrega final

## Resumen

El sistema permite registrar usuarios, iniciar sesion, restablecer password, administrar habitaciones, consultar disponibilidad, crear reservas y visualizar ocupacion del hotel.

## Decisiones tecnicas

- API REST con Express y respuestas JSON.
- Sequelize con migraciones versionadas.
- SQLite para ejecucion local rapida y PostgreSQL mediante `DATABASE_URL` para deploy.
- JWT en header `Authorization`.
- Cliente web estatico en `client/`, servido por el mismo backend.

## Reglas de negocio

- `checkOut` debe ser posterior a `checkIn`.
- No se permite solapar reservas activas de una misma habitacion.
- Una habitacion debe estar disponible y limpia para reservarse.
- El total considera noches, temporada alta y extras opcionales.

## Verificacion

- `npm test`: 3 pruebas pasadas.
- `npm run db:migrate`: migraciones aplicadas.
- `npm run db:seed`: usuario y habitaciones demo creadas.
- Prueba HTTP local: login, listado de habitaciones, disponibilidad, reserva valida y error 409 por solapamiento.
