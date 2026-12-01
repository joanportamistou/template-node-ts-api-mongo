// Prioridades permitidas: unión de literales.
export type Priority = 'low' | 'high';

export const PRIORITIES: readonly Priority[] = ['low', 'high'];

// Modelo completo de una incidencia.
export interface IIncident {
  id: number;
  title: string;
  priority: Priority;
  resolved: boolean;
}

// Datos que el cliente puede enviar en el alta: solo title y priority.
// El id y resolved los decide el servidor.
export type CreateIncidentInput = Pick<IIncident, 'title' | 'priority'>;
