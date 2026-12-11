# Conecta — Más allá de las palabras

## 1. Visión del producto

**Eslogan:** Juega. Comparte. Conecta.

Conecta es una aplicación web de cartas digitales para grupos de personas que quieren practicar habilidades blandas mediante conversaciones, retos y actividades colaborativas en el mundo real. La pantalla facilita el encuentro; las personas son las protagonistas.

**Objetivo académico:** diseñar e implementar una herramienta de software que fomente la comunicación, empatía, creatividad, trabajo en equipo, liderazgo e inteligencia emocional mediante la gamificación y la reflexión.

**Público:** estudiantes, docentes, grupos de amigos y equipos de trabajo. No requiere conocimientos técnicos. El juego está en español y es apto para una dinámica educativa voluntaria.

**Principios:** participación voluntaria, respeto, inclusión, ausencia de competición individual, privacidad local, facilidad de uso. No es un test psicológico, no diagnostica ni puntúa las habilidades de las personas. No exigir revelar experiencias íntimas; siempre permitir adaptar, pasar o utilizar ejemplos ficticios.

## 2. Alcance MVP

- Inicio con identidad del producto y explicación breve.
- Configuración de una partida presencial de 2 a 10 jugadores, en un único dispositivo compartido.
- Tres modalidades combinables y seis categorías combinables.
- 30 cartas de contenido inicial, cinco por habilidad y diez por modalidad; usar el archivo `cartas.json` incluido.
- Baraja aleatoria sin repeticiones dentro de una partida; turnos automáticos y rotativos.
- Temporizador por carta, con iniciar, pausar, reanudar y reiniciar.
- Animaciones suaves de entrada/salida de cartas y transiciones.
- Completar actividad o saltarla; opción de terminar antes.
- Resumen final, reflexión opcional y posibilidad de jugar de nuevo.
- Recuperación local de la partida tras recargar, cuando el almacenamiento esté disponible.
- Diseño mobile-first, adaptable a escritorio y accesible.

Fuera de alcance: autenticación, base de datos, multijugador remoto, salas, QR, IA, rankings, evaluación psicológica, compras, panel de administración, PWA instalable. No añadirlos sin autorización.

## 3. Reglas de juego

1. Los participantes se registran por nombre o apodo (2–10, 1–24 caracteres tras quitar espacios exteriores, no vacíos ni duplicados ignorando mayúsculas). El orden de entrada es el orden de los turnos. Los nombres se pueden editar/eliminar antes de empezar.
2. Seleccionan una o varias modalidades y categorías; ambas selecciones deben tener al menos un valor. Por defecto, todas están activadas.
3. Seleccionan cuántas cartas desean jugar. Ofrecer 6, 12, 18 y 30 solo si caben en la baraja filtrada, además de la opción «Todas las disponibles» cuando no coincida con las anteriores. Si hay menos de seis, permitir jugar todas las disponibles. Mostrar cuántas cartas coinciden y una duración estimada basada en el tiempo total de las cartas seleccionables (promedio por carta × cantidad, redondeado, aclarando que es orientativa y no incluye conversaciones extra). Si no hay cartas, explicar la situación y desactivar iniciar. Reajustar la cantidad cuando cambien filtros.
4. Al empezar, filtrar por categoría Y modalidad, barajar una sola vez (Fisher–Yates con Math.random), tomar la cantidad elegida y guardar el orden de IDs de cartas. Nunca barajar durante un render ni repetir cartas. Cada carta es compatible con todos los tamaños de grupo de 2 a 10.
5. Mostrar la carta, categoría, modalidad, jugador del turno, progreso e instrucciones. En cartas grupales, el jugador del turno facilita la actividad, pero todos participan. En cartas individuales, el titular puede involucrar a otra persona voluntaria o al grupo según las instrucciones.
6. Cada carta tiene un tiempo sugerido. Comienza sin contar hasta que alguien pulsa «Iniciar». El temporizador es una ayuda y puede pausarse, reanudarse o reiniciarse. Al llegar a cero, mostrar «Tiempo terminado» sin bloquear ni avanzar automáticamente. El jugador puede continuar conversando.
7. «Completar» registra la carta como realizada. «Saltar» registra la carta como saltada, sin penalización ni motivo obligatorio. Ambas acciones avanzan la carta y rotan al siguiente jugador, incluso si la carta era grupal. El avance debe ocurrir exactamente una vez por acción. Tras la última carta, pasar a resultados.
8. En cualquier momento se puede «Finalizar partida» mediante confirmación; las cartas pendientes no cuentan como saltadas. El resumen diferencia completadas, saltadas y pendientes.
9. Al finalizar, invitar a reflexionar, sin calificar ni comparar personas. Permitir dejar la reflexión vacía y volver a jugar con la configuración previa o crear una partida nueva.

