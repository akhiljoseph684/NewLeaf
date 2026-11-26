import { Request, Response, NextFunction } from 'express';
import { Enquiry } from './enquiry.model.js';
import { generateEnquiryReference } from '../../utils/generateRef.js';
import { sendEnquiryNotification } from '../../services/firebase.service.js';
import { sendWhatsAppEnquiryNotification } from '../../services/whatsapp.service.js';

export const createEnquiry = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, phone, email, interestedService, projectLocation, message } = req.body;

    const referenceNumber = generateEnquiryReference();

    // 1. Save directly to MongoDB FIRST before any external notifications (Section 11 requirement)
    const enquiry = await Enquiry.create({
      referenceNumber,
      name,
      phone,
      email: email || undefined,
      interestedService: interestedService || undefined,
      projectLocation,
      message,
      status: 'new',
    });

    console.log(`[Enquiry Created] Ref: ${referenceNumber} from ${name} (${phone}) for ${projectLocation}`);

    // Trigger async push notification to active admin devices and WhatsApp notifications safely in background
    Promise.allSettled([
      sendEnquiryNotification(enquiry),
      sendWhatsAppEnquiryNotification({
        name,
        phone,
        interestedService,
        projectLocation,
        message,
        referenceNumber,
      }),
    ]).catch((err) => console.error('[Notification Dispatch Error]', err));

    // Return reference number and success details immediately to client
    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out to New Leaf Interiors. Your enquiry has been received and our design team will contact you shortly.',
      data: {
        referenceNumber: enquiry.referenceNumber,
        name: enquiry.name,
        createdAt: enquiry.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

