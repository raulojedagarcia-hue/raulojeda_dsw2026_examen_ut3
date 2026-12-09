import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';

// APARTADO 3: interruptor de depuración centralizado.
import { isDebug } from '../config/env.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      requestId: string;
    }
  }
}

// Asigna un identificador único a cada petición para seguirla en los logs.
export function requestId(req: Request, _res: Response, next: NextFunction): void {
  req.requestId = randomUUID();
  // APARTADO 3: log solo con DEPURACION=1.
  if (isDebug) {
    console.log('[1] requestId', req.requestId);
  }
  next();
}
