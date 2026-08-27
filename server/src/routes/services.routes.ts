import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Get all service categories
router.get('/', (_req: Request, res: Response) => {
  const services = db.getServices();
  return res.json({
    success: true,
    count: services.length,
    services,
  });
});

// Get single service by id or slug
router.get('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const service = db.getServiceById(id);

  if (!service) {
    return res.status(404).json({ error: 'Service not found' });
  }

  // Get matching workers for this service
  const workers = db.getWorkers({ serviceId: service.id });

  return res.json({
    success: true,
    service,
    workers_count: workers.length,
  });
});

export default router;
