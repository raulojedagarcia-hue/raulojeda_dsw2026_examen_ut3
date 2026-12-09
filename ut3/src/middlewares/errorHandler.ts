// =============================================================================
// middlewares/errorHandler.ts — MANEJADOR CENTRALIZADO DE ERRORES
// -----------------------------------------------------------------------------
// Todo lo que los controladores pasan con next(err) acaba aquí.
// Se revisa el tipo de error con `instanceof` y se responde según el caso.
// El ORDEN importa: los errores conocidos primero y el 500 genérico al final.
// =============================================================================

import type { NextFunction, Request, Response } from 'express';

import { env, isDebug } from '../config/env.js'; // APARTADO 3: isDebug
import { AppError } from '../errors/AppError.js';
import { AppErrorDescription } from '../errors/AppErrorDescription.js'; // APARTADO 1

// Express reconoce un manejador de errores porque tiene CUATRO parámetros.
// `_next` no se usa, pero tiene que estar: con tres parámetros Express lo
// trataría como un middleware normal y nunca le pasaría los errores.
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const isProduction = env.NODE_ENV === 'production';

  // APARTADO 3 — console.log de depuración: solo con DEPURACION=1.
  if (isDebug) {
    console.log('[errorHandler]', req.requestId, err.message);
  }

  // APARTADO 3 — console.error NO se condiciona: el enunciado dice que los
  // errores se muestran SIEMPRE, valga lo que valga DEPURACION.
  console.error(
    JSON.stringify({
      requestId: req.requestId,
      error: err.message,
      stack: isProduction ? undefined : err.stack,
    }),
  );

  // Errores esperados lanzados a propósito por nuestro código (400, 404...).
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.code ?? 'ERROR', message: err.message });
    return;
  }

  // APARTADO 1 — Reconocer el nuevo tipo de error.
  // Como AppErrorDescription hereda de Error (no de AppError), el `if` de
  // arriba NO lo atrapa: hace falta este `if` propio.
  // Usamos los datos que trae el propio error (statusCode = 400,
  // code = 'INVALID_DESCRIPTION', message = 'Description must not contain ERROR')
  // en vez de escribirlos a mano otra vez. Cuerpo resultante:
  //   { "error": "INVALID_DESCRIPTION", "message": "Description must not contain ERROR" }
  if (err instanceof AppErrorDescription) {
    res.status(err.statusCode).json({ error: err.code, message: err.message });
    return;
  }

  // express.json() lanza un SyntaxError cuando el body no es JSON válido.
  // Es culpa del cliente, así que es un 400, no un 500.
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'INVALID_JSON', message: 'Request body is not valid JSON' });
    return;
  }

  // Cualquier otro error es inesperado: 500, sin detalles internos en producción.
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: isProduction ? 'An unexpected error occurred' : err.message,
  });
}