### Modalidades

| ID | Nombre | Dinámica |
|---|---|---|
| conversation | Conversemos | Preguntas abiertas que invitan a escuchar y compartir. |
| challenge | Atrévete | Actividades prácticas, breves y sin riesgo. |
| collaborative | Conectemos | Actividades de cooperación en las que participa todo el grupo. |

### Categorías

| ID | Nombre | Color sugerido |
|---|---|---|
| communication | Comunicación | #B9E98C |
| empathy | Empatía | #BDB2ED |
| creativity | Creatividad | #F4A261 |
| teamwork | Trabajo en equipo | #A7C7E7 |
| leadership | Liderazgo | #F5D77B |
| emotional_intelligence | Inteligencia emocional | #E8A9BA |

## 4. Experiencia y pantallas

### Inicio `/`
- Marca `conecta.` y subtítulo «Más allá de las palabras».
- Texto: «Un juego de cartas para escucharnos, compartir y descubrir nuevas maneras de conectar.»
- CTA principal: «Jugar ahora».
- CTA secundaria: «Cómo se juega» (panel o sección breve con reglas).
- Si hay una partida en curso guardada, mostrar «Continuar partida» y permitir descartarla con confirmación al iniciar una nueva.
- No mostrar estadísticas ficticias, cuentas ni información que no exista.

### Configuración `/configurar`
Una sola pantalla con secciones claras (no crear pasos innecesarios): nombres, modalidades, categorías y cantidad de cartas. Mostrar errores accesibles al lado de los campos y un botón de inicio fijo o fácilmente alcanzable en celular, respetando el área segura. Mostrar mínimo/máximo de jugadores y disponibilidad de cartas. Permitir activar/desactivar todas las categorías o modalidades sin dejar de comunicar los filtros inválidos.

### Partida `/jugar`
- Encabezado compacto: marca, progreso «Carta 3 de 12», acción discreta de finalizar.
- Indicador de turno visible: «Turno de Ana» o «Ana guía el reto» en cartas colaborativas.
- Carta protagonista: categoría e icono, modalidad, título, instrucciones y tiempo sugerido.
- Temporizador `MM:SS`, con controles claros y estado textual.
- Botón primario «Completar» y secundario «Saltar». Ambos accesibles desde móvil, sin depender de gestos. Si se implementa una animación de cambio, impedir doble avance.
- El usuario puede consultar una regla de convivencia: «Puedes pasar, adaptar el reto o usar una situación inventada».
- Evitar inputs de texto en mitad de una carta; la conversación ocurre fuera de la pantalla.

### Resultados `/resultados`
- Encabezado: «¡Qué buena conexión!» (si no hay actividades completadas, usar un mensaje neutral, como «Partida finalizada»).
- Cantidad de cartas completadas, saltadas y pendientes (si se terminó antes), y total de participantes.
- Desglose por categoría: número de actividades realizadas, no puntuación de habilidades. No inferir fortalezas a partir de conteos.
- Preguntas de reflexión para conversar: «¿Qué descubrimos hoy?», «¿Qué actividad nos hizo escuchar mejor?», «¿Qué queremos practicar la próxima vez?».
- Una nota grupal opcional (máximo 500 caracteres), almacenada únicamente en el dispositivo. No pedir respuestas privadas ni hacer obligatoria la nota.
- Acciones «Jugar de nuevo» (precarga configuración anterior, no inicia directamente), «Nueva partida» (configuración vacía/default) y «Borrar datos locales» (confirmar, borrar y regresar a inicio).

