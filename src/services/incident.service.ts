import type {
  CreateIncidentInput,
  IIncident,
} from '../interfaces/incident.interface.js';
import * as incidentRepository from '../repositories/incident.repository.js';
import { HttpError } from '../utils/http-error.js';

export function getAllIncidents(): IIncident[] {
  return incidentRepository.findAll();
}

export function getIncidentById(id: number): IIncident {
  const incident = incidentRepository.findById(id);
  if (incident === null) {
    throw new HttpError(404, `No existe ninguna incidencia con id ${id}`);
  }
  return incident;
}

// Regla de negocio: no puede haber dos incidencias con el mismo título.
// Si hay conflicto se lanza el 409 antes de tocar el array.
export function createIncident(input: CreateIncidentInput): IIncident {
  const existing = incidentRepository.findByTitle(input.title);
  if (existing !== null) {
    throw new HttpError(
      409,
      `Ya existe una incidencia con el título "${existing.title}"`
    );
  }
  return incidentRepository.create(input);
}
