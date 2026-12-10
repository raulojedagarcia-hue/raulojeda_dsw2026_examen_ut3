// Services layer: business logic and data. Plain TypeScript — it never
// imports Express nor touches req/res/next, so it can be tested without HTTP.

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

// The in-memory array now lives here, not in the routes.
const articles: Article[] = [];

export function list(page: number, limit: number, sinDescripcion = false) {
  const source = sinDescripcion
    ? articles.filter((article) => article.description === 'Sin descripción')
    : articles;

  // PAGINAR sobre el array ya filtrado.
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
