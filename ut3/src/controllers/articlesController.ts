// =============================================================================
// controllers/articlesController.ts — CAPA DE CONTROLADORES
// -----------------------------------------------------------------------------
// El controlador: 1) lee la petición (req), 2) valida los datos a mano,
// 3) llama al service y 4) responde (res).
// Si algo va mal, lanza un error (throw) y el catch lo pasa con next(err)
// al errorHandler centralizado (middlewares/errorHandler.ts).
// =============================================================================

import type { NextFunction, Request, Response } from 'express';

import { isDebug } from '../config/env.js'; // APARTADO 3: interruptor de los logs
import { AppError } from '../errors/AppError.js';
import { AppErrorDescription } from '../errors/AppErrorDescription.js'; // APARTADO 1
import * as articlesService from '../services/articlesService.js';

// GET /api/v1/articles?page=1&limit=20&sinDescripcion=1
export function list(req: Request, res: Response, next: NextFunction): void {
  try {
    // req.query SIEMPRE llega como texto: por eso convertimos con Number().
    // Si no se envían, usamos page=1 y limit=20 por defecto.
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);

    // APARTADO 4 — Parámetro opcional sinDescripcion.
    // Comparamos con el TEXTO '1' (no con el número 1) porque req.query es texto.
    //   ?sinDescripcion=1      -> true  -> se filtra
    //   ?sinDescripcion=0/abc  -> false -> listado normal
    //   (no se envía)          -> undefined === '1' -> false -> listado normal
    const sinDescripcion = req.query.sinDescripcion === '1';

    // El filtrado y la paginación se hacen en el service (lógica de datos).
    res.json(articlesService.list(page, limit, sinDescripcion));
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/articles/:articleId  (sin cambios)
export function getById(req: Request, res: Response, next: NextFunction): void {
  try {
    const article = articlesService.getById(String(req.params.articleId));
    if (!article) {
      throw new AppError(404, `Article with id '${req.params.articleId}' not found`, 'NOT_FOUND');
    }
    res.json({ data: article });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/articles   body: { "title": "...", "description": "..." }
export function create(req: Request, res: Response, next: NextFunction): void {
  // APARTADO 3 — Este console.log solo se ejecuta si DEPURACION=1.
  if (isDebug) {
    console.log('[4] articlesController.create', req.requestId);
  }

  try {
    const { title, description } = req.body;

    // Validación que ya existía: el título es obligatorio y debe ser texto.
    if (!title || typeof title !== 'string') {
      throw new AppError(400, 'Missing required field: title', 'BAD_REQUEST');
    }

    // APARTADO 1 — Rechazar la descripción EXACTAMENTE igual a "ERROR".
    // - Usamos === (igualdad estricta): "error" o " ERROR " NO entran aquí.
    // - Va ANTES de llamar al service: al lanzar el error, la función salta
    //   al catch y el artículo NUNCA se guarda (el enunciado lo exige).
    // - Los valores (400, mensaje y código) son literales del enunciado.
    if (description === 'ERROR') {
      throw new AppErrorDescription(
        400,
        'Description must not contain ERROR',
        'INVALID_DESCRIPTION',
      );
    }

    // APARTADO 2 — Descripción por defecto "Sin descripción".
    // Operador ternario:  condición ? valorSiTrue : valorSiFalse
    // Usamos la descripción enviada SOLO si es texto y no está vacía.
    // Casos que acaban en 'Sin descripción':
    //   - No se envía description           -> undefined -> no es string
    //   - Se envía ""                       -> ''.trim() === ''
    //   - Se envía "   " (solo espacios)    -> '   '.trim() === ''
    //   - Se envía un número u otro tipo    -> no es string
    const finalDescription =
      typeof description === 'string' && description.trim() !== ''
        ? description.trim()
        : 'Sin descripción';

    const article = articlesService.create(title.trim(), finalDescription);

    // APARTADO 3 — log condicionado.
    if (isDebug) {
      console.log('[5] Respuesta preparada: 201', req.requestId, { data: article });
    }

    res.status(201).json({ data: article });
  } catch (err) {
    // Cualquier error (AppError, AppErrorDescription...) va al errorHandler.
    next(err);
  }
}

// PATCH /api/v1/articles/:articleId  (sin cambios)
export function update(req: Request, res: Response, next: NextFunction): void {
  try {
    const { title, description } = req.body;
    const article = articlesService.update(String(req.params.articleId), { title, description });
    if (!article) {
      throw new AppError(404, `Article with id '${req.params.articleId}' not found`, 'NOT_FOUND');
    }
    res.json({ data: article });
  } catch (err) {
    next(err);
  }
}
