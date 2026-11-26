import { Router, Request, Response, NextFunction } from 'express';
import { getGooglePlacesReviews } from '../../services/googlePlaces.service.js';

const router = Router();

// GET public reviews and rating
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await getGooglePlacesReviews();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
