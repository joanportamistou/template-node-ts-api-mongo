import type { IIncident } from '../interfaces/incident.interface.js';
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
