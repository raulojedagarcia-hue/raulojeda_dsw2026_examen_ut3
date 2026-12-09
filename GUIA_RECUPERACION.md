# Guía para la recuperación de la UT3

Chuleta para el examen. El código resuelto del examen B está en `ut3/src/` y cada cambio lleva un comentario `// APARTADO N`. Aquí está explicado **qué patrón hay detrás de cada apartado** y **cómo adaptarlo** si mañana cambian los nombres o las reglas.

---

## 0. Antes de empezar (5 minutos que salvan el examen)

1. Entra en la carpeta del proyecto: `cd ut3`
2. Si no hay `.env`, cópialo desde `.env.example`. Sin `.env` el servidor **no arranca**, porque `process.loadEnvFile()` lanza un error.
3. Comprueba que todo está limpio **antes de tocar nada**:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
4. Arranca con `npm run dev`. Prueba `GET http://localhost:3000/health/live`, que debe devolver `{ "status": "live" }`.
5. Abre la colección de Bruno, o crea las peticiones nuevas.

**Mapa del proyecto (qué va en cada sitio):**

| Archivo | Qué hace | Qué se toca normalmente |
|---|---|---|
| `src/config/env.ts` | Lee `process.env` (ÚNICO sitio) | Variables de entorno nuevas |
| `src/errors/` | Clases de error | Error nuevo |
| `src/controllers/` | Lee `req`, valida y responde | Validaciones, valores por defecto, leer `req.query` |
| `src/services/` | Datos y lógica (array en memoria) | Filtros, paginación, guardar, borrar |
| `src/routes/` | Une método + URL con el controlador | Endpoint nuevo |
| `src/middlewares/errorHandler.ts` | Convierte errores en respuestas | Reconocer un error nuevo |

**Recorrido de una petición:** `requestId → logger → express.json → router → controller → service → (si hay error) errorHandler`.

---

## 1. Error nuevo (en el examen B: `AppErrorDescription`, 2,5 puntos)

### El patrón siempre son 3 pasos

**Paso 1: crear la clase** en `src/errors/NombreDelError.ts`:
```ts
// Hereda DIRECTAMENTE de Error; mismo constructor y campos que AppError.
export class NombreDelError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'NombreDelError'; // lo único distinto
  }
}
```
> Si el enunciado dice "que herede de AppError", entonces es `extends AppError`, se llama a `super(statusCode, message, code)` y **el errorHandler ya lo atrapa** con el `if (err instanceof AppError)`, sin añadir nada. Lee bien de quién tiene que heredar.

**Paso 2: lanzarlo en el controlador, ANTES de llamar al service** (así no se guarda nada):
```ts
if (description === 'ERROR') {
  throw new NombreDelError(400, 'Mensaje literal del enunciado', 'CODIGO_LITERAL');
}
```

**Paso 3: reconocerlo en el errorHandler, ANTES del 500 final:**
```ts
import { NombreDelError } from '../errors/NombreDelError.js'; // ¡con .js!

if (err instanceof NombreDelError) {
  res.status(err.statusCode).json({ error: err.code, message: err.message });
  return; // sin return seguiría y respondería dos veces
}
```

### Variantes probables de la condición

| El enunciado dice... | Condición |
|---|---|
| "coincide **exactamente** con ERROR" | `description === 'ERROR'` |
| "**contiene** la palabra ERROR" | `typeof description === 'string' && description.includes('ERROR')` |
| "contiene ERROR **sin importar mayúsculas**" | `typeof description === 'string' && description.toUpperCase().includes('ERROR')` |
| "el título no puede superar 50 caracteres" | `title.length > 50` |
| "el título no puede ser igual a la descripción" | `title === description` |
| "la descripción debe tener al menos 10 caracteres" | `typeof description === 'string' && description.trim().length < 10` |
| Lo mismo pero en el **PATCH** (update) | La misma condición dentro de `update` del controller |

