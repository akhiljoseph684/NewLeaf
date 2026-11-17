import { Schema, model, Document, Types } from 'mongoose';

export interface IComparison extends Document {
  project: Types.ObjectId;
  projectRoom?: Types.ObjectId;
  title: string;
  description?: string;
  beforeImage: string;
  afterImage: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ComparisonSchema = new Schema<IComparison>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    projectRoom: { type: Schema.Types.ObjectId, ref: 'ProjectRoom' },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    beforeImage: { type: String, required: true },
    afterImage: { type: String, required: true },
    isPublished: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const Comparison = model<IComparison>('Comparison', ComparisonSchema);

