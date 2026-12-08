# RestaurantManager 2.0.9

Desarrollo aprobado por el desarrollador.

## Integración continua

- Se agregó `.github/workflows/ci.yml` para ejecutar las pruebas en cada pull request.
- El workflow comprueba que la versión SemVer de `package.json` sea mayor que la versión de la rama base.
- Se actualizó la versión del proyecto y se sincronizó `package-lock.json`.

## Verificación

- Pasaron 124 pruebas; 3 quedaron omitidas.
- Se comprobó que la validación acepta una versión mayor y rechaza una versión sin cambios.
