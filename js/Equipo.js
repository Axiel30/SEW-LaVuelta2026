/**
 * Clase Equipo
 * Representa la información de un equipo ciclista de La Vuelta 2026.
 */
class Equipo {
    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.director = "";
        this.categoria = "";
        this.paginaWeb = "";
    }

    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    datosBasicos() {
        return `${this.nombre} (Código UCI: ${this.codigoUCI})`;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `
            <ul>
                <li><strong>Director:</strong> ${this.director}</li>
                <li><strong>Categoría:</strong> ${this.categoria}</li>
            </ul>
        `;
    }

    getPaginaWeb() {
        // Selecciona la primera sección del documento
        const primeraSeccion = document.querySelector('section');
        
        if (primeraSeccion) {
            const parrafo = document.createElement('p');
            parrafo.innerHTML = `<strong>Página oficial:</strong> <a href="${this.paginaWeb}" target="_blank">Ficha en La Vuelta</a>`;
            primeraSeccion.appendChild(parrafo);
        } else {
            console.error("No se encontró ninguna etiqueta <section> en el HTML.");
        }
    }
}

// 1. Crear el objeto de la clase Equipo
const miEquipo = new Equipo("Soudal Quick-Step", "SOQ", "Bélgica");

// 2. Inicializar los valores (usamos el enlace de La Vuelta como indica el enunciado)
miEquipo.rellenarAtributos(
    "Patrick Lefevere", 
    "UCI WorldTeam", 
    "https://www.lavuelta.es/es/equipo/SOQ/soudal-quick-step"
);

// 3. Crear una nueva sección dinámicamente
const nuevaSeccion = document.createElement("section");

// 4. Crear el encabezado h3 con el nombre, código UCI y país
const encabezadoH3 = document.createElement("h3");
encabezadoH3.textContent = `${miEquipo.datosBasicos()} - ${miEquipo.getPais()}`;
nuevaSeccion.appendChild(encabezadoH3);

// 5. Insertar la lista no ordenada (información secundaria) dentro de la sección
nuevaSeccion.insertAdjacentHTML("beforeend", miEquipo.getInformacionSecundaria());

// 6. Buscar el encabezado h2 para insertar la sección justo después.
const encabezadoH2 = document.querySelector("main h2");

if (encabezadoH2) {
    // Inserta la nueva sección a continuación del h2
    encabezadoH2.insertAdjacentElement("afterend", nuevaSeccion);
} else {
    // Fallback: si no hay h2, lo metemos al principio del main
    document.querySelector("main").prepend(nuevaSeccion);
}

// 7. Invocar al método para añadir la página web.
miEquipo.getPaginaWeb();