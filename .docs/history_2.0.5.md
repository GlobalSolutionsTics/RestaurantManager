# RestaurantManager 2.0.5

Tour de Contabilidad aprobado por el desarrollador.

## Tour de Contabilidad

- El tour de `/admin/contability` se abre automáticamente y explica el filtro por periodo, las estadísticas, el listado de órdenes y los recuadros de ventas por día, mesero, hora y platillo.
- El último paso muestra una orden de ejemplo con la mesa, los comensales, los platillos, la división de la cuenta y el pago. El detalle se puede desplazar y el botón **Finalizar tour** queda visible debajo.
- Al finalizar, se guarda una cookie durante un año para evitar la apertura automática. El botón **?** del encabezado permite volver al primer paso en cualquier momento.

## Verificación

- TypeScript pasó. Jest reportó 69 pruebas aprobadas y 2 omitidas.
- Las pruebas recorren los pasos y comprueban que el botón de finalización queda fuera del área desplazable, que se guarda la cookie y que el tour puede reiniciarse desde el encabezado. Quedó pendiente la revisión visual en navegador.
