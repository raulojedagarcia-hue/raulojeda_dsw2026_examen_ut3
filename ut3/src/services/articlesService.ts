// =============================================================================
// services/articlesService.ts — CAPA DE SERVICIOS (lógica y datos)
// -----------------------------------------------------------------------------
// TypeScript puro: NO importa Express ni toca req/res/next.
// Aquí viven los datos (array en memoria) y las operaciones sobre ellos.
// =============================================================================

import { randomUUID } from 'node:crypto';

export interface Article {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export interface ArticleChanges {
  title?: string;
  description?: string;
}

// "Base de datos" en memoria: se vacía cada vez que se reinicia el servidor.
const articles: Article[] = [];

// APARTADO 4 — Listado con filtro opcional + paginación.
// `sinDescripcion = false` es un parámetro con valor por defecto: si alguien
// llama a list(page, limit) sin el tercer argumento, vale false.
export function list(page: number, limit: number, sinDescripcion = false) {
  // PASO 1: FILTRAR (el enunciado exige filtrar ANTES de paginar).
  // Si sinDescripcion es true, nos quedamos solo con los artículos cuya
  // descripción es EXACTAMENTE 'Sin descripción' (con tilde, igual que en el
  // controller). filter() devuelve un array NUEVO y no modifica `articles`.
  // Si es false, usamos el array completo, como antes.
  const source = sinDescripcion
    ? articles.filter((article) => article.description === 'Sin descripción')
    : articles;

  // PASO 2: PAGINAR sobre el array ya filtrado.
  // Ejemplo: page=2, limit=20 -> start=20 -> elementos del 20 al 39.
  const start = (page - 1) * limit;

  return {
    // slice(inicio, fin) corta el array sin modificarlo (fin no incluido).
    data: source.slice(start, start + limit),
    // total = cuántos hay DESPUÉS de filtrar (no del array original).
    pagination: { page, limit, total: source.length },
  };
}

export function getById(id: string): Article | undefined {
  return articles.find((article) => article.id === id);
}

// Recibe la descripción ya decidida por el controller
// (la enviada o 'Sin descripción'), así que aquí no hay que tocar nada.
export function create(title: string, description: string): Article {
  const article: Article = {
    id: randomUUID(),
    title,
    description,
    createdAt: new Date().toISOString(),
  };
  articles.push(article);
  return article;
}

export function update(id: string, changes: ArticleChanges): Article | undefined {
  const article = getById(id);
  if (!article) {
    return undefined;
  }
  if (changes.title !== undefined) {
    article.title = changes.title;
  }
  if (changes.description !== undefined) {
    article.description = changes.description;
  }
  return article;
}
