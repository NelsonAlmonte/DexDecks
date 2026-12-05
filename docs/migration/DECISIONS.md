# Decisiones técnicas

Decisiones del plan del 4 de diciembre de 2026 y ajustes introducidos al ejecutarlo. Las versiones finales y sus resultados están en [PROGRESS.md](PROGRESS.md).

| Decisión propuesta | Evidencia y consecuencia |
| --- | --- |
| Usar Node 22.22.3 como runtime común | Ya está instalado mediante nvm y sus rangos cubren Angular 19.0, 19.2, 20.3, 21.2 y 22.3. Node 24.18.0 es el predeterminado de la shell y queda fuera de la matriz de Angular 19. Registrar o fijar el runtime del build al ejecutar la fase. |
| Separar framework y CLI al identificar versiones | npm publica Angular core 22.3.2 y CLI/build-angular 22.3.0 como estables. Actualizar la familia del framework y el compilador conjuntamente, y la familia CLI/DevKit con sus propios parches. |
| Actualizar el scroll en la misma operación que Angular | Cada distribución de ngx-infinite-scroll 19, 20, 21 y 22 declara como pares core y common de su propia versión mayor. Las cuatro ramas cuentan con una publicación estable. Mantener la directiva y revisar sus eventos en el catálogo y la búsqueda. |
| Planificar el cambio del visor al entrar en 22 | La versión instalada importa ComponentFactoryResolver. Las distribuciones de Angular 20 y 21 aún contienen el símbolo. Angular 22 lo retira. El visor 20.0.0 también lo utiliza. El paquete 22.1.0 declara Angular 22, usa createComponent, incluye lightbox.css y actualiza ngx-filesaver a 22.0.0. Validar la integración real con el paquete y el CSS tal como los consume la aplicación. |
| Conservar las dependencias que admiten el destino | RxJS 7.8.0 y Zone.js 0.15.0 satisfacen los rangos consultados. @ng-icons/core 30.1.0 declara Angular ≥18 y RxJS compatible. La colección de iconos y Flowbite no declaran pares Angular. La compatibilidad funcional de estos paquetes sigue requiriendo pruebas. |
| Mantener Tailwind 3 durante Angular | Los builders de destino 20.3, 21.2 y 22.3 admiten Tailwind 3. Evitar una segunda causa de diferencias visuales durante la fase 1. Reservar la configuración CSS-first y la integración de Flowbite correspondiente para la fase 2. |
| Preservar la detección de cambios y Fetch | El arranque declara Zone.js, coalescencia y withFetch. En 21 zoneless es el valor por defecto para aplicaciones sin configuración explícita. En 22 la migración puede añadir Eager y Fetch pasa a ser el backend predeterminado. Aceptar adaptaciones que conserven esos contratos y revisar sus efectos en controles, scroll y widgets. |
| Comparar cliente y proveedor de forma independiente | La consulta real recibió HTTP 403. Usar las mismas respuestas controladas en cada versión para identificar regresiones de UI y repetir también las comprobaciones con datos reales cuando se pueda acceder. Las pruebas controladas no certifican el proveedor. |
| Limitar la fase 1 al trabajo autorizado | Ejecutar los esquemas oficiales y revisar sus diffs. Mantener arquitectura por features, modo estricto, presupuestos, formularios y UI. Si un conflicto exige ampliar alcance, documentar evidencia y consultar antes de cambiarlo. |

Las skills `angular-developer` (metadatos Google LLC, versión 1.0) y `personal-development-standards` están instaladas. Se consultaron sus guías de migraciones, arquitectura, flujo y verificación. El CLI 19 local, nvm, npm, TypeScript, compilador Angular, Git y Chrome headless están disponibles. La sesión no expone Angular MCP. Puede valorarse cuando se ejecute una CLI compatible. La migración oficial se ejecuta con `ng update`. [Skills oficiales](https://github.com/angular/skills) · [Agent Skills](https://angular.dev/ai/agent-skills) · [MCP de Angular](https://angular.dev/ai/mcp)

Las versiones y pares se consultaron en los metadatos de npm y, para el visor, en los paquetes distribuidos. [Core](https://registry.npmjs.org/@angular/core/latest) · [CLI](https://registry.npmjs.org/@angular/cli/latest) · [Builder](https://registry.npmjs.org/@angular-devkit/build-angular/22.3.0) · [Scroll](https://registry.npmjs.org/ngx-infinite-scroll/22.0.0) · [Visor](https://registry.npmjs.org/@pierresh/ngx-lightbox/22.1.0) · [Compatibilidad oficial](https://angular.dev/reference/versions) · [Fetch](https://angular.dev/api/common/http/withFetch)

## Decisiones de la fase 3

- El catálogo consume un resumen interno con ID, nombre e imágenes opcionales. El botón de zoom usa el mismo gris claro en todas las cartas. El tipo de energía conserva su función en la ficha.
- Para el listado paginado se usa `fetchWithQuery` del SDK. En la versión 2.9.0, `card.list()` convierte una respuesta HTTP 4xx en una lista vacía. El método de nivel inferior permite distinguir ese fallo de una página vacía válida y reintentar.
- Se codifica el ID como un segmento de URL al consultar la ficha. Se comprobó en el proveedor que el ID literal `exu-%3F` necesita transmitirse como `exu-%253F`.

## Decisiones durante la ejecución

- **Builders.** El aviso reproducido por el usuario provenía del nombre del target de desarrollo en `angular.json`. El esquema oficial migró desarrollo, producción, extracción i18n y Karma al paquete `@angular/build`. La configuración previa del builder `application` permitió conservar opciones, assets, estilos, presupuestos y directorio de salida. [Migración oficial del sistema de compilación](https://angular.dev/tools/cli/build-system-migration)
- **Comprobación del visor.** El cambio de paquete y la creación dinámica de su vista justificaron una prueba de regresión con el visor real y HTTP simulado. Ejecutarla también valida el nuevo target de Karma con la suite del proyecto.
- **Compilador.** Se conservaron los diagnósticos de coalescencia nula y navegación opcional que el esquema desactivaba por compatibilidad. El compilador de Angular 22 aceptó las plantillas con ambos activos.
- **Runtime.** Se fijó Node 22.22.3 en `.nvmrc` para reproducir las versiones utilizadas durante todos los saltos y proporcionar a Netlify el mismo runtime de compilación. [Dependencias de build en Netlify](https://docs.netlify.com/build/configure-builds/manage-dependencies/)
