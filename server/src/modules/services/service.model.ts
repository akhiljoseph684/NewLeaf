import { Schema, model, Document } from 'mongoose';

export interface IServiceContent {
  overview: string;
  features: string[];
  deliverables: string[];
}

export interface IService extends Document {
  name: string;
  slug: string;
  description: string;
  content: IServiceContent;
  coverImage: string;
  matchingRoomTypeSlugs: string[]; // E.g., ['modular-kitchen', 'kitchen']
  isActive: boolean;
  seo?: {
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
    description: { type: String, required: true, trim: true },
    content: {
      overview: { type: String, default: '', trim: true },
      features: [{ type: String, trim: true }],
      deliverables: [{ type: String, trim: true }],
    },
    coverImage: { type: String, required: true, trim: true },
    matchingRoomTypeSlugs: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true, index: true },
    seo: {
      metaTitle: { type: String, trim: true },
      metaDescription: { type: String, trim: true },
      keywords: [{ type: String, trim: true }],
    },
  },
  { timestamps: true }
);

// Compound index for sorting
ServiceSchema.index({ createdAt: 1, name: 1 });

export const Service = model<IService>('Service', ServiceSchema);
