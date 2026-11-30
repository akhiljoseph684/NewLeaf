import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { ENV } from "../config/env.js";
import { Settings } from "../modules/settings/settings.model.js";
import { Service } from "../modules/services/service.model.js";
import { RoomType } from "../modules/roomTypes/roomType.model.js";
import { Project } from "../modules/projects/project.model.js";
import { ProjectRoom } from "../modules/projectRooms/projectRoom.model.js";
import { User } from "../modules/auth/user.model.js";
import { Reel } from "../modules/reels/reel.model.js";

const seedData = async () => {
  try {
    console.log("[Seed] Connecting to database...");
    await mongoose.connect(ENV.MONGODB_URI);
    console.log("[Seed] Connected to MongoDB");

    // Clear existing collections safely for fresh seed
    await Promise.all([
      Settings.deleteMany({}),
      Service.deleteMany({}),
      RoomType.deleteMany({}),
      Project.deleteMany({}),
      ProjectRoom.deleteMany({}),
      Reel.deleteMany({}),
    ]);
    console.log("[Seed] Cleared existing data");

    // 0. Seed Default Super Admin if not exists
    const adminEmail =
      process.env.SUPERADMIN_EMAIL || "admin@newleaf-interior.in";
    const adminPassword =
      process.env.SUPERADMIN_PASSWORD || "NewLeafAdmin2026!";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await User.create({
        username: "superadmin",
        email: adminEmail,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      });
      console.log(`[Seed] Seeded default Super Admin (${adminEmail})`);
    } else {
      console.log("[Seed] Super Admin already exists");
    }

    // 1. Seed Settings with 7-Day Business Hours
    await Settings.create({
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
    });
    console.log("[Seed] Seeded Settings with 7-day schedule");

    // 2. Seed Room Types
    const roomTypesData = [
      {
        name: "Living Room",
        slug: "living-room",
        description:
          "Modern living room interiors featuring TV units, wall panels, false ceilings, lighting, and customized furniture.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      },
      {
        name: "Modular Kitchen",
        slug: "modular-kitchen",
        description:
          "Customized modular kitchens featuring modern cabinets, countertops, storage solutions, and premium finishes.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      },
      {
        name: "Bedroom",
        slug: "bedroom",
        description:
          "Elegant bedroom interiors with customized cots, wardrobes, headboards, lighting, and smart storage solutions.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
      },
      {
        name: "Wardrobe",
        slug: "wardrobe",
        description:
          "Custom-built wardrobes, sliding door wardrobes, hinged wardrobes, and walk-in closet designs.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&w=1200&q=80",
      },
      {
        name: "TV Unit",
        slug: "tv-unit",
        description:
          "Contemporary TV units, entertainment walls, floating cabinets, decorative panels, and integrated storage.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
      },
      {
        name: "Dining Room",
        slug: "dining-room",
        description:
          "Stylish dining spaces with customized dining furniture, crockery units, storage cabinets, and decorative lighting.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=1200&q=80",
      },
      {
        name: "Pooja Room",
        slug: "pooja-room",
        description:
          "Traditional and contemporary pooja room interiors with customized mandirs, decorative panels, and lighting.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80",
      },
      {
        name: "Kids Room",
        slug: "kids-room",
        description:
          "Creative kids room interiors with customized beds, study units, wardrobes, storage, and child-friendly designs.",
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1617104678098-de229db51175?auto=format&fit=crop&w=1200&q=80",
      },
    ];

    const createdRoomTypes = await RoomType.insertMany(roomTypesData);
    console.log(`[Seed] Seeded ${createdRoomTypes.length} Room Types`);

    const roomTypeMap = new Map<string, any>();
    createdRoomTypes.forEach((rt) => roomTypeMap.set(rt.slug, rt));

    // 3. Seed Services with Complete Content (Features, Deliverables, Overview)
    const servicesData = [
      {
        name: "Kitchen Furnishing",
        slug: "kitchen-furnishing",
        description:
          "Custom-designed modular kitchens, kitchen cabinets, countertops, storage solutions, and complete kitchen furnishing with professional onsite services.",
        isActive: true,
        content: {
          overview:
            "Transform your kitchen into a functional and elegant space with our customized kitchen furnishing solutions. From space-efficient layouts to premium cabinetry and modern finishes, we handle every detail from design to installation.",
          features: [
            "Custom Modular Kitchen Design",
            "Premium Kitchen Cabinets & Storage",
            "BWP 710 Marine-Grade Plywood Options",
            "Modern Kitchen Accessories & Hardware",
            "Custom Countertops & Backsplash",
            "Onsite Measurement & Installation Services",
          ],
          deliverables: [
            "Customized Kitchen Layout & 3D Design",
            "Kitchen Cabinet & Storage Fabrication",
            "Material Selection & Finish Consultation",
            "Electrical & Plumbing Layout Coordination",
            "Professional Onsite Installation",
            "Final Quality Inspection",
          ],
        },
        coverImage:
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        matchingRoomTypeSlugs: ["modular-kitchen"],
      },
      {
        name: "Wardrobes",
        slug: "custom-wardrobes",
        description:
          "Custom-built wardrobes, sliding wardrobes, hinged wardrobes, walk-in closets, and smart storage solutions with onsite measurement and installation.",
        isActive: true,
        content: {
          overview:
            "Maximize your bedroom storage with beautifully designed custom wardrobes. We create wardrobes that combine modern aesthetics, intelligent storage arrangements, durable materials, and personalized finishes to suit your space.",
          features: [
            "Custom-Made Wardrobe Designs",
            "Sliding & Hinged Door Wardrobes",
            "Walk-In Wardrobe Solutions",
            "Premium Plywood & Hardware Options",
            "Internal Storage & Organizer Systems",
            "Onsite Measurement & Installation",
          ],
          deliverables: [
            "Customized Wardrobe Layout & 3D Design",
            "Wardrobe Cabinet Fabrication",
            "Internal Shelving & Drawer Configuration",
            "Material & Finish Selection",
            "Professional Onsite Installation",
            "Final Alignment & Quality Inspection",
          ],
        },
        coverImage:
          "https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&w=1200&q=80",
        matchingRoomTypeSlugs: ["wardrobe", "bedroom"],
      },
      {
        name: "TV Units",
        slug: "modern-tv-units",
        description:
          "Modern customized TV units, entertainment walls, floating TV cabinets, decorative wall panels, and integrated storage solutions with onsite installation.",
        isActive: true,
        content: {
          overview:
            "Enhance your living room with stylish and functional TV unit designs. Our customized entertainment units combine modern wall panels, concealed storage, elegant finishes, and practical cable management to create a sophisticated focal point.",
          features: [
            "Modern & Minimalist TV Unit Designs",
            "Floating & Wall-Mounted TV Cabinets",
            "Decorative Wall Panels & Backdrops",
            "Integrated Storage & Display Shelves",
            "Concealed Cable Management Solutions",
            "Onsite Measurement & Installation",
          ],
          deliverables: [
            "Customized TV Unit Design & 3D Visualization",
            "TV Cabinet & Wall Panel Fabrication",
            "Storage & Display Unit Configuration",
            "Material & Finish Consultation",
            "Professional Onsite Installation",
            "Final Finishing & Quality Inspection",
          ],
        },
        coverImage:
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
        matchingRoomTypeSlugs: ["tv-unit", "living-room"],
      },
      {
        name: "Cots",
        slug: "custom-bedroom-cots",
        description:
          "Custom-designed bedroom cots, modern bed frames, storage beds, hydraulic beds, and personalized bedroom furniture with onsite measurement and installation.",
        isActive: true,
        content: {
          overview:
            "Create a comfortable and elegant bedroom with our customized cot and bed furnishing solutions. We design and fabricate beds that combine durability, comfort, smart storage, and attractive finishes according to your bedroom requirements.",
          features: [
            "Custom-Designed Bedroom Cots",
            "Modern & Contemporary Bed Designs",
            "Hydraulic & Storage Bed Options",
            "Premium Material & Finish Selection",
            "Customized Headboard Designs",
            "Onsite Measurement & Installation",
          ],
          deliverables: [
            "Customized Cot Design & Dimensions",
            "Bed Frame & Headboard Fabrication",
            "Storage Bed Configuration",
            "Material & Finish Consultation",
            "Professional Onsite Installation",
            "Final Stability & Quality Inspection",
          ],
        },
        coverImage:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
        matchingRoomTypeSlugs: ["bedroom"],
      },
      {
        name: "General Interior Design",
        slug: "general-interior-design",
        description:
          "Complete residential interior design solutions including living rooms, bedrooms, kitchens, wardrobes, TV units, false ceilings, lighting, and customized furniture with end-to-end onsite execution.",
        isActive: true,
        content: {
          overview:
            "Transform your house into a beautifully designed home with our comprehensive interior design solutions. From initial space planning and 3D visualization to customized furniture, material selection, and final execution, we provide personalized interior solutions for every part of your home.",
          features: [
            "Complete Residential Interior Design",
            "Living Room & Bedroom Interior Solutions",
            "Customized Kitchen & Wardrobe Designs",
            "False Ceiling & Architectural Lighting",
            "Premium Materials & Personalized Finishes",
            "3D Interior Design & Visualization",
            "Dedicated Onsite Project Supervision",
            "End-to-End Onsite Execution",
          ],
          deliverables: [
            "Complete Home Interior Layout Planning",
            "Photorealistic 3D Interior Visualizations",
            "Electrical & Plumbing Layout Coordination",
            "Customized Furniture & Cabinetry",
            "False Ceiling & Lighting Plans",
            "Material Selection & Color Consultation",
            "Onsite Installation & Project Supervision",
            "Final Handover & Quality Inspection",
          ],
        },
        coverImage:
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
        matchingRoomTypeSlugs: [
          "living-room",
          "modular-kitchen",
          "bedroom",
          "wardrobe",
          "tv-unit",
        ],
      },
    ];

    const createdServices = await Service.insertMany(servicesData);
    console.log(
      `[Seed] Seeded ${createdServices.length} Services with full content`,
    );

    const serviceMap = new Map<string, any>();
    createdServices.forEach((s) => serviceMap.set(s.slug, s));

    // 4. Seed Projects Associated with New Services

    const p1 = await Project.create({
      ownerName: "Rahul Thomas",
      showOwnerName: true,
      slug: "rahul-thomas-residence-kakkanad",
      projectServices: [
        serviceMap.get("general-interior-design")?._id,
        serviceMap.get("kitchen-furnishing")?._id,
      ],
      propertyType: "3BHK Luxury Apartment",
      location: "Kakkanad, Kochi",
      description:
        "A contemporary 3BHK residence featuring elegant living spaces, customized kitchen furnishing, premium cabinetry, and modern interior finishes.",
      coverImage:
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
      isFeatured: true,
      status: "published",
    });

    const p2 = await Project.create({
      ownerName: "Dr. Arun Varma",
      showOwnerName: true,
      slug: "dr-arun-varma-residence-panampilly-nagar",
      projectServices: [
        serviceMap.get("general-interior-design")?._id,
        serviceMap.get("modern-tv-units")?._id,
      ],
      propertyType: "4BHK Independent Villa",
      location: "Panampilly Nagar, Kochi",
      description:
        "A premium residential villa featuring sophisticated living room interiors, customized entertainment units, decorative wall panels, and elegant lighting.",
      coverImage:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      isFeatured: true,
      status: "published",
    });

    const p3 = await Project.create({
      ownerName: "Deepak & Anjali Nair",
      showOwnerName: true,
      slug: "deepak-anjali-nair-edappally",
      projectServices: [
        serviceMap.get("custom-wardrobes")?._id,
        serviceMap.get("custom-bedroom-cots")?._id,
        serviceMap.get("kitchen-furnishing")?._id,
      ],
      propertyType: "3BHK High-rise Apartment",
      location: "Edappally, Kochi",
      description:
        "A modern apartment featuring customized bedroom wardrobes, elegant cot designs, smart storage solutions, and premium modular kitchen furnishing.",
      coverImage:
        "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80",
      isFeatured: true,
      status: "published",
    });

    console.log("[Seed] Seeded Projects with updated service relationships");

    // 5. Seed Project Rooms with Updated Room Types

    const projectRoomsData = [
      // PROJECT 1 - Rahul Thomas
      {
        project: p1._id,
        roomType: roomTypeMap.get("living-room")!._id,
        title: "Living Room Interior",
        slug: "living-room",
        description:
          "Contemporary living room featuring elegant furniture, warm ambient lighting, premium finishes, and customized interior elements.",
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
            altText: "Modern living room interior",
            caption: "Elegant living room with warm ambient lighting",
            displayOrder: 1,
            isCover: true,
          },
          {
            url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
            altText: "Contemporary living space",
            caption: "Contemporary living space with premium finishes",
            displayOrder: 2,
            isCover: false,
          },
        ],
      },
      {
        project: p1._id,
        roomType: roomTypeMap.get("modular-kitchen")!._id,
        title: "Modular Kitchen Furnishing",
        slug: "modular-kitchen",
        description:
          "Custom modular kitchen featuring modern cabinetry, premium countertops, functional storage, and elegant finishes.",
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
            altText: "Modern modular kitchen",
            caption: "Customized modular kitchen with premium cabinetry",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: p1._id,
        roomType: roomTypeMap.get("bedroom")!._id,
        title: "Master Bedroom",
        slug: "bedroom",
        description:
          "A comfortable master bedroom featuring customized furniture, elegant cot design, warm lighting, and coordinated interior finishes.",
        displayOrder: 3,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
            altText: "Luxury master bedroom",
            caption: "Elegant master bedroom interior",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },

      // PROJECT 2 - Dr. Arun Varma
      {
        project: p2._id,
        roomType: roomTypeMap.get("living-room")!._id,
        title: "Luxury Living Room",
        slug: "living-room",
        description:
          "A sophisticated living room with contemporary furniture, decorative wall finishes, premium lighting, and a spacious layout.",
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
            altText: "Luxury villa living room",
            caption: "Sophisticated villa living room design",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: p2._id,
        roomType: roomTypeMap.get("tv-unit")!._id,
        title: "Custom Entertainment TV Unit",
        slug: "tv-unit",
        description:
          "Modern entertainment wall with customized TV cabinetry, decorative panels, integrated storage, and concealed cable management.",
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
            altText: "Modern TV unit design",
            caption: "Contemporary entertainment wall and TV unit",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: p2._id,
        roomType: roomTypeMap.get("dining-room")!._id,
        title: "Dining Room Interior",
        slug: "dining-room",
        description:
          "A beautifully designed dining area with customized furniture, elegant lighting, and coordinated interior finishes.",
        displayOrder: 3,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=1200&q=80",
            altText: "Modern dining room",
            caption: "Elegant dining room interior",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },

      // PROJECT 3 - Deepak & Anjali Nair
      {
        project: p3._id,
        roomType: roomTypeMap.get("wardrobe")!._id,
        title: "Master Walk-In Wardrobe",
        slug: "wardrobe",
        description:
          "Custom-designed wardrobe with premium finishes, spacious storage, organized shelving, and modern wardrobe accessories.",
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=1200&q=80",
            altText: "Custom walk-in wardrobe",
            caption: "Premium custom wardrobe with organized storage",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: p3._id,
        roomType: roomTypeMap.get("bedroom")!._id,
        title: "Contemporary Bedroom & Cot",
        slug: "bedroom",
        description:
          "A contemporary bedroom featuring a customized cot, elegant headboard, practical storage, and warm interior finishes.",
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
            altText: "Contemporary bedroom with custom cot",
            caption: "Modern bedroom with elegant customized furniture",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: p3._id,
        roomType: roomTypeMap.get("modular-kitchen")!._id,
        title: "Modern Modular Kitchen",
        slug: "modular-kitchen",
        description:
          "A functional modular kitchen with contemporary cabinets, optimized storage, premium materials, and modern finishes.",
        displayOrder: 3,
        isPublished: true,
        images: [
          {
            url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
            altText: "Contemporary modular kitchen",
            caption: "Modern kitchen furnishing and cabinetry",
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
    ];

    await ProjectRoom.insertMany(projectRoomsData);

    console.log(
      "[Seed] Seeded Project Rooms with updated room type relationships",
    );

    // 6. Seed Reels with Simplified Schema
    const reelsData = [
      {
        title: "Modular Kitchen Blum Hardware Calibration",
        caption:
          "Fine-tuning soft-close Blum hinges and tandem drawer runners on site.",
        videoUrl:
          "https://assets.mixkit.co/videos/preview/mixkit-modern-kitchen-interior-with-minimalist-design-41480-large.mp4",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80",
        isPublished: true,
      },
      {
        title: "Bespoke Teak Wood Dining Table Fabrication",
        caption:
          "Master carpenter profiling the edges of a seasoned solid wood table.",
        videoUrl:
          "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-carpenter-measuring-a-piece-of-wood-42993-large.mp4",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80",
        isPublished: true,
      },
      {
        title: "Cove Ceiling Lighting Warm Test",
        caption:
          "Testing 3000K warm indirect ambient illumination in living lounge.",
        videoUrl:
          "https://assets.mixkit.co/videos/preview/mixkit-living-room-of-a-modern-apartment-41481-large.mp4",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80",
        isPublished: true,
      },
      {
        title: "Walk-In Wardrobe LED Sensor Activation",
        caption:
          "Profile glass sliding door sensor test revealing velvet organizer trays.",
        videoUrl:
          "https://assets.mixkit.co/videos/preview/mixkit-woman-opening-a-wardrobe-in-a-bedroom-42442-large.mp4",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=600&q=80",
        isPublished: true,
      },
    ];

    await Reel.insertMany(reelsData);
    console.log("[Seed] Seeded Reels with simplified schema");

    console.log("[Seed] Database seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("[Seed Error] Failed to seed database:", error);
    process.exit(1);
  }
};

seedData();
