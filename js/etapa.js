"use strict";

/**
 * Clase CargadorKML
 * Carga el archivo etapa.kml mediante fetch(), procesa sus coordenadas y chinchetas
 * y los representa en un mapa dinámico con Leaflet.
 */
class CargadorKML {
    #ruta_kml;
    #xml;
    #puntos_kml;
    #salida;
    #indicadores;
    #mapa;

    constructor(ruta_kml = "xml/etapa.kml") {
        this.#ruta_kml = ruta_kml;
        this.#xml = null;
        this.#puntos_kml = [];
        this.#salida = null;
        this.#indicadores = [];
        this.#mapa = null;
    }

    /**
     * Lee el archivo KML utilizando fetch() sin usar caché obsoleta,
     * almacena el contenido en #xml e invoca procesarArchivoKML() e insertarCapaKML().
     */
    leerArchivoKML() {
        return fetch(this.#ruta_kml, { cache: "no-cache" })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Error al cargar el archivo KML: ${response.status} ${response.statusText}`);
                }
                return response.text();
            })
            .then((contenidoXML) => {
                this.#xml = contenidoXML;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch((error) => {
                console.error("Error al leer el archivo KML:", error);
                this.mostrarErrorMapa("No se pudo cargar el archivo KML del recorrido en este momento.");
            });
    }

    /**
     * Muestra un mensaje de error en la sección del mapa dinámico.
     */
    mostrarErrorMapa(mensaje) {
        $("main > section:has(h3:contains('Mapa dinámico'))").remove();
        const $seccionMapa = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Mapa dinámico");
        const $p = $("<p></p>").text(mensaje);
        $seccionMapa.append($h3, $p);
        $("main").append($seccionMapa);
    }

    /**
     * Procesa el archivo KML con DOMParser.
     * Guarda los puntos de la ruta en #puntos_kml, el punto de salida en #salida
     * y todos los marcadores (con nombre si lo tienen, o vacíos si son anónimos) en #indicadores.
     */
    procesarArchivoKML() {
        if (!this.#xml) {
            return;
        }

        const parser = new DOMParser();
        const kmlDoc = parser.parseFromString(this.#xml, "application/xml");

        this.#puntos_kml = [];
        this.#salida = null;
        this.#indicadores = [];

        if (kmlDoc.querySelector("parsererror")) {
            console.error("Error al analizar el archivo KML.");
            this.mostrarErrorMapa("El archivo KML contiene errores de formato y no se puede representar.");
            return;
        }

        const placemarks = kmlDoc.getElementsByTagName("Placemark");
        for (let i = 0; i < placemarks.length; i++) {
            const point = placemarks[i].getElementsByTagName("Point")[0];
            if (!point) {
                continue;
            }

            const coordElem = point.getElementsByTagName("coordinates")[0];
            if (!coordElem || !coordElem.textContent) {
                continue;
            }

            const partes = coordElem.textContent.trim().split(",");
            const lon = parseFloat(partes[0]);
            const lat = parseFloat(partes[1]);
            if (Number.isNaN(lat) || Number.isNaN(lon)) {
                continue;
            }

            const nombreElem = placemarks[i].getElementsByTagName("name")[0];
            const descElem = placemarks[i].getElementsByTagName("description")[0];
            const styleElem = placemarks[i].getElementsByTagName("styleUrl")[0];

            const nombre = nombreElem ? nombreElem.textContent.trim() : "";
            const descripcion = descElem ? descElem.textContent.trim() : "";
            const estilo = styleElem ? styleElem.textContent.trim().toLowerCase() : "#amarillo";
            const descLower = descripcion.toLowerCase();

            if (!this.#salida && (descLower.includes("salida") || estilo === "#rojo")) {
                this.#salida = {
                    lat: lat,
                    lon: lon,
                    nombre: nombre || "Salida"
                };
            }

            this.#indicadores.push({
                lat: lat,
                lon: lon,
                nombre: nombre,
                descripcion: descripcion,
                estilo: estilo
            });
        }

        const lineStringCoords = kmlDoc.querySelector("LineString > coordinates");
        if (lineStringCoords && lineStringCoords.textContent) {
            const tuplas = lineStringCoords.textContent.trim().split(/\s+/);
            tuplas.forEach((tupla) => {
                const partes = tupla.split(",");
                const lon = parseFloat(partes[0]);
                const lat = parseFloat(partes[1]);
                if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
                    this.#puntos_kml.push([lat, lon]);
                }
            });
        } else {
            this.#indicadores.forEach((ind) => {
                this.#puntos_kml.push([ind.lat, ind.lon]);
            });
        }

        if (!this.#salida && this.#puntos_kml.length > 0) {
            this.#salida = {
                lat: this.#puntos_kml[0][0],
                lon: this.#puntos_kml[0][1],
                nombre: "Salida de la etapa"
            };
        }
    }

    /**
     * Crea el icono de chincheta del color indicado.
     */
    #crearIconoChincheta(urlIcono) {
        return L.icon({
            iconUrl: urlIcono,
            iconSize: [32, 32],
            iconAnchor: [10, 31],
            popupAnchor: [6, -28],
            tooltipAnchor: [14, -18]
        });
    }

    /**
     * Inserta la sección "Mapa dinámico" y el <div> en etapa.html,
     * dibuja la línea del recorrido y coloca las chinchetas mostrando el nombre
     * en salida, meta, hitos y puntos con nombre (y sin nombre en los anónimos).
     */
    insertarCapaKML() {
        if (!this.#salida || this.#puntos_kml.length === 0) {
            return;
        }

        if (typeof L === "undefined") {
            console.error("La librería Leaflet no está disponible.");
            this.mostrarErrorMapa("No se pudo cargar el mapa dinámico porque la librería cartográfica no está disponible.");
            return;
        }

        $("main > section:has(h3:contains('Mapa dinámico'))").remove();

        const $seccionMapa = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Mapa dinámico");
        const contenedorMapa = document.createElement("div");

        $seccionMapa.append($h3, contenedorMapa);
        $("main").append($seccionMapa);

        const mapa = L.map(contenedorMapa).setView([this.#salida.lat, this.#salida.lon], 9);
        this.#mapa = mapa;

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);

        // Línea de la ruta completa
        L.polyline(this.#puntos_kml, {
            color: "#ff0000",
            weight: 4
        }).addTo(mapa);

        // Chinchetas según los estilos del KML
        const iconos = {
            "#rojo":     this.#crearIconoChincheta("https://maps.google.com/mapfiles/kml/pushpin/red-pushpin.png"),
            "#verde":    this.#crearIconoChincheta("https://maps.google.com/mapfiles/kml/pushpin/grn-pushpin.png"),
            "#azul":     this.#crearIconoChincheta("https://maps.google.com/mapfiles/kml/pushpin/blue-pushpin.png"),
            "#amarillo": this.#crearIconoChincheta("https://maps.google.com/mapfiles/kml/pushpin/ylw-pushpin.png")
        };

        this.#indicadores.forEach((punto) => {
            const icono = iconos[punto.estilo] || iconos["#amarillo"];
            const marcador = L.marker([punto.lat, punto.lon], {
                icon: icono,
                alt: punto.nombre || "Punto anónimo del recorrido"
            }).addTo(mapa);

            // Si el punto tiene nombre (salida, meta, hitos o localidades con nombre), mostrarlo
            if (punto.nombre) {
                marcador.bindTooltip(punto.nombre, {
                    permanent: true,
                    direction: "right"
                });

                const textoPopup = punto.descripcion
                    ? `${punto.nombre} (${punto.descripcion})`
                    : punto.nombre;
                const popupSpan = document.createElement("span");
                popupSpan.textContent = textoPopup;
                marcador.bindPopup(popupSpan);
            }
        });

        setTimeout(() => mapa.invalidateSize(), 0);
    }
}

