import { Schema, model, Document } from 'mongoose';

export interface ISettings extends Document {
  businessName: string;
  founderName: string;
  tagline: string;
  description: string;
  address: {
    line1: string;
    area: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    fullAddress: string;
    googleMapsUrl: string;
  };
  phone: string;
  whatsapp: string;
  instagram: string;
  domain: string;
  businessHours: {
    weekdays: string;
    sunday: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    businessName: { type: String, default: 'New Leaf Interiors' },
    founderName: { type: String, default: 'Manu Augustine' },
    tagline: { type: String, default: 'Spaces Designed Around Your Life.' },
    description: {
      type: String,
      default:
        'Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics.',
    },
    address: {
      line1: { type: String, default: '14/1284, Augustus Cyril Line' },
      area: { type: String, default: 'Nazareth' },
      city: { type: String, default: 'Kochi' },
      state: { type: String, default: 'Kerala' },
      postalCode: { type: String, default: '682002' },
      country: { type: String, default: 'India' },
      fullAddress: {
        type: String,
        default:
          '14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002, India.',
      },
      googleMapsUrl: {
        type: String,
        default:
          'https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002',
      },
    },
    phone: { type: String, default: '+91 95671 32445' },
    whatsapp: { type: String, default: '+91 95671 32445' },
    instagram: {
      type: String,
      default: 'https://www.instagram.com/newleaf_interiors43/',
    },
    domain: { type: String, default: 'https://newleaf-interior.in/' },
    businessHours: {
      weekdays: { type: String, default: 'Monday–Saturday: 10 AM–6 PM' },
      sunday: { type: String, default: 'Sunday: Closed' },
    },
  },
  { timestamps: true }
);

export const Settings = model<ISettings>('Settings', SettingsSchema);

