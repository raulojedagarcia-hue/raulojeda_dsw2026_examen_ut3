// =============================================================================
// config/env.ts — CONFIGURACIÓN CENTRALIZADA
// -----------------------------------------------------------------------------
// Este es el ÚNICO archivo del proyecto que lee process.env.
// El resto de archivos importan `env` (o `isDebug`) desde aquí.
// Así, si mañana cambia el nombre de una variable, solo se toca este archivo.
// =============================================================================

// process.loadEnvFile() lee el fichero .env de forma nativa (sin dotenv).
// OJO: si el .env NO existe, lanza un error y el servidor no arranca.
// Por eso hay que copiar .env.example como .env antes de ejecutar.
process.loadEnvFile();

export const env = {
  // Puerto del servidor. process.env siempre devuelve texto, por eso Number().
  PORT: Number(process.env.PORT ?? 3000),

  // Entorno de ejecución ('development' o 'production').
  NODE_ENV: process.env.NODE_ENV ?? 'development',

  // APARTADO 3 — Variable de entorno DEPURACION.
  // El operador ?? significa: "si a la izquierda hay undefined o null, usa lo
  // de la derecha". Así, si DEPURACION no está definida, vale '0' (por defecto).
  // Lo guardamos como TEXTO ('0' / '1') porque process.env siempre da strings.
  DEPURACION: process.env.DEPURACION ?? '0',
};

// APARTADO 3 — Booleano listo para usar en todo el proyecto.
// Vale true SOLO si DEPURACION es exactamente '1'. Cualquier otro valor
// ('0', 'hola', vacío...) da false. En los demás archivos se usa así:
//     if (isDebug) { console.log(...); }
export const isDebug = env.DEPURACION === '1';
