import { Request, Response, NextFunction } from "express";
import { Settings } from "./settings.model.js";

export const getPublicSettings = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    let settings = await Settings.findOne().lean();

    if (!settings) {
      // Return verified business information with 7-day schedule
      settings = {
        businessName: "New Leaf Interiors",
        founderName: "Manu Augustine",
        tagline: "Spaces Designed Around Your Life.",
        description:
          "Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics.",
        address: {
          line1: "14/1284, Augustus Cyril Line",
          area: "Nazareth",
          street: "Augustus Cyril Line",
          city: "Kochi",
          state: "Kerala",
          postalCode: "682002",
          country: "India",
          fullAddress:
            "14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002, India.",
          googleMapsUrl:
            "https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002",
        },
        phoneNumber: "+91 79077 22132",
        phone: "+91 79077 22132",
        whatsappNumber: "+91 79077 22132",
        whatsapp: "+91 79077 22132",
        instagram: "https://www.instagram.com/newleaf_interiors43/",
        domain: "https://newleaf-interior.in/",
        businessHours: {
          monday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          tuesday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          wednesday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          thursday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          friday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          saturday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          sunday: {
            isOpen: false,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          weekdays: "Monday–Saturday: 10 AM–6 PM",
        },
      } as any;
    } else {
      // Ensure phoneNumber and whatsappNumber are present in legacy records
      if (!settings.phoneNumber && settings.phone) {
        settings.phoneNumber = settings.phone;
      }
      if (!settings.whatsappNumber && settings.whatsapp) {
        settings.whatsappNumber = settings.whatsapp;
      }
      // Ensure street is present
      if (
        settings.address &&
        !settings.address.street &&
        settings.address.line1
      ) {
        settings.address.street = settings.address.line1;
      }
      // Ensure businessHours has 7-day structure even if seeded under old schema
      if (!settings.businessHours?.monday) {
        settings.businessHours = {
          monday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          tuesday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          wednesday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          thursday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          friday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          saturday: {
            isOpen: true,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          sunday: {
            isOpen: false,
            openingTime: "10:00 AM",
            closingTime: "06:00 PM",
          },
          weekdays:
            settings.businessHours?.weekdays || "Monday–Saturday: 10 AM–6 PM",
        };
      }
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};