/**
 * Clase Etapa
 * Lee el archivo XML local de la etapa mediante el API File de HTML5 y construye su representación en el DOM.
 */
class Etapa {
    #xml;
    #docXML;

    constructor() {
        this.#xml = "";
        this.#docXML = null;

        const inputArchivo = document.getElementById("archivoXML");
        if (inputArchivo) {
            inputArchivo.addEventListener("change", this.cargarArchivo.bind(this));
        }
    }

    /**
     * Lee el archivo etapaEsquema.xml seleccionado mediante FileReader.
     */
    cargarArchivo(evento) {
        const archivo = evento.target.files && evento.target.files[0];
        if (!archivo) {
            return;
        }

        const tipoValido = archivo.name.toLowerCase().endsWith(".xml") || archivo.type === "text/xml" || archivo.type === "application/xml";
        if (!tipoValido) {
            console.error("El archivo seleccionado no tiene formato XML.");
            this.mostrarError("El archivo seleccionado no tiene formato XML. Selecciona un archivo .xml válido (por ejemplo, xml/etapaEsquema.xml).");
            return;
        }

        const lector = new FileReader();
        lector.onload = (e) => {
            this.#xml = e.target.result;
            this.procesarXML();
        };
        lector.onerror = () => {
            console.error("Error al leer el archivo XML seleccionado.");
            this.mostrarError("No se pudo leer el archivo seleccionado.");
        };
        lector.readAsText(archivo, "UTF-8");
    }

