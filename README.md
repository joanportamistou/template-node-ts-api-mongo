# daw2-api-incidencias

API REST de incidencias del aula hecha con **Express 5 + TypeScript**, con arquitectura por capas
(ruta → controlador → servicio → repositorio). Las incidencias se guardan en un array en memoria.

- Template original: <https://github.com/oriolcortes/template-node-ts-api-mongo>
- Rama de trabajo: `feat/incidents`

## Instalación y ejecución

Requisitos: Node.js 22 o superior y pnpm.

```bash
pnpm install
cp .env.example .env   # solo se usa PORT (por defecto 3000)
```

| Comando            | Qué hace                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `pnpm dev`         | `tsx watch --env-file=.env ./src/server.ts`: ejecuta el TypeScript directamente y reinicia al guardar |
| `pnpm build`       | `tsc`: comprueba los tipos y compila `src/` a JavaScript en `dist/`                        |
| `pnpm start:local` | `node --env-file=.env ./dist/server.js`: ejecuta la versión compilada                      |
| `pnpm lint`        | ESLint sobre `src`                                                                         |

> Los datos se reinician cada vez que arranca el proceso, y también en `pnpm dev` cada vez que se guarda un archivo.

## Lo que aprendí revisando el template

- **`pnpm dev`** usa `tsx` en modo watch, así que no hace falta compilar para desarrollar.
- **`pnpm build`** ejecuta `tsc`. Con `noEmitOnError`, si hay errores de tipos no se genera nada.
- **`noImplicitAny`** no deja que una variable o parámetro sin tipo pase a ser `any` sin avisar.
  Por ejemplo, `function f(x) {}` da error: hay que escribir el tipo o que se pueda deducir.
- **`outDir: "dist"`** es la carpeta donde se escribe el JavaScript compilado (`rootDir: "src"`).
- Como `package.json` tiene `"type": "module"`, cambié `module` y `moduleResolution` a `NodeNext`.
  Por eso los imports relativos terminan en `.js` (`import app from './app.js'`) aunque el archivo sea `.ts`.

## Para qué sirve cada carpeta

- **`routes/`**: dice qué función del controlador atiende cada método + URL (`GET /`, `POST /`, `GET /:id`).
  Aquí no hay lógica.
- **`controllers/`**: es la frontera HTTP. Lee `req.params` y `req.body`, valida y convierte la entrada,
  llama al servicio y responde con el código y el JSON correctos. Si algo falla, lo pasa a `next(error)`.
  Es la única capa que conoce `Request` y `Response`.
- **`services/`**: contiene las reglas de negocio. Decide qué significa un resultado, por ejemplo que un
  `null` del repositorio sea un 404 o que un título repetido sea un 409. No sabe nada de HTTP ni de cómo
  se guardan los datos.
- **`repositories/`**: es el único sitio que lee y modifica los datos (aquí, el array en memoria).
  Ofrece operaciones simples: `findAll`, `findById`, `findByTitle` y `create`.
- **`interfaces/`**: tipos del dominio que comparten todas las capas: `IIncident`, `Priority` y
  `CreateIncidentInput`.

Además he usado `utils/http-error.ts` (clase `HttpError` con mensaje y estado) y
`middlewares/error.middleware.ts` (convierte cualquier error en `{ "error": "..." }`).

## Modelo

```ts
type Priority = 'low' | 'high';

interface IIncident {
  id: number; // lo genera el servidor
  title: string; // no vacío tras trim()
  priority: Priority;
  resolved: boolean; // false en cada alta
}

type CreateIncidentInput = Pick<IIncident, 'title' | 'priority'>;
```

## Endpoints

| Método | URL                      | Éxito              | Errores       |
| ------ | ------------------------ | ------------------ | ------------- |
| GET    | `/health`                | 200 `{"status":"ok"}` | –          |
| GET    | `/api/v1/incidents`      | 200 `{"data":[...]}`  | –          |
| GET    | `/api/v1/incidents/:id`  | 200 `{"data":{...}}`  | 400, 404   |
| POST   | `/api/v1/incidents`      | 201 `{"data":{...}}`  | 400, 409   |

## Resultados de las pruebas