> El `typeof ... === 'string'` va delante porque `description` puede llegar como `undefined`, y `undefined.includes()` revienta con un 500.

### Errores típicos
- Poner el `if` **después** de `articlesService.create(...)`: el artículo se guarda aunque responda 400.
- Olvidar el `import` en el errorHandler, o escribirlo sin `.js`.
- Escribir mal el mensaje o el código. Hay que **copiarlos literalmente** del enunciado.
- Comparar con `==` en vez de `===`.

---

## 2. Valor por defecto (en el examen B: "Sin descripción", 1,5 puntos)

### Patrón (en el controlador)
```ts
const finalDescription =
  typeof description === 'string' && description.trim() !== ''
    ? description.trim()     // llega texto con contenido -> se usa
    : 'Sin descripción';     // no llega / vacío / solo espacios -> por defecto

const article = articlesService.create(title.trim(), finalDescription);
```

### Cómo leerlo en voz alta (por si te preguntan)
"Si la descripción es un texto y, quitando espacios, no está vacía, uso esa descripción. En cualquier otro caso guardo 'Sin descripción'."

### Variantes probables
- **Otro campo con valor por defecto** (por ejemplo `category` = `'General'`): el patrón es idéntico. Si el campo no existe en el modelo, hay que **añadirlo** en la `interface Article` del service, en `create(...)` del service y en la llamada del controller.
- **Valor por defecto también en el PATCH:** cuidado, en el update "no enviar el campo" significa **no cambiarlo**. Solo se pondría el valor por defecto si el enunciado dice que llegue vacío (`description === ''`).
- **Valor numérico por defecto** (por ejemplo `priority` = 1):
  ```ts
  const finalPriority = typeof priority === 'number' ? priority : 1;
  ```

### Errores típicos
- Escribir el texto sin tilde (`'Sin descripcion'`). Debe ser **idéntico** al del enunciado, y el mismo que usa el filtro del apartado 4.
- Usar `description || 'Sin descripción'`: funciona con `''` pero **no** con `'   '`. Además, si llega un número lo guardaría.

---

## 3. Variable de entorno (en el examen B: `DEPURACION`, 2 puntos)

### Patrón
**`src/config/env.ts`**, el único sitio donde se lee `process.env`:
```ts
export const env = {
  PORT: Number(process.env.PORT ?? 3000),
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  DEPURACION: process.env.DEPURACION ?? '0', // texto; '0' por defecto
};
export const isDebug = env.DEPURACION === '1';
```
**`.env` y `.env.example`:** añade `DEPURACION=0`.

**En cada archivo que tenga `console.log`:**
```ts
import { isDebug } from '../config/env.js';   // desde app.ts: './config/env.js'

if (isDebug) {
  console.log('...');
}
```

### Checklist de los console.log del examen B
Busca con Ctrl+Shift+F el texto `console.log` en toda la carpeta `src`:
- `app.ts`: `[3] JSON procesado`
- `middlewares/requestId.ts`: `[1] requestId`
- `middlewares/logger.ts`: **DOS** logs, `[2] logger: entrada` y el `JSON.stringify(entry)` de dentro del `res.on('finish')`
- `middlewares/notFound.ts`: `[notFound]`
- `middlewares/errorHandler.ts`: `[errorHandler]`
- `controllers/articlesController.ts`: `[4]` y `[5]`
- ❌ **NO se toca:** `console.error` (siempre se ejecuta) ni el log de `server.ts` (arranque).

