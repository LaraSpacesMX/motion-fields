# Motion Fields

**Plugin de animación procedural y dinámica 2D para After Effects**  
Documento de diseño v0.1 · 22 de diciembre de 2026 · Nombre provisional

Esta especificación describe el producto por construir. Los valores iniciales sirven para prototipar. La integración con After Effects y el rendimiento quedan sujetos a pruebas.

## 01. La experiencia que se busca

Un título ya está compuesto y tiene una entrada animada. El diseñador arrastra una franja sobre las letras. Al cruzarla, cada letra se eleva, gira y pierde temporalmente su posición en la retícula. Las letras chocan entre sí y vuelven a formar el título justo antes del corte. La fecha del evento sigue legible durante todo el plano.

Para probar otra versión basta con cambiar la franja por un círculo, vincular su radio al bajo de la canción o invertir la dirección de lectura. El mismo montaje debe poder reutilizarse en el flyer de la próxima semana aunque cambien los nombres y la duración.

La unidad de trabajo es una **receta editable**. Combina una selección de elementos, una distribución de influencia, operaciones de animación y una forma de devolver el resultado a AE.

### Decisiones de producto

- Los Fields funcionan incluso con la simulación apagada. Una onda de escala sobre veinte palabras debe poder previsualizarse al mover el cursor de tiempo.
- Una sola fuente puede dirigir varias propiedades mediante curvas independientes. El diseñador puede inspeccionar cuánto recibe cada objeto y por qué.
- La trayectoria original queda disponible como referencia. La física puede seguirla, abandonarla y recuperarla.
- El arte, la geometría de colisión y los controles se editan por separado.
- Las herramientas frecuentes quedan a un clic. Los cálculos, mapas y diagnósticos aparecen al solicitarlos.
- Una escena se puede entregar mediante keyframes nativos y conservar como receta para futuras revisiones.

## 02. Modelo de trabajo

| Componente | Pregunta que resuelve | Ejemplo |
|---|---|---|
| Source | ¿Qué entra desde AE? | Una línea de texto y sus keyframes |
| Selection | ¿Qué participa? | Letras del nombre del artista, excepto espacios |
| Field | ¿Dónde y cuándo hay influencia? | Franja diagonal animada |
| Effector | ¿Qué cambia? | Desplazamiento, giro o impulso |
| Body / Joint | ¿Cómo responde al entorno? | Cuerpo rígido sujeto a un resorte |
| Event | ¿Qué sucede en un instante concreto? | Un golpe dispara un flash |
| Output | ¿Dónde se escribe? | Capas duplicadas, Nulls o sliders |

El editor principal utiliza listas apilables. Cada operación muestra sus entradas y destinos. Una vista de nodos puede incorporarse después, compartiendo exactamente los mismos datos.

## 03. Fields, el centro del plugin

Un Field se evalúa en una posición y un instante para un elemento concreto. Su salida básica es un peso entre 0 y 1. Algunas fuentes también entregan dirección, distancia o color. Una zona roja en el visor indica influencia alta únicamente cuando se ha elegido ese mapa de visualización.

### Fuentes

| Familia | Variantes propuestas | Uso |
|---|---|---|
| Geométrica | Linear, Radial, Box, Ring, Capsule | Barridos, pulsos y regiones |
| Vectorial | Path, Spline, Mask, Stroke | Seguir una curva o medir distancia a un contorno |
| Procedural | Noise, Random, Wave, Voronoi | Variación estable, turbulencia y patrones |
| Distribución | Index, Sequence, Group, Text Range | Orden de lectura, palabras, líneas y grupos |
| Imagen | Alpha, Luma, RGB, Gradient | Pintar influencia con una precomp o textura |
| Audio | Amplitud, bandas, transitorios | Modular fuerza o generar eventos al ritmo |
| Estado físico | Speed, Proximity, Contact, Impact | Reaccionar a velocidad, cercanía e impactos |
| Temporal | Envelope, Delay, Decay, Freeze | Retener o suavizar una señal |
| Manual | Brush, Weight Map, Null | Proteger zonas o dirigir el movimiento a mano |