Hechas sobre la versión compilada (`pnpm build` + `pnpm start:local`), sin reiniciar entre peticiones.
Están en [`comprobar-api.http`](./comprobar-api.http).

| # | Petición | HTTP | Respuesta |
| - | -------- | ---- | --------- |
| 1 | `GET /health` | 200 | `{"status":"ok"}` |
| 2 | `GET /api/v1/incidents` | 200 | `{"data":[{"id":1,"title":"Proyector sin señal","priority":"high","resolved":false},{"id":2,"title":"Ratón sustituido","priority":"low","resolved":true}]}` |
| 2 | `GET /api/v1/incidents/1` | 200 | `{"data":{"id":1,"title":"Proyector sin señal","priority":"high","resolved":false}}` |
| 3 | `GET /api/v1/incidents/9999` | 404 | `{"error":"No existe ninguna incidencia con id 9999"}` |
| 4 | `GET /api/v1/incidents/abc` | 400 | `{"error":"El id debe ser un entero positivo"}` |
| 5 | `POST` `{"title":"Teclado del puesto 7","priority":"high"}` | 201 | `{"data":{"id":3,"title":"Teclado del puesto 7","priority":"high","resolved":false}}` |
| 6 | `POST` `{"title":"  TECLADO DEL PUESTO 7  ","priority":"high"}` | 409 | `{"error":"Ya existe una incidencia con el título \"Teclado del puesto 7\""}` |
| 7 | `POST` `{"title":"   ","priority":"low"}` | 400 | `{"error":"El campo title no puede estar vacío"}` |
| 8 | `POST` `{"title":"Monitor roto","priority":"urgent"}` | 400 | `{"error":"El campo priority debe ser 'low' o 'high'"}` |

Comprobaciones adicionales:

- El `id` nuevo es numérico y no se repite (3, luego 4...).
- El título se guarda sin los espacios de los extremos: `"  Teclado del puesto 7 "` se guarda como `"Teclado del puesto 7"`.
- `resolved` empieza en `false` aunque el cliente envíe `"resolved": true`. Si el cliente envía un `id`,
  también se ignora.
- Después de las altas rechazadas (6, 7 y 8), el listado sigue teniendo 3 incidencias.
- Otros casos que dan 400: falta `title`, el body es un array y el JSON está mal formado.

## Recorrido de una petición POST

1. `express.json()` convierte el body en `req.body`. Si el JSON está mal formado, el middleware de errores
   responde con 400.
2. **Ruta** (`incident.routes.ts`): `POST /api/v1/incidents` llama a `createIncident` del controlador.
3. **Controlador**: trata `req.body` como `unknown` y comprueba que sea un objeto, que `title` sea un
   string que no quede vacío tras `trim()` y que `priority` sea `low` o `high`. Si algo no cumple, hace
   `next(new HttpError(400, ...))`. Después construye un `CreateIncidentInput` solo con `title` y
   `priority`, así que los campos extra se descartan.
4. **Servicio**: llama a `repository.findByTitle(title)`, que compara con `trim()` y sin distinguir
   mayúsculas y minúsculas. Si encuentra una incidencia, lanza `HttpError(409)` y el array no se modifica.
   Si no, llama a `repository.create(input)`.
5. **Repositorio**: asigna `id = nextId++`, pone `resolved: false`, guarda la incidencia en el array y
   devuelve una copia.
6. El controlador responde `201 { "data": incidencia }`. Si hubo un error, `next(error)` lo lleva al
   middleware de errores, que responde `{ "error": mensaje }` con el estado de `HttpError`.

## ¿Qué cambiaría para usar MongoDB?

Solo cambiaría el **repositorio**, y además añadiría un modelo de Mongoose en `models/` y la conexión
en `config/`. Las funciones del repositorio mantendrían sus firmas (`findAll`, `findById`,
`findByTitle`, `create`), aunque pasarían a ser `async` y a devolver `Promise<...>`. El servicio y el
controlador solo tendrían que añadir `await`. Las reglas de negocio, la validación HTTP y las rutas
se quedarían igual. En el controlador habría que adaptar la validación del `id` si se usara el
`ObjectId` de Mongo en vez de un número.
