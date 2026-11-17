import { Schema, model, Document } from 'mongoose';

export interface IEnquiry extends Document {
  referenceNumber: string;
  name: string;
  phone: string;
  email?: string;
  interestedService?: string;
  projectLocation: string;
  message: string;
  status: 'new' | 'contacted' | 'in_progress' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    referenceNumber: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    interestedService: { type: String, trim: true },
    projectLocation: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['new', 'contacted', 'in_progress', 'closed'],
      default: 'new',
      index: true,
    },
  },
  { timestamps: true }
);

export const Enquiry = model<IEnquiry>('Enquiry', EnquirySchema);

