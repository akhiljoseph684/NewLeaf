import { Router, Request, Response, NextFunction } from 'express';
import { ENV } from '../../config/env.js';

const router = Router();

// GET webhook verification from Meta
router.get('/webhook', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === ENV.WHATSAPP.WEBHOOK_VERIFY_TOKEN) {
      console.log('[WhatsApp Webhook Verified]');
      return res.status(200).send(challenge);
    } else {
      return res.sendStatus(403);
    }
  }
  return res.sendStatus(400);
});

// POST webhook event receiver
router.post('/webhook', (req: Request, res: Response) => {
  const body = req.body;
  if (body.object) {
    console.log('[WhatsApp Webhook Event Received]', JSON.stringify(body, null, 2));
    return res.status(200).send('EVENT_RECEIVED');
  }
  return res.sendStatus(404);
});

export default router;
