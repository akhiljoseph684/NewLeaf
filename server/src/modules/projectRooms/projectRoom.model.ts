import { Schema, model, Document, Types } from 'mongoose';

export interface IRoomImage {
  _id?: Types.ObjectId;
  url: string;
  thumbnailUrl?: string;
  altText: string;
  caption?: string;
  displayOrder: number;
  isCover?: boolean;
}

export interface IProjectRoom extends Document {
  project: Types.ObjectId;
  roomType: Types.ObjectId;
  title: string;
  slug: string;
  description?: string;
  images: IRoomImage[];
  displayOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RoomImageSchema = new Schema<IRoomImage>({
  url: { type: String, required: true },
  thumbnailUrl: { type: String },
  altText: { type: String, default: 'Interior room photograph' },
  caption: { type: String, default: '' },
  displayOrder: { type: Number, default: 0 },
  isCover: { type: Boolean, default: false },
});

const ProjectRoomSchema = new Schema<IProjectRoom>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    roomType: { type: Schema.Types.ObjectId, ref: 'RoomType', required: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    images: [RoomImageSchema],
    displayOrder: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Compound index to ensure uniqueness of room slug within a project
ProjectRoomSchema.index({ project: 1, slug: 1 }, { unique: true });

export const ProjectRoom = model<IProjectRoom>('ProjectRoom', ProjectRoomSchema);

