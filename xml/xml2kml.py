# -*- coding: utf-8 -*-
import sys
import xml.etree.ElementTree as ET


class Kml:
    """
    Genera un archivo KML con puntos (chinchetas) y línea de recorrido,
    siguiendo la estructura de 02020-KML.py y rutaOviedo.kml.
    """

    def __init__(self, nombre_documento="Planimetría de la Etapa"):
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')
        ET.SubElement(self.doc, 'name').text = nombre_documento
        self._definir_estilos_chinchetas()

    def _definir_estilos_chinchetas(self):
        """Define los estilos de chinchetas (pushpin) según los colores de la documentación."""
        chinchetas = {
            'rojo': 'http://maps.google.com/mapfiles/kml/pushpin/red-pushpin.png',
            'verde': 'http://maps.google.com/mapfiles/kml/pushpin/grn-pushpin.png',
            'azul': 'http://maps.google.com/mapfiles/kml/pushpin/blue-pushpin.png',
            'amarillo': 'http://maps.google.com/mapfiles/kml/pushpin/ylw-pushpin.png',
        }
        for id_estilo, url_icono in chinchetas.items():
            estilo = ET.SubElement(self.doc, 'Style', id=id_estilo)
            icon_style = ET.SubElement(estilo, 'IconStyle')
            ET.SubElement(icon_style, 'scale').text = '1.1'
            icono = ET.SubElement(icon_style, 'Icon')
            ET.SubElement(icono, 'href').text = url_icono
            ET.SubElement(
                icon_style,
                'hotSpot',
                x="20",
                y="2",
                xunits="pixels",
                yunits="pixels"
            )

    def addPlacemark(self, nombre, descripcion, long, lat, alt, modoAltitud, estilo):
        """
        Añade un elemento <Placemark> con <Point>.
        Solo incluye <name> si el punto tiene nombre (los anónimos sin nombre no llevan etiqueta).
        """
        pm = ET.SubElement(self.doc, 'Placemark')
        if nombre:
            ET.SubElement(pm, 'name').text = nombre
        if descripcion:
            ET.SubElement(pm, 'description').text = descripcion
        if estilo:
            ET.SubElement(pm, 'styleUrl').text = estilo

        punto = ET.SubElement(pm, 'Point')
        ET.SubElement(punto, 'coordinates').text = f"{long},{lat},{alt}"
        ET.SubElement(punto, 'altitudeMode').text = modoAltitud

    def addLineString(self, nombre, extrude, tesela, listaCoordenadas, modoAltitud, color, ancho):
        """Añade un elemento <Placemark> con <LineString> siguiendo 02020-KML.py."""
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre

        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls, 'extrude').text = extrude
        ET.SubElement(ls, 'tessellate').text = tesela
        ET.SubElement(ls, 'coordinates').text = listaCoordenadas
        ET.SubElement(ls, 'altitudeMode').text = modoAltitud

        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement(linea, 'color').text = color
        ET.SubElement(linea, 'width').text = ancho

    def escribir(self, nombreArchivoKML):
        """Escribe el archivo KML formateado en UTF-8."""
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)


