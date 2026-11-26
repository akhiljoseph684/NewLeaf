import { Schema, model, Document } from 'mongoose';

export interface IReel extends Document {
  title: string;
  caption: string;
  videoUrl: string;
  thumbnailUrl?: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReelSchema = new Schema<IReel>(
  {
    title: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true },
    videoUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, default: '', trim: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Consistent sorting index by latest first and compound index for published queries
ReelSchema.index({ createdAt: -1 });
ReelSchema.index({ isPublished: 1, createdAt: -1 });

export const Reel = model<IReel>('Reel', ReelSchema);
