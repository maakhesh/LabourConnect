import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Calculate matching score
function calculateMatchScore(worker: any, serviceId?: string) {
  // 1. Skill compatibility (30%)
  let skillScore = 50;
  if (serviceId) {
    const skill = worker.skills.find(
      (s: any) => s.service_id.toLowerCase() === serviceId.toLowerCase()
    );
    if (skill) {
      if (skill.skill_level === 'Expert') skillScore = 100;
      else if (skill.skill_level === 'Intermediate') skillScore = 75;
      else skillScore = 50;
    }
  } else {
    skillScore = 80;
  }

  // 2. Availability (25%)
  const availabilityScore = worker.is_available ? 100 : 20;

  // 3. Distance (20%) - Assuming < 5km is ideal
  const distanceScore = Math.max(20, Math.min(100, 100 - worker.distance_km * 12));

  // 4. Rating (15%)
  const ratingScore = (worker.rating / 5) * 100;

  // 5. Relevant experience (10%)
  const experienceScore = Math.min(100, worker.experience_years * 10);

  const totalScore = Math.round(
    skillScore * 0.3 +
      availabilityScore * 0.25 +
      distanceScore * 0.2 +
      ratingScore * 0.15 +
      experienceScore * 0.1
  );

  return {
    totalScore,
    breakdown: {
      skillScore,
      availabilityScore,
      distanceScore: Math.round(distanceScore),
      ratingScore: Math.round(ratingScore),
      experienceScore,
    },
  };
}

// Get workers list with filtering and matching score
router.get('/', (req: Request, res: Response) => {
  const {
    serviceId,
    minRating,
    maxDistance,
    maxPrice,
    sortBy,
    limit,
  } = req.query;

  let workers = db.getWorkers({
    serviceId: serviceId as string,
    minRating: minRating ? Number(minRating) : undefined,
    maxDistance: maxDistance ? Number(maxDistance) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sortBy: sortBy as any,
  });

  // Attach match score
  const scoredWorkers = workers.map((worker) => {
    const match = calculateMatchScore(worker, serviceId as string);
    return {
      ...worker,
      matchScore: match.totalScore,
      matchBreakdown: match.breakdown,
    };
  });

  // If no explicit sort, sort by matchScore
  if (!sortBy) {
    scoredWorkers.sort((a, b) => b.matchScore - a.matchScore);
  }

  const result = limit ? scoredWorkers.slice(0, Number(limit)) : scoredWorkers;

  return res.json({
    success: true,
    count: result.length,
    workers: result,
  });
});

// Get single worker profile by ID
router.get('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const worker = db.getWorkerById(id);

  if (!worker) {
    return res.status(404).json({ error: 'Worker not found' });
  }

  const match = calculateMatchScore(worker);

  return res.json({
    success: true,
    worker: {
      ...worker,
      matchScore: match.totalScore,
      matchBreakdown: match.breakdown,
    },
  });
});

export default router;
