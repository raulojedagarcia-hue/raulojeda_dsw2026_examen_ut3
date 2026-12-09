import type { Request, Response, NextFunction } from 'express';

// APARTADO 3: importamos el interruptor de depuración desde la configuración.
import { isDebug } from '../config/env.js';

export function logger(req: Request, res: Response, next: NextFunction): void {
  // APARTADO 3: log de entrada, solo con DEPURACION=1.
  if (isDebug) {
    console.log('[2] logger: entrada', req.requestId);
  }

  const start = performance.now(); // Empieza a medir lo que tarda la petición

  res.on('finish', () => {
    // Se ejecuta cuando la petición ha terminado después de pasar por todos los middlewares y handlers
    const duration = Math.round(performance.now() - start);
    const entry = {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: duration,
      timestamp: new Date().toISOString(),
    };
    // APARTADO 3: este es el SEGUNDO console.log de este archivo (dentro del
    // evento 'finish'). También hay que condicionarlo, es fácil olvidarlo.
    if (isDebug) {
      console.log(JSON.stringify(entry)); // Loguea en pantalla la información de la petición
    }
  });

  next();
}
