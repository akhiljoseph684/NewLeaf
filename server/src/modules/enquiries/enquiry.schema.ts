import { z } from 'zod';

export const createEnquirySchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),
    phone: z
      .string({ required_error: 'Phone number is required' })
      .trim()
      .min(7, 'Phone number must be at least 7 characters')
      .max(20, 'Phone number cannot exceed 20 characters'),
    email: z
      .string()
      .trim()
      .email('Invalid email address')
      .optional()
      .or(z.literal('')),
    interestedService: z.string().trim().optional(),
    projectLocation: z
      .string({ required_error: 'Project location is required' })
      .trim()
      .min(2, 'Project location must be at least 2 characters')
      .max(150, 'Project location cannot exceed 150 characters'),
    message: z
      .string({ required_error: 'Message is required' })
      .trim()
      .min(5, 'Message must be at least 5 characters')
      .max(2000, 'Message cannot exceed 2000 characters'),
  }),
});

