# Modernización de DexDecks

Plan elaborado el 4 de diciembre de 2026 sobre `e58fbb4`. El inventario y las pruebas ejecutadas están en [PROGRESS.md](PROGRESS.md). Las razones para elegir versiones y preservar comportamientos están en [DECISIONS.md](DECISIONS.md).

| Fase | Alcance | Estado |
| --- | --- | --- |
| 1. Angular | Actualizar framework, CLI, compilador y dependencias que impidan el salto. Conservar apariencia, consultas y rutas. | Completada y validada el 4 de diciembre de 2026. |
| 2. Tailwind | Migrar a CSS-first, asegurar detección de clases y compatibilidad de Flowbite. | Implementada en `0489358`. Producción y recorridos en Chrome verificados. El cierre queda pendiente de recuperar la prueba del visor y revisar la diferencia de color del modal. |
| 3. TCGdex | Reemplazar el acceso a datos, conservar el inglés y verificar equivalencias antes de implementar. | En curso. Catálogo, fichas, relacionados, precios, búsqueda avanzada y sugerencias usan TCGdex. Acceso exclusivo mediante TCGdex. Las fichas ausentes y las búsquedas no admitidas muestran avisos específicos. Pendiente la revisión final de equivalencias de detalle. |
| 4. Refactorizaciones | El usuario definirá los cambios. | Sin alcance aprobado. |

## Secuencia propuesta para la fase 1

