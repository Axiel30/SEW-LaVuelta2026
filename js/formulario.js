"use strict";

/**
 * Clase Formulario
 * Gestiona la exclusión mutua de los checkbox y evalúa las respuestas del cuestionario en juegos.html.
 */
class Formulario {
    constructor() {
        this.puntuacion = 0;
        this.dureza = "";
        this.descripcion = "";
        this.usuario = "";
        this.form = null;
        this.parrafoResultado = null;

        const checkboxesHitos = document.querySelectorAll('form input[type="checkbox"][name="hitos"]');
        checkboxesHitos.forEach((checkbox) => {
            checkbox.addEventListener("change", () => {
                if (checkbox.checked) {
                    checkboxesHitos.forEach((otro) => {
                        if (otro !== checkbox) {
                            otro.checked = false;
                        }
                    });
                }
            });
        });

        const rangoDureza = document.querySelector('form input[type="range"][name="dureza"]');
        const salidaDureza = document.querySelector('form output[for="dificultadEtapa"]');
        if (rangoDureza && salidaDureza) {
            salidaDureza.textContent = rangoDureza.value;
            rangoDureza.addEventListener("input", () => {
                salidaDureza.textContent = rangoDureza.value;
            });
        }

        const botonSubmit = document.querySelector('form button[type="submit"]');
        if (botonSubmit) {
            botonSubmit.addEventListener("click", (event) => this.analizar(event));
        }
    }

    analizar(event) {
        event.preventDefault();
        this.puntuacion = 0;

        const form = event.target.closest("form");
        if (!form || !form.reportValidity()) {
            return;
        }
        this.form = form;

        const numeroEtapa = form.querySelector('input[name="numero-etapa"]')?.value.trim();
        if (numeroEtapa === "16") {
            this.puntuacion++;
        }

        const fechaEtapa = form.querySelector('input[name="fecha-etapa"]')?.value;
        if (fechaEtapa === "2026-09-08") {
            this.puntuacion++;
        }

        const salida = form.querySelector('select[name="salida"]')?.value;
        if (salida === "cortegana") {
            this.puntuacion++;
        }

        const llegada = form.querySelector('select[name="llegada"]')?.value;
        if (llegada === "la_rabida") {
            this.puntuacion++;
        }

        const tipoEtapa = form.querySelector('input[name="tipoEtapa"]:checked')?.value;
        if (tipoEtapa === "Media montaña") {
            this.puntuacion++;
        }

        const hitosChecked = Array.from(form.querySelectorAll('input[name="hitos"]:checked')).map(cb => cb.value);
        const hitosValidos = ["Sprint intermedio", "Sprint bonificado"];
        if (hitosChecked.length === 1 && hitosValidos.includes(hitosChecked[0])) {
            this.puntuacion++;
        }

        const longitud = form.querySelector('input[name="longitud"]')?.value.trim().replace(',', '.');
        if (longitud !== "" && Number(longitud) === 181.1) {
            this.puntuacion++;
        }

        const desnivel = form.querySelector('input[name="desnivel"]')?.value.trim();
        if (desnivel !== "" && Number(desnivel) === 2256) {
            this.puntuacion++;
        }

        this.dureza = form.querySelector('input[name="dureza"]')?.value ?? "";
        this.descripcion = form.querySelector('textarea[name="descripcion"]')?.value.trim() || "Sin descripción";
        this.usuario = form.querySelector('input[name="usuario"]')?.value.trim() || "Anónimo";

        this.calificar();
    }

    calificar() {
        if (!this.form) {
            return;
        }

        if (this.parrafoResultado) {
            this.parrafoResultado.remove();
        }

        const parrafo = document.createElement("p");
        parrafo.textContent = `${this.usuario} has obtenido ${this.puntuacion} de 8 puntos, la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${this.descripcion}`;

        this.form.insertAdjacentElement("afterend", parrafo);
        this.parrafoResultado = parrafo;
    }
}

const formulario = new Formulario();
