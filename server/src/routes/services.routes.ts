import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Get all service categories
router.get('/', async (_req: Request, res: Response) => {
  try {
    const services = await db.getServices();
    return res.json({
      success: true,
      count: services.length,
      services,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch services', message: err.message });
  }
});

// Get single service by id or slug
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const service = await db.getServiceById(id);

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Get matching workers for this service
    const workers = await db.getWorkers({ serviceId: service.id });

    return res.json({
      success: true,
      service,
      workers_count: workers.length,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch service details', message: err.message });
  }
});

export default router;
