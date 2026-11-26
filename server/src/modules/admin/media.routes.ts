import express, { Request, Response, NextFunction } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { cloudinary } from '../../config/cloudinary.js';
import { ENV } from '../../config/env.js';

const router = express.Router();

router.use(requireAuth);

/**
 * Requirement 5: Cloudinary signed uploads endpoint.
 * Generates an authentication signature so the browser/admin dashboard can upload directly
 * to Cloudinary using secure signed uploads without ever exposing the API secret.
 */
router.post('/upload-signature', requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'), (req: Request, res: Response, next: NextFunction) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = req.body.folder || ENV.CLOUDINARY.UPLOAD_FOLDER || 'newleaf';
    const resourceType = req.body.resourceType === 'video' ? 'video' : 'image';

    if (!ENV.CLOUDINARY.API_SECRET || !ENV.CLOUDINARY.API_KEY || !ENV.CLOUDINARY.CLOUD_NAME) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary credentials are not configured on the server.',
      });
    }

    const paramsToSign: Record<string, any> = {
      timestamp,
      folder,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, ENV.CLOUDINARY.API_SECRET);

    res.json({
      success: true,
      data: {
        signature,
        timestamp,
        cloudName: ENV.CLOUDINARY.CLOUD_NAME,
        apiKey: ENV.CLOUDINARY.API_KEY,
        folder,
        resourceType,
      },
    });
  } catch (err) {
    next(err);
  }
});


export default router;
