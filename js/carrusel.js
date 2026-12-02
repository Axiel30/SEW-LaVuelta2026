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
        this.fotos = [];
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
        });
    }

    /**
     * Extrae la información de 5 fotografías diferentes del objeto JSON obtenido.
     * Convierte las URLs de las imágenes para que tengan un tamaño de 640 en el borde más grande (sufijo _z.jpg).
     */
    procesarJSONFotografias(datos) {
        const respuesta = datos || this.datosJSON;
        if (!respuesta || !respuesta.items) {
            return;
        }

        this.datosJSON = respuesta;
        this.fotografias = [];

        const total = Math.min(this.maximo + 1, respuesta.items.length);
        for (let i = 0; i < total; i++) {
            const item = respuesta.items[i];
            const url640 = item.media.m.replace("_m.jpg", "_z.jpg");
            const titulo = item.title && item.title.trim() !== "" ? item.title.trim() : "Instantánea de LaVuelta";

            this.fotografias.push({
                url: url640,
                titulo: titulo
            });
        }
        this.fotos = this.fotografias;
    }

    /**
     * Muestra la primera de las 5 imágenes obtenidas dentro de un artículo
     * con un encabezado de orden 2 con el texto "Instantáneas de LaVuelta".
     * Programa el cambio de imagen cada 3 segundos mediante setInterval y bind.
     */
    mostrarFotografias() {
        if (!this.fotografias || this.fotografias.length === 0) {
            return;
        }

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
        }
        this.intervalo = setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    /**
     * Modifica la fotografía mostrada avanzando por las 5 fotos obtenidas.
     * Al alcanzar la quinta foto vuelve a empezar por la primera.
     */
    cambiarFotografia() {
        this.actual++;
        if (this.actual > this.maximo) {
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
