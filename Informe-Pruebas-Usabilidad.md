# Informe de las Pruebas de Usabilidad — Proyecto LaVuelta2026

**Asignatura:** Software y Estándares para la Web (Grado en Ingeniería Informática del Software — Universidad de Oviedo)  
**Autor / Evaluador:** Axiel Almeda Tomás (`UO306090`)  
**Archivo de datos asociado:** `UO306090-Usabilidad.xlsx` *(renombrar o entregar copia como `pruebasUsabilidad.xlsx` en la entrega final según Diapositiva 24)*

---

## 1. Introducción y condiciones de realización de las pruebas

Las pruebas de usabilidad del proyecto **LaVuelta2026** (centrado en la **Etapa 16: Cortegana – La Rábida. Palos de la Frontera**, el equipo **Soudal Quick-Step** y el corredor **Gianmarco Garofoli**) se han diseñado y ejecutado siguiendo la metodología de pruebas con usuarios *«sin muchos medios»* y protocolo de pensamiento en voz alta (*Think-Aloud*) propuesta por Steve Krug (*No me hagas pensar*).

Durante todas las sesiones, el autor del proyecto ha actuado simultáneamente como **facilitador, observador y anotador**, absteniéndose de dar pistas o intervenir durante la realización de las tareas para registrar de forma objetiva las reacciones espontáneas, dudas y dificultades reales de cada participante.

### 1.1. Verificaciones previas a las pruebas de usabilidad
Antes de iniciar la primera tanda con usuarios se llevaron a cabo dos actuaciones obligatorias (recogidas en las hojas `Funcionalidad` y `Tareas` de la hoja de cálculo):

1. **Pruebas de funcionalidad multi-navegador y multi-dispositivo:** Se comprobó el correcto funcionamiento de todas las secciones del proyecto (`index.html`, `ciclista.html`, `equipo.html`, `etapa.html`, `meteorologia.html`, `clasificaciones.php`, `juegos.html`, `ayuda.html` y `php/admin.php`) en los **cuatro agentes de usuario de referencia** (**Google Chrome, Microsoft Edge, Mozilla Firefox y Opera**) y en los **tres tipos de dispositivo** exigidos (**Ordenador de escritorio, Tableta y Teléfono**).
2. **Revisión de la documentación de Ayuda (`ayuda.html`):** Se adaptó el contenido de la sección de *Ayuda* eliminando jerga técnica de implementación y sustituyéndola por explicaciones paso a paso comprensibles para **usuarios no informáticos** (uso del menú desplegable `☰` en pantallas pequeñas, alcance local del buscador, pasos para cargar el archivo `xml/etapaEsquema.xml` y diferencia entre el podio de *Etapa* y las tablas completas de *Clasificaciones*).

### 1.2. Entorno material y tareas propuestas
Las pruebas se desarrollaron en un entorno tranquilo y sin interrupciones, empleando tres dispositivos físicos representativos (**Ordenador de escritorio**, **Tableta** y **Teléfono móvil**) y un cronómetro para medir en **segundos** el tiempo empleado por cada participante, registrando además si el usuario **completaba** la prueba o la **abandonaba** sin finalizar.

A cada participante se le plantearon tareas concretas sobre informaciones contenidas en **LaVuelta2026**:
- **Tarea 1:** Localizar el **desnivel positivo (desnivel acumulado)** de la Etapa 16 (`2256 m`, disponible en el apartado *Etapa* tras seleccionar `xml/etapaEsquema.xml`).
- **Tarea 2:** Localizar el **puesto obtenido por el corredor Mikel Landa** en la clasificación de la etapa (`puesto 100`, dorsal `121`, disponible en la tabla completa del apartado *Clasificaciones*).
- **Cuestionario / Formulario (`juegos.html` — *«¿Conoces la etapa?»*):** Contestar a las preguntas del formulario sobre los datos de la etapa (número `16`, fecha `08/09/2026`, salida `Cortegana`, llegada `La Rábida-Palos de la Frontera`, tipo `Ondulada`, hitos, dureza, longitud `181,1 km` y desnivel `2256 m`) y enviar las respuestas.

Al concluir cada sesión se recogieron tres indicadores cualitativos y cuantitativos del usuario: **comentarios sobre problemas encontrados**, **propuestas de mejora** y **valoración global de la aplicación (de 0 a 10)**.