### Navegación y casos especiales
- Acceso a `/jugar` sin sesión activa redirige a configuración; `/resultados` sin sesión finalizada redirige a inicio (o a partida si está en curso).
- Regresar desde partida no debe destruir la sesión. Confirmar solo al descartarla o finalizarla.
- Si se guarda configuración sin iniciar, conservarla para facilitar el regreso si es sencillo.
- Estados de carga/errores sin pantallas en blanco. El juego funciona con datos locales, sin solicitudes de red durante la partida.

## 5. Identidad visual y UX

Estética de una baraja social contemporánea, juvenil, cálida y minimalista, no un dashboard corporativo ni una plataforma escolar tradicional. Inspiración editorial: tipografía de alto peso, grandes espacios, tarjetas de bordes redondeados y una composición limpia.

| Token | Valor | Uso |
|---|---|---|
| ink | #172520 | Texto, botones primarios, marca |
| lime | #B9E98C | Acento de marca |
| paper | #F5F1E8 | Fondo principal |
| white | #FFFFFF | Superficies secundarias |
| orange | #F4A261 | Creatividad |
| lavender | #BDB2ED | Empatía |
| blue | #A7C7E7 | Trabajo en equipo |
| yellow | #F5D77B | Liderazgo |
| pink | #E8A9BA | Inteligencia emocional |

- Logotipo tipográfico `conecta.` con símbolo opcional de dos tarjetas superpuestas, implementado en SVG sencillo. No depender de imágenes externas. No generar arte rasterizado si no hace falta.
- Fuente sans-serif con personalidad; sugerencia `Manrope` o `Plus Jakarta Sans` para títulos y una sans legible para cuerpo; usar fallback local de sistema o fuente local si ya existe, sin forzar dependencias de red.
- Carta: usar color de categoría y texto oscuro con contraste; no identificar información únicamente por color. Tipografía grande y botones fáciles de distinguir.
- Mobile-first desde 320 px; priorizar 360–430 px. En escritorio, centrar partida en columna de 480–560 px aprox.; configuración puede ampliar su ancho a 760 px. No estirar cartas a toda la pantalla.
- Controles táctiles de al menos 44 × 44 px, foco visible, etiquetas accesibles, semántica correcta, navegación por teclado, contraste suficiente. No desactivar zoom ni usar texto diminuto.
- Usar `100dvh` cuando sea adecuado, con fallback y safe-area; permitir scroll vertical si el contenido lo necesita y evitar que los botones tapen el contenido.
- Motion: transición de carta de 180–300 ms, desplazamiento y opacidad sutiles. Respetar `prefers-reduced-motion`; no exigir gestos, parpadeos ni animaciones para entender el estado. Evitar animar cada segundo del reloj de forma intrusiva.
- No exigir audio, permisos del dispositivo, cámara o micrófono.

## 6. Stack y decisiones técnicas

- React + TypeScript (modo estricto), Vite, Tailwind CSS, Motion (`motion/react`).
- React Router para las cuatro rutas, si no existe un router en el repositorio.
- Lucide React para iconos simples si resulta útil. No incorporar una librería de componentes grande sin necesidad.
- React Context + useReducer o un hook central equivalente para estado de juego. No instalar Redux ni otro gestor global para este alcance.
- LocalStorage versionado para persistencia local. No almacenar datos personales innecesarios. Sin analytics ni servicios externos.
- Vitest para pruebas unitarias del motor y React Testing Library para flujos esenciales; usar el sistema de tests existente si el repo ya lo tiene.
- Cloudflare Pages: aplicación estática. No usar Workers ni funciones de servidor. Comando de build `npm run build`, salida `dist` en un proyecto Vite estándar. Verificar que las rutas SPA sobrevivan a recargas (configurar fallback apropiado para el hosting si se necesita; documentarlo).
- No fijar versiones arbitrarias de librerías en esta especificación: Codex debe inspeccionar el repo, respetar el gestor de paquetes y lockfile, elegir versiones compatibles y no actualizar dependencias ajenas al proyecto. En repo vacío, inicializar Vite React TypeScript y usar una configuración compatible de Tailwind (preferentemente v4 si se instala desde cero).
- Los comandos de instalación, tests y build deben corresponder al gestor usado. No asumir despliegue ni credenciales; dejar instrucciones reproducibles en README.

