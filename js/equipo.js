"use strict";

/**
 * Clase Ciclista
 * Representa la información de un corredor perteneciente a un equipo de La Vuelta 2026.
 */
class Ciclista {
    constructor(dorsal, nacionalidad, nacionalidadCodigo, nombre, apellidos, fechaNacimiento) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidadCodigo = nacionalidadCodigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
    }

    getNombreCompleto() {
        return `${this.nombre} - ${this.apellidos}`;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return `${this.fechaNacimiento}, ${this.nacionalidad}`;
    }
}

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
        this.alineacion = [];
        this.errorCarga = null;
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

    async leerEquipo() {
        this.errorCarga = null;
        try {
            const respuesta = await fetch("js/lavuelta.json");
            if (!respuesta.ok) {
                throw new Error(`Error al leer el fichero JSON: ${respuesta.status}`);
            }
            const datos = await respuesta.json();
            const equipoEncontrado = datos.equipos.find(
                (equipo) => equipo.codigo_uci === this.codigoUCI
            );
            if (equipoEncontrado) {
                this.alinearCiclistas(equipoEncontrado);
            } else {
                this.alineacion = [];
                this.errorCarga = `No se encontró ningún equipo con el código UCI ${this.codigoUCI}.`;
                console.error(this.errorCarga);
            }
        } catch (error) {
            this.alineacion = [];
            this.errorCarga = "No se pudo cargar la alineación de corredores en este momento.";
            console.error("Error al leer la información del equipo:", error);
        }
    }

    alinearCiclistas(infoEquipo) {
        this.alineacion = [];
        const corredores = Array.isArray(infoEquipo) ? infoEquipo : (infoEquipo?.corredores ?? []);
        corredores.forEach((corredor) => {
            const ciclista = new Ciclista(
                corredor.dorsal,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento
            );
            this.alineacion.push(ciclista);
        });
    }

    mostrarAlineacion() {
        const secciones = Array.from(document.querySelectorAll("main > section"));
        const seccionAlineacion = secciones.find((seccion) =>
            seccion.querySelector("h3")?.textContent.includes("Alineación")
        ) || secciones[secciones.length - 1];

        if (!seccionAlineacion) {
            console.error("No se encontró la sección de alineación en el HTML.");
            return;
        }

        // Limpiar contenido previo (conservando el encabezado <h3>) para evitar duplicados
        seccionAlineacion.querySelectorAll("article, p").forEach((el) => el.remove());

        if (this.errorCarga || this.alineacion.length === 0) {
            const aviso = document.createElement("p");
            aviso.textContent = this.errorCarga || "No hay corredores disponibles para este equipo.";
            seccionAlineacion.appendChild(aviso);
            return;
        }

        const alineacionOrdenada = [...this.alineacion].sort(
            (a, b) => Number(a.getDorsal()) - Number(b.getDorsal())
        );

        alineacionOrdenada.forEach((ciclista) => {
            const articulo = document.createElement("article");

            const nombre = document.createElement("h4");
            nombre.textContent = ciclista.getNombreCompleto();

            const icono = document.createElement("img");
            icono.src = "multimedia/icono-ciclista.png";
            icono.width = 128;
            icono.height = 128;
            icono.alt = "Icono de ciclista genérico";

            const dorsal = document.createElement("p");
            dorsal.textContent = `Dorsal: ${ciclista.getDorsal()}`;

            const infoAdicional = document.createElement("p");
            infoAdicional.textContent = ciclista.getInformacionAdicional();

            articulo.append(nombre, icono, dorsal, infoAdicional);
            seccionAlineacion.appendChild(articulo);
        });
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
    const main = document.querySelector("main");
    if (main) {
        main.prepend(nuevaSeccion);
    }
}

// 7. Invocar al método para añadir la página web.
miEquipo.getPaginaWeb();

// 8. Leer la información del fichero JSON y mostrar la alineación tras incluir la página web.
miEquipo.leerEquipo().then(() => {
    miEquipo.mostrarAlineacion();
});