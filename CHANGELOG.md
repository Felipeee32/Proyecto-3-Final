# Changelog

## 1.0.0 - Entrega final

- Implementa autenticacion con registro, login, JWT y restablecimiento de password.
- Implementa CRUD de habitaciones y reservas.
- Agrega validacion de fechas: la salida debe ser posterior a la entrada.
- Evita solapamiento de reservas activas para la misma habitacion.
- Agrega consulta de disponibilidad por rango de fechas.
- Agrega panel de ocupacion, precios por noche y extras opcionales.
- GEN-12: evolucion de esquema AC. Se agrego `cleaning_status` a habitaciones para gestionar disponibilidad operativa y mostrarlo en API/UI.
