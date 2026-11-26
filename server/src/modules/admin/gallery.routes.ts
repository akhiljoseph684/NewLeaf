import * as galleryController from '../../modules/gallery/gallery.controller.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import express from 'express';

const router = express.Router();

router.use(requireAuth);
router.use(requireRole('SUPER_ADMIN', 'ADMIN'));

// Admin gallery endpoints (reuse public controller logic)
router.get('/rooms', galleryController.getGalleryRooms);
router.get('/rooms/:slug', galleryController.getGalleryByRoomSlug);
router.get('/featured', galleryController.getFeaturedGallery);

export default router;
