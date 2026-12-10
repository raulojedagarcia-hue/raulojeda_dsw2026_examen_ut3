import { env } from '../config/env.js';
import type { Request, Response } from 'express';

export function maintenance(req: Request, res: Response): void {
  if (env.MANTENIMIENTO === 1) {
    console.log('[maintenance]', req.requestId, req.method, req.path);
  }
  
  res.status(503).json({
    error: 'MAINTENANCE',
    message: `Service temporarily unavailable`,
  });
}