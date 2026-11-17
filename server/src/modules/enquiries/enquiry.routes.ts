import { Router } from 'express';
import { createEnquiry } from './enquiry.controller.js';
import { validateRequest } from '../../middleware/validate.js';
import { createEnquirySchema } from './enquiry.schema.js';
import { enquiryLimiter } from '../../middleware/rateLimiter.js';

const router = Router();

router.post('/', enquiryLimiter, validateRequest(createEnquirySchema), createEnquiry);

export default router;