Cada fuente espacial admite coordenadas de composición, de capa o de un Null de referencia. El muestreo puede hacerse en el ancla, centro de masa o varios puntos del contorno. Para una palabra larga, el máximo de varias muestras permite reaccionar en cuanto el borde toca el Field. El promedio produce una transición más gradual.

### Cómo se combina una pila

Se procesa de arriba abajo. La primera entrada activa establece el valor base. Las siguientes aplican su curva, inversión y opacidad antes de combinarse. Para un acumulado A, una muestra B y una opacidad p, el resultado es `mix(A, operación(A,B), p)`.

| Modo | Operación |
|---|---|
| Replace | B |
| Add / Subtract | A + B / A − B |
| Multiply | A × B |
| Min / Max | Menor o mayor de ambos |
| Screen | 1 − (1 − A)(1 − B) |
| Difference | Valor absoluto de A − B |

Por defecto el peso se limita a 0…1 al final. Un modo avanzado admite valores con signo y sobreimpulso. Los vectores se mezclan por componentes y solo se normalizan si el destino exige dirección unitaria.

**Ejemplo para un flyer.** Una letra recibe 0.80 del barrido. Un Noise en Multiply con valor 0.50 y opacidad del 50 % deja 0.60. Una máscara de protección resta 0.20. El peso final es 0.40. Con un desplazamiento máximo de 120 px, esa letra se mueve 48 px. Para excluir completamente la fecha conviene quitarla de la selección o multiplicar al final por una máscara invertida.

### Mapeo a propiedades

Cada vínculo admite rango de entrada, curva, rango de salida, desfase temporal, mezcla y unidad. Una misma pila puede alimentar simultáneamente estos destinos.

| Destino | Mapeo de ejemplo | Momento de aplicación |
|---|---|---|
| Altura objetivo | 0 a −120 px | Antes de la física |
| Giro objetivo | 0 a ±18° con signo estable por letra | Antes de la física |
| Rigidez del seguimiento | Alta en reposo, baja en el centro | Durante la simulación |
| Impulso | Al cruzar 0.65 en subida | Una vez por entrada |
| Escala visual | 100 a 112 % | Después de la física |
| Opacidad | 35 a 100 % | Al componer el resultado |

Un impulso se rearma al bajar de 0.45. Separar ambos umbrales evita disparos repetidos por pequeñas fluctuaciones. El visor debe mostrar el valor de entrada, la curva y el resultado en unidades reales.

Los modificadores con memoria, como Delay y Freeze, necesitan evaluación secuencial o caché. Una señal de contacto que vuelva a alimentar la física se aplica en el siguiente paso para evitar dependencias circulares.

## 04. Dirección de movimiento

### Effectors

- **Transform** controla posición, rotación, escala y opacidad con modos absoluto, aditivo y relativo al estado inicial.
- **Random y Step** generan variaciones repetibles y progresiones por índice. La semilla se combina con el identificador estable del elemento para evitar saltos al reordenar capas.
- **Target y Follow Path** llevan elementos a puntos, curvas, retículas o siluetas. Permiten orientar según la tangente y conservar el ángulo original.
- **Delay, Spring y Inertia** añaden arrastre, elasticidad y movimiento secundario por canal.
- **Force** aplica gravedad local, viento, vórtice, atracción, repulsión o turbulencia.
- **Style** controla relleno, trazo, color y parámetros de efectos compatibles mediante asignaciones explícitas.
- **Time** escalona entradas o controla el remapeo de tiempo de precomposiciones cuando esté disponible.

Cada operación elige una etapa. Cambiar la escala visual después del solver es barato, pero puede producir solapes aparentes. Cambiar el collider exige recalcular geometría, masa e inercia. La interfaz debe distinguir ambas opciones.

### Seguimiento físico y mezcla final

