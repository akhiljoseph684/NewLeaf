import React from 'react';
import { Hero } from '@/components/home/Hero';
import { BusinessIntro } from '@/components/home/BusinessIntro';
import { AboutPreview } from '@/components/home/AboutPreview';
import { FeaturedServices } from '@/components/home/FeaturedServices';
import { FeaturedProjects } from '@/components/home/FeaturedProjects';
import { DesignApproach } from '@/components/home/DesignApproach';
import { RoomGalleryPreview } from '@/components/home/RoomGalleryPreview';
import { ConsultationCta } from '@/components/home/ConsultationCta';
import { ReviewsPlaceholder } from '@/components/home/ReviewsPlaceholder';
import { ReelsPlaceholder } from '@/components/home/ReelsPlaceholder';
import { fetchFeaturedProjects, fetchServices, fetchRoomTypes } from '@/services/api';
import { Project, Service, RoomType } from '@/types';

// Fallback initial data in case the backend server is starting up
const fallbackServices: Service[] = [
  {
    _id: '1',
    name: 'Complete Home Interiors',
    slug: 'complete-home-interiors',
    description: 'Comprehensive, end-to-end residential interior design from structural layout planning to final styling.',
    coverImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
    displayOrder: 1,
    content: { features: ['3D Visualizations', 'BWP 710 Marine Ply', 'Single Turnkey PM'] },
  },
  {
    _id: '2',
    name: 'Modular Kitchen Design',
    slug: 'modular-kitchen-design',
    description: 'High-performance modular kitchens engineered for tropical durability and effortless maintenance.',
    coverImage: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
    displayOrder: 2,
    content: { features: ['Hafele & Blum Hardware', 'BWP Marine Ply', 'Quartz Countertops'] },
  },
  {
    _id: '3',
    name: 'Wardrobe Design',
    slug: 'wardrobe-design',
    description: 'Bespoke storage systems, built-in wardrobes, and walk-in dressing suites designed for modern living.',
    coverImage: 'https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
    displayOrder: 3,
    content: { features: ['Floor to Ceiling Wardrobes', 'Profile Glass Doors', 'Sensor LED lighting'] },
  },
  {
    _id: '4',
    name: 'Living Room Design',
    slug: 'living-room-design',
    description: 'Warm, hospitable living spaces featuring layered lighting, acoustic wall panels, and bespoke seating.',
    coverImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
    displayOrder: 4,
    content: { features: ['Architectural False Ceilings', 'Teak Wood Furniture', 'Linen Textiles'] },
  },
];

const fallbackProjects: Project[] = [
  {
    _id: 'p1',
    ownerName: 'Rahul Thomas',
    showOwnerName: true,
    displayTitle: 'Rahul Thomas Residence',
    slug: 'rahul-thomas-residence-kakkanad',
    projectCategory: 'Residential Interiors',
    propertyType: '3BHK Luxury Apartment',
    location: 'Kakkanad, Kochi',
    description: 'A contemporary residence characterized by natural teak finishes, subtle cove lighting, and open-concept living in Kakkanad.',
    coverImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    isFeatured: true,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'p2',
    ownerName: 'Dr. Arun Varma',
    showOwnerName: true,
    displayTitle: 'Dr. Arun Varma Residence',
    slug: 'dr-arun-varma-residence-panampilly-nagar',
    projectCategory: 'Turnkey Renovation',
    propertyType: '4BHK Independent Villa',
    location: 'Panampilly Nagar, Kochi',
    description: 'A serene residential villa blending classical woodwork with minimalist modern European accents in Panampilly Nagar.',
    coverImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    isFeatured: true,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'p3',
    ownerName: 'Deepak & Anjali Nair',
    showOwnerName: true,
    displayTitle: 'Deepak & Anjali Nair Residence',
    slug: 'deepak-anjali-nair-edappally',
    projectCategory: 'Residential Interiors',
    propertyType: '3BHK High-rise Apartment',
    location: 'Edappally, Kochi',
    description: 'Warm tones, fluted timber media wall, and an airy bedroom interior with tailored headboard in Edappally.',
    coverImage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
    isFeatured: true,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const fallbackRoomTypes: RoomType[] = [
  {
    _id: 'rt1',
    name: 'Living Room',
    slug: 'living-room',
    description: 'Spacious living areas centered on natural light, bespoke seating, and refined material palettes.',
    coverImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 1,
    isActive: true,
  },
  {
    _id: 'rt2',
    name: 'Modular Kitchen',
    slug: 'modular-kitchen',
    description: 'Ergonomic, moisture-resistant modular kitchens tailored to Kerala culinary traditions.',
    coverImage: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 2,
    isActive: true,
  },
  {
    _id: 'rt3',
    name: 'Bedroom',
    slug: 'bedroom',
    description: 'Serene sanctuaries with tailored headboards, layered lighting, and tactile linen finishes.',
    coverImage: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 3,
    isActive: true,
  },
  {
    _id: 'rt4',
    name: 'Wardrobe',
    slug: 'wardrobe',
    description: 'Floor-to-ceiling storage solutions, walk-in closets, and concealed organizers.',
    coverImage: 'https://images.unsplash.com/photo-1558997519-83ea9252def8?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 4,
    isActive: true,
  },
  {
    _id: 'rt5',
    name: 'TV Unit',
    slug: 'tv-unit',
    description: 'Minimalist media consoles with concealed wire management and ambient lighting.',
    coverImage: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 5,
    isActive: true,
  },
];

export const revalidate = 60; // Revalidate every 60 seconds

export default async function HomePage() {
  let projects: Project[] = fallbackProjects;
  let services: Service[] = fallbackServices;
  let roomTypes: RoomType[] = fallbackRoomTypes;

  try {
    const [fetchedProjects, fetchedServices, fetchedRoomTypes] = await Promise.all([
      fetchFeaturedProjects().catch(() => fallbackProjects),
      fetchServices().catch(() => fallbackServices),
      fetchRoomTypes().catch(() => fallbackRoomTypes),
    ]);

    if (fetchedProjects && fetchedProjects.length > 0) projects = fetchedProjects;
    if (fetchedServices && fetchedServices.length > 0) services = fetchedServices;
    if (fetchedRoomTypes && fetchedRoomTypes.length > 0) roomTypes = fetchedRoomTypes;
  } catch {
    // Graceful fallback to initial verified data
  }

  return (
    <>
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Business Introduction */}
      <BusinessIntro />

      {/* 3. About New Leaf Interiors */}
      <AboutPreview />

      {/* 4. Featured Services */}
      <FeaturedServices services={services} />

      {/* 5. Featured Projects */}
      <FeaturedProjects projects={projects} />

      {/* 6. Our Design Approach */}
      <DesignApproach />

      {/* 7. Room Gallery Preview */}
      <RoomGalleryPreview roomTypes={roomTypes} />

      {/* 8. Contact and Consultation CTA */}
      <ConsultationCta />

      {/* 9. Google Reviews Section Placeholder */}
      <ReviewsPlaceholder />

      {/* 10. Future Reels Section Placeholder */}
      <ReelsPlaceholder />
    </>
  );
}

