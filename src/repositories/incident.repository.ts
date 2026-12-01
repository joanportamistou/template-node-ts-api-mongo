import type { IIncident } from '../interfaces/incident.interface.js';

// Almacenamiento en memoria: se reinicia cada vez que arranca el proceso.
// Es la única parte de la aplicación que accede al array.
const incidents: IIncident[] = [
  { id: 1, title: 'Proyector sin señal', priority: 'high', resolved: false },
  { id: 2, title: 'Ratón sustituido', priority: 'low', resolved: true },
];

export function findAll(): IIncident[] {
  return incidents.map((incident) => ({ ...incident }));
}

export function findById(id: number): IIncident | null {
  const incident = incidents.find((item) => item.id === id);
  return incident ? { ...incident } : null;
}
