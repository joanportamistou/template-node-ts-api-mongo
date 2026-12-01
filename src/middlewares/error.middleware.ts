import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/http-error.js';

// Middleware de errores: siempre responde con { "error": "..." }.
// Express lo reconoce como middleware de errores porque recibe 4 parámetros.
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  // JSON mal formado enviado al body (error lanzado por express.json()).
  if (error instanceof SyntaxError) {
    res.status(400).json({ error: 'El body no es un JSON válido' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor' });
}
