# Registro de migración

## 5 de diciembre de 2026 · Búsqueda avanzada y sugerencias

La ruta `/search?q=…` conserva la sintaxis que producen el formulario y los enlaces de la ficha. Los siete filtros del formulario se traducen a consultas del SDK de TCGdex en inglés. El autocompletado de nombres, sets, subtipos y rarezas mantiene resultados y errores independientes por campo. El artista sigue admitiendo texto. Al volver de una ficha se recupera la búsqueda activa con las páginas cargadas.

| Funcionalidad | Comprobación y equivalencia |
| --- | --- |
| Nombre, set, artista y rareza | Prefijos en `name`, `set.name`, `illustrator` y `rarity`. Las selecciones múltiples de categoría y energía se agrupan por campo y se combinan con los demás filtros. |
| Subtipo | Se consultan los vocabularios de etapa, sufijo, tipo de entrenador y tipo de energía. Si un prefijo coincide en más de un campo, se unen páginas de resúmenes y se deduplican por ID. Se admiten los valores publicados por TCGdex. |
| Enlaces desde la ficha | La serie se resuelve a IDs de sets. Debilidades y resistencias usan rutas por posición en el array. Los enlaces de legalidad estándar y expandida usan el valor booleano del proveedor. |
| Validación | En Chrome, una consulta con los siete filtros devolvió los dos Pikachu esperados (`base1-58` y `base4-87` en la consulta de control). Se abrió una ficha y se volvió al resultado. Pasaron la carga de 24 resultados por scroll, el estado vacío y las búsquedas por serie, legalidad, debilidad, resistencia y prefijo de subtipo. El recorrido usó la API real a través de TCGdex. |
| Compilación y pruebas | Build de producción de 676,65 kB con los dos avisos previos, comprobaciones de tipos y 5 de 5 pruebas en Karma/Chrome. Se cubrieron respuestas tardías, reintentos, resultados solapados y restauración de la última búsqueda. |