### Variantes probables
| Enunciado | Cómo queda |
|---|---|
| Otro nombre (`DEBUG`, `MODO_DEPURACION`, `VERBOSE`...) | Cambias el nombre en `env.ts` y en `.env`. El resto del código usa `isDebug` y no cambia |
| Al revés: `SILENCIO=1` **oculta** los logs | `export const isDebug = env.SILENCIO !== '1';` |
| Valores `true`/`false` en vez de `1`/`0` | `export const isDebug = env.DEPURACION === 'true';` |
| Variable **numérica**, por ejemplo `LIMITE_POR_DEFECTO=10` para paginar | `LIMITE_POR_DEFECTO: Number(process.env.LIMITE_POR_DEFECTO ?? 20),` y en el controller `Number(req.query.limit ?? env.LIMITE_POR_DEFECTO)` |
| Máximo de elementos, por ejemplo `MAX_ARTICULOS=5` (no crear más) | En el controller, antes de crear: `if (articlesService.count() >= env.MAX_ARTICULOS) throw new AppError(409, '...', '...')` |

### Para las evidencias
Cambiar el `.env` **no** reinicia el servidor solo. Hay que pararlo con `Ctrl+C` y volver a lanzar `npm run dev` después de cada cambio. En la captura tienen que verse el `.env`, la respuesta de Bruno y la consola.

---

## 4. Filtro con parámetro de consulta (en el examen B: `sinDescripcion=1`, 2 puntos)

### Patrón
**Controller:** lee el query. Siempre llega como **texto**.
```ts
const sinDescripcion = req.query.sinDescripcion === '1'; // true / false
res.json(articlesService.list(page, limit, sinDescripcion));
```
**Service:** primero filtra y **después** pagina.
```ts
export function list(page: number, limit: number, sinDescripcion = false) {
  const source = sinDescripcion
    ? articles.filter((article) => article.description === 'Sin descripción')
    : articles;
  const start = (page - 1) * limit;
  return {
    data: source.slice(start, start + limit),
    pagination: { page, limit, total: source.length },
  };
}
```

### Variantes probables

**a) Filtro al revés: `conDescripcion=1`**
```ts
articles.filter((article) => article.description !== 'Sin descripción')
```

**b) Búsqueda por texto: `?q=hola`** (el título contiene, sin distinguir mayúsculas)
```ts
// controller
const q = typeof req.query.q === 'string' ? req.query.q : undefined;
// service
let source = articles;
if (q !== undefined && q.trim() !== '') {
  const texto = q.trim().toLowerCase();
  source = source.filter((article) => article.title.toLowerCase().includes(texto));
}
```

**c) Filtro por valor exacto de un campo: `?category=General`**
```ts
const source = category
  ? articles.filter((article) => article.category === category)
  : articles;
```

**d) Ordenar: `?orden=asc` / `?orden=desc`**
```ts
// sort() MODIFICA el array original: hacemos una copia con [...source]
if (orden === 'asc') {
  source = [...source].sort((a, b) => a.title.localeCompare(b.title));
} else if (orden === 'desc') {
  source = [...source].sort((a, b) => b.title.localeCompare(a.title));
}
```
Orden lógico: **filtrar → ordenar → paginar**.

**e) Validar la paginación** (400 si `page` o `limit` no son enteros positivos)
```ts
if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
  throw new AppError(400, 'page and limit must be positive integers', 'INVALID_PAGINATION');
}
```

### Errores típicos
- Comparar con el número: `req.query.sinDescripcion === 1` nunca es true, porque el query es texto.
- Paginar antes de filtrar: la página saldría con menos elementos de los que toca.
- `slice(page, ...)` en vez de `slice(start, ...)`. Es justo lo que falló en el examen de Guaya.
- `total: articles.length` en vez de `source.length`: el total debe contar **lo filtrado**.

---

## 5. Endpoint nuevo (por si cae algo que no estaba)

Ejemplo: **`DELETE /api/v1/articles/:articleId`**, que responde 204 si borra y 404 si no existe.