    /**
     * Muestra un mensaje de error visible bajo el selector de archivo XML.
     */
    mostrarError(mensaje) {
        this.limpiarError();
        const $p = $("<p></p>").attr("role", "alert").text(mensaje);
        const $input = $("main > input#archivoXML");
        if ($input.length > 0) {
            $input.after($p);
        } else {
            $("main").append($p);
        }
    }

    /**
     * Elimina el mensaje de error previo si existiera.
     */
    limpiarError() {
        $("main > p[role='alert']").remove();
    }

    /**
     * Procesa el contenido XML almacenado y actualiza el DOM de etapa.html.
     */
    procesarXML() {
        if (!this.#xml) {
            return;
        }

        const parser = new DOMParser();
        this.#docXML = parser.parseFromString(this.#xml, "application/xml");

        if (this.#docXML.querySelector("parsererror")) {
            console.error("Error al analizar el documento XML.");
            this.mostrarError("El documento XML seleccionado contiene errores de formato y no se pudo procesar.");
            return;
        }

        this.limpiarError();

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargadorKML = new CargadorKML("xml/etapa.kml");
        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }

    /**
     * Obtiene el texto del primer elemento descendiente que coincida con el nombre de etiqueta dado.
     */
    obtenerTexto(contenedor, etiqueta) {
        if (!contenedor) {
            return "";
        }
        const elem = contenedor.getElementsByTagName(etiqueta)[0];
        return elem ? elem.textContent.trim() : "";
    }

