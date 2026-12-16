import math
import sys
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape

class GeneradorAltimetria:
    """
    Clase para la generación de archivos SVG de altimetría a partir 
    de archivos XML de etapas ciclistas, cumpliendo con la aproximación orientada a objetos.
    """
    
    def __init__(self, archivo_xml, archivo_svg):
        self.archivo_xml = archivo_xml
        self.archivo_svg = archivo_svg
        self.puntos = []
        self.desnivel_positivo = ""
        # Definición del espacio de nombres necesario para evaluar las expresiones XPath
        self.namespace = {'uniovi': 'http://www.uniovi.es'}
        
        # Configuraciones de las dimensiones del lienzo SVG
        self.ancho_svg = 1200
        self.alto_svg = 560
        self.margen_izq = 120
        self.margen_der = 140
        self.margen_sup = 270
        self.margen_inf = 100

    def extraer_datos_xpath(self):
        """
        Lee el archivo XML en memoria y extrae las distancias y altitudes
        usando exclusivamente expresiones XPath.
        """
        try:
            arbol = ET.parse(self.archivo_xml)
            raiz = arbol.getroot()

            # 1. Obtener datos de la salida (Distancia 0 por defecto)
            salida = raiz.find('.//uniovi:lugar_salida', self.namespace)
            alt_salida = float(salida.find('.//uniovi:georreferenciacion/uniovi:altitud', self.namespace).text)
            nom_salida = salida.find('uniovi:nombre', self.namespace).text
            self.puntos.append((0.0, alt_salida, nom_salida, 'salida', ''))

            # 2. Obtener datos generales (longitud total y desnivel positivo)
            longitud_total = float(raiz.find('.//uniovi:datos_etapa/uniovi:longitud_etapa', self.namespace).text)
            desnivel_el = raiz.find('.//uniovi:datos_etapa/uniovi:desnivel_acumulado', self.namespace)
            if desnivel_el is not None and desnivel_el.text:
                self.desnivel_positivo = desnivel_el.text.strip()
            
            # 3. Obtener la altitud de la meta
            meta = raiz.find('.//uniovi:lugar_meta', self.namespace)
            alt_meta = float(meta.find('.//uniovi:georreferenciacion/uniovi:altitud', self.namespace).text)
            nom_meta = meta.find('uniovi:nombre', self.namespace).text
            
            # 4. Obtener hitos intermedios usando XPath
            for hito in raiz.findall('.//uniovi:hito', self.namespace):
                dist = float(hito.find('uniovi:distancia_salida', self.namespace).text)
                alt = float(hito.find('.//uniovi:georreferenciacion/uniovi:altitud', self.namespace).text)
                nom_hito = hito.find('uniovi:nombre', self.namespace).text.strip()
                tipo = hito.attrib.get('tipo', '')
                self.puntos.append((dist, alt, nom_hito, 'hito', tipo))

            # 5. Obtener puntos de trayecto anónimos usando XPath (pueden incluir <nombre> opcional)
            for p_anonimo in raiz.findall('.//uniovi:punto_anonimo', self.namespace):
                dist = float(p_anonimo.find('uniovi:distancia_salida', self.namespace).text)
                alt = float(p_anonimo.find('.//uniovi:georreferenciacion/uniovi:altitud', self.namespace).text)
                nom_el = p_anonimo.find('uniovi:nombre', self.namespace)
                if nom_el is not None and nom_el.text and nom_el.text.strip():
                    self.puntos.append((dist, alt, nom_el.text.strip(), 'hito', ''))
                else:
                    self.puntos.append((dist, alt, '', 'anonimo', ''))

            # 6. Añadir el punto de meta
            self.puntos.append((longitud_total, alt_meta, nom_meta, 'meta', ''))

            # Ordenar la lista secuencialmente por la distancia recorrida
            self.puntos.sort(key=lambda x: x[0])
            return True

        except Exception as e:
            print(f"Error al procesar el archivo XML mediante XPath: {e}", file=sys.stderr)
            return False

    def _obtener_escala(self):
        distancia_max = max(p[0] for p in self.puntos)
        altitud_max_datos = max(p[1] for p in self.puntos)
        # Redondear el techo del eje Y al siguiente múltiplo de 200 m
        altitud_techo = max(200, int(math.ceil(altitud_max_datos / 200.0)) * 200)
        ancho_dibujo = self.ancho_svg - self.margen_izq - self.margen_der
        alto_dibujo = self.alto_svg - self.margen_sup - self.margen_inf
        y_suelo = self.alto_svg - self.margen_inf
        return distancia_max, altitud_techo, ancho_dibujo, alto_dibujo, y_suelo

    def generar_svg(self):
        """
        Orquesta la escritura del archivo final SVG usando los métodos específicos de clase.
        """
        if not self.puntos:
            print("No hay datos extraídos para generar el gráfico.", file=sys.stderr)
            return False

        try:
            with open(self.archivo_svg, 'w', encoding='utf-8') as archivo:
                self.escribir_cabecera_svg(archivo)
                self.escribir_polilinea(archivo)
                self.escribir_ejes_y_textos(archivo)
                self.escribir_cierre_svg(archivo)
            return True
        except OSError as error:
            print(f"Error al escribir '{self.archivo_svg}': {error}", file=sys.stderr)
            return False

    def escribir_cabecera_svg(self, archivo):
        """Genera las etiquetas de encabezamiento del SVG con viewBox y dimensiones proporcionales (640 px de ancho)."""
        ancho_vista = 640
        alto_vista = round(self.alto_svg / (self.ancho_svg / ancho_vista))
        archivo.write('<?xml version="1.0" encoding="UTF-8" ?>\n')
        archivo.write(
            f'<svg xmlns="http://www.w3.org/2000/svg" version="2.0" '
            f'viewBox="0 0 {self.ancho_svg} {self.alto_svg}" '
            f'width="{ancho_vista}" height="{alto_vista}">\n'
        )
        archivo.write('  <rect width="100%" height="100%" fill="#ffffff"/>\n')
        archivo.write('  <!-- Perfil altimetrico de la etapa -->\n')

    def escribir_polilinea(self, archivo):
        """
        Escribe la polilínea rellena con efecto suelo y las líneas horizontales de altitud.
        """
        distancia_max, altitud_techo, ancho_dibujo, alto_dibujo, y_suelo = self._obtener_escala()

        coordenadas = [f"{self.margen_izq},{y_suelo}"]
        for dist, alt, _, _, _ in self.puntos:
            x = self.margen_izq + (dist / distancia_max) * ancho_dibujo
            y = y_suelo - (alt / altitud_techo) * alto_dibujo
            coordenadas.append(f"{x:.1f},{y:.1f}")

        x_fin = self.margen_izq + ancho_dibujo
        coordenadas.append(f"{x_fin},{y_suelo}")
        coordenadas.append(f"{self.margen_izq},{y_suelo}")

        coordenadas_str = " ".join(coordenadas)
        archivo.write(f'  <polyline points="{coordenadas_str}"\n')
        archivo.write('            style="fill:#df361c; stroke:#df361c; stroke-width:1" />\n')

        # Líneas horizontales de referencia cada 200 m (estilo perfil oficial)
        for nivel in range(0, altitud_techo + 1, 200):
            y_nivel = y_suelo - (nivel / altitud_techo) * alto_dibujo
            if nivel > 0:
                archivo.write(
                    f'  <line x1="{self.margen_izq - 5}" y1="{y_nivel:.1f}" '
                    f'x2="{x_fin}" y2="{y_nivel:.1f}" '
                    f'style="stroke:#000000; stroke-opacity:0.22; stroke-width:1" />\n'
                )
            etiqueta_y = f"{nivel} m" if nivel == altitud_techo else f"{nivel}"
            archivo.write(
                f'  <text x="{self.margen_izq - 9}" y="{y_nivel + 3:.1f}" '
                f'font-family="Arial, sans-serif" font-size="10" fill="#666666" '
                f'text-anchor="end">{etiqueta_y}</text>\n'
            )

    def escribir_ejes_y_textos(self, archivo):
        """
        Añade el eje base, marcas de kilómetros, líneas verticales de hitos,
        insignias de Salida (S) y Meta (M), textos verticales y desnivel positivo.
        """
        distancia_max, altitud_techo, ancho_dibujo, alto_dibujo, y_suelo = self._obtener_escala()

        x_inicio = self.margen_izq
        x_fin = self.margen_izq + ancho_dibujo
        y_top_linea = self.margen_sup - 25

        # Eje horizontal base
        archivo.write(f'  <line x1="{x_inicio}" y1="{y_suelo}" x2="{x_fin}" y2="{y_suelo}" style="stroke:#222222; stroke-width:1.5" />\n')

        # Filtrar puntos relevantes (salida, hitos, meta) para detectar solapamientos
        relevantes = [p for p in self.puntos if p[3] != 'anonimo']

        for i, (dist, alt, nombre, categoria, tipo_hito) in enumerate(relevantes):
            x = self.margen_izq + (dist / distancia_max) * ancho_dibujo
            alt_txt = f"{int(round(alt))} m"
            dist_txt = f"{dist:g}".replace('.', ',')

            # Comprobar si el siguiente hito está muy cerca para evitar solapamiento
            desplazamiento_izq = 0.0
            if categoria == 'hito' and i + 1 < len(relevantes):
                x_sig = self.margen_izq + (relevantes[i + 1][0] / distancia_max) * ancho_dibujo
                if (x_sig - x) < 26:
                    desplazamiento_izq = 22.0

            if desplazamiento_izq > 0:
                # Línea vertical con pequeño quiebro a la izquierda (estilo La Palma del Condado / Villarrasa)
                x_etq = x - desplazamiento_izq
                y_quiebro = y_top_linea + 28
                archivo.write(
                    f'  <polyline points="{x:.1f},{y_suelo + 6} {x:.1f},{y_quiebro} {x_etq:.1f},{y_top_linea}" '
                    f'style="fill:none; stroke:#222222; stroke-width:1.2" />\n'
                )
            else:
                x_etq = x
                archivo.write(
                    f'  <line x1="{x:.1f}" y1="{y_suelo + 6}" x2="{x:.1f}" y2="{y_top_linea}" '
                    f'style="stroke:#222222; stroke-width:1.2" />\n'
                )

            # Etiqueta de kilómetro en el eje inferior
            km_label = f"{dist_txt} km" if categoria == 'meta' else dist_txt
            x_km = x - 10 if desplazamiento_izq > 0 else x
            archivo.write(
                f'  <text x="{x_km:.1f}" y="{y_suelo + 22}" font-family="Arial, sans-serif" '
                f'font-size="12" font-weight="bold" fill="#222222" text-anchor="middle">{km_label}</text>\n'
            )

            if categoria == 'salida':
                # Insignia azul "S" de Salida
                archivo.write(f'  <circle cx="{x:.1f}" cy="{y_top_linea - 14}" r="14" fill="#47b3e6" />\n')
                archivo.write(
                    f'  <text x="{x:.1f}" y="{y_top_linea - 9}" font-family="Arial, sans-serif" '
                    f'font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">S</text>\n'
                )
                # Nombre vertical a la izquierda de la salida
                tx = x - 42
                ty = y_suelo
                archivo.write(
                    f'  <text x="{tx:.1f}" y="{ty}" transform="rotate(-90, {tx:.1f}, {ty})" '
                    f'font-family="Arial, sans-serif" font-size="15" fill="#222222">'
                    f'<tspan font-weight="bold">{escape(nombre.upper())}</tspan>'
                    f'<tspan fill="#555555"> / {escape(alt_txt)}</tspan></text>\n'
                )

            elif categoria == 'meta':
                # Insignia roja "M" de Meta
                archivo.write(f'  <circle cx="{x:.1f}" cy="{y_top_linea - 14}" r="14" fill="#df361c" />\n')
                archivo.write(
                    f'  <text x="{x:.1f}" y="{y_top_linea - 9}" font-family="Arial, sans-serif" '
                    f'font-size="15" font-weight="bold" fill="#ffffff" text-anchor="middle">M</text>\n'
                )
                # Nombre vertical a la derecha de la meta
                tx = x + 28
                ty = y_suelo
                archivo.write(
                    f'  <text x="{tx:.1f}" y="{ty}" transform="rotate(-90, {tx:.1f}, {ty})" '
                    f'font-family="Arial, sans-serif" font-size="14" fill="#222222">'
                    f'<tspan font-weight="bold">{escape(nombre.upper())}</tspan>'
                    f'<tspan fill="#555555"> / {escape(alt_txt)}</tspan></text>\n'
                )

            else:
                # Hito intermedio o localidad de paso: dibujar iconos según el atributo @tipo
                ty = y_top_linea - 8
                tipo_lower = tipo_hito.lower()
                if 'sprint' in tipo_lower:
                    # Icono SP (Sprint intermedio)
                    archivo.write(
                        f'  <rect x="{x_etq - 13:.1f}" y="{y_top_linea - 28}" width="26" height="22" rx="6" fill="#d8df7c" />\n'
                    )
                    archivo.write(
                        f'  <text x="{x_etq:.1f}" y="{y_top_linea - 13}" font-family="Arial, sans-serif" '
                        f'font-size="12" font-weight="bold" fill="#111111" text-anchor="middle">SP</text>\n'
                    )
                    ty = y_top_linea - 36
                    if 'bonificado' in tipo_lower:
                        # Icono B (Bonificación)
                        archivo.write(
                            f'  <rect x="{x_etq - 13:.1f}" y="{y_top_linea - 56}" width="26" height="22" rx="6" fill="#9ab55c" />\n'
                        )
                        archivo.write(
                            f'  <text x="{x_etq:.1f}" y="{y_top_linea - 41}" font-family="Arial, sans-serif" '
                            f'font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">B</text>\n'
                        )
                        ty = y_top_linea - 64

                tx = x_etq + 4
                archivo.write(
                    f'  <text x="{tx:.1f}" y="{ty}" transform="rotate(-90, {tx:.1f}, {ty})" '
                    f'font-family="Arial, sans-serif" font-size="12" fill="#222222">'
                    f'<tspan font-weight="bold">{escape(nombre)}</tspan>'
                    f'<tspan fill="#666666"> / {escape(alt_txt)}</tspan></text>\n'
                )

        # Desnivel positivo centrado en la parte inferior
        if self.desnivel_positivo:
            try:
                desnivel_fmt = f"{int(float(self.desnivel_positivo)):,}".replace(',', '.')
            except ValueError:
                desnivel_fmt = self.desnivel_positivo
            archivo.write(
                f'  <text x="{self.ancho_svg / 2:.1f}" y="{self.alto_svg - 25}" '
                f'font-family="Arial, sans-serif" font-size="18" fill="#111111" text-anchor="middle">'
                f'<tspan font-weight="bold">Desnivel positivo:</tspan> {escape(desnivel_fmt)} m</text>\n'
            )

    def escribir_cierre_svg(self, archivo):
        """Escribe las etiquetas de cierre del archivo SVG."""
        archivo.write('</svg>\n')


# Ejecución principal del script
if __name__ == "__main__":
    # Nombres de los archivos de entrada y salida
    archivo_entrada = "etapaEsquema.xml"
    archivo_salida = "altimetria.svg"
    
    # 1. Instanciar la clase de altimetría
    perfil = GeneradorAltimetria(archivo_entrada, archivo_salida)
    
    # 2. Parsear el XML mediante métodos XPath y generar el SVG solo si no hubo errores
    if perfil.extraer_datos_xpath() and perfil.generar_svg():
        print(f"Éxito: Archivo '{archivo_salida}' generado correctamente a partir de '{archivo_entrada}'.")
    else:
        sys.exit(1)