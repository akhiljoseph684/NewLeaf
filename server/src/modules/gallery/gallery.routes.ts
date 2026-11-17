import { Router } from 'express';
import {
  getGalleryRooms,
  getGalleryByRoomSlug,
  getFeaturedGallery,
} from './gallery.controller.js';

const router = Router();

router.get('/rooms', getGalleryRooms);
router.get('/rooms/:slug', getGalleryByRoomSlug);
router.get('/featured', getFeaturedGallery);

export default router;

