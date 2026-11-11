/**
 * Clase Ciudad
 * Representa la información de la ciudad de salida de una etapa de La Vuelta 2026.
 */
class Ciudad {
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.poblacion = 0;
        this.coordenadas = { lat: 0, lon: 0 };
    }

    rellenarAtributos(poblacion, coordenadas) {
        this.poblacion = poblacion;
        this.coordenadas = coordenadas;
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `
            <ul>
                <li>Gentilicio: ${this.gentilicio}</li>
                <li>Población: ${this.poblacion} habitantes</li>
            </ul>
        `;
    }

    escribeCoordenadas() {
        // Busca la primera etiqueta <section> en el documento
        const primeraSeccion = document.querySelector('section');
        
        if (primeraSeccion) {
            const parrafo = document.createElement('p');
            parrafo.textContent = `Coordenadas: Latitud ${this.coordenadas.lat}, Longitud ${this.coordenadas.lon}`;
            primeraSeccion.appendChild(parrafo);
        }
    }
}

// =======================================================================
// TAREA 5: Instanciación e inclusión de información en el HTML
// =======================================================================

// 1. Crear el objeto de la clase Ciudad (Datos basados en el XML)
const ciudadSalida = new Ciudad("Cortegana", "España", "Corteganés");

// 2. Inicializar los valores usando rellenarAtributos
const coordenadasCortegana = {
    lat: 37.915, 
    lon: -6.837  
};
ciudadSalida.rellenarAtributos(4603, coordenadasCortegana);

// 3. Crear un nuevo elemento <section>
const nuevaSeccion = document.createElement("section");

// 4. Crear el encabezado <h3> con el nombre y el país y añadirlo a la sección
const encabezadoH3 = document.createElement("h3");
encabezadoH3.textContent = `${ciudadSalida.getCiudad()} - ${ciudadSalida.getPais()}`;
nuevaSeccion.appendChild(encabezadoH3);

// 5. Insertar la lista no ordenada (información secundaria) dentro de la sección
nuevaSeccion.insertAdjacentHTML("beforeend", ciudadSalida.getInformacionSecundaria());

// 6. Buscar el encabezado <h2> que contiene el texto "meteorología" (o "Meteorología")
const encabezadosH2 = document.querySelectorAll("h2");
let h2Meteorologia = null;

for (let h2 of encabezadosH2) {
    if (h2.textContent.toLowerCase().includes("meteorolog")) {
        h2Meteorologia = h2;
        break;
    }
}

// 7. Insertar la nueva sección de forma adyacente (justo después del <h2>)
if (h2Meteorologia) {
    h2Meteorologia.insertAdjacentElement("afterend", nuevaSeccion);
} else {
     // Fallback por si no existe el h2 con ese texto exacto, se inserta en el main
    const main = document.querySelector("main");
    if (main) {
        main.appendChild(nuevaSeccion);
    }
}

// 8. Invocar al método para añadir las coordenadas
// La nueva sección insertada tras el h2 es la primera <section> del documento,
// por lo que document.querySelector('section') dentro del método la encontrará.
ciudadSalida.escribeCoordenadas();