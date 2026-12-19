"use strict";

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
            inputBusqueda.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    this.buscar();
                }
            });

            inputBusqueda.addEventListener("search", () => {
                if (inputBusqueda.value.trim() === "") {
                    this.limpiar_busqueda();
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

        const texto_escapado = texto_buscar.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(texto_escapado, "gi");
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const resultados = [];

        let nodo = walker.nextNode();
        while (nodo) {
            const padre = nodo.parentElement;
            const dentroDeSearchOSvg = padre && (padre.closest("search") || padre.closest("svg"));
            const esElementoNoValido = padre && ["SCRIPT", "STYLE", "OPTION", "TEXTAREA", "NOSCRIPT", "TEMPLATE", "TITLE"].includes(padre.tagName);

            regex.lastIndex = 0;
            if (!dentroDeSearchOSvg && !esElementoNoValido && regex.test(nodo.textContent)) {
                resultados.push(nodo);
            }
            nodo = walker.nextNode();
        }

        resultados.forEach((node) => {
            const partes = node.textContent.split(new RegExp(`(${texto_escapado})`, "gi"));
            const nodosNuevos = [];
            partes.forEach((parte, indice) => {
                if (parte === "") {
                    return;
                }
                if (indice % 2 === 0) {
                    nodosNuevos.push(document.createTextNode(parte));
                } else {
                    const marca = document.createElement("mark");
                    marca.textContent = parte;
                    nodosNuevos.push(marca);
                }
            });
            node.replaceWith(...nodosNuevos);
        });
    }
}

const buscador = new Buscador();
