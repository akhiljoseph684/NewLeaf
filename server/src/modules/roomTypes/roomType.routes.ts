import { Router } from 'express';
import { getRoomTypes, getRoomTypeBySlug } from './roomType.controller.js';

const router = Router();

router.get('/', getRoomTypes);
router.get('/:slug', getRoomTypeBySlug);

export default router;

