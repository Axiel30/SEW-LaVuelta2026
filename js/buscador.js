/**
 * Clase Buscador
 * Permite buscar texto en el documento actual y resaltar las coincidencias en pantalla.
 */
class Buscador {
    constructor() {
        const imagenLupa = document.querySelector("search label img");
        if (imagenLupa) {
            imagenLupa.addEventListener("click", this.buscar.bind(this));
        }

        const inputBusqueda = document.querySelector("search input");
        if (inputBusqueda) {
            inputBusqueda.addEventListener("keypress", (event) => {
                if (event.key === "Enter") {
                    this.buscar();
                }
            });
        }
    }

    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");
        marcas.forEach((marca) => {
            marca.replaceWith(document.createTextNode(marca.textContent));
        });
        document.body.normalize();
    }

    buscar() {
        this.limpiar_busqueda();

        const input = document.querySelector("search input");
        if (!input) {
            return;
        }

        const texto_buscar = input.value.trim();
        if (texto_buscar === "") {
            return;
        }

        const regex = new RegExp(texto_buscar, "gi");
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const resultados = [];

        let nodo = walker.nextNode();
        while (nodo) {
            const dentroDeSearch = nodo.parentElement && nodo.parentElement.closest("search");
            const esScriptOEstilo = nodo.parentElement && ["SCRIPT", "STYLE"].includes(nodo.parentElement.tagName);

            regex.lastIndex = 0;
            if (!dentroDeSearch && !esScriptOEstilo && regex.test(nodo.textContent)) {
                resultados.push(nodo);
            }
            nodo = walker.nextNode();
        }

        resultados.forEach((node) => {
            const partes = node.textContent.split(new RegExp(`(${texto_buscar})`, "gi"));
            node.replaceWith(...partes.map((parte, indice) => {
                if (indice % 2 === 0) {
                    return document.createTextNode(parte);
                }
                const marca = document.createElement("mark");
                marca.textContent = parte;
                return marca;
            }));
        });
    }
}

const buscador = new Buscador();