### Estructura orientativa (ajustar si hay proyecto existente)

```text
src/
  app/                # router, providers, layout
  pages/              # Home, Setup, Game, Results
  components/         # Button, Card, Timer, PlayerList, Progress, Dialog
  features/game/      # gameReducer, selectors, gameEngine, useGame
  data/cards.json     # copiar el archivo de contenido incluido
  data/catalog.ts     # categorías, modalidades, iconos y colores
  hooks/              # useTimer, useLocalStorage (si aplica)
  types/              # modelos compartidos
  utils/              # persistencia, formato de tiempo
  styles/             # CSS global/tokens
  tests/              # o tests junto a módulos
```

### Modelos de referencia

```ts
type Category = 'communication' | 'empathy' | 'creativity' | 'teamwork' | 'leadership' | 'emotional_intelligence';
type Mode = 'conversation' | 'challenge' | 'collaborative';
type Card = { id: string; category: Category; mode: Mode; title: string; instructions: string; durationSeconds: number; reflection: string };
type Player = { id: string; name: string };
type GameConfig = { players: Player[]; categories: Category[]; modes: Mode[]; cardCount: number };
type CardOutcome = { cardId: string; playerId: string; status: 'completed' | 'skipped' };
type TimerState = { status: 'idle' | 'running' | 'paused' | 'expired'; remainingMs: number; deadlineAt: number | null };
type GameSession = {
  id: string;
  status: 'playing' | 'finished';
  config: GameConfig;
  deckIds: string[];
  outcomes: CardOutcome[];
  currentIndex: number;
  timer: TimerState;
  startedAt: number;
  finishedAt: number | null;
  reflection: string;
};
type StoredState = { version: 1; session: GameSession | null; draftConfig?: GameConfig };
```

`currentIndex` coincide con la cantidad de cartas resueltas; el jugador actual es `players[currentIndex % players.length]`. No guardar un segundo índice de turno que pueda desincronizarse. Los índices y el estado se actualizan de forma atómica; al terminar, no acceder a una carta fuera del rango.

### Motor y temporizador

- Crear funciones puras para filtrar cartas, barajar (inyectar RNG en pruebas si conviene), iniciar sesión, registrar resultado, calcular turno, finalizar y generar resumen.
- Los eventos de completar/saltar deben incluir el ID de la carta esperada: si ya no coincide con la actual, ignorar el evento. Ignorar eventos de avance en sesiones finalizadas.
- Reloj: al iniciar/reanudar, guardar `deadlineAt = Date.now() + remainingMs`. Derivar tiempo restante de la fecha límite con `Math.max(0, deadlineAt - Date.now())`, no restar un segundo ciegamente en cada tick. Pausar conserva el tiempo; reiniciar restaura duración y estado idle. Al cambiar de carta, cancelar intervalos y reiniciar el temporizador. Al recuperar sesión, reconciliar reloj con la fecha actual; si expiró, marcarlo como tal sin avanzar. No escribir en almacenamiento cada tick.
- Validar datos recuperados (version, estructura, IDs existentes, jugadores, rangos, coherencia de outcomes y deck). Ante datos corruptos, versión no compatible o almacenamiento bloqueado, no romper la aplicación: permitir empezar de nuevo e informar que la partida no se pudo recuperar/guardar. No borrar datos ajenos a Conecta; utilizar una clave propia como `conecta:v1`.
- Mostrar aviso si LocalStorage falla, mantener juego en memoria y evitar prometer persistencia. La nota y nombres se quedan en el dispositivo hasta que se borren o sustituyan.
- Mantener una sola sesión guardada; no implementar historial ni servidor. La configuración previa puede reutilizarse al volver a jugar, sin arrastrar outcomes o reflexión.
- Mostrar `card.reflection` como pregunta opcional de cierre de la actividad, sin requerir respuesta digital (por ejemplo, con un botón discreto «Para reflexionar»).