**Follow** conecta el cuerpo con un objetivo animado. Un modelo inicial de resorte amortiguado usa `F = k(objetivo − posición) + c(velocidadObjetivo − velocidad)`. El anclaje puede desplazarse para inducir rotación. Se propone exponer frecuencia y amortiguación al artista, dejando rigidez y coeficientes físicos en el inspector avanzado.

**Physics Blend** interpola la pose dirigida y la simulada. Al 0 % conserva el diseño original y al 100 % muestra la simulación. La rotación debe mantener las vueltas acumuladas. Como la interpolación final puede atravesar obstáculos, para mantener contactos se recomienda animar primero la fuerza de Follow.

**Return to Layout** permite fijar el frame de lectura. Aumenta el seguimiento gradualmente y, si se requiere coincidencia exacta, termina con una transición a la pose de diseño. El visor avisa si esa corrección cruza otro cuerpo.

## 05. Geometría y cuerpos

Al importar se conserva el vínculo con la capa, su tiempo, ancla, transformaciones, jerarquía y animación de referencia. El mundo de simulación opera en coordenadas de composición. Al exportar se vuelve al espacio del padre en cada muestra.

| Fuente | Tratamiento previsto |
|---|---|
| Sólido, imagen, video o precomp | Caja por defecto, máscara o proxy opcional |
| PNG con transparencia | Auto Collider por umbral alfa, simplificación y margen |
| Shape Layer | Primitiva optimizada o muestreo de paths y transformaciones de grupos |
| Texto | Bloque, línea, palabra o glifo con copia editable de origen |
| Illustrator | Proxy o conversión de una copia a formas |
| Máscaras múltiples | Un cuerpo compuesto o piezas independientes |
| Null, guía o capa oculta | Referencia explícita para objetivos, sensores y controles |
| Capa 3D | Fuera del solver inicial. Proyección 2D opcional a futuro |

El texto requiere pruebas con kerning, acentos, ligaduras y saltos de línea. Al cambiar una palabra, la herramienta debe indicar qué piezas pudo reasignar. Mantener el texto fuente editable no garantiza que cada glifo se pueda animar dentro de una única capa.

### Construcción de colliders

1. Resolver curvas Bézier con tolerancia ajustable en píxeles.
2. Eliminar vértices redundantes y detectar cruces, huecos y contornos abiertos.
3. Usar círculo o caja cuando sea posible. Para formas cóncavas, triangular y combinar piezas convexas compatibles.
4. Permitir envolvente convexa, margen interior o exterior y dibujo manual. Una envolvente de la letra O tapa su hueco.
5. Mostrar malla, coste por capa, centro de masa y diferencias respecto al arte. Ante una forma inválida, ofrecer corrección o proxy con aviso.

Para video y máscaras animadas se empieza con una silueta de referencia congelada. El seguimiento de contornos por frame se reserva para una fase experimental.

### Modos de cuerpo

| Modo | Lógica |
|---|---|
| Static | Obstáculo fijo |
| Dynamic | El solver controla posición y giro |
| Kinematic | Sigue AE y puede liberarse en el in point, último keyframe, marcador o evento |
| Dormant | Espera inmóvil o sin gravedad hasta recibir un impacto |
| Follow | Persigue una trayectoria con elasticidad y conserva interacción física |
| Ignore | Excluido de la respuesta física, disponible como referencia |
| Triggered | Un sensor inicia una animación preparada en AE |

Al liberar un cuerpo se estima su velocidad lineal y angular a partir de las muestras previas. Debe existir una opción para liberarlo en reposo. Las expresiones sin último keyframe necesitan un instante de liberación explícito.

### Materiales y filtros

Cada cuerpo expone densidad, fricción, restitución, velocidad inicial, giro, amortiguación lineal y angular, multiplicador de gravedad y bloqueo de rotación. La masa se obtiene de densidad por área. La inercia depende también de cómo se distribuye esa masa.

