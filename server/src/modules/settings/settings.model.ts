import { Schema, model, Document } from "mongoose";

export interface IDaySchedule {
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
}

export interface IBusinessHours {
  monday: IDaySchedule;
  tuesday: IDaySchedule;
  wednesday: IDaySchedule;
  thursday: IDaySchedule;
  friday: IDaySchedule;
  saturday: IDaySchedule;
  sunday: IDaySchedule;
  // Optional backward compatibility fields
  weekdays?: string;
}

export interface IAddress {
  line1: string;
  area: string;
  street?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  fullAddress: string;
  googleMapsUrl: string;
}

export interface ISettings extends Document {
  businessName: string;
  founderName: string;
  tagline: string;
  description: string;
  phoneNumber: string; // Unified phone identifier
  phone: string; // Backward compatibility alias
  whatsappNumber: string; // Unified whatsapp identifier
  whatsapp: string; // Backward compatibility alias
  instagram: string;
  domain: string;
  address: IAddress;
  businessHours: IBusinessHours;
  createdAt: Date;
  updatedAt: Date;
}

const DayScheduleSchema = new Schema<IDaySchedule>(
  {
    isOpen: { type: Boolean, default: true },
    openingTime: { type: String, default: "10:00 AM" },
    closingTime: { type: String, default: "06:00 PM" },
  },
  { _id: false },
);

const defaultSchedule = (isOpen = true): IDaySchedule => ({
  isOpen,
  openingTime: "10:00 AM",
  closingTime: "06:00 PM",
});

const SettingsSchema = new Schema<ISettings>(
  {
    businessName: { type: String, default: "New Leaf Interiors", trim: true },
    founderName: { type: String, default: "Manu Augustine", trim: true },
    tagline: {
      type: String,
      default: "Spaces Designed Around Your Life.",
      trim: true,
    },
    description: {
      type: String,
      default:
        "Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics.",
    },
    address: {
      line1: { type: String, default: "14/1284, Augustus Cyril Line" },
      area: { type: String, default: "Nazareth" },
      street: { type: String, default: "Augustus Cyril Line" },
      city: { type: String, default: "Kochi" },
      state: { type: String, default: "Kerala" },
      postalCode: { type: String, default: "682002" },
      country: { type: String, default: "India" },
      fullAddress: {
        type: String,
        default:
          "14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002, India.",
      },
      googleMapsUrl: {
        type: String,
        default:
          "https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002",
      },
      writeReviewUrl: {
        type: String,
        default:
          "https://search.google.com/local/writereview?placeid=ChIJayPa1MVtCDsRO6WrID2rlY0",
      },
    },
    phoneNumber: { type: String, default: "+91 79077 22132", trim: true },
    phone: { type: String, default: "+91 79077 22132", trim: true },
    whatsappNumber: { type: String, default: "+91 79077 22132", trim: true },
    whatsapp: { type: String, default: "+91 79077 22132", trim: true },
    instagram: {
      type: String,
      default: "https://www.instagram.com/newleaf_interiors43/",
      trim: true,
    },
    domain: {
      type: String,
      default: "https://newleaf-interior.in/",
      trim: true,
    },
    businessHours: {
      monday: { type: DayScheduleSchema, default: () => defaultSchedule(true) },
      tuesday: {
        type: DayScheduleSchema,
        default: () => defaultSchedule(true),
      },
      wednesday: {
        type: DayScheduleSchema,
        default: () => defaultSchedule(true),
      },
      thursday: {
        type: DayScheduleSchema,
        default: () => defaultSchedule(true),
      },
      friday: { type: DayScheduleSchema, default: () => defaultSchedule(true) },
      saturday: {
        type: DayScheduleSchema,
        default: () => defaultSchedule(true),
      },
      sunday: {
        type: DayScheduleSchema,
        default: () => defaultSchedule(false),
      },
      weekdays: { type: String, default: "Monday–Saturday: 10 AM–6 PM" },
    },
  },
  { timestamps: true },
);

// Pre-save hook to keep phone/phoneNumber and whatsapp/whatsappNumber aligned
SettingsSchema.pre("save", function (next) {
  if (this.phoneNumber && !this.phone) {
    this.phone = this.phoneNumber;
  } else if (this.phone && !this.phoneNumber) {
    this.phoneNumber = this.phone;
  }

  if (this.whatsappNumber && !this.whatsapp) {
    this.whatsapp = this.whatsappNumber;
  } else if (this.whatsapp && !this.whatsappNumber) {
    this.whatsappNumber = this.whatsapp;
  }

  next();
});

export const Settings = model<ISettings>("Settings", SettingsSchema);
