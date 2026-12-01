import type { NextFunction, Request, Response } from 'express';
import {
  PRIORITIES,
  type CreateIncidentInput,
  type Priority,
} from '../interfaces/incident.interface.js';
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

function isPriority(value: unknown): value is Priority {
  return typeof value === 'string' && PRIORITIES.includes(value as Priority);
}

// Valida el body (tipado como unknown) y construye la entrada del servicio
// solo con title y priority; cualquier otro campo se ignora.
function parseCreateInput(body: unknown): CreateIncidentInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'El body debe ser un objeto JSON');
  }
  const { title, priority } = body as Record<string, unknown>;

  if (typeof title !== 'string') {
    throw new HttpError(400, 'El campo title es obligatorio y debe ser texto');
  }
  if (title.trim() === '') {
    throw new HttpError(400, 'El campo title no puede estar vacío');
  }
  if (!isPriority(priority)) {
    throw new HttpError(400, "El campo priority debe ser 'low' o 'high'");
  }
  return { title: title.trim(), priority };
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

export function createIncident(
  req: Request<Record<string, never>, unknown, unknown>,
  res: Response,
  next: NextFunction
): void {
  try {
    const input = parseCreateInput(req.body);
    const incident = incidentService.createIncident(input);
    res.status(201).json({ data: incident });
  } catch (error) {
    next(error);
  }
}
