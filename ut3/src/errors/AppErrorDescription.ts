// =============================================================================
// APARTADO 1 — Nuevo tipo de error: AppErrorDescription
// -----------------------------------------------------------------------------
// El enunciado pide:
//   - Que herede DIRECTAMENTE de Error (por eso `extends Error` y NO
//     `extends AppError`).
//   - Mismo constructor y mismos campos que AppError (statusCode, message, code).
//   - Lo único distinto es el atributo name: 'AppErrorDescription'.
// =============================================================================
export class AppErrorDescription extends Error {
  constructor(
    // `public readonly` en el constructor crea el campo automáticamente:
    // es lo mismo que declarar `statusCode` arriba y hacer this.statusCode = ...
    public readonly statusCode: number, // estado HTTP que se devolverá (400)
    message: string, // texto del error; se lo pasamos a Error con super()
    public readonly code?: string, // código para el cliente ('INVALID_DESCRIPTION')
  ) {
    super(message); // llama al constructor de Error, que guarda this.message
    this.name = 'AppErrorDescription'; // lo único que cambia respecto a AppError
  }
}
