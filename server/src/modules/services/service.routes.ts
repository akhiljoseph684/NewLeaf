import { Router } from 'express';
import {
  getServices,
  getServiceBySlug,
  getServiceProjects,
} from './service.controller.js';

const router = Router();

router.get('/', getServices);
router.get('/:slug', getServiceBySlug);
router.get('/:slug/projects', getServiceProjects);

export default router;

