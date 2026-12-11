# Conecta — Más allá de las palabras

**Juega. Comparte. Conecta.** Una baraja digital para practicar comunicación, empatía, creatividad, trabajo en equipo, liderazgo e inteligencia emocional con actividades presenciales. La participación es voluntaria. El grupo puede adaptar una actividad, usar una situación inventada o saltar una carta.

## Instalación y ejecución

Requisitos: Node.js 20.19 o posterior dentro de la rama 20, o Node.js 22.12 o posterior, y npm. La versión de referencia para el proyecto es Node.js 24.

```bash
npm ci
npm run dev
```

Abre la URL local que imprime Vite. Para comprobar la interfaz desde un teléfono en la misma red, usa `npm run dev -- --host` y abre la URL de red que imprime Vite.

## Cómo se juega

1. En un dispositivo compartido, añade entre 2 y 10 nombres o apodos únicos. El orden en la lista define el turno.
2. Selecciona modalidades y habilidades. El mazo usa la intersección de ambos filtros. Elige la cantidad entre las opciones disponibles y revisa la duración orientativa.
3. Lean una carta por turno. En una actividad grupal, la persona de turno guía. El temporizador se activa manualmente. Al llegar a cero, muestra «Tiempo terminado» y, si el navegador habilitó el audio, emite un aviso breve. El grupo puede seguir conversando. Completar o saltar una carta pasa al siguiente turno.
4. Terminen al agotar el mazo o abran el resumen antes. El resumen cuenta actividades completadas, saltadas y pendientes. Pueden conversar a partir de las preguntas de reflexión y dejar una nota grupal opcional.

Los datos se almacenan en el navegador. Desde resultados se pueden borrar los datos de Conecta. El juego sigue disponible en memoria si se bloquea el almacenamiento.

## Pruebas y compilación

| Comando | Tarea |
| --- | --- |
| `npm test` | Ejecuta las pruebas de Vitest y React Testing Library. |
| `npm run test:watch` | Repite las pruebas mientras se editan archivos. |
| `npm run typecheck` | Revisa los tipos de TypeScript en modo estricto. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run build` | Verifica los tipos y genera la salida estática en `dist/`. |
| `npm run build:pages` | Compila para el sitio de GitHub Pages bajo `/CONECTA/`. |
| `npm run preview` | Sirve localmente la compilación para revisarla. |

## Arquitectura

- `cartas.json` es la fuente única de las 30 cartas. `src/data/` expone el mazo y los catálogos tipados.
- `src/features/game/` reúne el motor, el reloj basado en fecha límite, el reducer de React y la validación de la persistencia versionada en `conecta:v1`.
- `src/app/` y `src/pages/` definen las cuatro rutas de React Router. `src/components/` comparte controles e identidad. Tailwind CSS y `src/styles.css` definen el sistema visual. Motion anima el cambio de carta respetando la preferencia de movimiento reducido.
- `src/tests/` contiene las pruebas de integración. Las pruebas unitarias están junto al motor.

### Decisiones del MVP

- Una configuración nueva trae dos campos vacíos y seis cartas seleccionadas. Si cambian los filtros, se conserva la cantidad cuando es válida. De lo contrario, se elige la mayor opción que no supere la cantidad anterior o la mínima disponible.
- Se conserva el borrador de configuración. Al repetir desde resultados se precargan nombres y filtros. El resumen anterior sigue accesible hasta iniciar otra partida o borrar los datos.
- El reloj en marcha conserva su fecha límite al salir de la ruta o recargar. El tiempo estimado de configuración se calcula con el promedio de la baraja filtrada.
- Los botones de acción quedan al final de su sección para que las instrucciones, el reloj y los campos sigan visibles en pantallas cortas.

## GitHub Pages

1. En **Settings → Pages → Build and deployment**, selecciona **GitHub Actions** como fuente. [Configuración de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. Sube el código a la rama `main` del repositorio, con el archivo `.github/workflows/deploy-pages.yml` y el `package-lock.json`.
3. En **Actions**, abre **Publicar Conecta en GitHub Pages**. Si la subida ocurrió antes de activar Pages, ejecútalo con **Run workflow** en `main`.
4. Cuando finalice, abre la URL que muestra el trabajo de publicación. Para este repositorio, la URL prevista es [yeisonpabon.github.io/CONECTA/](https://yeisonpabon.github.io/CONECTA/).

Para verificar esa compilación en local, ejecuta `npm run build:pages` y luego `npm run preview -- --mode github-pages`. La compilación genera un `index.html` para cada ruta del juego, de modo que GitHub Pages pueda servirla al recargarla directamente.

## Cloudflare Pages

En un proyecto de **Cloudflare Pages**, configura la carpeta raíz del repositorio, el comando `npm run build` y la carpeta de salida `dist`. Para usar la versión de referencia, configura `NODE_VERSION=24` en el entorno de compilación. Para una carga directa, ejecuta `npm ci` y `npm run build` localmente y sube la salida `dist/` a Pages. [Configuración de compilación](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Versiones de Node.js en Pages](https://developers.cloudflare.com/pages/configuration/build-image/) · [Carga directa](https://developers.cloudflare.com/pages/get-started/direct-upload/)

Pages devuelve el `index.html` de la raíz cuando una URL de navegación no coincide con un archivo y la salida no incluye un `404.html` de nivel superior. Mantén esa estructura para que las recargas de `/configurar`, `/jugar` y `/resultados` lleguen a React Router. Tras publicar, abre cada URL directamente y recárgala para comprobar las redirecciones de sesión. [Comportamiento de las SPA en Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)
