import express from 'express';
import type { Request, Response } from 'express';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();

// Convierte el body JSON de las peticiones en req.body.
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// El middleware de errores siempre va al final.
app.use(errorHandler);

export default app;
