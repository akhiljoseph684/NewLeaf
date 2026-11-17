import { Router } from 'express';
import {
  getProjects,
  getFeaturedProjects,
  getProjectBySlug,
} from './project.controller.js';
import {
  getProjectRooms,
  getProjectRoomBySlug,
} from '../projectRooms/projectRoom.controller.js';

const router = Router();

router.get('/', getProjects);
router.get('/featured', getFeaturedProjects);
router.get('/:slug', getProjectBySlug);
router.get('/:slug/rooms', getProjectRooms);
router.get('/:slug/rooms/:roomSlug', getProjectRoomBySlug);

export default router;