**Service:**
```ts
export function remove(id: string): boolean {
  const index = articles.findIndex((article) => article.id === id);
  if (index === -1) {
    return false;          // no existe
  }
  articles.splice(index, 1); // borra 1 elemento en esa posición
  return true;
}
```
**Controller:**
```ts
export function remove(req: Request, res: Response, next: NextFunction): void {
  try {
    const borrado = articlesService.remove(String(req.params.articleId));
    if (!borrado) {
      throw new AppError(404, `Article with id '${req.params.articleId}' not found`, 'NOT_FOUND');
    }
    res.status(204).send(); // 204 = sin cuerpo
  } catch (err) {
    next(err);
  }
}
```
**Route** (`src/routes/articles.ts`):
```ts
articlesRouter.delete('/:articleId', articlesController.remove);
```

Códigos HTTP que conviene tener claros: **200** OK · **201** creado · **204** sin contenido · **400** datos mal · **404** no existe · **409** conflicto (duplicado o límite) · **500** fallo nuestro.

---

## 6. Evidencias (1 punto: no lo regales)

- Carpeta `ut3/evidencias/` con **un único PDF** llamado **exactamente** como diga el enunciado (en el B era `Evidencias_UT3.pdf`, con mayúsculas y guion bajo).
- Organizado por apartados (1, 2, 3, 4) y cada captura con un título breve.
- Cada captura debe enseñar: **método, URL, body enviado, estado HTTP y respuesta**.
- Peticiones del examen B:
  1. `POST /api/v1/articles` con `{"title":"A","description":"ERROR"}` da **400** `INVALID_DESCRIPTION`
  2. `POST` con `{"title":"B"}` da **201** "Sin descripción", y después `GET /api/v1/articles/:id` para enseñar que se guardó
  3. `POST` válido con `DEPURACION=1` (consola con logs) y con `DEPURACION=0` (consola sin logs), reiniciando entre uno y otro
  4. Crear varios artículos (con y sin descripción) y `GET /api/v1/articles?page=1&limit=20&sinDescripcion=1`
- Recuerda que los datos están en memoria: **al reiniciar el servidor se borran**. Crea los artículos otra vez antes de cada prueba.

---

## 7. Entrega

```bash
# desde la raíz del repositorio
npm run typecheck   # (dentro de ut3/) todo en verde antes de entregar
npm run lint
npm run build
git status          # revisa que NO salen node_modules, dist ni .env
git add .
git commit -m "Entrega final examen UT3"
# NO hacer push hasta que el profesor lo diga
```

**`.gitignore` correcto** (0,5 puntos):
```gitignore
# Dependencias
node_modules/
# Compilado
dist/
# Variables de entorno (secretos); .env.example SÍ se sube
.env
.env.local
# Logs
*.log
npm-debug.log*
# Sistema operativo
.DS_Store
Thumbs.db
```

---

## 8. Si tienes la UT2 pendiente (al FINAL, después del commit de la UT3)

Está explicado y con las salidas reales en `ut2/EVIDENCIAS_UT2.md`. Resumen:

| Comando | Error que metes | Dónde |
|---|---|---|
| `typecheck` y `build` | `export const PUERTO_TEXTO: string = 3000;` | final de `src/config/env.ts` |
| `lint` | `const variableSinUsar = 42;` | `src/services/articlesService.ts` |

Ejecuta los 3 comandos, copia sus salidas en `ut2/EVIDENCIAS_UT2.md` y haz el último commit con el mensaje literal que pida el enunciado. **Mete los errores solo al final**, porque rompen la compilación.

---

## 9. Checklist final

- [ ] Nombres de clases, variables, códigos y mensajes **copiados literalmente** del enunciado
- [ ] Comentarios `// APARTADO N` explicando cada cambio (0,5 puntos)
- [ ] `typecheck`, `lint` y `build` sin errores
- [ ] Todos los `console.log` condicionados y los `console.error` intactos
- [ ] `.env.example` con la variable nueva
- [ ] PDF con el nombre exacto, dentro de `ut3/evidencias/`
- [ ] `.gitignore` sin `node_modules`, `dist` ni `.env`
- [ ] Un único commit con el mensaje exacto, sin push
- [ ] Grabación de pantalla activa desde el principio hasta el final