Los presets de goma, metal, papel, madera y gelatina son puntos de partida artísticos editables. Una matriz de grupos define quién colisiona con quién. Se distingue entre ocultar en el visor, desactivar la simulación y usar un sensor sin respuesta sólida.

## 06. Articulaciones, fuerzas y eventos

| Articulación | Controles principales | Aplicación |
|---|---|---|
| Distance | Longitud, elasticidad y amortiguación | Cadenas y cables |
| Pivot | Ancla, límites angulares, motor y torque | Bisagras y péndulos |
| Piston | Eje, recorrido, velocidad y fuerza máxima | Plataformas |
| Weld | Unión rígida o flexible | Piezas ensambladas |
| Spring | Reposo, frecuencia y amortiguación | Rebote secundario |
| Wheel | Eje, suspensión y motor | Vehículos |
| Area | Perímetro flexible y conservación aproximada de área | Burbujas y letras blandas |

Los cuerpos blandos se construyen con puntos conectados y una restricción de área. El contorno visible se reconstruye desde esos puntos, comprobando que no se cruce al comprimirse. Las uniones rompibles por umbral de esfuerzo quedan como ampliación.

**Gravedad y fuerzas locales.** La gravedad admite vector animado, control por Null y captura del gesto del cursor. Cada atractor tiene intensidad, radio, curva de caída y distancia mínima. El vórtice combina velocidad tangencial y atracción hacia el centro.

**Flotación.** Una región calcula el área sumergida y aplica empuje, resistencia y sustentación. La simulación de una superficie líquida libre queda fuera de esta primera aproximación.

**Explosiones.** Se eligen origen, tiempo, radio, intensidad y cantidad de rayos. La oclusión determina si un obstáculo protege a las piezas posteriores. Normalizar el impulso permite aumentar la resolución sin multiplicar la energía.

**Portales.** Se activan al entrar o salir de una región. El destino puede usar su posición original o actual. Se puede conservar, sustituir, escalar o invertir la velocidad y el giro. Un bloqueo temporal evita rebotes infinitos entre portales. Los bordes de composición pueden funcionar como paredes o como portales.

**Eventos.** Registrar inicio y fin de contacto, impacto, entrada o salida de un Field y cruce de umbral. Guardar tiempo, participantes, punto, normal e impulso cuando el motor los proporcione. Agrupar contactos de varias piezas del mismo collider para evitar sonidos duplicados.

Las acciones incluyen disparar una precomp, liberar un cuerpo, cambiar un material, lanzar un pulso, generar un marcador o alimentar un slider. La reproducción admite una vez, Cycle, Ping Pong, Offset y Continue. Un límite de eventos por paso protege contra reacciones recursivas.

## 07. Interfaz y personalización

El panel compacto debe permitir seleccionar capas en AE, añadir un Field, conectarlo a una propiedad y previsualizar sin abrir el editor completo. La vista ampliada reúne escena, pilas, inspector y tiempo.

| Zona | Acciones |
|---|---|
| Barra superior | Importar selección, sincronizar cambios, snapshots A/B, deshacer y rehacer |
| Lista izquierda | Buscar por nombre, agrupar, aislar, bloquear y localizar la capa en AE |
| Visor central | Dibujar Fields, mover anclas, lanzar cuerpos y editar curvas sobre el arte |
| Inspector derecho | Editar parámetros comunes, destinos, unidades y curvas |
| Franja inferior | Timeline, rango de trabajo, caché, eventos, reproducción y bake |

El visor alterna entre arte, formas simplificadas, malla, pesos, vectores, trayectorias y contactos. Al seleccionar una letra debe poder leerse, por ejemplo, «Barrido 80 % → ruido 60 % → protección 40 % → elevación 48 px».

### Ajustar la herramienta al estilo de trabajo