## 7. Contenido

`cartas.json` contiene las 30 cartas completas con ID estable, categoría, modalidad, título, instrucciones, duración sugerida y pregunta de reflexión. Debe ser la fuente de verdad. Importarlo como datos locales y validar su integridad con un test. Cada categoría contiene cinco cartas, cada modalidad diez; todas las combinaciones categoría/modalidad tienen contenido. No sustituirlo por placeholders ni generar contenido dinámico.

## 8. Criterios de aceptación / pruebas

- [ ] Instalación limpia y build de producción exitosos; TypeScript sin errores; lint si está configurado.
- [ ] Inicio, configuración, partida y resultados accesibles; refrescar cada ruta no deja una pantalla en blanco.
- [ ] Baraja contiene 30 IDs únicos, 5 cartas por categoría y 10 por modalidad, tiempos positivos e instrucciones completas; todas las categorías/modos válidos.
- [ ] Nombres vacíos/duplicados rechazados; mínimos y máximos respetados.
- [ ] Filtros aplican intersección y cantidad nunca supera disponibilidad; manejar cero resultados y barajas de menos de 6.
- [ ] Partida sin cartas repetidas, turnos cíclicos (incluidas cartas grupales y saltadas), doble clic no provoca doble avance.
- [ ] Temporizador inicia solo por acción, pausa/reanuda/reinicia correctamente; al expirar no avanza. Cambiar de carta cancela el reloj anterior.
- [ ] Recuperar una partida al recargar conserva orden, turno, outcomes y reloj; simular reloj expirado, JSON corrupto y fallo de LocalStorage.
- [ ] Completar última carta o terminar antes abre resultados; totales coherentes (`completadas + saltadas + pendientes = deckIds.length`). El resumen por categoría cuenta realizadas, no niveles psicológicos.
- [ ] Repetir o crear partida nueva reinicia resultados y temporizador; borrado local requiere confirmación y no afecta otras claves.
- [ ] Verificar visualmente 320, 390, 768 y 1440 px, textos largos, teclado móvil, sin scroll horizontal, controles visibles, foco, contraste y movimiento reducido.
- [ ] Pruebas unitarias del motor, filtros, resumen, reloj y persistencia; pruebas de integración al menos para configuración → partida → resultados, y saltar/recuperar. Si el entorno permite navegador, hacer smoke test de interfaz y revisar consola; si no, informarlo expresamente.

## 9. Orden de implementación

1. Inspeccionar archivos existentes, lockfile y git status. No borrar cambios ni sobreescribir trabajo ajeno. Si está vacío, crear el esqueleto.
2. Preparar tipos, catálogos, cartas, motor puro y pruebas unitarias iniciales.
3. Implementar inicio, configuración y rutas, con validación y filtrado.
4. Implementar partida: cartas, turnos, temporizador, saltos, animación y controles.
5. Implementar persistencia, recuperación, resumen, reflexión y reinicio.
6. Refinar identidad visual y accesibilidad mobile-first, revisar flujos y casos borde.
7. Ejecutar tests, typecheck, lint y build disponibles; corregir errores. Documentar instrucciones, decisiones y límites del MVP en README. No desplegar en producción ni modificar servicios remotos sin petición explícita.

## 10. Entregable esperado

Repositorio funcional, código TypeScript mantenible, 30 cartas, interfaz completa, pruebas y README en español (objetivo, reglas, stack, instalación, ejecución, pruebas, build y despliegue estático). Al terminar, informar cambios principales, comandos ejecutados y resultado real, cualquier prueba no ejecutada, riesgos pendientes y pasos para publicar. No afirmar que algo funciona si no se comprobó.
