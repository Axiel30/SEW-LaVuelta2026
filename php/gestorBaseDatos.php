<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false || trim($contenido) === '') {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* Ejecuta todas las sentencias de un script SQL múltiple y consume todos los resultados */
    private function ejecutarMultiQuery(mysqli $conexion, string $sql): void
    {
        $conexion->multi_query($sql);
        do {
            if ($resultado = $conexion->store_result()) {
                $resultado->free();
            }
        } while ($conexion->more_results() && $conexion->next_result());
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    public function crearBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $this->ejecutarMultiQuery($conexion, $sql);
            return "Base de datos '{$this->database}' creada correctamente.";
        } catch (Throwable $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    public function borrarBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $this->ejecutarMultiQuery($conexion, $sql);
            return "Base de datos '{$this->database}' borrada correctamente.";
        } catch (Throwable $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $this->ejecutarMultiQuery($conexion, $sql);
            return "Base de datos '{$this->database}' reinicializada correctamente.";
        } catch (Throwable $e) {
            return "Error al reinicializar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                try {
                    $conexion->query("SET FOREIGN_KEY_CHECKS = 1");
                } catch (Throwable $ignored) {
                }
                $conexion->close();
            }
        }
    }
    
    /* Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    public function cargarCSV(): string
    {
        $conexion = null;
        $stmt = null;
        $archivo = null;

        try {
            $rutaCSV = __DIR__ . "/etapas.csv";
            if (!file_exists($rutaCSV)) {
                throw new Exception("No se encuentra el archivo '$rutaCSV'.");
            }

            $sql = $this->leerScriptSQL("insertarEtapa.sql");
            $conexion = $this->conectarBaseDatos();
            $stmt = $conexion->prepare($sql);

            $archivo = fopen($rutaCSV, "r");
            if ($archivo === false) {
                throw new Exception("No se pudo abrir el archivo '$rutaCSV'.");
            }

            // Saltar cabecera
            fgetcsv($archivo, 0, ";");

            $insertadas = 0;
            while (($fila = fgetcsv($archivo, 0, ";")) !== false) {
                if (count($fila) < 5) {
                    continue;
                }

                $numEtapa = (int) trim($fila[0]);
                $fecha = trim($fila[1]);
                $salida = trim($fila[2]);
                $llegada = trim($fila[3]);
                $kilometros = (float) str_replace([' km', 'KM', ','], ['', '', '.'], trim($fila[4]));

                $stmt->bind_param("isssd", $numEtapa, $fecha, $salida, $llegada, $kilometros);
                $stmt->execute();
                $insertadas++;
            }

            return "Se han cargado $insertadas etapas correctamente desde etapas.csv.";
        } catch (Throwable $e) {
            return "Error al cargar las etapas desde CSV: " . $e->getMessage();
        } finally {
            if (is_resource($archivo)) {
                fclose($archivo);
            }
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    public function cargarJSON(): string
    {
        $conexion = null;
        $stmtEquipo = null;
        $stmtCorredor = null;

        try {
            $rutaJSON = __DIR__ . "/../js/lavuelta.json";
            if (!file_exists($rutaJSON)) {
                throw new Exception("No se encuentra el archivo '$rutaJSON'.");
            }

            $contenido = file_get_contents($rutaJSON);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo '$rutaJSON'.");
            }

            $datos = json_decode($contenido, true, 512, JSON_THROW_ON_ERROR);
            if (!isset($datos['equipos']) || !is_array($datos['equipos'])) {
                throw new Exception("Estructura inválida en lavuelta.json.");
            }

            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");

            $conexion = $this->conectarBaseDatos();
            $stmtEquipo = $conexion->prepare($sqlEquipo);
            $stmtCorredor = $conexion->prepare($sqlCorredor);

            $equiposCargados = 0;
            $corredoresCargados = 0;

            foreach ($datos['equipos'] as $indice => $equipo) {
                $idEquipo = $indice + 1;
                $codigoUci = trim((string) ($equipo['codigo_uci'] ?? ''));
                $nombreEquipo = trim((string) ($equipo['nombre'] ?? ''));

                $stmtEquipo->bind_param("iss", $idEquipo, $codigoUci, $nombreEquipo);
                $stmtEquipo->execute();
                $equiposCargados++;

                $corredores = $equipo['corredores'] ?? [];
                foreach ($corredores as $corredor) {
                    $dorsal = (int) ($corredor['dorsal'] ?? 0);
                    $nombreCompleto = trim(($corredor['nombre'] ?? '') . ' ' . ($corredor['apellidos'] ?? ''));
                    $nacionalidad = trim((string) ($corredor['nacionalidad_codigo'] ?? ''));

                    $stmtCorredor->bind_param("issi", $dorsal, $nombreCompleto, $nacionalidad, $idEquipo);
                    $stmtCorredor->execute();
                    $corredoresCargados++;
                }
            }

            return "Se han cargado $equiposCargados equipos y $corredoresCargados corredores correctamente desde lavuelta.json.";
        } catch (Throwable $e) {
            return "Error al cargar equipos y corredores desde JSON: " . $e->getMessage();
        } finally {
            if ($stmtCorredor !== null) {
                $stmtCorredor->close();
            }
            if ($stmtEquipo !== null) {
                $stmtEquipo->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    public function cargarXML(): string
    {
        $conexion = null;
        $stmt = null;

        try {
            $rutaXML = __DIR__ . "/abandonos.xml";
            if (!file_exists($rutaXML)) {
                throw new Exception("No se encuentra el archivo '$rutaXML'.");
            }

            $contenido = file_get_contents($rutaXML);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo '$rutaXML'.");
            }

            $xml = new SimpleXMLElement($contenido);
            $sql = $this->leerScriptSQL("insertarAbandono.sql");

            $conexion = $this->conectarBaseDatos();
            $stmt = $conexion->prepare($sql);

            $insertados = 0;
            foreach ($xml->etapa as $etapa) {
                $numEtapa = (int) $etapa['numero'];
                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono['dorsal'];
                    $motivo = trim((string) $abandono);

                    $stmt->bind_param("iis", $dorsal, $numEtapa, $motivo);
                    $stmt->execute();
                    $insertados++;
                }
            }

            return "Se han cargado $insertados abandonos correctamente desde abandonos.xml.";
        } catch (Throwable $e) {
            return "Error al cargar los abandonos desde XML: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            $archivo = null;
            try {
                $rutaCSV = __DIR__ . "/etapa21.csv";
                if (!file_exists($rutaCSV)) {
                    throw new Exception("No se encuentra el archivo '$rutaCSV'.");
                }

                $archivo = fopen($rutaCSV, "r");
                if ($archivo === false) {
                    throw new Exception("No se pudo abrir el archivo '$rutaCSV'.");
                }

                // Saltar cabecera
                fgetcsv($archivo, 0, ";");

                $corredores = [];
                while (($fila = fgetcsv($archivo, 0, ";")) !== false) {
                    if (count($fila) < 8) {
                        continue;
                    }
                    $corredores[] = new Corredor(
                        trim($fila[0]),
                        trim($fila[1]),
                        trim($fila[2]),
                        trim($fila[3]),
                        trim($fila[4]),
                        trim($fila[5]),
                        trim($fila[6]),
                        trim($fila[7])
                    );
                }

                return $corredores;
            } finally {
                if (is_resource($archivo)) {
                    fclose($archivo);
                }
            }
        }

        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }
    
    /* Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        set_time_limit(300);

        $conexion = null;
        $stmt = null;

        try {
            $sqlVaciar = $this->leerScriptSQL("vaciarClasificacionEtapa.sql");
            $sqlInsertar = $this->leerScriptSQL("insertarClasificacionEtapa.sql");

            $conexion = $this->conectarBaseDatos();
            $this->ejecutarMultiQuery($conexion, $sqlVaciar);

            $stmt = $conexion->prepare($sqlInsertar);

            $totalRegistros = 0;
            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $corredores = $this->descargarDatosEtapa($numEtapa);

                foreach ($corredores as $corredor) {
                    $dorsal = (int) $corredor->dorsal;
                    $posicion = (int) $corredor->puesto;

                    if ($dorsal <= 0 || $posicion <= 0) {
                        continue;
                    }

                    $tiempoSegundos = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacionSegundos = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacionSegundos = $this->tiempoEnSegundos($corredor->penalizacion);

                    $stmt->bind_param(
                        "iiiiii",
                        $numEtapa,
                        $dorsal,
                        $posicion,
                        $tiempoSegundos,
                        $bonificacionSegundos,
                        $penalizacionSegundos
                    );
                    $stmt->execute();
                    $totalRegistros++;
                }
            }

            return "Clasificaciones cargadas correctamente hasta la etapa $etapa ($totalRegistros registros).";
        } catch (Throwable $e) {
            return "Error al obtener las clasificaciones de las etapas: " . $e->getMessage();
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Método que abre una única conexión, detecta cuál es la última etapa y devuelve todos los datos de las clasificaciones */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $sqlUltima = $this->leerScriptSQL("consultarUltimaEtapa.sql");

            $resultado = $conexion->query($sqlUltima);
            $fila = $resultado ? $resultado->fetch_assoc() : null;
            if ($resultado instanceof mysqli_result) {
                $resultado->free();
            }

            $etapaActual = isset($fila['ultima']) ? (int) $fila['ultima'] : 0;

            if ($etapaActual === 0) {
                return [
                    'etapaActual' => 0,
                    'infoEtapa'   => '',
                    'etapa'       => [],
                    'general'     => [],
                    'equipos'     => []
                ];
            }

            return [
                'etapaActual' => $etapaActual,
                'infoEtapa'   => $this->obtenerInfoEtapa($conexion, $etapaActual),
                'etapa'       => $this->obtenerClasificacionEtapaIndividual($conexion, $etapaActual),
                'general'     => $this->obtenerClasificacionGeneral($conexion, $etapaActual),
                'equipos'     => $this->obtenerClasificacionEquipos($conexion, $etapaActual)
            ];
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");
            $stmt = $conexion->prepare($sql);
            $stmt->bind_param("i", $etapa);
            $stmt->execute();

            $resultado = $stmt->get_result();
            $fila = $resultado ? $resultado->fetch_assoc() : null;
            if (!$fila) {
                return '';
            }

            $fechaObj = DateTime::createFromFormat('Y-m-d', $fila['fecha']);
            $fechaFormateada = $fechaObj ? $fechaObj->format('d/m/Y') : $fila['fecha'];

            return "{$fila['salida']} > {$fila['llegada']} - $fechaFormateada";
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");
            $stmt = $conexion->prepare($sql);
            $stmt->bind_param("i", $etapa);
            $stmt->execute();

            $resultado = $stmt->get_result();
            $lista = [];
            while ($fila = $resultado->fetch_assoc()) {
                $lista[] = [
                    'posicion'     => $fila['posicion'],
                    'dorsal'       => $fila['dorsal'],
                    'ciclista'     => $fila['ciclista'],
                    'nacionalidad' => $fila['nacionalidad'],
                    'equipo'       => $fila['equipo'],
                    'tiempo'       => $fila['tiempo']
                ];
            }

            return $lista;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");
            $stmt = $conexion->prepare($sql);
            $stmt->bind_param("ii", $hastaEtapa, $hastaEtapa);
            $stmt->execute();

            $resultado = $stmt->get_result();
            $lista = [];
            $posicion = 1;
            while ($fila = $resultado->fetch_assoc()) {
                $lista[] = [
                    'posicion'     => $posicion++,
                    'dorsal'       => $fila['dorsal'],
                    'ciclista'     => $fila['ciclista'],
                    'nacionalidad' => $fila['nacionalidad'],
                    'equipo'       => $fila['equipo'],
                    'tiempo'       => $fila['tiempo_total']
                ];
            }

            return $lista;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;
        try {
            $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");
            $stmt = $conexion->prepare($sql);
            $stmt->bind_param("i", $hastaEtapa);
            $stmt->execute();

            $resultado = $stmt->get_result();
            $porEtapaEquipo = [];
            $infoEquipos = [];

            while ($fila = $resultado->fetch_assoc()) {
                $etapa = (int) $fila['etapa'];
                $idEquipo = (int) $fila['id_equipo'];

                if (!isset($infoEquipos[$idEquipo])) {
                    $infoEquipos[$idEquipo] = [
                        'codigo_uci'     => $fila['codigo_uci'],
                        'equipo'         => $fila['equipo'],
                        'total_segundos' => 0
                    ];
                }

                $porEtapaEquipo[$etapa][$idEquipo][] = (int) $fila['tiempo_segundos'];
            }

            // Para cada etapa y equipo, sumar únicamente los 3 mejores tiempos de la etapa
            foreach ($porEtapaEquipo as $equiposEtapa) {
                foreach ($equiposEtapa as $idEquipo => $tiempos) {
                    sort($tiempos, SORT_NUMERIC);
                    $mejoresTres = array_slice($tiempos, 0, 3);
                    $infoEquipos[$idEquipo]['total_segundos'] += array_sum($mejoresTres);
                }
            }

            usort($infoEquipos, static function (array $a, array $b): int {
                return $a['total_segundos'] <=> $b['total_segundos'];
            });

            $lista = [];
            $posicion = 1;
            foreach ($infoEquipos as $equipo) {
                $seg = $equipo['total_segundos'];
                $horas = intdiv($seg, 3600);
                $minutos = intdiv($seg % 3600, 60);
                $segundos = $seg % 60;

                $lista[] = [
                    'posicion'   => $posicion++,
                    'codigo_uci' => $equipo['codigo_uci'],
                    'equipo'     => $equipo['equipo'],
                    'tiempo'     => sprintf('%02d:%02d:%02d', $horas, $minutos, $segundos)
                ];
            }

            return $lista;
        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }

    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