- Guardar espacios de trabajo para tipografía, dinámica y animación al ritmo. Permitir reorganizar paneles, guardar favoritos y asignar atajos.
- Exponer cualquier parámetro como macro. Cada macro puede controlar varios destinos, con curvas y límites distintos. Ejemplo: **Energía** aumenta impulso y giro mientras reduce amortiguación.
- Publicar controles elegidos en un Null de AE. Distinguir controles que siguen activos mediante expresiones de los que requieren volver a calcular la simulación.
- Copiar propiedades, curvas, materiales o pilas entre selecciones. Ofrecer valores relativos para grupos con parámetros distintos.
- Guardar presets personales y por cliente. Vincular por roles como «Titular», «Fecha» y «Logo» para cambiar de arte sin depender del índice de capa.
- Facilitar la creación de módulos propios mediante entradas y salidas tipadas. Primero presets declarativos. Más adelante, una API versionada para nuevos Fields y Effectors.

### Ejemplo de preset portable

Esquema ilustrativo en JSON. El valor de cada punto del barrido se expresa en tiempo normalizado y fracción del ancho de la composición.

```json
{
  "schemaVersion": 1,
  "name": "Type Sweep",
  "seed": 42,
  "selection": { "role": "Titular", "split": "word" },
  "fields": [
    { "id": "sweep", "type": "linear", "axis": [1, 0],
      "centerX": [[0, -0.2], [0.8, 1.2]], "width": 0.3, "blend": "replace" },
    { "id": "grain", "type": "noise", "blend": "multiply", "opacity": 0.5 }
  ],
  "outputs": [
    { "stage": "target", "property": "position.y", "range": [0, -120], "unit": "px" },
    { "stage": "visual", "property": "rotation", "range": [0, 12], "unit": "deg" }
  ],
  "macros": [
    { "name": "Altura", "target": "outputs[0].range[1]", "min": -300, "max": 0 }
  ]
}
```

## 08. Arquitectura propuesta

| Módulo | Responsabilidad | Candidato para el prototipo |
|---|---|---|
| Adaptador AE | Leer capas y muestras, escribir resultados por lotes | CEP y ExtendScript, sujetos a validación |
| Editor | Interfaz, comandos, historial y presets | TypeScript y React |
| Geometría | Curvas, contornos, huecos y proxies | Earcut o Poly2Tri más procesamiento propio |
| Evaluador | Fields, curvas, operadores, macros y dependencias | TypeScript con buffers numéricos |
| Dinámica | Contactos, articulaciones y restricciones | Box2D 3 en WebAssembly, comparar con Rapier 2D |
| Visor | Dibujar escena, overlays y selección | WebGL con PixiJS o implementación directa |
| Trabajo en segundo plano | Simular sin bloquear la interfaz | Web Workers si el entorno lo permite |
| Persistencia | Recetas, vínculos, versiones y migraciones | JSON y caché binaria regenerable |
| Integración nativa futura | Optimizar lectura, escritura o cálculo donde se mida un cuello de botella | C++ y SDK de After Effects |

El núcleo debe funcionar con una escena exportada sin abrir AE. Esto permite probar geometría, Fields y simulación con datos conocidos, y sustituir el adaptador o el motor sin rediseñar el editor.

Antes de comprometer el stack, probar en la Mac de trabajo con Apple Silicon la disponibilidad de WebAssembly, Workers, aceleración del visor, lectura de paths, muestreo de expresiones y escritura masiva. Medir por separado el intercambio con AE y la simulación. Usar GPU para el visor no implica que se esté calculando la física en GPU.

### Tiempo y solver

Como punto inicial, 100 px equivalen a 1 m. Se trabajará con eje Y positivo hacia abajo en la interfaz, grados en AE y radianes en el núcleo. Un único adaptador convierte signos, unidades y origen. Una caída libre desde reposo con gravedad de 10 m/s² recorre aproximadamente 500 px en un segundo.

Con divisor temporal D y N subdivisiones, el intervalo físico por subdivisión es `1 / (fps × D × N)`. A 30 fps, D = 1 y N = 2, el intervalo es de 1/60 s. Si el backend subdivide internamente, delegar esa operación una sola vez.

