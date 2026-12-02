/**
 * Clase Menu
 * Gestiona la apertura y cierre del menú de navegación en dispositivos móviles.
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
        const nav = document.querySelector("nav");
        if (!nav || !this.boton) {
            return;
        }

        nav.classList.toggle("abierto");
        const estaAbierto = nav.classList.contains("abierto");

        this.boton.textContent = estaAbierto ? "x" : "☰";
        this.boton.setAttribute("aria-expanded", estaAbierto ? "true" : "false");
    }
}

const menu = new Menu();
