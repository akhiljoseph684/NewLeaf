import { Schema, model, Document, Types } from 'mongoose';

export interface IMedia extends Document {
  cloudinaryPublicId?: string;
  originalUrl: string;
  optimizedUrl: string;
  altText: string;
  caption?: string;
  serviceIds: Types.ObjectId[];
  mediaType: 'image' | 'video';
  project?: Types.ObjectId;
  projectRoom?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    cloudinaryPublicId: { type: String },
    originalUrl: { type: String, required: true },
    optimizedUrl: { type: String, required: true },
    altText: { type: String, default: 'New Leaf Interiors interior design' },
    caption: { type: String, default: '' },
    serviceIds: [{ type: Schema.Types.ObjectId, ref: 'Service', index: true }],
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    project: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    projectRoom: { type: Schema.Types.ObjectId, ref: 'ProjectRoom', index: true },
  },
  { timestamps: true }
);

export const Media = model<IMedia>('Media', MediaSchema);