El motor descarta pares lejanos mediante una estructura espacial, comprueba las geometrías candidatas, calcula contactos y resuelve impulsos, fricción y restricciones. Para objetos rápidos conviene evaluar detección continua además de aumentar los subpasos. La tolerancia debe ajustarse con pruebas de separación, penetración y estabilidad.

```text
Preparar referencias de AE y estado inicial
Para cada intervalo de salida:
    Para cada paso físico explícito:
        Evaluar fuentes y objetivos en el tiempo correspondiente
        Aplicar Fields, fuerzas y eventos pendientes
        Avanzar el mundo físico
        Recoger contactos y programar respuestas
    Guardar pose y eventos con su tiempo de origen
    Aplicar mezcla, estilo y correcciones visuales
    Presentar el resultado o añadirlo al lote de exportación
```

### Caché y reproducibilidad

Guardar estados recuperables periódicos cuando el motor lo permita. Si no se puede restaurar el estado completo del solver, volver a simular desde el inicio y usar las poses almacenadas solo para visualizar. La edición de un color posterior a la física debe conservar la simulación. Un cambio de gravedad invalida desde la primera muestra afectada, incluyendo el tramo anterior si cambia su interpolación.

La caché identifica geometría, animación de entrada, semilla, versión del motor, fps y ajustes. Para comparar dos versiones se bloquean semilla y fuentes. La repetibilidad se comprueba dentro de una tolerancia medida en el mismo entorno.

## 09. Bake y entrega

Por defecto, crear una copia de la composición dentro de una operación deshacible. Antes de escribir, mostrar capas afectadas, propiedades con expresiones, dimensiones separadas, padres, bloqueos y número estimado de claves. Si una propiedad está controlada por expresión, ofrecer un Null auxiliar o una copia con el resultado muestreado.

Opciones de salida:

- **Transform Bake** escribe posición y rotación, con canales visuales opcionales y Motion Blur configurable.
- **Controller Bake** anima Nulls que pueden dirigir arte de alta resolución o un rig existente.
- **Event Bake** crea marcadores y sliders para contactos, intensidad y dirección. Permite conservar varios impactos en el mismo frame en los datos de la escena.
- **Path Bake** reconstruye formas blandas con orden de vértices estable.
- **Live Controls** publica vínculos sencillos que AE pueda seguir evaluando sin ejecutar el solver.

La reducción de claves se realiza por canal y conserva impactos, extremos, liberaciones y saltos de portal. Comparar la reconstrucción en AE contra las muestras originales. Como objetivo inicial, error máximo de 0.5 px y 0.25° en los frames evaluados. Si falla, conservar claves adicionales. Los portales requieren interpolación discontinua para evitar barridos accidentales.

### Ejemplo de reacción a un golpe

Aplicar a Scale de una capa 2D. El slider Impact debe tener una clave por golpe, de 0 a 100, sin claves auxiliares de retorno a cero. La expresión conserva la escala base y usa el último golpe.

```javascript
var s = effect("Impact")(1);
var n = s.numKeys ? s.nearestKey(time).index : 0;
if (n && s.key(n).time > time) n--;
var result = value;
if (n > 0) {
    var t = time - s.key(n).time;
    var strength = clamp(s.key(n).value / 100, 0, 1);
    var stretch = 1 + 0.18 * strength * Math.cos(2 * Math.PI * 4 * t) * Math.exp(-10 * t);
    result = [value[0] * stretch, value[1] / stretch];
}
result;
```

## 10. Tres escenas para diseñar y probar el producto

### A. Titular que se desarma y vuelve a registro

Composición de 1080 × 1920 a 30 fps. Separar el titular por letras y guardar las posiciones originales. Excluir la fecha y el CTA. Entre los frames 0 y 24, barrer el texto con una franja de 320 px. Al cruzar el umbral, soltar cada letra con impulso ascendente y giro variable. Entre 36 y 54 recuperar Follow. En el 60 exigir registro exacto y sostener 15 frames.

