<?php
declare(strict_types=1);

session_start();

$mensaje = "";
$integrantes = [];
$conexion = null;

function escapar(string $valor): string
{
    return htmlspecialchars($valor, ENT_QUOTES | ENT_SUBSTITUTE, "UTF-8");
}

function inicialNombre(string $nombre): string
{
    preg_match("/^./us", $nombre, $coincidencia);
    return strtoupper($coincidencia[0] ?? "?");
}

try {
    $rutaConfig = __DIR__ . "/config.php";
    if (!is_file($rutaConfig)) {
        throw new RuntimeException("Falta config.php. Sube ese archivo junto con index.php.");
    }

    $config = require $rutaConfig;
    if (
        !is_array($config)
        || !isset($config["host"], $config["user"], $config["database"], $config["port"])
        || !array_key_exists("password", $config)
        || !is_string($config["host"])
        || !is_string($config["user"])
        || !is_string($config["password"])
        || !is_string($config["database"])
        || !is_numeric($config["port"])
        || $config["host"] === ""
        || $config["user"] === ""
        || $config["database"] === ""
        || $config["user"] === "TU_USUARIO_DE_MYSQL"
        || $config["password"] === "TU_CONTRASENA_DE_MYSQL"
    ) {
        throw new RuntimeException("Completa los datos de conexión en config.php antes de usar la página.");
    }

    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    $conexion = new mysqli(
        $config["host"],
        $config["user"],
        $config["password"],
        $config["database"],
        (int) $config["port"]
    );
    $conexion->set_charset("utf8mb4");

    if (empty($_SESSION["csrf_token"])) {
        $_SESSION["csrf_token"] = bin2hex(random_bytes(32));
    }

    if ($_SERVER["REQUEST_METHOD"] === "POST") {
        $token = $_POST["csrf_token"] ?? "";
        if (!is_string($token) || !hash_equals($_SESSION["csrf_token"], $token)) {
            throw new RuntimeException("El formulario venció. Recarga la página e inténtalo de nuevo.");
        }

        $nombreEnviado = $_POST["nombre"] ?? "";
        if (!is_string($nombreEnviado)) {
            throw new RuntimeException("El nombre enviado no es válido.");
        }

        $nombre = trim($nombreEnviado);
        if (!preg_match("/^.{1,120}$/us", $nombre)) {
            throw new RuntimeException("Escribe el nombre del integrante (máximo 120 caracteres).");
        }

        $insertar = $conexion->prepare(
            "INSERT INTO integrantes (name, create_time) VALUES (?, NOW())"
        );
        $insertar->bind_param("s", $nombre);
        $insertar->execute();
        $insertar->close();

        header("Location: index.php");
        exit;
    }

    $integrantes = $conexion->query(
        "SELECT id, name AS nombre
         FROM integrantes
         WHERE name IS NOT NULL AND TRIM(name) <> ''
         ORDER BY create_time, id"
    )->fetch_all(MYSQLI_ASSOC);
} catch (mysqli_sql_exception $exception) {
    error_log("Error MySQL de Paginaya ({$exception->getCode()}): {$exception->getMessage()}");
    $codigo = (int) $exception->getCode();
    if ($codigo === 1045) {
        $mensaje = "MySQL rechazó el usuario o la contraseña (1045), o ese usuario no puede conectarse desde este servidor.";
    } elseif ($codigo === 1044) {
        $mensaje = "El usuario de MySQL no tiene acceso a la base de datos indicada (1044).";
    } elseif ($codigo === 1049) {
        $mensaje = "No existe la base de datos indicada en config.php (1049).";
    } elseif ($codigo === 2002 || $codigo === 2003) {
        $mensaje = "No se alcanza MySQL en el host o puerto indicado (2002/2003). Revisa que MySQL esté activo y accesible.";
    } elseif ($codigo === 1142 || $codigo === 1143 || $codigo === 1227) {
        $mensaje = "El usuario sí llegó a MySQL, pero no tiene permisos suficientes para la operación requerida ($codigo).";
    } else {
        $mensaje = "Ocurrió un error de MySQL ($codigo). Revisa el registro de errores del servidor.";
    }
} catch (RuntimeException $exception) {
    $mensaje = $exception->getMessage();
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#101b2d">
    <title>Integrantes del equipo</title>
    <style>
        :root {
            color-scheme: light;
            font-family: Inter, "Segoe UI", Arial, sans-serif;
            color: #17243a;
            background: #f3f6fb;
        }

        * {
            box-sizing: border-box;
        }

        body {
            min-width: 320px;
            min-height: 100vh;
            margin: 0;
            padding: 48px 20px;
            background:
                radial-gradient(ellipse at 12% 0%, #dfeaff 0, transparent 38%),
                #f3f6fb;
        }

        main {
            width: min(100%, 760px);
            margin: 0 auto;
        }

        .encabezado {
            margin-bottom: 26px;
        }

        .etiqueta {
            margin: 0 0 10px;
            color: #526785;
            font-size: 0.76rem;
            font-weight: 750;
            letter-spacing: 0.14em;
            text-transform: uppercase;
        }

        h1 {
            margin: 0;
            color: #101b2d;
            font-size: clamp(2rem, 5vw, 3rem);
            letter-spacing: -0.045em;
        }

        .subtitulo {
            margin: 10px 0 0;
            color: #61718a;
            font-size: 1rem;
            line-height: 1.6;
        }

        .panel {
            overflow: hidden;
            border: 1px solid #e5eaf2;
            border-radius: 18px;
            background: #fff;
            box-shadow: 0 18px 50px rgb(23 36 58 / 8%);
        }

        .formulario {
            padding: 24px;
            border-bottom: 1px solid #edf0f5;
        }

        .formulario label {
            display: block;
            margin-bottom: 9px;
            color: #263650;
            font-size: 0.9rem;
            font-weight: 700;
        }

        .fila-formulario {
            display: flex;
            gap: 12px;
        }

        input {
            width: 100%;
            min-width: 0;
            padding: 13px 15px;
            border: 1px solid #d5deeb;
            border-radius: 10px;
            outline: none;
            color: #17243a;
            font: inherit;
            transition: border-color 150ms ease, box-shadow 150ms ease;
        }

        input:focus {
            border-color: #376ce5;
            box-shadow: 0 0 0 3px rgb(55 108 229 / 14%);
        }

        button {
            flex: 0 0 auto;
            padding: 0 20px;
            border: 0;
            border-radius: 10px;
            background: #2458d3;
            color: #fff;
            cursor: pointer;
            font: inherit;
            font-weight: 700;
            transition: background 150ms ease, transform 150ms ease;
        }

        button:hover {
            background: #1948b7;
        }

        button:active {
            transform: translateY(1px);
        }

        button:focus-visible {
            outline: 3px solid #91adff;
            outline-offset: 3px;
        }

        .mensaje {
            margin: 0;
            padding: 13px 16px;
            border-bottom: 1px solid #f3d9d9;
            background: #fff4f3;
            color: #9c2924;
            line-height: 1.5;
        }

        .lista-contenido {
            padding: 23px 24px 25px;
        }

        .lista-titulo {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 15px;
        }

        h2 {
            margin: 0;
            color: #263650;
            font-size: 1rem;
        }

        .contador {
            padding: 5px 10px;
            border-radius: 999px;
            background: #edf3ff;
            color: #2458d3;
            font-size: 0.8rem;
            font-weight: 750;
        }

        .lista {
            display: grid;
            gap: 10px;
            margin: 0;
            padding: 0;
            list-style: none;
        }

        .integrante {
            display: flex;
            align-items: center;
            gap: 12px;
            min-height: 54px;
            padding: 11px 14px;
            border: 1px solid #edf0f5;
            border-radius: 11px;
            background: #fbfcfe;
            color: #263650;
            overflow-wrap: anywhere;
        }

        .avatar {
            display: grid;
            flex: 0 0 32px;
            width: 32px;
            height: 32px;
            place-items: center;
            border-radius: 50%;
            background: #e6edff;
            color: #2458d3;
            font-size: 0.8rem;
            font-weight: 800;
        }

        .vacio {
            margin: 0;
            padding: 20px;
            border: 1px dashed #d5deeb;
            border-radius: 11px;
            color: #6a7890;
            text-align: center;
        }

        @media (max-width: 520px) {
            body {
                padding: 32px 15px;
            }

            .formulario,
            .lista-contenido {
                padding: 19px;
            }

            .fila-formulario {
                flex-direction: column;
            }

            button {
                min-height: 46px;
            }
        }
    </style>
</head>
<body>
    <main>
        <header class="encabezado">
            <p class="etiqueta">Mi equipo</p>
            <h1>Integrantes</h1>
            <p class="subtitulo">Consulta y agrega a las personas que forman parte del equipo.</p>
        </header>

        <section class="panel" aria-label="Administración de integrantes">
            <?php if ($mensaje !== ""): ?>
                <p class="mensaje" role="alert"><?= escapar($mensaje) ?></p>
            <?php endif; ?>

            <form class="formulario" method="post" action="index.php">
                <label for="nombre">Agregar integrante</label>
                <div class="fila-formulario">
                    <input
                        id="nombre"
                        type="text"
                        name="nombre"
                        placeholder="Escribe su nombre completo"
                        maxlength="120"
                        autocomplete="name"
                        required
                    >
                    <input
                        type="hidden"
                        name="csrf_token"
                        value="<?= escapar($_SESSION["csrf_token"] ?? "") ?>"
                    >
                    <button type="submit">Agregar</button>
                </div>
            </form>

            <div class="lista-contenido">
                <div class="lista-titulo">
                    <h2>Personas registradas</h2>
                    <span class="contador"><?= count($integrantes) ?> integrantes</span>
                </div>

                <?php if ($integrantes): ?>
                    <ul class="lista">
                        <?php foreach ($integrantes as $integrante): ?>
                            <li class="integrante">
                                <span class="avatar" aria-hidden="true"><?= escapar(inicialNombre($integrante["nombre"])) ?></span>
                                <span><?= escapar($integrante["nombre"]) ?></span>
                            </li>
                        <?php endforeach; ?>
                    </ul>
                <?php else: ?>
                    <p class="vacio">Todavía no hay integrantes registrados. Agrega el primero arriba.</p>
                <?php endif; ?>
            </div>
        </section>
    </main>
</body>
</html>