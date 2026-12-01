import { Router } from 'express';
import * as incidentController from '../controllers/incident.controller.js';

const router = Router();

router.get('/', incidentController.listIncidents);
router.post('/', incidentController.createIncident);
router.get('/:id', incidentController.getIncident);

export default router;