    /**
     * Convierte una fecha ISO (YYYY-MM-DD) al formato dd/MM/YYYY.
     */
    formatearFecha(fechaISO) {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaISO);
        if (match) {
            return `${match[3]}/${match[2]}/${match[1]}`;
        }
        return fechaISO;
    }

    /**
     * Convierte una duración ISO 8601 (p. ej. PT3H56M33S) a formato legible (3h 56m 33s).
     */
    formatearDuracion(duracion) {
        const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(duracion);
        if (!match) {
            return duracion;
        }
        const horas = match[1] ? `${match[1]}h ` : "";
        const minutos = match[2] ? `${match[2]}m ` : "";
        const segundos = match[3] ? `${match[3]}s` : "0s";
        return `${horas}${minutos}${segundos}`.trim();
    }

    /**
     * Actualiza el encabezado <h2> con: "Etapa <num_etapa>: <salida_etapa> a <meta_etapa> (<fecha_etapa>)".
     */
    actualizarTitulo() {
        const numEtapa = this.obtenerTexto(this.#docXML, "numero_etapa");
        const salidaElem = this.#docXML.getElementsByTagName("lugar_salida")[0];
        const metaElem = this.#docXML.getElementsByTagName("lugar_meta")[0];
        const salidaEtapa = this.obtenerTexto(salidaElem, "nombre");
        const metaEtapa = this.obtenerTexto(metaElem, "nombre");
        const fechaEtapa = this.formatearFecha(this.obtenerTexto(this.#docXML, "fecha_etapa"));

        $("main > h2").first().text(`Etapa ${numEtapa}: ${salidaEtapa} a ${metaEtapa} (${fechaEtapa})`);
    }

    /**
     * Crea la sección "Datos" con la información general de la etapa y el apartado "Referencias".
     */
    generarInformacionGeneral() {
        const datosEtapa = this.#docXML.getElementsByTagName("datos_etapa")[0];
        const longitudElem = datosEtapa?.getElementsByTagName("longitud_etapa")[0];
        const desnivelElem = datosEtapa?.getElementsByTagName("desnivel_acumulado")[0];
        const tiempoGanador = this.formatearDuracion(this.obtenerTexto(datosEtapa, "tiempo_ganador"));

        const longitudTexto = longitudElem
            ? `${longitudElem.textContent.trim()} ${longitudElem.getAttribute("unidades") || "km"}`
            : "N/D";
        const desnivelTexto = desnivelElem
            ? `${desnivelElem.textContent.trim()} ${desnivelElem.getAttribute("unidades") || "m"}`
            : "N/D";

        const salidaGeo = this.#docXML.getElementsByTagName("lugar_salida")[0]?.getElementsByTagName("georreferenciacion")[0];
        const metaGeo = this.#docXML.getElementsByTagName("lugar_meta")[0]?.getElementsByTagName("georreferenciacion")[0];

        const coordSalida = salidaGeo
            ? `Latitud ${this.obtenerTexto(salidaGeo, "latitud")}, Longitud ${this.obtenerTexto(salidaGeo, "longitud")}, Altitud ${this.obtenerTexto(salidaGeo, "altitud")} m`
            : "N/D";
        const coordMeta = metaGeo
            ? `Latitud ${this.obtenerTexto(metaGeo, "latitud")}, Longitud ${this.obtenerTexto(metaGeo, "longitud")}, Altitud ${this.obtenerTexto(metaGeo, "altitud")} m`
            : "N/D";

        const $seccion = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Datos");
        const $ulDatos = $("<ul></ul>");
        $ulDatos.append($("<li></li>").text(`Longitud: ${longitudTexto}`));
        $ulDatos.append($("<li></li>").text(`Desnivel acumulado: ${desnivelTexto}`));
        $ulDatos.append($("<li></li>").text(`Coordenadas de la salida: ${coordSalida}`));
        $ulDatos.append($("<li></li>").text(`Coordenadas de la meta: ${coordMeta}`));
        $ulDatos.append($("<li></li>").text(`Tiempo del ganador: ${tiempoGanador}`));

        const $h4Refs = $("<h4></h4>").text("Referencias");
        const $ulRefs = $("<ul></ul>");
        const referencias = this.#docXML.getElementsByTagName("referencia");

        for (let i = 0; i < referencias.length; i++) {
            const titulo = this.obtenerTexto(referencias[i], "titulo");
            const fuente = this.obtenerTexto(referencias[i], "fuente");
            const enlace = this.obtenerTexto(referencias[i], "enlace");

            const $li = $("<li></li>");
            const $a = $("<a></a>")
                .attr("href", enlace)
                .attr("target", "_blank")
                .attr("rel", "noopener noreferrer")
                .text(`${titulo} (${fuente})`);
            $li.append($a);
            $ulRefs.append($li);
        }

        $seccion.append($h3, $ulDatos, $h4Refs, $ulRefs);
        $("main > h2").first().after($seccion);
    }

    /**
     * Crea la sección "Clasificaciones" con las listas ordenadas de etapa, general y general por equipos.
     */
    generarClasificaciones() {
        const $seccion = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Clasificaciones");
        $seccion.append($h3);

        // Clasificación de la etapa
        const clasifEtapa = this.#docXML.getElementsByTagName("clasificacion_individual_etapa")[0];
        if (clasifEtapa) {
            $seccion.append($("<h4></h4>").text("Clasificación de la etapa"));
            const $olEtapa = $("<ol></ol>");
            const ciclistas = clasifEtapa.getElementsByTagName("ciclista");
            for (let i = 0; i < ciclistas.length; i++) {
                const nombre = this.obtenerTexto(ciclistas[i], "nombre");
                const equipo = this.obtenerTexto(ciclistas[i], "equipo");
                const tiempo = this.formatearDuracion(this.obtenerTexto(ciclistas[i], "tiempo_etapa"));
                const diferencia = this.obtenerTexto(ciclistas[i], "diferencia");
                const textoDif = diferencia ? ` (+${this.formatearDuracion(diferencia)})` : "";
                $olEtapa.append($("<li></li>").text(`${nombre} (${equipo}) - ${tiempo}${textoDif}`));
            }
            $seccion.append($olEtapa);
        }

        // Clasificación general
        const clasifGeneral = this.#docXML.getElementsByTagName("clasificacion_general")[0];
        if (clasifGeneral) {
            $seccion.append($("<h4></h4>").text("Clasificación general"));
            const $olGeneral = $("<ol></ol>");
            const ciclistas = clasifGeneral.getElementsByTagName("ciclista");
            for (let i = 0; i < ciclistas.length; i++) {
                const nombre = this.obtenerTexto(ciclistas[i], "nombre");
                const equipo = this.obtenerTexto(ciclistas[i], "equipo");
                const tiempo = this.formatearDuracion(this.obtenerTexto(ciclistas[i], "tiempo_general"));
                const diferencia = this.obtenerTexto(ciclistas[i], "diferencia");
                const textoDif = diferencia ? ` (+${this.formatearDuracion(diferencia)})` : "";
                $olGeneral.append($("<li></li>").text(`${nombre} (${equipo}) - ${tiempo}${textoDif}`));
            }
            $seccion.append($olGeneral);
        }

        // Clasificación general por equipos
        const clasifEquipos = this.#docXML.getElementsByTagName("clasificacion_equipos")[0];
        if (clasifEquipos) {
            $seccion.append($("<h4></h4>").text("Clasificación general por equipos"));
            const $olEquipos = $("<ol></ol>");
            const equipos = clasifEquipos.getElementsByTagName("equipo");
            for (let i = 0; i < equipos.length; i++) {
                const nombre = this.obtenerTexto(equipos[i], "nombre");
                const tiempo = this.formatearDuracion(this.obtenerTexto(equipos[i], "tiempo_equipos"));
                const diferencia = this.obtenerTexto(equipos[i], "diferencia");
                const textoDif = diferencia ? ` (+${this.formatearDuracion(diferencia)})` : "";
                $olEquipos.append($("<li></li>").text(`${nombre} - ${tiempo}${textoDif}`));
            }
            $seccion.append($olEquipos);
        }

        $("main").append($seccion);
    }

    /**
     * Crea la sección "Multimedia" con las fotografías, vídeos y audios definidos en el archivo XML.
     */
    generarMultimedia() {
        const $seccion = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Multimedia");
        $seccion.append($h3);

        // Fotografías
        const fotografias = this.#docXML.getElementsByTagName("fotografia");
        for (let i = 0; i < fotografias.length; i++) {
            const ruta = fotografias[i].textContent.trim();
            const nombreArchivo = ruta.split("/").pop().replace(/\.[^.]+$/, "");
            const $img = $("<img>")
                .attr("src", ruta)
                .attr("alt", `Fotografía de la etapa: ${nombreArchivo}`);
            $seccion.append($img);
        }

        // Vídeos
        const videos = this.#docXML.getElementsByTagName("video");
        for (let i = 0; i < videos.length; i++) {
            const ruta = videos[i].textContent.trim();
            const ext = ruta.split(".").pop().toLowerCase();
            const tipo = ext === "webm" ? "video/webm" : "video/mp4";
            const $video = $("<video controls preload=\"auto\"></video>");
            const $source = $("<source />")
                .attr("src", ruta)
                .attr("type", tipo);
            $video.append($source);
            $seccion.append($video);
        }

        // Audios
        const sonidos = this.#docXML.getElementsByTagName("sonido");
        for (let i = 0; i < sonidos.length; i++) {
            const ruta = sonidos[i].textContent.trim();
            const ext = ruta.split(".").pop().toLowerCase();
            const tipo = ext === "wav" ? "audio/wav" : (ext === "ogg" ? "audio/ogg" : "audio/mpeg");
            const $audio = $("<audio controls></audio>");
            const $source = $("<source />")
                .attr("src", ruta)
                .attr("type", tipo);
            $audio.append($source);
            $seccion.append($audio);
        }

        $("main").append($seccion);
    }

    /**
     * Crea la sección "Altimetría" con el gráfico SVG de la etapa.
     */
    generarAltimetria() {
        const $seccion = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Altimetría");
        const $img = $("<img>")
            .attr("src", "xml/altimetria.svg")
            .attr("alt", "Gráfico del perfil de altimetría de la etapa")
            .attr("width", "640")
            .attr("height", "299");

        $seccion.append($h3, $img);
        $("main").append($seccion);
    }

    /**
     * Elimina el <label> y el <input> de selección del archivo XML en etapa.html.
     */
    limpiarSelector() {
        $("main > label[for='archivoXML'], main > input#archivoXML").remove();
    }
}

const etapa = new Etapa();