class GeneradorKML:
    """
    Lee etapaEsquema.xml mediante expresiones XPath y utiliza la clase Kml
    para generar etapa.kml con la planimetría de la etapa.
    """

    def __init__(self, archivo_xml):
        self.archivo_xml = archivo_xml
        self.espacio_nombres = {'uo': 'http://www.uniovi.es'}
        self.arbol = None
        self.raiz = None
        try:
            self.arbol = ET.parse(self.archivo_xml)
            self.raiz = self.arbol.getroot()
        except (OSError, ET.ParseError) as error:
            print(f"Error al cargar o analizar '{self.archivo_xml}': {error}", file=sys.stderr)

    def _obtener_texto(self, elemento, ruta, defecto=""):
        """Obtiene el texto de un subelemento usando una expresión XPath."""
        nodo = elemento.find(ruta, self.espacio_nombres) if elemento is not None else None
        if nodo is not None and nodo.text is not None:
            return nodo.text.strip()
        return defecto

    def _obtener_coordenadas(self, elemento):
        """Devuelve la tupla (longitud, latitud, altitud) extraída con XPath."""
        geo = elemento.find('.//uo:georreferenciacion', self.espacio_nombres)
        if geo is not None:
            lon = self._obtener_texto(geo, 'uo:longitud')
            lat = self._obtener_texto(geo, 'uo:latitud')
            alt = self._obtener_texto(geo, 'uo:altitud')
            if lon and lat and alt:
                return lon, lat, alt
        return None

    def generar(self, nombre_salida):
        """Extrae los puntos con XPath y genera el archivo KML."""
        if self.raiz is None:
            return False

        nuevo_kml = Kml("Planimetría de la Etapa")
        puntos_ruta = []

        # 1. SALIDA (Chincheta roja, con nombre)
        salida = self.raiz.find('.//uo:lugar_salida', self.espacio_nombres)
        if salida is not None:
            nombre = self._obtener_texto(salida, 'uo:nombre')
            coords = self._obtener_coordenadas(salida)
            if coords:
                lon, lat, alt = coords
                nuevo_kml.addPlacemark(nombre, "Salida de la etapa", lon, lat, alt, 'clampToGround', '#rojo')
                puntos_ruta.append((0.0, f"{lon},{lat},{alt}"))

        # 2. HITOS DE LA ETAPA (Chincheta verde en puertos, azul en sprints, con nombre)
        hitos = self.raiz.findall('.//uo:hitos_etapa/uo:hito', self.espacio_nombres)
        for hito in hitos:
            tipo_original = hito.get('tipo', 'Hito')
            tipo = tipo_original.lower()
            nombre_hito = self._obtener_texto(hito, 'uo:nombre', tipo_original)
            coords = self._obtener_coordenadas(hito)
            dist_str = self._obtener_texto(hito, 'uo:distancia_salida')
            distancia = float(dist_str) if dist_str else 0.0

            estilo_hito = '#azul' if 'sprint' in tipo else '#verde'
            if coords:
                lon, lat, alt = coords
                nuevo_kml.addPlacemark(nombre_hito, tipo_original, lon, lat, alt, 'clampToGround', estilo_hito)
                puntos_ruta.append((distancia, f"{lon},{lat},{alt}"))

        # 3. PUNTOS DEL TRAYECTO / ANÓNIMOS (Chincheta amarilla: si tienen <nombre> se muestra, si no, sin nombre)
        anonimos = self.raiz.findall('.//uo:puntos_trayecto_anonimos/uo:punto_anonimo', self.espacio_nombres)
        for punto in anonimos[:30]:
            coords = self._obtener_coordenadas(punto)
            dist_str = self._obtener_texto(punto, 'uo:distancia_salida')
            distancia = float(dist_str) if dist_str else 0.0
            nombre_punto = self._obtener_texto(punto, 'uo:nombre')
            descripcion = "Localidad de paso" if nombre_punto else "Punto anónimo"

            if coords:
                lon, lat, alt = coords
                nuevo_kml.addPlacemark(nombre_punto, descripcion, lon, lat, alt, 'clampToGround', '#amarillo')
                puntos_ruta.append((distancia, f"{lon},{lat},{alt}"))

        # 4. META (Chincheta roja, con nombre)
        meta = self.raiz.find('.//uo:lugar_meta', self.espacio_nombres)
        if meta is not None:
            nombre = self._obtener_texto(meta, 'uo:nombre')
            coords = self._obtener_coordenadas(meta)
            longitud = self._obtener_texto(self.raiz, './/uo:datos_etapa/uo:longitud_etapa')
            distancia_meta = float(longitud) if longitud else float('inf')

            if coords:
                lon, lat, alt = coords
                nuevo_kml.addPlacemark(nombre, "Meta de la etapa", lon, lat, alt, 'clampToGround', '#rojo')
                puntos_ruta.append((distancia_meta, f"{lon},{lat},{alt}"))

        # 5. LÍNEA DEL RECORRIDO ORDENADA POR DISTANCIA
        puntos_ruta.sort(key=lambda x: x[0])
        cadena_coordenadas = "\n".join(p[1] for p in puntos_ruta)
        nuevo_kml.addLineString(
            "Planimetría (Ruta completa)",
            "1",
            "1",
            cadena_coordenadas,
            "clampToGround",
            "ff0000ff",
            "4"
        )

        try:
            nuevo_kml.escribir(nombre_salida)
            print(f"Creado el archivo: {nombre_salida}")
            return True
        except OSError as error:
            print(f"Error al escribir '{nombre_salida}': {error}", file=sys.stderr)
            return False


if __name__ == "__main__":
    generador = GeneradorKML("etapaEsquema.xml")
    if not generador.generar("etapa.kml"):
        sys.exit(1)