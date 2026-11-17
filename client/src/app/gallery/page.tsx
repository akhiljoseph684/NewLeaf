import React from 'react';
import type { Metadata } from 'next';
import { fetchGalleryRooms } from '@/services/api';
import { RoomCategoryCard } from '@/components/gallery/RoomCategoryCard';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ConsultationCta } from '@/components/home/ConsultationCta';
import { RoomType } from '@/types';

export const metadata: Metadata = {
  title: 'Room Galleries | Kitchens, Living, Bedrooms & Wardrobes | New Leaf Interiors',
  description:
    'Browse our interior portfolio by room categories across Kochi: Modular Kitchens, Living Rooms, Master Bedrooms, Custom Wardrobes, TV Units, and Dining Areas.',
};

export const revalidate = 60;

export default async function GalleryPage() {
  let roomTypes: RoomType[] = [];
  try {
    roomTypes = await fetchGalleryRooms();
  } catch (err) {
    console.error('Error fetching gallery rooms:', err);
  }

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <SectionHeading
          badge="Curated Spaces"
          title="Explore Our Portfolios by Room Category"
          subtitle="Discover curated interior spaces aggregated from completed residential residences across Kochi."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {roomTypes.map((rt) => (
            <RoomCategoryCard key={rt._id || rt.slug} roomType={rt} />
          ))}
        </div>
      </div>

      <ConsultationCta />
    </div>
  );
}

