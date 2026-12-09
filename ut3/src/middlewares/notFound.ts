import type { Request, Response } from 'express';

// APARTADO 3: interruptor de depuración centralizado.
import { isDebug } from '../config/env.js';

// Se ejecuta solo si ningún router ha respondido: la ruta no existe -> 404.
export function notFound(req: Request, res: Response): void {
  // APARTADO 3: log solo con DEPURACION=1.
  if (isDebug) {
    console.log('[notFound]', req.requestId, req.method, req.path);
  }

  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.path}`,
  });
}