La etiqueta estable del registro apunta a Angular **22.3.2** y CLI **22.3.0**. Las columnas de destino son parches estables observados, sujetos a reconfirmación al iniciar. Ejecutar cada fila por separado con **Node 22.22.3**, que tiene compatibilidad publicada con las cuatro generaciones. Angular 19 y 20 ya salieron de soporte. [Compatibilidad](https://angular.dev/reference/versions) · [Calendario de Angular](https://angular.dev/reference/releases) · [Registro del framework](https://registry.npmjs.org/@angular/core/latest) · [Registro del CLI](https://registry.npmjs.org/@angular/cli/latest)

| Etapa | Angular / CLI y build-angular | TypeScript compatible con el destino | Ajuste de terceros |
| --- | --- | --- | --- |
| Base | 19.0.4 / 19.0.5 | 5.6.3 instalado | Scroll y visor 19.0.0 |
| Preparar la rama 19 | 19.2.25 / 19.2.27 | ≥5.5 y <5.9 | Conservar scroll 19 y verificar la base antes del primer salto mayor |
| 19 → 20 | 20.3.36 / 20.3.43 | ≥5.8 y <6.0 | Scroll 20.0.0 |
| 20 → 21 | 21.2.27 / 21.2.31 | ≥5.9 y <6.0 | Scroll 21.0.0 |
| 21 → 22 | 22.3.2 / 22.3.0 | ≥6.0 y <6.1 | Scroll 22.0.0 y visor 22.1.0 |

1. Revisar el estado Git y preservar el trabajo del usuario. Reconfirmar etiquetas estables, rangos de Node y TypeScript y pares de cada paquete. Reproducir el lockfile con `npm ci` en un entorno limpio y ejecutar la línea base. Guardar capturas del mismo conjunto de cartas de prueba en escritorio y móvil antes del primer cambio.
2. Usar el CLI local. Para el parche de 19, ejecutar `npm exec -- ng update @angular/core@^19 @angular/cli@^19`. Para cada salto usar `npm exec -- ng update @angular/core@^20 @angular/cli@^20 ngx-infinite-scroll@^20`, después los tres paquetes en 21 y finalmente en 22, incluyendo `@pierresh/ngx-lightbox@22.1.0` en la resolución del último salto. Revisar qué versiones resuelve npm y los esquemas oficiales aplicados. Si el CLI detecta cambios locales propios de la etapa, identificarlos y proteger los ajenos antes de continuar. La autorización del trabajo excluye commits, pushes y despliegues. [Guía interactiva](https://angular.dev/update-guide) · [Referencia de ng update](https://angular.dev/cli/update)
3. En 20 revisar los cambios del builder y compilar las plantillas estrictas. En 21 verificar que el proveedor explícito de Zone.js y la coalescencia de eventos siguen activos. En 22 revisar la migración a `ChangeDetectionStrategy.Eager` que conserva la semántica de los componentes existentes, el backend Fetch, las expresiones con navegación opcional y la compilación bajo TypeScript 6. Revisar los cambios del CLI en `angular.json`, incluidos los targets de build y Karma. La deprecación de builders de DevKit en 22 merece seguimiento, manteniendo el comportamiento del target existente. [Zoneless](https://angular.dev/guide/zoneless) · [Migraciones del framework](https://github.com/angular/angular/blob/22.3.2/packages/core/schematics/migrations.json) · [Angular 22](https://blog.angular.dev/announcing-angular-v22-c52bb83a4664)
4. En el salto del visor comprobar los imports de `CardItemComponent`, opciones de `LightboxConfig`, apertura, cierre, desbloqueo del scroll, CSS global y carga de imágenes en el build publicado localmente. Seguir con Tailwind 3.4.17 y Flowbite 2.5.2. Consultar al usuario si preservar su integración exigiera anticipar la fase 2.
5. Después de **cada fila**, ejecutar las validaciones de abajo, revisar el diff y registrar paquetes, módulos, advertencias, recorridos y asuntos pendientes. Diagnosticar un salto fallido antes de comenzar el siguiente. Los esquemas requeridos y la compatibilidad tienen prioridad sobre cambios de estilo opcionales. [Guía de estilo](https://angular.dev/style-guide)
6. En el destino final repetir la instalación limpia y comparar con Angular 19. Revisar en Netlify, cuando se disponga de acceso de lectura, versión de Node, comando, directorio publicado y fallback SPA. Comprobar localmente el contenido de `dist/dex-decks/browser` y la recarga por URL directa. Comunicar los resultados y esperar autorización para la fase 2. [Angular en Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/angular/)

## Validaciones por versión

| Área | Acción | Evidencia de aceptación |
| --- | --- | --- |
| Dependencias | `ng version` local, `npm ls --all`, contrastar manifiesto, lock y paquetes instalados | Framework, compilador, CLI y terceros compatibles. Sin pares inválidos ni excepciones del resolvedor. |
| Tipado | `npm exec -- tsc -p tsconfig.app.json --noEmit` y `npm exec -- ngc -p tsconfig.app.json --noEmit` | TypeScript y plantillas estrictas pasan con las opciones de partida. |
| Producción | `npm run build -- --configuration production`. Servir el directorio generado con fallback SPA. | `index.html`, JS, CSS, imágenes y assets del visor cargan. Registrar tamaños y comparar las dos advertencias iniciales. Conservar los presupuestos. |
| Pruebas del repo | `npm test -- --watch=false --browsers=ChromeHeadless` y revisar si existe un target de lint | Documentar TS18003 mientras falten specs. Ejecutar y exigir el éxito de las suites disponibles. La cobertura funcional depende del recorrido en navegador. |
| Inicio y navegación | `/`, `/cards`, scroll al segundo lote, abrir una carta, volver, cargar un enlace directo y una ruta desconocida | Páginas de 12, orden y restauración comparables a la base, zoom abierto/cerrado, navegación y redirección correctas. Inspeccionar consola y solicitudes. |
| Búsqueda | Nombre, selección múltiple de tipo y energía, set, subtipo, rareza, artista, sugerencias, enlaces desde ficha, segunda búsqueda rápida y vuelta | Comparar `q`, sugerencias, cartas, paginación, estado vacío y restauración. Registrar por separado cualquier carrera que se reproduzca con Angular 19. |
| Ficha | Pokémon, Trainer y Energy con datos de prueba conocidos, con y sin precios. Interactuar con acordeones, relacionados, pestañas y visor. | Imágenes, energías, atributos, legalidad, ataques y mercados correctos. El modal y el visor se pueden cerrar y volver a abrir. |
| Red y presentación | Controlar respuestas exitosas, vacías, lentas, fallidas y fuera de orden. Repetir con la API real cuando responda. Comparar capturas a 390 y 1366 px y revisar un ancho intermedio. | Comportamiento atribuible al cliente, sin regresiones nuevas de carga o error. Comparar colores por tipo, layout, iconos, skeletons y controles Flowbite. |
| Cierre | Revisar `git status`, diff, documentación y resultados de cada etapa | Solo cambios explicados. Una validación indispensable pendiente o un fallo relevante mantiene abierta la fase. |

## Riesgos de las fases posteriores

- **Tailwind.** Revisar las once paletas de nueve tonos, los iconos de energía, el plugin de Flowbite, sus fuentes JS y la safelist de fondos y texto con variantes `hover` y `peer-checked`. Hay interpolaciones en HTML y cadenas construidas en TypeScript, incluso dentro de opciones de pestañas. El plugin instalado define modo oscuro por clase y la aplicación carece de selector propio de tema. Comparar estilos computados, foco, bordes, sombras, estados seleccionados y navegadores admitidos antes de retirar la configuración v3. La versión estable observada fue 4.3.5. [Guía de actualización de Tailwind](https://tailwindcss.com/docs/upgrade-guide)
- **TCGdex.** La cuadrícula actual pide cartas completas y usa tipo y supertipo para colorear cada botón. El listado de TCGdex entrega `CardBrief`. Antes de integrar el SDK, probar datos reales en inglés y elaborar una matriz para campos, filtros compuestos, autocompletado, facetas, paginación, IDs de enlaces compartidos, imágenes, set y serie, legalidad, variantes, monedas y precios. Medir solicitudes por página y por ficha, estudiar un modelo de resumen y un adaptador central. Llevar al usuario los casos parciales antes de modificar la experiencia. [CardBrief](https://tcgdex.dev/reference/card-brief) · [SDK TypeScript](https://tcgdex.dev/sdks/typescript) · [Filtros y paginación](https://tcgdex.dev/rest/filtering-sorting-pagination)
- **Refactorización.** Cambiar simultáneamente propietarios del estado, contratos y UI dificultaría localizar regresiones. Candidatos para evaluar cuando el usuario concrete la fase 4: límites entre búsqueda compartida y cartas, tipado de la paginación, ciclo de vida de widgets y cobertura de recorridos. Resolver antes únicamente lo que exija la fase autorizada.
