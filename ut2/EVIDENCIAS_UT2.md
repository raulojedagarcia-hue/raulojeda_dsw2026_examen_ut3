# Evidencias UT2: errores forzados en `typecheck`, `lint` y `build`

Todos los comandos se ejecutan dentro de la carpeta `ut3/`:

```bash
npm run typecheck   # -> tsc --noEmit
npm run lint        # -> eslint .
npm run build       # -> tsc
```

Para que cada comando falle he incorporado **dos errores** al código:

| Error incorporado | Archivo | Lo detecta |
|---|---|---|
| Variable `string` a la que se le asigna un número | `src/config/env.ts` | `typecheck` y `build` (los dos usan `tsc`) |
| Variable declarada y nunca usada | `src/services/articlesService.ts` | `lint` (ESLint) |

---

## 1. `npm run typecheck`

### Error incorporado al código

Al final de `src/config/env.ts`:

```ts
// UT2: error de tipos forzado
export const PUERTO_TEXTO: string = 3000;
```

### Salida del comando

```text
> topic-05-backend@1.0.0 typecheck
> tsc --noEmit

src/config/env.ts(35,14): error TS2322: Type 'number' is not assignable to type 'string'.
```

### Por qué se genera y explicación de la salida

- `typecheck` ejecuta `tsc --noEmit`: el compilador de TypeScript **solo revisa los tipos** y, por el `--noEmit`, no genera ningún archivo JavaScript.
- He declarado `PUERTO_TEXTO` con el tipo `string`, pero le asigno `3000`, que es un `number`. TypeScript no permite guardar un número en una variable de tipo texto. Además, el `tsconfig.json` tiene `"strict": true`, así que la comprobación es estricta.
- Cómo se lee la salida:
  - `src/config/env.ts(35,14)`: archivo, **línea 35** y **columna 14**, donde empieza el nombre de la variable.
  - `error TS2322`: código del error de TypeScript. TS2322 siempre significa "este tipo no se puede asignar a ese otro".
  - `Type 'number' is not assignable to type 'string'`: el valor es un número y la variable espera texto.
- El comando termina con código de salida distinto de 0, así que npm lo marca como fallido.
- **Solución:** que el tipo y el valor coincidan, por ejemplo `const PUERTO_TEXTO: string = '3000';`, o borrar la línea.

> ⚠️ He puesto `export` a propósito: así la variable cuenta como "usada" y ESLint no la marca. Este error sale **solo** en `typecheck` y `build`, y no se mezcla con el de `lint`.

---

## 2. `npm run lint`

### Error incorporado al código

En `src/services/articlesService.ts`, justo después del array `articles`:

```ts
// UT2: variable declarada y nunca usada
const variableSinUsar = 42;
```

### Salida del comando

```text
> topic-05-backend@1.0.0 lint
> eslint .

ut3\src\services\articlesService.ts
  26:7  error  'variableSinUsar' is assigned a value but never used  @typescript-eslint/no-unused-vars

✖ 1 problem (1 error, 0 warnings)
```

### Por qué se genera y explicación de la salida

- `lint` ejecuta `eslint .`. ESLint **no compila nada**: revisa la **calidad y el estilo** del código con las reglas de `eslint.config.js`, que incluyen las reglas recomendadas de `typescript-eslint`.
- Una de esas reglas es `@typescript-eslint/no-unused-vars`: prohíbe declarar variables que luego no se usan, porque suelen ser código muerto o un despiste.
- El código es TypeScript válido (`tsc` no se queja), pero ESLint sí lo marca. Esto demuestra que `typecheck` y `lint` revisan cosas distintas.
- Cómo se lee la salida:
  - La primera línea es la ruta del archivo.
  - `26:7`: línea 26, columna 7.
  - `error`: el nivel de la regla. Si fuera `warning`, el comando no fallaría.
  - El mensaje explica el problema: la variable recibe un valor y nunca se usa.
  - `@typescript-eslint/no-unused-vars`: el nombre de la regla que se ha incumplido.
  - `✖ 1 problem (1 error, 0 warnings)`: el resumen. Con al menos un error, ESLint sale con código 1 y el comando falla.
- **Solución:** usar la variable o borrarla.

---

## 3. `npm run build`

### Error incorporado al código

Es el mismo error de tipos del apartado 1 (`export const PUERTO_TEXTO: string = 3000;`).

### Salida del comando

```text
> topic-05-backend@1.0.0 build
> tsc

src/config/env.ts(35,14): error TS2322: Type 'number' is not assignable to type 'string'.
```

### Por qué se genera y explicación de la salida

- `build` ejecuta `tsc` **sin** `--noEmit`. Hace la misma comprobación de tipos que `typecheck` y además **traduce el TypeScript a JavaScript** en la carpeta `dist/`, según `outDir` y `rootDir` del `tsconfig.json`.
- Como la comprobación de tipos es la misma, el error es **idéntico** al de `typecheck`: mismo archivo, misma línea y columna, y mismo código TS2322.
- Diferencia importante: aunque hay un error, **`tsc` genera igualmente los archivos `.js` en `dist/`**, porque el `tsconfig.json` no activa `noEmitOnError`. El comando falla (código de salida 2), pero la carpeta `dist/` se crea. Por eso un build con errores no es fiable aunque haya archivos generados.
- El error de `lint` **no** aparece aquí: `tsc` no aplica las reglas de ESLint.
- **Solución:** la misma que en `typecheck`.

---

## Resumen

| Comando | Qué ejecuta | Qué revisa | ¿Genera archivos? | Error que muestra |
|---|---|---|---|---|
| `npm run typecheck` | `tsc --noEmit` | Tipos de TypeScript | No | TS2322 en `env.ts` |
| `npm run lint` | `eslint .` | Reglas de calidad/estilo | No | `no-unused-vars` en `articlesService.ts` |
| `npm run build` | `tsc` | Tipos + compila a JS | Sí, `dist/` (aunque falle) | TS2322 en `env.ts` |