**Validar** que se lea el título final, que cada letra reciba un solo impulso y que cambiar el texto permita reasignar el preset.

### B. Logo elástico al ritmo del bajo

Usar un proxy simple para el logo y una corona de puntos con restricción de área para el contorno auxiliar. El bajo controla la expansión, los transitorios generan impulsos y una envolvente de 180 ms suaviza el retorno. Exponer Intensidad, Elasticidad y Recuperación. Reservar una versión rígida para marcas que deban conservar su silueta.

**Validar** que un golpe largo no genere múltiples disparos y que al silenciar el audio se recupere la pose de reposo.

### C. Flyer con objetos en órbita

Distribuir stickers alrededor de un retrato. Un Ring controla el radio activo, un Vortex dirige el giro y una máscara protege el rostro. Si se necesita exclusión física real, añadir un collider invisible sobre el área protegida. Los golpes más fuertes disparan flashes y cambios de color. Reciclar objetos por portales laterales.

**Validar** que el rostro permanezca despejado y comparar posición, velocidad y apariencia entre inicio y cierre. Para un loop exacto, resolver la continuidad de cada canal o componer un relevo entre copias. El uso de portales por sí solo no garantiza el loop.

## 11. Ruta de desarrollo

| Hito | Alcance | Prueba de salida |
|---|---|---|
| 0 · Integración | Leer, transformar y devolver capas en AE | Ida y vuelta sin desplazamientos, incluyendo padre animado y ancla descentrada |
| 1 · Fields | Linear, Radial, Noise, curvas, selección y Transform | Barrido sobre 20 capas, preview y bake editable |
| 2 · Dinámica | Cajas, círculos, gravedad, filtros, Follow y eventos | Lanzamiento, choque, recuperación y slider sincronizado |
| 3 · Tipografía | Paths, proxies, texto, huecos y separación | Repetir la escena A con dos titulares diferentes |
| 4 · Dirección | Audio, mapas, macros, presets y snapshots | Reutilizar el mismo montaje en otro formato |
| 5 · Sistemas físicos | Joints, cuerpos blandos, flotación, explosiones y portales | Completar escenas B y C |
| 6 · Producción | Caché, reducción de claves, perfiles y recuperación de errores | Abrir, editar, recalcular y entregar una escena sin alterar el original |

### Banco de pruebas

Comparar 20, 100, 500 y 1000 elementos simples y repetir con contornos complejos. Registrar polígonos, contactos activos, tiempo de importación, milisegundos por frame, memoria máxima, tiempo de bake y cantidad de claves. Estas cantidades son casos de prueba, no promesas de rendimiento.

Incluir 23.976, 25, 30 y 60 fps, inicio de composición distinto de cero, capas recortadas, escala negativa, rotaciones de varias vueltas, expresiones, enlaces perdidos y cancelación de exportación. Si una transformación produce cizalla que el cuerpo rígido no puede representar, avisar y ofrecer un proxy.

### Primer prototipo recomendado

Construir una sola interacción de extremo a extremo. Seleccionar capas en AE, arrastrar un Linear Field sobre ellas, modificar altura y giro con dos curvas, inspeccionar los pesos y exportar una copia editable. Después activar Follow y colisiones sobre la misma escena. Esa comparación permite decidir cuánto control aporta la física antes de invertir en un editor más grande.

### Referencias técnicas para implementación

- [Box2D · Simulación](https://box2d.org/documentation/md_simulation.html)
- [Rapier · Física 2D y 3D](https://rapier.rs/)
- [Earcut · Triangulación de polígonos](https://github.com/mapbox/earcut)
- [Poly2Tri · Triangulación restringida](https://github.com/jhasse/poly2tri)
- [Adobe · Recursos de CEP](https://github.com/Adobe-CEP/CEP-Resources)
- [After Effects · Guía comunitaria de scripting](https://ae-scripting.docsforadobe.dev/)
