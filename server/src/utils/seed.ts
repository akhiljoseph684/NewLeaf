import mongoose from 'mongoose';
import { ENV } from '../config/env.js';
import { Settings } from '../modules/settings/settings.model.js';
import { Service } from '../modules/services/service.model.js';
import { RoomType } from '../modules/roomTypes/roomType.model.js';
import { Project } from '../modules/projects/project.model.js';
import { ProjectRoom } from '../modules/projectRooms/projectRoom.model.js';

const seedData = async () => {
  try {
    console.log('[Seed] Connecting to database...');
    await mongoose.connect(ENV.MONGODB_URI);
    console.log('[Seed] Connected to MongoDB');

    // Clear existing collections
    await Promise.all([
      Settings.deleteMany({}),
      Service.deleteMany({}),
      RoomType.deleteMany({}),
      Project.deleteMany({}),
      ProjectRoom.deleteMany({}),
    ]);
    console.log('[Seed] Cleared existing data');

    // 1. Seed Settings
    const settings = await Settings.create({
      businessName: 'New Leaf Interiors',
      founderName: 'Manu Augustine',
      tagline: 'Spaces Designed Around Your Life.',
      description:
        'Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics.',
      address: {
        line1: '14/1284, Augustus Cyril Line',
        area: 'Nazareth',
        city: 'Kochi',
        state: 'Kerala',
        postalCode: '682002',
        country: 'India',
        fullAddress:
          '14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002, India.',
        googleMapsUrl:
          'https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002',
      },
      phone: '+91 95671 32445',
      whatsapp: '+91 95671 32445',
      instagram: 'https://www.instagram.com/newleaf_interiors43/',
      domain: 'https://newleaf-interior.in/',
      businessHours: {
        weekdays: 'Monday–Saturday: 10 AM–6 PM',
        sunday: 'Sunday: Closed',
      },
    });
    console.log('[Seed] Seeded Settings');

    // 2. Seed Room Types
    const roomTypesData = [
      {
        name: 'Living Room',
        slug: 'living-room',
        description: 'Spacious living areas centered on natural light, bespoke seating, and refined material palettes.',
        coverImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
        displayOrder: 1,
        isActive: true,
      },
      {
        name: 'Modular Kitchen',
        slug: 'modular-kitchen',
        description: 'Ergonomic, heat-resistant and moisture-resistant modular kitchens tailored to Kerala culinary traditions.',
        coverImage: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
        displayOrder: 2,
        isActive: true,
      },
      {
        name: 'Bedroom',
        slug: 'bedroom',
        description: 'Serene, sound-damped sanctuaries with tailored headboards, layered lighting, and tactile linen finishes.',
        coverImage: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
        displayOrder: 3,
        isActive: true,
      },
      {
        name: 'Wardrobe',
        slug: 'wardrobe',
        description: 'Floor-to-ceiling storage solutions, walk-in closets, and concealed organizers built from marine-grade plywood.',
        coverImage: 'https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=1200&q=80',
        displayOrder: 4,
        isActive: true,
      },
      {
        name: 'TV Unit',
        slug: 'tv-unit',
        description: 'Minimalist media consoles with concealed wire management, acoustic paneling, and ambient cove lighting.',
        coverImage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
        displayOrder: 5,
        isActive: true,
      },
      {
        name: 'Dining Area',
        slug: 'dining-room',
        description: 'Intimate dining environments anchored by handcrafted solid wood tables and warm statement lighting.',
        coverImage: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=80',
        displayOrder: 6,
        isActive: true,
      },
    ];

    const createdRoomTypes = await RoomType.insertMany(roomTypesData);
    const roomTypeMap = new Map(createdRoomTypes.map((rt) => [rt.slug, rt]));
    console.log('[Seed] Seeded Room Types');

    // 3. Seed Services
    const servicesData = [
      {
        name: 'Complete Home Interiors',
        slug: 'complete-home-interiors',
        description: 'Comprehensive, end-to-end residential interior design from structural layout planning to final styling.',
        content: {
          overview:
            'Our turnkey complete home interior service transforms bare shells into cohesive, personalized homes. We handle space planning, custom cabinetry, material procurement, on-site execution, and decorative styling under a unified project manager.',
          features: [
            'Comprehensive 3D visualizations and material samples',
            'Full space planning, electrical and ceiling coordination',
            'Bespoke cabinetry utilizing BWP 710 marine plywood',
            'Dedicated site supervisor and strict timeline tracking',
            'Hassle-free 10-year structural warranty on woodwork',
          ],
          deliverables: [
            'Concept moodboards and material specifications',
            'Detailed architectural MEP drawings',
            'Full furniture procurement and site execution',
            'Deep cleaning and handover ceremony',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['living-room', 'modular-kitchen', 'bedroom', 'wardrobe', 'tv-unit', 'dining-room'],
        displayOrder: 1,
        isActive: true,
      },
      {
        name: 'Modular Kitchen Design',
        slug: 'modular-kitchen-design',
        description: 'High-performance modular kitchens engineered for tropical durability, heavy daily cooking, and effortless maintenance.',
        content: {
          overview:
            'Kitchens are the heart of Kerala homes. We engineer modular kitchens combining German hardware (Hafele, Blum) with boiling-water-proof (BWP) marine ply and scratch-resistant acrylic or PU lacquer finishes.',
          features: [
            'BWP 710 Marine-grade termite resistant cabinetry',
            'Soft-close Blum/Hafele drawer runners and hinges',
            'Quartz, Nano-white and granite countertop integration',
            'Custom pull-out spice racks, tall units and tandem boxes',
            'Optimized kitchen work triangle (Cooktop, Sink, Refrigerator)',
          ],
          deliverables: [
            'Customized 3D render & plumbing layout',
            'Precision factory-finished carcases & shutters',
            'Under-cabinet LED strip task lighting',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['modular-kitchen'],
        displayOrder: 2,
        isActive: true,
      },
      {
        name: 'Wardrobe Design',
        slug: 'wardrobe-design',
        description: 'Bespoke storage systems, built-in wardrobes, and walk-in dressing suites designed for organized modern living.',
        content: {
          overview:
            'Say goodbye to clutter. Our wardrobe designs maximize every vertical inch with concealed drawer partitions, integrated sensor lighting, profile glass doors, and humidity-conscious ventilation.',
          features: [
            'Floor-to-ceiling sliding, hinged or profile glass doors',
            'Integrated automatic sensor LED illumination',
            'Velvet-lined jewelry trays and pull-out trouser racks',
            'Anti-warp structural reinforcement for tropical climate',
          ],
          deliverables: [
            'Internal layout ergonomic 3D schematics',
            'Custom hardware and soft-close dampers',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['wardrobe'],
        displayOrder: 3,
        isActive: true,
      },
      {
        name: 'Living Room Design',
        slug: 'living-room-design',
        description: 'Warm, hospitable living spaces featuring layered lighting, acoustic wall panels, and bespoke seating.',
        content: {
          overview:
            'Your living area sets the tone of your residence. We curate serene spaces with natural veneers, breathable linen textiles, fluted wood detailing, and architectural false ceilings.',
          features: [
            'Architectural false ceiling with warm indirect cove lighting',
            'Custom hardwood sofas and ergonomic lounge chairs',
            'Fluted wall accents and imported marble texture highlights',
            'Acoustic balance for entertainment and quiet conversation',
          ],
          deliverables: [
            'Lighting & electrical load schematics',
            'Custom artisan furniture manufacturing',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['living-room', 'dining-room'],
        displayOrder: 4,
        isActive: true,
      },
      {
        name: 'TV Unit Design',
        slug: 'tv-unit-design',
        description: 'Contemporary entertainment hubs with zero-cable visibility, ambient backlighting, and display shelving.',
        content: {
          overview:
            'Transform your entertainment wall into a focal work of art. We design floating consoles with soundbar cavities, fluted charcoal backdrops, and hidden service panels.',
          features: [
            '100% concealed wire channels and power conduit management',
            'Subtle LED backlight halos and display vitrines',
            'Floating cantilevered consoles with soft-touch drawers',
            'Integrated acoustic slatted timber paneling',
          ],
          deliverables: [
            'Screen scale and sightline calculations',
            'Precision CNC timber and stone composite fabrication',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['tv-unit'],
        displayOrder: 5,
        isActive: true,
      },
      {
        name: 'Bedroom Interiors',
        slug: 'bedroom-interiors',
        description: 'Restful, personal retreats designed with upholstered headboards, calming earthy palettes, and warm illumination.',
        content: {
          overview:
            'A sanctuary designed for restorative rest. We balance soft tactile textures, blackout drapery recesses, ambient bedside pendants, and noise-dampening flooring.',
          features: [
            'Custom upholstered king & queen platform beds',
            'Integrated bedside floating tables with wireless charging',
            'Curated neutral tones (warm ivory, muted taupe, warm terracotta)',
            'Layered dimmable circadian lighting',
          ],
          deliverables: [
            'Complete bedroom styling and mattress consultation',
            'Built-in dresser and vanity mirror installations',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['bedroom'],
        displayOrder: 6,
        isActive: true,
      },
      {
        name: 'Custom Furniture',
        slug: 'custom-furniture',
        description: 'Handcrafted dining tables, accent consoles, and bespoke cabinetry built by master carpenters.',
        content: {
          overview:
            'Mass-market furniture rarely matches specific room proportions. Our master carpenters handcraft custom solid wood dining tables, ergonomic desks, credenzas, and vanity units.',
          features: [
            'Seasoned teak, mahogany, and white oak craftsmanship',
            'Water-resistant matte PU and natural oil finishes',
            'Tailored exact millimetric room fitment',
            'Reinforced joinery designed for multi-generational longevity',
          ],
          deliverables: [
            'Detailed joinery shop drawings',
            'Hand-selected timber slab selection',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['living-room', 'dining-room', 'bedroom'],
        displayOrder: 7,
        isActive: true,
      },
      {
        name: 'Turnkey Interior Solutions',
        slug: 'turnkey-interior-solutions',
        description: 'Single-window design and build delivery from architectural shell to turnkey key handover.',
        content: {
          overview:
            'Ideal for busy professionals and Non-Resident Keralites (NRIs) who want a stress-free experience. We manage civil modifications, false ceilings, plumbing, electrical, tiling, woodwork, and decor with digital milestone reporting.',
          features: [
            'Single contract and dedicated single point of contact',
            'Weekly WhatsApp video walkthroughs and photo logs',
            'Fixed price and milestone-based payments with zero hidden fees',
            'Strict adherence to handover deadlines',
          ],
          deliverables: [
            'Complete civil, electrical, plumbing & decor execution',
            'Deep chemical cleaning and formal move-in handover',
          ],
        },
        coverImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        matchingRoomTypeSlugs: ['living-room', 'modular-kitchen', 'bedroom', 'wardrobe', 'tv-unit', 'dining-room'],
        displayOrder: 8,
        isActive: true,
      },
    ];

    await Service.insertMany(servicesData);
    console.log('[Seed] Seeded Services');

    // 4. Seed Projects (Kochi, Kerala based real context, dynamic room collections)
    const projectsData = [
      {
        ownerName: 'Rahul Thomas',
        showOwnerName: true,
        slug: 'rahul-thomas-residence-kakkanad',
        projectCategory: 'Residential Interiors',
        propertyType: '3BHK Luxury Apartment',
        location: 'Kakkanad, Kochi',
        description:
          'A contemporary residence characterized by natural teak finishes, subtle cove lighting, and open-concept living. Designed for a software executive prioritizing clean geometry and seamless storage.',
        startDate: new Date('2024-03-01'),
        completionDate: new Date('2024-07-20'),
        coverImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
        isFeatured: true,
        status: 'published',
        seo: {
          metaTitle: 'Rahul Thomas Residence - Interior Design in Kakkanad, Kochi',
          metaDescription: 'Contemporary 3BHK apartment interior design executed in Kakkanad, Kochi by New Leaf Interiors.',
          keywords: ['Kakkanad interiors', 'Kochi apartment interior', '3BHK Kochi design'],
        },
      },
      {
        ownerName: 'Dr. Arun Varma',
        showOwnerName: true,
        slug: 'dr-arun-varma-residence-panampilly-nagar',
        projectCategory: 'Turnkey Renovation',
        propertyType: '4BHK Independent Villa',
        location: 'Panampilly Nagar, Kochi',
        description:
          'A serene residential villa blending classical Kerala woodwork with minimalist modern European accents. Features an open modular kitchen, custom walk-in wardrobe, and natural limestone textures.',
        startDate: new Date('2024-01-15'),
        completionDate: new Date('2024-06-10'),
        coverImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        isFeatured: true,
        status: 'published',
        seo: {
          metaTitle: 'Dr. Arun Varma Villa - Panampilly Nagar, Kochi Interiors',
          metaDescription: 'Luxury 4BHK Villa interior renovation in Panampilly Nagar, Kochi by New Leaf Interiors.',
          keywords: ['Panampilly Nagar villa', 'Kochi luxury interiors', 'villa renovation Kochi'],
        },
      },
      {
        ownerName: 'Deepak & Anjali Nair',
        showOwnerName: true,
        slug: 'deepak-anjali-nair-edappally',
        projectCategory: 'Residential Interiors',
        propertyType: '3BHK High-rise Apartment',
        location: 'Edappally, Kochi',
        description:
          'Warm tones, fluted timber media wall, and an airy bedroom interior with tailored headboard and ambient night lighting. Space was optimized to feel light and expansive.',
        startDate: new Date('2024-05-10'),
        completionDate: new Date('2024-09-15'),
        coverImage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
        isFeatured: true,
        status: 'published',
        seo: {
          metaTitle: 'Deepak & Anjali Nair Residence - Edappally, Kochi',
          metaDescription: 'Warm minimalist 3BHK apartment interior styling in Edappally, Kochi.',
          keywords: ['Edappally apartment interior', 'TV unit Kochi', 'New Leaf Interiors'],
        },
      },
      {
        ownerName: 'Mathew Joseph',
        showOwnerName: true,
        slug: 'mathew-joseph-marine-drive',
        projectCategory: 'Turnkey Interior Solutions',
        propertyType: 'Duplex Penthouse',
        location: 'Marine Drive, Kochi',
        description:
          'Waterfront penthouse interior designed with expansive double-height living room, state-of-the-art modular kitchen with breakfast counter, and custom walk-in wardrobes.',
        startDate: new Date('2023-10-01'),
        completionDate: new Date('2024-04-18'),
        coverImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
        isFeatured: true,
        status: 'published',
        seo: {
          metaTitle: 'Mathew Joseph Penthouse - Marine Drive, Kochi Interiors',
          metaDescription: 'Marine Drive Kochi luxury duplex penthouse interior execution by New Leaf Interiors.',
          keywords: ['Marine Drive penthouse', 'luxury interiors Kochi', 'duplex interior design'],
        },
      },
      {
        ownerName: 'Private Client',
        showOwnerName: false, // Owner opted for privacy: display location and property type only
        slug: 'contemporary-waterfront-villa-aluva',
        projectCategory: 'Residential Interiors',
        propertyType: 'Contemporary Waterfront Villa',
        location: 'Aluva, Kochi',
        description:
          'Private waterfront retreat with floor-to-ceiling glass, floating kitchen island, fluted acoustic accents, and generous master bedroom suite facing river Periyar.',
        startDate: new Date('2024-02-01'),
        completionDate: new Date('2024-08-30'),
        coverImage: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
        isFeatured: false,
        status: 'published',
        seo: {
          metaTitle: 'Contemporary Waterfront Villa - Aluva, Kochi Interiors',
          metaDescription: 'Waterfront villa interior architecture in Aluva, Kochi by New Leaf Interiors.',
          keywords: ['Aluva villa interiors', 'riverfront home design Kochi'],
        },
      },
    ];

    const createdProjects = await Project.insertMany(projectsData);
    console.log('[Seed] Seeded Projects');

    // 5. Seed Dynamic Project Rooms (Notice: Every project has distinct rooms!)
    const pRahul = createdProjects[0];
    const pArun = createdProjects[1];
    const pDeepak = createdProjects[2];
    const pMathew = createdProjects[3];
    const pAluva = createdProjects[4];

    const projectRoomsData = [
      // Project 1 (Rahul Thomas): Living Room, Modular Kitchen, Bedroom, TV Unit
      {
        project: pRahul._id,
        roomType: roomTypeMap.get('living-room')!._id,
        title: 'Open Living & Formal Foyer',
        slug: 'living-room',
        description: 'Living lounge featuring bespoke modular sectional sofa, fluted wood paneling, and warm indirect cove lighting.',
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
            altText: 'Living room interior in Kakkanad, Kochi',
            caption: 'Warm ivory lounge with custom teak wood furniture',
            displayOrder: 1,
            isCover: true,
          },
          {
            url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            altText: 'Lounge seating and natural daylight',
            caption: 'Foyer transition to open lounge area',
            displayOrder: 2,
          },
        ],
      },
      {
        project: pRahul._id,
        roomType: roomTypeMap.get('modular-kitchen')!._id,
        title: 'L-Shaped Modular Kitchen',
        slug: 'modular-kitchen',
        description: 'BWP marine plywood cabinetry with dual-tone matte champagne and slate acrylic shutters, quartz counters, and Blum tandem drawers.',
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
            altText: 'Modular kitchen design in Kakkanad, Kochi',
            caption: 'Dual-tone matte finish modular kitchen with seamless built-in appliances',
            displayOrder: 1,
            isCover: true,
          },
          {
            url: 'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?auto=format&fit=crop&w=1200&q=80',
            altText: 'Kitchen breakfast counter detail',
            caption: 'Breakfast counter with pendant illumination',
            displayOrder: 2,
          },
        ],
      },
      {
        project: pRahul._id,
        roomType: roomTypeMap.get('bedroom')!._id,
        title: 'Master Bedroom Suite',
        slug: 'bedroom',
        description: 'Tranquil sanctuary with upholstered wall headboard, side pendant lights, and engineered wood floor finish.',
        displayOrder: 3,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
            altText: 'Master bedroom design in Kakkanad',
            caption: 'Upholstered headboard with integrated bedside charging',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pRahul._id,
        roomType: roomTypeMap.get('tv-unit')!._id,
        title: 'Floating Media Wall',
        slug: 'tv-unit',
        description: 'Slatted timber wall accent with concealed wiring conduit and floating drawer console.',
        displayOrder: 4,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
            altText: 'Floating TV unit in Kakkanad',
            caption: 'Minimalist floating console with hidden wire management',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },

      // Project 2 (Dr. Arun Varma, Panampilly Nagar): Living Room, Modular Kitchen, Wardrobe
      {
        project: pArun._id,
        roomType: roomTypeMap.get('living-room')!._id,
        title: 'Double-Height Living Hall',
        slug: 'living-room',
        description: 'Grand villa living space with bespoke teak accent chairs, custom linen drapery, and architectural lighting.',
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
            altText: 'Panampilly Nagar villa living hall',
            caption: 'Double-height living room with natural ventilation',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pArun._id,
        roomType: roomTypeMap.get('modular-kitchen')!._id,
        title: 'Island Wet & Dry Kitchen',
        slug: 'modular-kitchen',
        description: 'Spacious two-zone kitchen featuring an expansive center prep island, Calacatta quartz countertops, and pantry storage.',
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=80',
            altText: 'Island kitchen in Panampilly Nagar',
            caption: 'Center kitchen island with integrated induction hob and downdraft hood',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pArun._id,
        roomType: roomTypeMap.get('wardrobe')!._id,
        title: 'Walk-In Dressing Suite',
        slug: 'wardrobe',
        description: 'Smoked profile glass doors with perimeter warm LED light channels and velvet jewelry organizers.',
        displayOrder: 3,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=1200&q=80',
            altText: 'Walk-in wardrobe in Panampilly Nagar',
            caption: 'Profile glass wardrobe with warm integrated illumination',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },

      // Project 3 (Deepak & Anjali Nair, Edappally): Living Room, TV Unit, Bedroom
      {
        project: pDeepak._id,
        roomType: roomTypeMap.get('living-room')!._id,
        title: 'Warm Contemporary Living',
        slug: 'living-room',
        description: 'Compact urban apartment lounge arranged for warmth, natural conversation, and maximum floor area.',
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80',
            altText: 'Living room in Edappally',
            caption: 'Neutral linen sofa with brass accents and warm timber coffee table',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pDeepak._id,
        roomType: roomTypeMap.get('tv-unit')!._id,
        title: 'Acoustic Panel Entertainment Unit',
        slug: 'tv-unit',
        description: 'Fluted charcoal gray paneling behind OLED display with built-in ambient halo backlighting.',
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
            altText: 'Acoustic TV wall unit Edappally',
            caption: 'Charcoal fluted wall with concealed audio-video storage',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pDeepak._id,
        roomType: roomTypeMap.get('bedroom')!._id,
        title: 'Cozy Guest Bedroom',
        slug: 'bedroom',
        description: 'Earth-toned bedroom with rattan headboard accents and minimal study desk.',
        displayOrder: 3,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
            altText: 'Bedroom interior in Edappally',
            caption: 'Natural rattan detailing with organic cotton bedding',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },

      // Project 4 (Mathew Joseph, Marine Drive): Modular Kitchen, Wardrobe, Living Room, Bedroom
      {
        project: pMathew._id,
        roomType: roomTypeMap.get('modular-kitchen')!._id,
        title: 'High-Gloss Acrylic Kitchen',
        slug: 'modular-kitchen',
        description: 'Modern waterfront penthouse kitchen with anti-scratch PU lacquer and integrated wine rack.',
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
            altText: 'Marine Drive waterfront kitchen',
            caption: 'Seamless handleless kitchen cabinetry with integrated LED gola profiles',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pMathew._id,
        roomType: roomTypeMap.get('wardrobe')!._id,
        title: 'Floor-to-Ceiling Wardrobes',
        slug: 'wardrobe',
        description: 'Full height sliding wardrobe system with textured fabric-laminate doors.',
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=1200&q=80',
            altText: 'Wardrobe system in Marine Drive penthouse',
            caption: 'Full-height sliding wardrobe with internal sensor strip lights',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pMathew._id,
        roomType: roomTypeMap.get('living-room')!._id,
        title: 'Waterfront Panoramic Living Room',
        slug: 'living-room',
        description: 'Living room overlooking backwaters with imported marble floor tiles and Italian leather seating.',
        displayOrder: 3,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
            altText: 'Marine Drive living room',
            caption: 'Panoramic waterfront living area with floor-to-ceiling glass',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pMathew._id,
        roomType: roomTypeMap.get('bedroom')!._id,
        title: 'Penthouse Master Suite',
        slug: 'bedroom',
        description: 'Expansive master bedroom with private balcony access, custom king platform bed, and reading nook.',
        displayOrder: 4,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
            altText: 'Penthouse master suite Marine Drive',
            caption: 'Custom king platform bed with plush wool rug and reading lounge',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },

      // Project 5 (Aluva Contemporary Villa): Living Room, Modular Kitchen, Wardrobe
      {
        project: pAluva._id,
        roomType: roomTypeMap.get('living-room')!._id,
        title: 'Riverside Living Lounge',
        slug: 'living-room',
        description: 'Open courtyard-inspired living room with indoor landscaped planter box and tropical teak wood ceiling rafters.',
        displayOrder: 1,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            altText: 'Contemporary villa living lounge Aluva',
            caption: 'Courtyard living room with natural stone and wooden rafters',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
      {
        project: pAluva._id,
        roomType: roomTypeMap.get('modular-kitchen')!._id,
        title: 'Monochrome Modular Kitchen',
        slug: 'modular-kitchen',
        description: 'Matte charcoal cabinetry paired with warm wood accents and concealed spice storage.',
        displayOrder: 2,
        isPublished: true,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
            altText: 'Monochrome modular kitchen Aluva',
            caption: 'Matte charcoal cabinetry with concealed pantry and under-cabinet illumination',
            displayOrder: 1,
            isCover: true,
          },
        ],
      },
    ];

    await ProjectRoom.insertMany(projectRoomsData);
    console.log('[Seed] Seeded Project Rooms with dynamic project structures');

    console.log('[Seed] Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error] Failed to seed database:', error);
    process.exit(1);
  }
};

seedData();

