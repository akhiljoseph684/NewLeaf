import { Schema, model, Document } from 'mongoose';

export interface INotificationLog extends Document {
  channel: 'firebase' | 'whatsapp' | 'email';
  recipient: string;
  title?: string;
  message: string;
  status: 'sent' | 'failed' | 'simulated';
  errorDetails?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

const NotificationLogSchema = new Schema<INotificationLog>(
  {
    channel: { type: String, enum: ['firebase', 'whatsapp', 'email'], required: true, index: true },
    recipient: { type: String, required: true, index: true },
    title: { type: String },
    message: { type: String, required: true },
    status: { type: String, enum: ['sent', 'failed', 'simulated'], required: true, index: true },
    errorDetails: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const NotificationLog = model<INotificationLog>('NotificationLog', NotificationLogSchema);
