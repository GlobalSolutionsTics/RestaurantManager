# RestaurantManager 2.0.8

Desarrollo aprobado por el desarrollador.

## Configuración

- La pantalla `/admin/configuration` usa el diseño visual del panel administrativo y permite guardar la dirección y el logo del negocio.
- El logo se carga como PNG, JPG o SVG, se convierte a base64 y se guarda en Firestore. La interfaz limita el archivo a 600 KB y el API valida el formato y la longitud.
- El modo oscuro se aplica al iniciar sesión, al navegar y al guardar la configuración. Se ajustó el contraste del menú, los iconos y las tablas.
- El servicio de configuración comprueba el estado HTTP de las respuestas y el API termina correctamente la operación PUT.

## Contabilidad

- La tabla de platillos vendidos agrupa por identificador, nombre y precio para que las unidades y el importe bruto correspondan al precio mostrado.
- El resumen del periodo incluye los importes por tarjeta de crédito, tarjeta de débito, efectivo y vales. Los pagos mixtos se distribuyen por método y el efectivo descuenta el cambio.
- Se reconoce `mdd` como nombre alternativo de `tdd` en pagos registrados.

## Verificación

- Se reprodujo la inconsistencia del importe bruto mediante una prueba de regresión.
- Pasaron 12 pruebas focalizadas de Contabilidad y el API financiero.