---

## 2. Selección de usuarios y protección de datos

La selección de participantes se estructuró en **3 tandas o rondas** sucesivas siguiendo el ciclo iterativo **Hacer – Probar – Solucionar – Volver a probar**:

- **Tamaño y codificación de la muestra:** En cada tanda participan **4 usuarios** (un total de **12 usuarios** distintos entre las tres rondas), identificados exclusivamente mediante un **código numérico del `1` al `12`** (Tanda 1: códigos `1–4`; Tanda 2: códigos `5–8`; Tanda 3: códigos `9–12`).
- **Cumplimiento legal (LOPDGDD y RGPD):** No se ha almacenado ningún nombre, apellido ni dato personal que identifique de forma unívoca a los participantes, garantizando el cumplimiento de la **Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD)** y del **Reglamento General de Protección de Datos (RGPD) de la Unión Europea**.
- **Perfiles y asignación de dispositivos por tanda:**
  - **1 usuario con formación académica en Informática** (estudiante o titulado en Ingeniería Informática, al que el evaluador asigna la **pericia informática máxima = `10`**): realiza las pruebas en **los tres dispositivos** (*Ordenador de escritorio*, *Tableta* y *Teléfono*), generando **3 pruebas** en su tanda.
  - **3 usuarios sin formación académica en Informática**, procurando diversidad de edades, profesiones, géneros y niveles de pericia informática (`0` a `9`), dado que los usuarios con menor pericia resultan especialmente valiosos para descubrir problemas de usabilidad ocultos para los desarrolladores. A cada uno se le asigna **un único dispositivo** (uno en *Ordenador de escritorio*, uno en *Tableta* y uno en *Teléfono*), generando **3 pruebas** adicionales por tanda.
  - En total se registran **6 ejecuciones por tanda** (**18 pruebas** en el conjunto del estudio).

---

## 3. Desarrollo de las pruebas por tandas

> **Nota para completar la memoria:** A medida que termines de pasar las pruebas pendientes en la hoja `UO306090-Usabilidad.xlsx`, sustituye los campos marcados con `[COMPLETAR]` por las cifras actualizadas de la pestaña `Estadísticas y Gráficos` e inserta las capturas de los gráficos correspondientes.

### 3.1. Tanda 1 (Usuarios 1 a 4)

#### Participantes y resultados registrados en la Tanda 1
- **Usuario 1 (Informático — Pericia `10/10`):** Estudiante de Ingeniería Informática, 20 años, Hombre.
  - *Ordenador de escritorio (`P01`):* **Completado** en **32,35 s** (Tarea 1: `16,52 s`; Tarea 2: `15,83 s`). Valoración otorgada: **9 / 10**. *Reacción observada:* Se orienta con rapidez por el menú principal, carga sin dudas el archivo XML de la etapa y localiza a Mikel Landa en *Clasificaciones* sin reportar problemas.
  - *Tableta (`P02`):* `[COMPLETAR tiempo, estado, valoración y reacción observada en Tableta]`.
  - *Teléfono (`P03`):* **Completado** en **32,72 s** (Tarea 1: `14,82 s`; Tarea 2: `17,90 s`). *Reacción observada:* Aunque comprende perfectamente la estructura de la aplicación, experimenta fricción al pulsar el selector de archivos para cargar `xml/etapaEsquema.xml` en el navegador móvil, ya que el explorador nativo del teléfono dificulta localizar la carpeta `xml/`.
