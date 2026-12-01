import type {
  CreateIncidentInput,
  IIncident,
} from '../interfaces/incident.interface.js';

// Almacenamiento en memoria: se reinicia cada vez que arranca el proceso.
// Es la única parte de la aplicación que accede al array.
const incidents: IIncident[] = [
  { id: 1, title: 'Proyector sin señal', priority: 'high', resolved: false },
  { id: 2, title: 'Ratón sustituido', priority: 'low', resolved: true },
];

// Contador para los ids de las nuevas altas.
let nextId: number = 3;

export function findAll(): IIncident[] {
  return incidents.map((incident) => ({ ...incident }));
}

export function findById(id: number): IIncident | null {
  const incident = incidents.find((item) => item.id === id);
  return incident ? { ...incident } : null;
}

// Busca por título ignorando espacios en los extremos y mayúsculas/minúsculas.
export function findByTitle(title: string): IIncident | null {
  const normalized = title.trim().toLowerCase();
  const incident = incidents.find(
    (item) => item.title.trim().toLowerCase() === normalized
  );
  return incident ? { ...incident } : null;
}

export function create(input: CreateIncidentInput): IIncident {
  const incident: IIncident = {
    id: nextId,
    title: input.title.trim(),
    priority: input.priority,
    resolved: false,
  };
  nextId += 1;
  incidents.push(incident);
  return { ...incident };
}
