# RestaurantManager 2.0.2

Cambios de Contabilidad aprobados por el desarrollador.

## Reporte y detalle de la orden

- Finanzas incorpora el número de comensales y la división de cuenta guardados en la orden. El panel lateral **Detalle de la orden** muestra el pago normalizado, el número de comensales y, cuando hay una división, los platillos asignados y el importe de cada comensal.
- **Estadísticas del periodo** incluye **Comensales atendidos** y **Comensales promedio por mesa**. El promedio usa las órdenes de salón con un número de comensales registrado.
- Al abrir la pantalla o borrar ambas fechas, Contabilidad consulta el día actual en la zona horaria de Ciudad de México. Si se selecciona una sola fecha, **Ver periodo** consulta ese día.

## Verificación

- TypeScript pasó. Jest reportó 67 pruebas aprobadas y 2 omitidas.
- Las pruebas cubren la división guardada, el panel lateral, el promedio por mesa y la consulta automática del día actual. Quedó pendiente la revisión visual en navegador.
