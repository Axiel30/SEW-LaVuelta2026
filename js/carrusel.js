"use strict";

/**
 * Clase Carrusel
 * Permite obtener y rotar fotografías de la API de Flickr sobre La Vuelta Ciclista a España 2026.
 */
class Carrusel {
    constructor(busqueda = "lavuelta") {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
        this.datosJSON = null;
        this.intervalo = null;
    }

    /**
     * Realiza una llamada AJAX mediante jQuery a la API de Flickr
     * para obtener un objeto JSON con las imágenes que responden al término de búsqueda.
     */
    getFotografias() {
        const flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

        return $.getJSON(flickrAPI, {
            tags: this.busqueda,
            tagmode: "any",
            format: "json"
        })
        .done((data) => {
            this.datosJSON = data;
            this.procesarJSONFotografias(data);
            this.mostrarFotografias();
        })
        .fail((jqxhr, textStatus, error) => {
            console.error("Error al obtener las fotografías de Flickr:", textStatus, error);
            this.mostrarError("No se pudieron cargar las fotografías de Flickr en este momento.");
        });
    }

    /**
     * Muestra un mensaje de error en el contenedor del carrusel si falla la petición a Flickr.
     */
    mostrarError(mensaje) {
        $("main > article:has(h2:contains('Instantáneas de LaVuelta'))").remove();
        const $articulo = $("<article></article>");
        const $h2 = $("<h2></h2>").text("Instantáneas de LaVuelta");
        const $p = $("<p></p>").text(mensaje);
        $articulo.append($h2, $p);

        const $h2Inicio = $("main > h2:first-of-type");
        if ($h2Inicio.length > 0) {
            $h2Inicio.after($articulo);
        } else {
            $("main").prepend($articulo);
        }
    }

    /**
     * Extrae la información de 5 fotografías diferentes del objeto JSON obtenido.
     * Convierte las URLs de las imágenes para que tengan un tamaño de 640 en el borde más grande (sufijo _z).
     */
    procesarJSONFotografias(datos) {
        const respuesta = datos || this.datosJSON;
        if (!respuesta || !Array.isArray(respuesta.items)) {
            return;
        }

        this.datosJSON = respuesta;
        this.fotografias = [];
        const urlsVistas = new Set();
        const maximoFotos = this.maximo + 1;

        for (let i = 0; i < respuesta.items.length && this.fotografias.length < maximoFotos; i++) {
            const item = respuesta.items[i];
            const mediaUrl = item?.media?.m;
            if (!mediaUrl || typeof mediaUrl !== "string") {
                continue;
            }

            const url640 = mediaUrl.replace(/_m(\.\w+)$/, "_z$1");
            if (urlsVistas.has(url640)) {
                continue;
            }
            urlsVistas.add(url640);

            const titulo = item.title && item.title.trim() !== "" ? item.title.trim() : "Instantánea de LaVuelta";

            this.fotografias.push({
                url: url640,
                titulo: titulo
            });
        }
    }

    /**
     * Muestra la primera de las 5 imágenes obtenidas dentro de un artículo
     * con un encabezado de orden 2 con el texto "Instantáneas de LaVuelta".
     * Programa el cambio de imagen cada 3 segundos mediante setInterval y bind.
     */
    mostrarFotografias() {
        if (!this.fotografias || this.fotografias.length === 0) {
            this.mostrarError("No se encontraron fotografías disponibles.");
            return;
        }

        this.actual = 0;
        $("main > article:has(h2:contains('Instantáneas de LaVuelta'))").remove();

        const primeraFoto = this.fotografias[this.actual];

        const $articulo = $("<article></article>");
        const $h2 = $("<h2></h2>").text("Instantáneas de LaVuelta");
        const $img = $("<img>")
            .attr("src", primeraFoto.url)
            .attr("alt", primeraFoto.titulo);

        $articulo.append($h2);
        $articulo.append($img);

        const $h2Inicio = $("main > h2:first-of-type");
        if ($h2Inicio.length > 0) {
            $h2Inicio.after($articulo);
        } else {
            $("main").prepend($articulo);
        }

        if (this.intervalo) {
            clearInterval(this.intervalo);
            this.intervalo = null;
        }
        if (this.fotografias.length > 1) {
            this.intervalo = setInterval(this.cambiarFotografia.bind(this), 3000);
        }
    }

    /**
     * Modifica la fotografía mostrada avanzando por las fotos obtenidas.
     * Al alcanzar la última foto vuelve a empezar por la primera.
     */
    cambiarFotografia() {
        if (this.fotografias.length === 0) {
            return;
        }

        const limite = Math.min(this.maximo, this.fotografias.length - 1);
        this.actual++;
        if (this.actual > limite) {
            this.actual = 0;
        }

        const foto = this.fotografias[this.actual];
        if (foto) {
            $("article h2 + img")
                .attr("src", foto.url)
                .attr("alt", foto.titulo);
        }
    }
}

const carrusel = new Carrusel();
carrusel.getFotografias();
