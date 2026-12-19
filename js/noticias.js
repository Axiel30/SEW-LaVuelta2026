"use strict";

/**
 * Clase Noticias
 * Gestiona el consumo del servicio web de noticias TheNewsApi mediante fetch()
 * para obtener y presentar noticias sobre La Vuelta Ciclista a España 2026 y el equipo asignado (Soudal Quick-Step).
 */
class Noticias {
    /**
     * El constructor debe inicializar los siguientes atributos:
     * - busqueda: término de búsqueda en la llamada a TheNewsAPI
     * - url: parte fija de la URL de la API de TheNewsApi
     */
    constructor(busqueda = '"La Vuelta" | "Soudal Quick-Step"') {
        this.busqueda = busqueda;
        this.url = "https://api.thenewsapi.com/v1/news/all";
        // Clave de API de TheNewsApi
        this.apiKey = "iwJEHD6CKner9iW36RICsW3vXkUCW8ZRaBF60uxy";
        this.noticias = [];
    }

    /**
     * Realiza una llamada al servicio web de noticias utilizando fetch().
     * Devuelve un objeto Promise del que se obtiene la información en formato JSON.
     */
    buscar() {
        const queryURL = `${this.url}?api_token=${this.apiKey}&search=${encodeURIComponent(this.busqueda)}&language=es&limit=3`;

        return fetch(queryURL)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Error en la llamada a TheNewsApi: ${response.status} ${response.statusText}`);
                }
                return response.json();
            })
            .then((datosJSON) => {
                this.procesarInformacion(datosJSON);
                return datosJSON;
            })
            .catch((error) => {
                console.error("Error al obtener las noticias de TheNewsApi:", error);

                $("main > section:has(h3:contains('Noticias'))").remove();
                const $seccionError = $("<section></section>")
                    .append($("<h3></h3>").text("Noticias"))
                    .append($("<p></p>").text("No se han podido obtener las noticias en este momento."));

                const $carrusel = $("main > article:has(h2:contains('Instantáneas de LaVuelta'))");
                if ($carrusel.length > 0) {
                    $carrusel.after($seccionError);
                } else {
                    $("main").append($seccionError);
                }
            });
    }

    /**
     * Procesa la información del objeto JSON y añade los elementos HTML a index.html.
     * Crea una sección con título "Noticias" después del carrusel de imágenes,
     * incorporando para cada noticia: titular (h4), entradilla (p) y enlace a la fuente (a).
     */
    procesarInformacion(datosJSON) {
        if (!datosJSON) {
            return;
        }

        const articulos = datosJSON.data || datosJSON.articles || [];
        this.noticias = articulos;

        // Si ya existiese una sección previa de noticias se elimina para evitar duplicidades
        $("main > section:has(h3:contains('Noticias'))").remove();

        const $seccion = $("<section></section>");
        const $h3 = $("<h3></h3>").text("Noticias");
        $seccion.append($h3);

        articulos.forEach((noticia) => {
            const $articulo = $("<article></article>");

            const titular = noticia.title || "Noticia de La Vuelta";
            const $h4 = $("<h4></h4>").text(titular);

            const entradilla = noticia.description || noticia.snippet || "Sin entradilla disponible.";
            const $pEntradilla = $("<p></p>").text(entradilla);

            const urlFuente = noticia.url || "#";
            const fuenteNombre = noticia.source || "Fuente original";
            const $pEnlace = $("<p></p>");
            const $enlace = $("<a></a>")
                .attr("href", urlFuente)
                .attr("target", "_blank")
                .attr("rel", "noopener noreferrer")
                .text(`Leer noticia completa en ${fuenteNombre}`);
            $pEnlace.append($enlace);

            $articulo.append($h4);
            $articulo.append($pEntradilla);
            $articulo.append($pEnlace);

            $seccion.append($articulo);
        });

        // Insertar la sección después del carrusel de imágenes o al final de main
        const $carrusel = $("main > article:has(h2:contains('Instantáneas de LaVuelta'))");
        if ($carrusel.length > 0) {
            $carrusel.after($seccion);
        } else {
            $("main").append($seccion);
        }
    }
}

// Instanciación y ejecución de la búsqueda de noticias al cargar el script
const noticias = new Noticias('"La Vuelta" | "Soudal Quick-Step"');
noticias.buscar();