**Compatibilidad.** Las fichas y las búsquedas solo consultan TCGdex. Los IDs sin ficha muestran un aviso. Un enlace con filtros no admitidos, como Unlimited, invita a elegir otros filtros. Estándar y expandido siguen disponibles. [Filtros y paginación](https://tcgdex.dev/rest/filtering-sorting-pagination) · [SDK de TypeScript](https://tcgdex.dev/sdks/typescript)

## 4 de diciembre de 2026 · Fase 3, catálogo y ficha

El catálogo en inglés solicita resúmenes por páginas de 12. La ficha usa el ID, carga el set para obtener serie y fecha, y consulta hasta seis relacionados por set y seis por nombre. El SDK comparte su caché entre esas lecturas. El catálogo conserva las páginas al volver y solo avanza de página tras una respuesta correcta.

| Funcionalidad | Resultado de este paso |
| --- | --- |
| Cuadrícula y zoom | El listado proporciona nombre, ID e imagen base opcional. Las vistas usan WebP en calidad baja y alta. Un botón gris claro con icono oscuro funciona para todos los tipos. Una carta sin miniatura conserva el nombre y la navegación a la ficha. |
| Detalle | Un adaptador traduce categoría, etapa, tipos, PS, ataques, habilidades, efectos, debilidades, resistencias, retirada y legalidad disponible. TCGdex informa de la evolución previa y de los formatos estándar y expandido. Queda por evaluar la equivalencia de evoluciones posteriores, reglas especiales y formato Unlimited. |
| Precios | Se leen las variantes disponibles de TCGPlayer en USD y los precios normales y foil de Cardmarket en EUR. Los valores ausentes se muestran con una raya y el enlace de producto aparece cuando hay un ID. La respuesta de la API contiene `pricing` aunque el SDK 2.9.0 aún omite su declaración. |
| Validación | Chrome recorrió el build de producción con respuestas reales. Dos solicitudes de listado devolvieron 24 cartas. Se verificaron el zoom sin petición de detalle, Aerodactyl con relacionados y ambos mercados, la restauración del catálogo y la navegación a Unown con ID `exu-%3F`. Un test de Karma comprueba solicitudes concurrentes, reintento de la misma página y final del listado. |

## 4 de diciembre de 2026 · Fase 3, instalación y primera consulta

Se instaló `@tcgdex/sdk@2.9.0` como dependencia de la aplicación. Una consulta real desde Node con `new TCGdex('en').card.list()`, sin filtros ni paginación explícita, devolvió **23.919 cartas** en 1,26 s. Todos los registros tenían nombre e ID y los 23.919 ID eran únicos. En 1.788 resúmenes faltaba la imagen. Entre los resultados estaba Aerodactyl (`base3-1`). [Listado de cartas](https://tcgdex.dev/rest/cards) · [Campos de CardBrief](https://tcgdex.dev/reference/card-brief)

## 4 de diciembre de 2026 · Verificación de la fase 2

La rama `chore/update-tailwind` ya contiene la migración en `0489358`. Se comparó con `9604f24`, el commit anterior con Angular 22 y Tailwind 3. El directorio `node_modules` de esta PC conservaba Tailwind 3.4.17. Se verificaron ambos commits en copias temporales independientes con sus respectivos lockfiles y Node 24.17.0, compatible con el CLI instalado.

| Verificación | Resultado |
| --- | --- |
| Versiones e integración | Tailwind 3.4.17 → 4.3.5, Flowbite 2.5.2 → 3.1.2. El lockfile instala `@tailwindcss/postcss@4.3.5` y `postcss@8.5.34`. La etiqueta `latest` de npm confirmó Tailwind 4.3.5. La configuración está en `.postcssrc.json` y `src/styles.css`. |
| Tema y fuentes | Los 99 valores hexadecimales de las once paletas coinciden con la configuración anterior. El CSS de producción contiene los 264 selectores esperados de fondo y texto en cuatro tonos, con variantes normal, hover y peer-checked. Se revisaron las interpolaciones de las plantillas y las clases construidas desde TypeScript para los enlaces y las pestañas. |
| Instalación y compilación | Pasaron `npm ci`, `npm ls --all`, `tsc -p tsconfig.app.json --noEmit`, `ngc -p tsconfig.app.json --noEmit` y la compilación de producción. El CSS pasó de 396,83 a 77,90 kB y el paquete inicial de 985,02 a 666,23 kB. Ambas versiones avisan del umbral de 500 kB y de `file-saver` en CommonJS. |
| Navegación e interacciones | Chrome headless ejecutó ambos builds con las mismas respuestas controladas y once tipos de carta. Se comprobó la aparición del skeleton, el catálogo a 390, 800 y 1366 px (2, 3 y 4 columnas), la apertura y cierre del zoom y del modal, el color del filtro Fire seleccionado, las sugerencias del dropdown, el acordeón de ataques y la pestaña de mercado. Los recorridos terminaron sin excepciones JavaScript no capturadas. |
| Comparación visual | Cinco de seis capturas coincidieron píxel a píxel entre versiones: los tres anchos del catálogo, la ficha y el mercado. En el modal se observó una variación leve de color, principalmente en el fondo superpuesto. En la primera comparación, 390.462 de los 390.759 píxeles distintos variaron como máximo una unidad por canal. La interacción funcionó en ambas versiones. |
| Suite del repositorio | `npm test -- --watch=false --browsers=ChromeHeadless` y `tsc -p tsconfig.spec.json --noEmit` fallan con TS18003. El archivo `cards.component.spec.ts` mencionado en el registro de fase 1 está ausente tanto en `9604f24` como en `0489358`. No hay target de lint. |

**Pendiente para el cierre.** Recuperar de la PC de trabajo la prueba del visor o reconstruirla y ejecutar Karma. Revisar la pequeña diferencia del modal si se requiere igualdad de capturas. La prueba visual utilizó datos controlados en Chrome. Los mínimos publicados por Tailwind 4 son Safari 16.4, Chrome 111 y Firefox 128. [Guía de actualización](https://tailwindcss.com/docs/upgrade-guide) · [Registro npm](https://registry.npmjs.org/tailwindcss/latest)

## 4 de diciembre de 2026 · Fase 1 completada

Node 22.22.3 y npm 10.9.8. Se reconfirmaron las etiquetas estables, se reprodujo el lockfile de partida con `npm ci` y se ejecutaron los esquemas de Angular con `ng update`. El árbol ya contenía los documentos del diagnóstico. Se usó `--allow-dirty` para conservar el trabajo entre saltos y se revisaron sus cambios con Git.

| Angular | CLI | TypeScript | Build inicial | Validación |
| --- | --- | --- | --- | --- |
| 19.0.4 | 19.0.5 | 5.6.3 | 950,80 kB | Instalación limpia, árbol npm, TypeScript, plantillas y producción correctos. Chrome completó el recorrido de control. Karma reprodujo TS18003 por falta de specs. |
| 19.2.25 | 19.2.27 | 5.6.3 | 948,43 kB | Mismas validaciones y resultado de Karma. Las cinco capturas coincidieron píxel a píxel con 19.0.4. El esquema de servidor carecía de archivos aplicables a esta SPA. |
| 20.3.36 | 20.3.43 | 5.9.3 | 959,03 kB | Scroll 20.0.0. Árbol npm, tipos, plantillas, build y navegador correctos. Se reprodujo el fallo previo de Karma. Cinco capturas idénticas al repetir la medición del modal. El CLI añadió las convenciones previas de nombres de generadores a `angular.json`. |
| 21.2.27 | 21.2.31 | 5.9.3 | 966,66 kB | Scroll 21.0.0. Mismos resultados de compilación, npm, tipos, Karma y navegador. Cinco capturas idénticas a las de partida. Los esquemas de Angular 21 no necesitaron editar fuentes. |
| **22.3.2** | **22.3.0** | **6.0.3** | **985,02 kB** | Instalación limpia, árbol npm, tipos de app y specs, compilador Angular, producción, Karma y recorridos en Chrome correctos. Cinco capturas idénticas a 19.0.4. `ng serve` arranca con el nuevo builder. |

El recorrido usa Chrome contra el build de producción, con respuestas HTTP controladas. Comprueba skeleton en una respuesta lenta, catálogo y búsqueda de dos páginas, restauración al volver, apertura y cierre del zoom, autocompletado de nombre, filtros combinados de supertipo, energía, set, subtipo, rareza y artista, ficha por URL, acordeón, relacionados, TCGPlayer, Cardmarket, mercados ausentes en Trainer y Energy, búsqueda desde la ficha, ruta desconocida, estado vacío y error de red. Las cinco capturas de referencia corresponden al catálogo en escritorio y móvil, modal, ficha y mercado. La cuadrícula se comprobó también a un ancho intermedio de 800 px.

### Resultado final y límites

- **Desarrollo.** El esquema oficial `ng update @angular/cli --name use-application-builder` migró los cuatro targets en `angular.json` y sustituyó DevKit por la dependencia directa `@angular/build@22.3.0`. Se arrancó el CLI local con `ng serve --host 127.0.0.1 --port 0`. Llegó al modo watch sin la advertencia de Webpack. Chrome cargó el catálogo, abrió y cerró el zoom y navegó directamente a la ficha usando ese servidor. Se detuvo la instancia de verificación al terminar.
- **Dependencias.** Framework y compiler-cli 22.3.2, CLI y build 22.3.0, TypeScript 6.0.3, scroll 22.0.0 y visor 22.1.0. npm resolvió RxJS 7.8.2 y tslib 2.9.1 dentro de los rangos iniciales. El CLI añadió `istanbul-lib-instrument@6.0.3` para Karma. Zone.js 0.15.0, Tailwind 3.4.17, Flowbite 2.5.2 y Ng Icons 30.1.0 siguen instalados. Se contrastó cada dependencia directa con el lockfile.
- **Componentes y configuración.** Los 27 componentes recibieron `ChangeDetectionStrategy.Eager` del esquema oficial. Se conservó la coalescencia de Zone.js y se simplificó el proveedor HTTP al convertirse Fetch en el backend predeterminado. Las dos supresiones de diagnósticos generadas por el esquema se retiraron y pasaron las verificaciones estrictas. El README y `.nvmrc` indican cómo reproducir el entorno.
- **Prueba permanente.** Se añadió `src/app/card/pages/cards/cards.component.spec.ts` para el cambio de visor y de builder de Karma. La prueba pulsa el botón de zoom de una carta del catálogo, comprueba la imagen grande, la navegación y el bloqueo del scroll, cierra el visor y verifica que se retira del DOM y libera el scroll. Karma/Jasmine en ChromeHeadless ejecutó **1 de 1** correctamente. El repo sigue sin target de lint.
- **Producción.** El artefacto publicable está en `dist/dex-decks/browser`. La transferencia estimada pasó de 174,10 a 182,40 kB. Persisten los avisos por presupuesto inicial de 500 kB y CommonJS de `file-saver`. El build de 985,02 kB queda por debajo del máximo configurado de 1 MB. npm también avisa de las deprecaciones de `@angular/animations`, `@angular/platform-browser-dynamic` y algunas dependencias transitivas al instalar.
- **Proveedor y concurrencia.** La consulta real al listado recibió HTTP 502 en esta fase, tras el HTTP 403 del diagnóstico. El catálogo vivo y las imágenes externas quedan sin certificar. En una prueba controlada con dos búsquedas consecutivas, ambas versiones mostraron primero la carta nueva y luego añadieron la de la respuesta atrasada. Tratar esa carrera en la fase 3.
- **Netlify.** Se revisó el directorio de salida, el acceso directo a rutas, el pin de Node y el procedimiento de instalación. El panel privado y una publicación del artefacto final quedaron fuera de la comprobación. El siguiente paso requiere autorización para planificar e iniciar la fase 2.

## 4 de diciembre de 2026 · Diagnóstico inicial

Rama `main`, revisión `e58fbb4`, árbol limpio al iniciar. Se revisaron README, manifiesto y lockfile, configuración del workspace, fuentes, plantillas, estilos, activos públicos y configuración de VS Code. Se aplicaron las instrucciones de AGENTS.md facilitadas por el usuario. El README era la única documentación Markdown versionada. Esta entrega incorpora los tres documentos de `docs/migration/`. En el momento del diagnóstico seguían instaladas las versiones iniciales y las cuatro fases estaban pendientes. [Plan y criterios de aceptación](PLAN.md) · [Decisiones técnicas](DECISIONS.md)

### Producto y arquitectura

DexDecks es una SPA en inglés para descubrir y consultar cartas de Pokémon TCG. La navegación comienza en el catálogo y continúa hacia búsquedas y fichas enlazables. No hay servidor propio, cuentas, base de datos ni gestión de mazos implementada.

| Área | Responsabilidad y contratos actuales |
| --- | --- |
| Arranque y rutas | `src/main.ts` usa `bootstrapApplication`. `app.config.ts` registra Router, Zone.js con coalescencia y HTTP con Fetch. El componente raíz monta navbar, modal de búsqueda y outlet, e inicializa Flowbite. Las rutas cargan directamente los componentes de catálogo (`/`, `/cards`), ficha (`/card/:id`) y búsqueda (`/search?q=…`). El comodín vuelve al inicio. |
| Feature `card/` | Tres páginas coordinan las rutas y los servicios. Componentes de lista, tarjeta y ficha consumen inputs de señales. Las factorías transforman una carta en filas de detalle, secciones de combate y consultas de relacionados. Los skeletons cubren lista, ficha y relacionados. |
| `shared/` | Navbar, icono de energía, error con recarga, modal, formulario, filtros y estado vacío. Contiene catálogos locales de los 11 tipos de energía y los tres supertipos, tipos del formulario y servicio de paginación. Los filtros compartidos importan modelos y servicio de `card/`, mientras la feature importa `shared/`. |
| Estado | `CardService` y `PaginationService` son singleton de raíz. Signals guardan catálogo, ficha, resultados por clave (`general`, `set`, `similar`), opciones de filtro, carga y error. Las páginas escriben directamente en algunas señales. `computed` deriva datos y clases. Al salir, se guarda página y resultado en memoria para `feed` y `search`, incluida la consulta de búsqueda. Recargar el documento pierde ese estado. |
| Comunicación | `input.required()` para datos padre-hijo. Reactive Forms con FormGroup, FormArray y un ControlValueAccessor. El formulario padre consulta filtros por ViewChild/ViewChildren para componer la URL. Hay eventos de plantilla, eventos de la directiva de scroll y suscripciones de ruta. Flowbite usa atributos HTML, referencias al DOM y widgets inicializados tras renderizar la vista. |
| RxJS y proveedor | El servicio se suscribe internamente a HTTP y escribe en señales. `catchError` convierte el fallo en `null` y actualiza estado. El autocompletado usa `debounceTime(300)` y `distinctUntilChanged`. La página de búsqueda compara parámetros con `startWith` y `pairwise`. |
| Convenciones | 27 componentes, bootstrap standalone, imports por componente, `inject`, plantillas y archivos de estilo por componente, selectores `app-*`, alias `@card/*` y `@shared/*`, control de flujo `@if` y `@for`. TypeScript estricto, plantillas estrictas, resolución `bundler`, objetivo ES2022 y `skipLibCheck` ya activo. |

**Catálogo y búsqueda.** El catálogo acumula páginas de 12 con scroll infinito. El formulario combina prefijos de nombre, supertipo y energía con condiciones OR, además de set, subtipo, rareza y artista. Nombre y set tienen sugerencias remotas. Subtipo y rareza consultan catálogos para filtrarlos en el cliente. Artista admite texto. El mismo lenguaje de consulta aparece en las URLs compartibles y los enlaces desde la ficha.

**Ficha.** Incluye zoom, evolución, set y serie, fecha, artista, rareza, puntos de salud, tipo, debilidad, resistencia, retirada, número y legalidad según los datos recibidos. Muestra acordeones de ataques, habilidades y reglas. Lanza dos consultas de hasta seis cartas, por set y por nombre. Los datos opcionales de TCGPlayer y Cardmarket se presentan por variante con precios en dólares o euros y enlaces al mercado. La interfaz `Card` del proveedor llega directamente a páginas, componentes, factorías y utilidades. Set y serie se consultan como contexto de las cartas y filtros.

**Estilos y publicación.** Tailwind escanea HTML/TS de `src` y JS de Flowbite. `theme.extend.colors` define once paletas. La safelist cubre `bg` y `text` en 100, 200, 700 y 800. `src/styles.css` registra las imágenes locales de energía. `angular.json` incluye la hoja del visor y copia `public/`. El builder `application` genera una SPA estática con hashes. El README enlaza Netlify. El repo carece de `netlify.toml`, `_redirects`, pin de Node y pipeline de publicación versionado. Las imágenes de `images/` son capturas de referencia del README.

### Versiones de partida

Versiones contrastadas entre `package-lock.json`, paquetes instalados y CLI local. Los 28 paquetes directos coinciden con el lockfile.

| Componente | Versión |
| --- | --- |
| Angular core, common, compiler, compiler-cli, forms, router, animations, platform-browser y platform-browser-dynamic | 19.0.4 |
| CLI, DevKit build-angular, builder interno @angular/build | 19.0.5 |
| Node / npm activos en la shell | 24.18.0 / 11.16.0 |
| Node / npm usados para validar Angular 19 | 22.22.3 / 10.9.8 |
| TypeScript / RxJS / Zone.js / tslib | 5.6.3 / 7.8.0 / 0.15.0 / 2.8.1 |
| Tailwind CSS / Flowbite | 3.4.17 / 2.5.2 |
| PostCSS / Autoprefixer instalados transitivamente | 8.4.49 / 10.4.20 |
| @ng-icons/core y @ng-icons/bootstrap-icons | 30.1.0 |
| ngx-infinite-scroll / @pierresh/ngx-lightbox | 19.0.0 / 19.0.0 |
| Karma / Jasmine core / tipos Jasmine | 6.4.4 / 5.4.0 / 5.1.5 |
| karma-chrome-launcher / karma-coverage / karma-jasmine / karma-jasmine-html-reporter | 3.2.0 / 2.2.1 / 5.1.0 / 2.1.0 |

### Línea base ejecutada

| Comprobación | Resultado observado |
| --- | --- |
| CLI local y árbol de dependencias | `ng version` bajo Node 22.22.3. `npm ls --depth=0` correcto. El informe completo de npm no declaró problemas. Se utilizó el árbol instalado. La instalación limpia queda para el inicio de la fase 1. |
| TypeScript y Angular compiler | `tsc -p tsconfig.app.json --noEmit` y `ngc -p tsconfig.app.json --noEmit` terminaron con código 0. |
| Compilación de producción | `npm run build -- --configuration production` con salida temporal en `/tmp`. Finalizó correctamente. Total inicial 950.80 kB, transferencia estimada 174.10 kB. JS principal 519.43 kB, estilos 396.84 kB, polyfills 34.52 kB. Se generó `browser/index.html`, assets y media. |
| Advertencias previas | Tamaño inicial por encima del aviso configurado de 500 kB, por debajo del error de 1 MB. CommonJS en `file-saver`, arrastrado por `ngx-filesaver` a través del visor. |
| Tests y lint | `tsc -p tsconfig.spec.json --noEmit` y `npm test -- --watch=false --browsers=ChromeHeadless` fallaron con TS18003. No hay specs ni declaraciones en los patrones del target. El runner no llegó a ejecutar pruebas. No existe target ni script de lint o e2e. |
| Chrome sobre el build local | Respuestas v2 controladas. Catálogo en 4 columnas a 1366 px y 2 a 390 px, apertura del modal, apertura del zoom, ficha por URL, dos grupos de relacionados, pestaña Market con TCGPlayer, búsqueda vacía y error de catálogo ante HTTP 403. Cero excepciones JS no capturadas observadas en esos recorridos. |
| Alcance de navegador | Una carta de prueba con imagen local permitió aislar el cliente. Quedan por reproducir una página adicional con scroll real, autocompletado, combinaciones de filtros, historial, Cardmarket, teclado y comparación de capturas por tipo. Los tamaños de cuadrícula son medidas del DOM. |
| Proveedor real | La prueba del catálogo recibió HTTP 403 desde el entorno de comprobación. Quedaron sin verificar catálogo vivo, imágenes remotas y valores de mercado reales. La respuesta por sí sola no identifica la causa ni el estado global del servicio. |
| Demo pública | Netlify respondió HTTP 200 con HTML que contiene `app-root` en `/`, `/card/base1-4` y `/search?q=name%3Apikachu`. No se inspeccionaron el panel privado, el commit publicado ni las variables remotas. |

### Fortalezas y riesgos preexistentes

La separación entre páginas y componentes, las factorías de detalle, la centralización del transporte HTTP y el tipado estricto ofrecen puntos concretos para validar la migración. Los siguientes comportamientos se identificaron por lectura de código y requieren casos de regresión donde corresponda.

- Catálogo, ficha, sugerencias y relacionados comparten indicadores de carga y error. Una respuesta puede marcar el final de otra operación. El retardo de 300 ms limita las sugerencias, pero las solicitudes anteriores siguen pudiendo escribir en el mismo resultado.
- La paginación incrementa la página antes de recibirla y concatena sin comprobar fin, duplicados ni respuesta fuera de orden. La restauración conserva el array y el número, sin persistencia del scroll físico. Al destruir relacionados se reemplaza el diccionario completo en cada iteración, con riesgo de perder resultados de otra clave.
- El almacén de sugerencias se comparte entre campos. El filtro local sobrescribe su propia lista, y la llamada sin parámetro construye `q=undefined`. La plantilla de búsqueda accede directamente a `general.length` y permite que fallo y vacío coincidan. El formulario vacío puede construir una consulta de espacios.
- `Pagination.result` es `any[]` y el guard de precios recibe `any`. `getColor` presupone que todo Pokémon tiene al menos un tipo. Las factorías acceden a set y legalidades. El contrato de listado actual tiene consecuencias visuales si el siguiente proveedor entrega menos campos.
- Flowbite crea instancias de dropdown al mostrar u ocultar, y hay callbacks y consultas de DOM con supuestos sobre hijos y orden de renderizado. Verificar interacciones repetidas y navegación. Las plantillas usan colores interpolados que dependen de la generación explícita de CSS.
