## Arquitectura del proyecto

- Toda pagina debe estár en src/page/<name_of_domain>/page.tsx
- Toda pagina debe ser solo componente visual y tener su hook principal de logica de negocio/animacion/etc en ui/<name_of_domain>/hooks/use<name_of_domain>.ts
- Toda interface debe ir en un archivo interfaces.ts
- Todo tipo debe ir en un archivo type.ts
- Toda constante debe ir en un archivo constants.ts
- Toda servicio debe ir en src/page/api/<name_of_domain>/<version>/api.ts
  - Todo servicio debe tener su logica en una clase controller en src/mvvm/<name_of_domain>/<name_of_domain>Controller.ts
  - Todo servicio debe tener su adapter en una clase adapter en src/mvvm/<name_of_domain>/<name_of_domain>Adapter.ts
  - Todo servicio debe tener sus types e interfaces en src/mvvm/<name_of_domain>/domain.ts
  - Se debe evaluar si es necesario usar un patron builder, observer, factory y pedir el vobo del desarrollador
  - Todo lo de src/mvvm/\*_/_ serán unicamente clases
- Toda base de datos de firestore se registra en models/names.ts.
- Todo desarrollo que requiera una nueva base de datos debe hacerse desde firestore
