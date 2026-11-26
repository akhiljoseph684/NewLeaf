import { Schema, model, Document, Types } from 'mongoose';

export interface IDeviceToken extends Document {
  token: string;
  user?: Types.ObjectId;
  userAgent?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DeviceTokenSchema = new Schema<IDeviceToken>(
  {
    token: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    userAgent: { type: String, default: 'browser' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const DeviceToken = model<IDeviceToken>('DeviceToken', DeviceTokenSchema);
