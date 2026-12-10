import { env } from '../config/env.js';
// Controllers layer: reads req, checks the input by hand, calls the service
// and answers. Errors are thrown as AppError and handed to the central
// errorHandler with next(err).

import type { NextFunction, Request, Response } from 'express';

import { AppError } from '../errors/AppError.js';
import { AppErrorDescription } from '../errors/AppErrorDescription.js';
import * as articlesService from '../services/articlesService.js';

// GET /api/v1/articles?page=1&limit=20&sinDescripcion=1
export function list(req: Request, res: Response, next: NextFunction): void {
  try {
    // req.query SIEMPRE llega como texto: por eso convertimos con Number().
    // Si no se envían, usamos page=1 y limit=20 por defecto.
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);

    // Parámetro sinDescripcion.
    const sinDescripcion = req.query.sinDescripcion === '1';

    if (page && limit <= 0) {
      throw new AppError(400, `Page and limit must be positive integers`, 'NOT_FOUND');
    }

    // El filtrado y la paginación se hacen en el service (lógica de datos).
    res.json(articlesService.list(page, limit, sinDescripcion));
  } catch (err) {
    next(err);
  }
}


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

export function create(req: Request, res: Response, next: NextFunction): void {
  if (env.DEPURACION === 1) {
    console.log('[4] articlesController.create', req.requestId);
  }

  try {
    const { title, description } = req.body;
    if (!title || typeof title !== 'string') {
      throw new AppError(400, 'Missing required field: title', 'BAD_REQUEST');
    }
    // Solo rechazamos la cadena exacta "ERROR", antes de guardar el artículo.
    if (description === 'ERROR') {
      throw new AppErrorDescription(
        400,
        'Description must not contain ERROR',
        'INVALID_DESCRIPTION',
      );
    }

    let articleDescription = description;;

    // El valor predeterminado se aplica si el campo falta o es una cadena vacía.
    if (description === undefined || description === '') {
      articleDescription = 'Sin descripción';
    } 

    const article = articlesService.create(title.trim(), articleDescription);

    if (env.DEPURACION === 1) {
      console.log('[5] Respuesta preparada: 201', req.requestId, { data: article });
    }
    
    res.status(201).json({ data: article });
  } catch (err) {
    next(err);
  }
}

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
