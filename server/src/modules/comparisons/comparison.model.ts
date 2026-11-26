import { Schema, model, Document } from 'mongoose';

export interface IImageMedia {
  url: string;
  publicId?: string;
}

export interface IComparison extends Document {
  title: string;
  description?: string;
  beforeImage: IImageMedia;
  afterImage: IImageMedia;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ImageMediaSchema = new Schema<IImageMedia>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const ComparisonSchema = new Schema<IComparison>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    beforeImage: {
      type: ImageMediaSchema,
      required: true,
    },
    afterImage: {
      type: ImageMediaSchema,
      required: true,
    },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Normalize legacy data if stored as raw string
ComparisonSchema.pre('validate', function (next) {
  if (typeof (this as any).beforeImage === 'string') {
    this.beforeImage = { url: (this as any).beforeImage, publicId: '' };
  }
  if (typeof (this as any).afterImage === 'string') {
    this.afterImage = { url: (this as any).afterImage, publicId: '' };
  }
  next();
});

ComparisonSchema.pre('init', function (raw: any) {
  if (raw) {
    if (typeof raw.beforeImage === 'string') {
      raw.beforeImage = { url: raw.beforeImage, publicId: '' };
    }
    if (typeof raw.afterImage === 'string') {
      raw.afterImage = { url: raw.afterImage, publicId: '' };
    }
    // Remove legacy project reference if populated or loaded
    if ('project' in raw) {
      delete raw.project;
    }
    if ('projectRoom' in raw) {
      delete raw.projectRoom;
    }
  }
});

// Index to efficiently query latest transformations
ComparisonSchema.index({ createdAt: -1 });

export const Comparison = model<IComparison>('Comparison', ComparisonSchema);
export const Transformation = Comparison;
export type ITransformation = IComparison;
