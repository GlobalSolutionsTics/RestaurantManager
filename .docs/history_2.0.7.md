# RestaurantManager 2.0.7

Módulo de Gastos aprobado por el desarrollador.

## Gastos

- La pantalla `/admin/expenses` usa el estilo de Platillos y permite registrar, editar y eliminar gastos. Guarda cada registro en la colección `expense_records` de Firestore.
- Los gastos variables incluyen fecha, nombre y monto. La fecha inicial del formulario es el día actual.
- Los gastos fijos incluyen nómina y otros gastos con frecuencia mensual, quincenal o anual. La nómina del programa Jóvenes Construyendo el Futuro se registra con monto cero.
- La gráfica de pastel compara los gastos fijos y variables del día seleccionado. Los quincenales se contabilizan el día 15 y el último día de cada mes a partir de la fecha de inicio. Los mensuales y anuales se contabilizan en su fecha correspondiente, ajustada al último día si el mes es más corto.
- El botón **Guardar gasto** tiene estilos diferenciados y legibles para los estados disponible y deshabilitado.

## Contabilidad

- El reporte incorpora gastos fijos y variables del periodo consultado. La pantalla muestra sus importes y el detalle por fecha.
- El indicador **Total - Gastos** resta únicamente los gastos variables del total vendido.

## Verificación

- Pasaron las 24 pruebas focalizadas de Gastos y Contabilidad con Firestore simulado.
- La última ejecución de la suite completa registró dos fallas preexistentes en las expectativas del subtotal del ticket sin descuento.
