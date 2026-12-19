"use strict";

/**
 * Clase Menu
 * Gestiona la apertura y cierre del menú de navegación en dispositivos móviles y tabletas.
 */
class Menu {
    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("header nav");

        if (this.boton) {
            this.boton.addEventListener("click", this.desplegar.bind(this));
        }
    }

    desplegar() {
        const nav = this.menu || document.querySelector("nav");
        if (!nav || !this.boton) {
            return;
        }

        const estaAbierto = nav.classList.toggle("abierto");

        this.boton.textContent = estaAbierto ? "x" : "☰";
        this.boton.setAttribute("aria-expanded", estaAbierto ? "true" : "false");
        this.boton.setAttribute(
            "aria-label",
            estaAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"
        );
    }
}

const menu = new Menu();