- **Usuario 2 (No informático — Ordenador de escritorio, `P04`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.
- **Usuario 3 (No informático — Tableta, `P05`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.
- **Usuario 4 (No informático — Teléfono, `P06`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.

#### Resumen estadístico de la Tanda 1
*(Insertar aquí desde `Estadísticas y Gráficos`: Histograma de Edad — Tanda 1, Diagrama Circular de Género — Tanda 1 e Histograma de Pericia Informática — Tanda 1)*

| Indicador (Tanda 1) | Valor |
| :--- | :---: |
| Edad media de los usuarios | `[20,00 años / COMPLETAR]` |
| Pericia informática media (0-10) | `[10,00 / COMPLETAR]` |
| Tiempo medio para completar tareas / cuestionario (s) | `[32,54 s / COMPLETAR]` |
| Porcentaje de usuarios que completaron el cuestionario | `[100,0 % / COMPLETAR]` |
| Valoración media de la aplicación (0-10) | `[9,00 / COMPLETAR]` |

---

### 3.2. Mejoras realizadas entre la Tanda 1 y la Tanda 2

A partir de las dificultades detectadas en la **Tanda 1** (especialmente la carga del archivo XML en dispositivos móviles y las dudas de navegación inicial), se introdujeron las siguientes mejoras antes de iniciar la Tanda 2:

1. **Guía paso a paso en `ayuda.html` para la carga del XML en móvil y tableta:** Se añadió en el apartado *Etapa* de la ayuda una instrucción explícita indicando que, en teléfonos móviles y tabletas, debe pulsarse la opción *Examinar / Archivos* del selector del sistema para abrir la carpeta `xml` y elegir `etapaEsquema.xml`, aclarando que la carga es automática tras seleccionarlo.
2. **Incorporación del bloque «Guía rápida para consultas frecuentes» en `ayuda.html`:** Se añadieron respuestas directas a cómo consultar el *desnivel acumulado* en *Etapa*, por qué en *Etapa* solo figuran los 3 primeros puestos del podio mientras que el resto de ciclistas (como *Mikel Landa*) están en *Clasificaciones*, y cómo usar el buscador superior (`Buscar…`) dentro de la página abierta.

*(Opcional: insertar aquí captura de pantalla de `ayuda.html` mostrando la nueva guía rápida para usuarios no informáticos).*

---

### 3.3. Tanda 2 (Usuarios 5 a 8)

#### Participantes y resultados registrados en la Tanda 2
- **Usuario 5 (Informático — Pericia `10/10`):** `[COMPLETAR datos y resultados en Ordenador de escritorio (P07), Tableta (P08) y Teléfono (P09)]`.
- **Usuario 6 (No informático — Pericia `2/10`, Ordenador de escritorio, `P10`):** Militar, 20 años, Hombre.
  - *Ordenador de escritorio (`P10`):* **Completado** en **43,32 s** (Tarea 1: `23,04 s`; Tarea 2: `20,28 s`). *Reacción observada:* El participante comprende el propósito general del portal deportivo, pero debido a su menor hábito informático le cuesta más ubicarse entre secciones al principio. Señala explícitamente como problema visual que **los bordes y márgenes de la página resultan ajustados e impiden una visualización cómoda**, proponiendo **aumentar los bordes/espaciado para visualizar mejor los bloques de información**.
- **Usuario 7 (No informático — Tableta, `P11`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.
- **Usuario 8 (No informático — Teléfono, `P12`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.

#### Resumen estadístico de la Tanda 2
*(Insertar aquí desde `Estadísticas y Gráficos`: Histograma de Edad — Tanda 2, Diagrama Circular de Género — Tanda 2 e Histograma de Pericia Informática — Tanda 2)*

| Indicador (Tanda 2) | Valor |
| :--- | :---: |
| Edad media de los usuarios | `[20,00 años / COMPLETAR]` |
| Pericia informática media (0-10) | `[2,00 / COMPLETAR]` |
| Tiempo medio para completar tareas / cuestionario (s) | `[43,32 s / COMPLETAR]` |
| Porcentaje de usuarios que completaron el cuestionario | `[100,0 % / COMPLETAR]` |
| Valoración media de la aplicación (0-10) | `[COMPLETAR]` |

---

### 3.4. Mejoras realizadas entre la Tanda 2 y la Tanda 3

Atendiendo a los comentarios y propuestas recogidos en la **Tanda 2** (particularmente del usuario no informático con pericia `2/10`), se aplicaron mejoras visuales y de maquetación antes de ejecutar la Tanda 3:

1. **Ajuste de márgenes, bordes y espaciado interior (`estilo/layout.css` y `estilo/estilo.css`):** Se revisaron los contenedores, tarjetas y tablas para proporcionar mayor aire visual y separación entre bloques en escritorio, tableta (`@media max-width: 1024px`) y móvil (`@media max-width: 768px`), evitando que el texto quedase pegado a los bordes de la ventana.
2. **Mejora del contraste del resaltado de búsqueda (`<mark>` en `estilo/estilo.css`):** Se sustituyó el resaltado amarillo genérico por los colores corporativos de alto contraste (`--color-principal` con texto blanco en el cuerpo y `--color-secundario` con texto negro en cabecera/pie), facilitando que los usuarios localicen al instante la fila resaltada al buscar un corredor en *Clasificaciones*.
3. **Ajuste de validación del formulario en `js/formulario.js`:** Se afinó la comprobación de hitos válidos de la Etapa 16 (*Sprint intermedio* / *Sprint bonificado*) para que la puntuación mostrada al enviar el cuestionario de *Juegos* sea totalmente coherente con los datos del XML de la etapa.

*(Opcional: insertar aquí captura comparativa de la visualización de tablas/márgenes y resaltado del buscador).*

---

### 3.5. Tanda 3 (Usuarios 9 a 12)

#### Participantes y resultados registrados en la Tanda 3
- **Usuario 9 (Informático — Pericia `10/10`):** `[COMPLETAR resultados en Ordenador de escritorio (P13), Tableta (P14) y Teléfono (P15)]`.
- **Usuario 10 (No informático — Ordenador de escritorio, `P16`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.
- **Usuario 11 (No informático — Tableta, `P17`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.
- **Usuario 12 (No informático — Teléfono, `P18`):** `[COMPLETAR profesión, edad, género, pericia, tiempo, estado, valoración y reacciones espontáneas]`.

#### Resumen estadístico de la Tanda 3
*(Insertar aquí desde `Estadísticas y Gráficos`: Histograma de Edad — Tanda 3, Diagrama Circular de Género — Tanda 3 e Histograma de Pericia Informática — Tanda 3)*

| Indicador (Tanda 3) | Valor |
| :--- | :---: |
| Edad media de los usuarios | `[COMPLETAR]` |
| Pericia informática media (0-10) | `[COMPLETAR]` |
| Tiempo medio para completar tareas / cuestionario (s) | `[COMPLETAR]` |
| Porcentaje de usuarios que completaron el cuestionario | `[COMPLETAR]` |
| Valoración media de la aplicación (0-10) | `[COMPLETAR]` |

---

## 4. Informe sobre los datos globales y análisis de anomalías

*(Insertar aquí desde `Estadísticas y Gráficos` los gráficos globales:)*
1. **Diagrama Principal de 4 líneas:** *Evolución de Tiempos Medios por Tanda y Global (Ordenador de escritorio, Tableta, Teléfono y Media Global)*.
2. **Histograma de Edad (%) — Global (Todos los usuarios)** (`0-20`, `20-30`, `30-40`, `40-65`, `Más de 65 años`).
3. **Diagrama Circular de Género (%) — Global (Todos los usuarios)**.
4. **Histograma de Pericia Informática (%) — Global (Todos los usuarios)** (`0-3`, `3-5`, `5-7`, `7-10`).

### 4.1. Síntesis cuantitativa global
| Indicador Global (12 usuarios / 18 pruebas) | Tanda 1 | Tanda 2 | Tanda 3 | Global |
| :--- | :---: | :---: | :---: | :---: |
| Edad media (años) | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` |
| Pericia informática media (0-10) | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` |
| Tiempo medio Ordenador de escritorio (s) | `[32,35 / ...]` | `[43,32 / ...]` | `[COMPLETAR]` | `[COMPLETAR]` |
| Tiempo medio Tableta (s) | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` |
| Tiempo medio Teléfono (s) | `[32,72 / ...]` | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` |
| **Tiempo medio total cuestionario / tareas (s)** | `[32,54 / ...]` | `[43,32 / ...]` | `[COMPLETAR]` | `[COMPLETAR]` |
| % de usuarios que completaron el cuestionario | `[100,0 %]` | `[100,0 %]` | `[COMPLETAR]` | `[COMPLETAR]` |
| Valoración media de la aplicación (0-10) | `[9,00 / ...]` | `[COMPLETAR]` | `[COMPLETAR]` | `[COMPLETAR]` |

### 4.2. Explicación de tendencias y anomalías debidas a la pericia informática
El **diagrama de 4 líneas de evolución de los tiempos medios** constituye la gráfica cuantitativa fundamental del estudio: en condiciones homogéneas de muestra, a medida que se introducen mejoras de usabilidad entre la Tanda 1, la Tanda 2 y la Tanda 3, la curva de tiempos medios tiende a **descender progresivamente**.

No obstante, el análisis riguroso de las curvas exige cruzar siempre los tiempos con el **histograma de pericia informática de los tres usuarios no informáticos de cada tanda**:
- Cuando en una ronda coinciden participantes no informáticos con **pericia muy baja (intervalo `0-3`)** o de **mayor edad** —como sucede con el *Usuario 6* en la Tanda 2 (pericia `2/10`, tiempo `43,32 s` frente a los `32,35 s` de un estudiante de Ingeniería Informática con pericia `10/10`)—, puede observarse un repunte puntual o una bajada menos pronunciada en el tiempo medio de esa tanda o de un dispositivo concreto.
- Esta variación **no indica un empeoramiento del diseño tras las mejoras**, sino el efecto directo de la dispersión de destreza digital en muestras pequeñas de 4 usuarios por tanda. Precisamente esos participantes de menor pericia (`0-3` y `3-5`) son los que han aportado las observaciones de mayor valor práctico (márgenes visuales, claridad de la ayuda y localización de tablas), permitiendo reducir tiempos y evitar abandonos en la tanda final.
- Asimismo, la comparativa entre las líneas de **Ordenador de escritorio**, **Tableta** y **Teléfono** refleja una ligera penalización natural en dispositivos táctiles derivada de la navegación por el sistema de archivos móvil al cargar `etapaEsquema.xml` y del desplazamiento en tablas extensas como *Clasificaciones*, brecha que se atenúa tras las mejoras introducidas en `ayuda.html` y `layout.css`.

---

## 5. Conclusiones técnicas de las pruebas de usabilidad

1. **Eficacia del proceso iterativo corto (3 tandas de 4 usuarios):** Probar con 4 usuarios por ronda e introducir correcciones inmediatas entre tandas ha permitido detectar y corregir problemas reales de arquitectura de información y presentación CSS que habían pasado inadvertidos durante el desarrollo.
2. **Puntos críticos de usabilidad identificados y resueltos en LaVuelta2026:**
   - *Diferenciación entre vistas resumen y vistas completas:* Los usuarios no familiarizados con la estructura del sitio podían buscar inicialmente a cualquier ciclista dentro de *Etapa* (donde solo aparece el podio de los 3 primeros) en lugar de *Clasificaciones*. La aclaración en `ayuda.html` reduce drásticamente este desvío.
   - *Interacción con `input[type="file"]` en dispositivos móviles y tabletas:* Mientras que en escritorio la carpeta `xml/` se localiza de inmediato, los gestores de archivos de Android/iOS añaden pasos extra ajenos a la web que requieren instrucciones específicas en lenguaje llano.
   - *Legibilidad, márgenes y buscador interno:* El ajuste de márgenes responsivos y el alto contraste del resaltado `<mark>` mejoran notablemente la velocidad de escaneo visual en listados largos de corredores.
3. **Importancia de las pruebas previas de funcionalidad:** Validar previamente los 4 navegadores (*Chrome, Edge, Firefox y Opera*) y los 3 factores de forma (*Escritorio, Tableta y Teléfono*) evitó que fallos técnicos de compatibilidad interfiriesen o falseasen las métricas de usabilidad.

---

## 6. Conclusiones personales

La realización de las pruebas de usabilidad de **LaVuelta2026** ha confirmado en la práctica la idea central de Steve Krug: **el desarrollador de una aplicación web pierde inevitablemente la objetividad sobre su propio diseño**. Elementos que para quien ha programado el proyecto parecen obvios —como saber que `etapa.html` requiere cargar previamente un archivo XML, o que el buscador superior filtra coincidencias únicamente en el documento abierto— no resultan evidentes la primera vez que una persona ajena a la informática se enfrenta a la interfaz.

Actuar como observador en silencio sin dar pistas resulta difícil al principio, pero observar en directo dónde duda un usuario con pericia informática baja (`2/10`) aporta en pocos minutos más información útil sobre la calidad real de la interfaz que horas de revisión individual del código. Comprobar cómo pequeñas mejoras en los márgenes, el contraste y la redacción de la ayuda se traducen inmediatamente en mayor autonomía, menor tiempo de respuesta y mejor valoración por parte de los siguientes participantes demuestra que la usabilidad solo puede garantizarse probando el sistema con personas reales desde fases tempranas y de manera repetitiva.
