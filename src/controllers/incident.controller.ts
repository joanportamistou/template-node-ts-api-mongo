import type { NextFunction, Request, Response } from 'express';
import * as incidentService from '../services/incident.service.js';
import { HttpError } from '../utils/http-error.js';

// Convierte el parámetro de ruta en un entero positivo o lanza un 400.
function parseId(rawId: string): number {
  if (!/^\d+$/.test(rawId)) {
    throw new HttpError(400, 'El id debe ser un entero positivo');
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new HttpError(400, 'El id debe ser un entero positivo');
  }
  return id;
}

export function listIncidents(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const incidents = incidentService.getAllIncidents();
    res.status(200).json({ data: incidents });
  } catch (error) {
    next(error);
  }
}

export function getIncident(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = parseId(req.params.id);
    const incident = incidentService.getIncidentById(id);
    res.status(200).json({ data: incident });
  } catch (error) {
    next(error);
  }
}
