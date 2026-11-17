import { Schema, model, Document } from 'mongoose';

export interface IProject extends Document {
  ownerName: string;
  showOwnerName: boolean;
  slug: string;
  projectCategory: string; // e.g., 'Residential Interiors', 'Turnkey Renovation', 'Apartment Styling'
  propertyType: string;    // e.g., '3BHK Luxury Apartment', '4BHK Villa', 'Duplex House'
  location: string;        // e.g., 'Kakkanad, Kochi'
  description: string;
  startDate?: Date;
  completionDate?: Date;
  coverImage: string;
  isFeatured: boolean;
  status: 'draft' | 'published' | 'archived';
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    ownerName: { type: String, required: true, trim: true },
    showOwnerName: { type: Boolean, default: true },
    slug: { type: String, required: true, trim: true, unique: true, index: true },
    projectCategory: { type: String, required: true, trim: true, index: true },
    propertyType: { type: String, required: true, trim: true, index: true },
    location: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true },
    startDate: { type: Date },
    completionDate: { type: Date },
    coverImage: { type: String, required: true },
    isFeatured: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    seo: {
      metaTitle: { type: String },
      metaDescription: { type: String },
      keywords: [{ type: String }],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for public title (respecting showOwnerName)
ProjectSchema.virtual('publicTitle').get(function (this: IProject) {
  if (this.showOwnerName && this.ownerName) {
    return `${this.ownerName} Residence`;
  }
  return `${this.propertyType} - ${this.location}`;
});

export const Project = model<IProject>('Project', ProjectSchema);

