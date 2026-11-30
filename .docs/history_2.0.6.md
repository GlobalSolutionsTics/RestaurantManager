# RestaurantManager 2.0.6

Cambios de administración aprobados por el desarrollador.

## Órdenes

- El listado de órdenes y la pantalla del ticket usan el mismo estilo que el módulo de Platillos.
- El ticket se puede imprimir cuando la orden tiene un pago registrado. El importe final y su equivalente en letras aparecen después del desglose de pago.
- Para finalizar una orden, tanto la interfaz como la API validan que esté lista y tenga un pago registrado.
- Las órdenes finalizadas sin pago muestran el distintivo **Falta información de pago**. Los diálogos para finalizar y cancelar identifican la mesa o el pedido para llevar e incluyen los comensales, la cantidad de platillos y el monto.

## Navegación

- El menú de administración permanece visible a la izquierda durante el desplazamiento y usa botones redondeados e íconos de contorno. Conserva la paleta y las tipografías de la aplicación.
- El botón **?** de Contabilidad ocupa la zona de acciones del encabezado y se reubica en pantallas estrechas para evitar que tape el ícono de la sección.

## Verificación

- Jest reportó 109 pruebas aprobadas y 2 omitidas. Persisten 2 fallas en las expectativas del subtotal del ticket sin descuento.
