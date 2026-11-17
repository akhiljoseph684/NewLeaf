import { Schema, model, Document } from 'mongoose';

export interface IService extends Document {
  name: string;
  slug: string;
  description: string;
  content: {
    overview?: string;
    features: string[];
    deliverables?: string[];
  };
  coverImage: string;
  matchingRoomTypeSlugs?: string[]; // E.g., ['modular-kitchen', 'kitchen']
  isActive: boolean;
  displayOrder: number;
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, unique: true, index: true },
    description: { type: String, required: true },
    content: {
      overview: { type: String, default: '' },
      features: [{ type: String }],
      deliverables: [{ type: String }],
    },
    coverImage: { type: String, required: true },
    matchingRoomTypeSlugs: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    seo: {
      metaTitle: { type: String },
      metaDescription: { type: String },
      keywords: [{ type: String }],
    },
  },
  { timestamps: true }
);

export const Service = model<IService>('Service', ServiceSchema);

