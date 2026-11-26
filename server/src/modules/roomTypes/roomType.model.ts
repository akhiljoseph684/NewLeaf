import { Schema, model, Document } from 'mongoose';

export interface IRoomType extends Document {
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RoomTypeSchema = new Schema<IRoomType>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, unique: true, index: true },
    description: { type: String, default: '' },
    coverImage: { type: String, required: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Compound index for sorting
RoomTypeSchema.index({ createdAt: 1, name: 1 });

export const RoomType = model<IRoomType>('RoomType', RoomTypeSchema);

