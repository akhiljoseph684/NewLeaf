import React from 'react';
import type { Metadata } from 'next';
import { fetchServices } from '@/services/api';
import { ServiceCard } from '@/components/services/ServiceCard';
import { ConsultationCta } from '@/components/home/ConsultationCta';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { Service } from '@/types';

export const metadata: Metadata = {
  title: 'Interior Design Services in Kochi | New Leaf Interiors',
  description:
    'Explore comprehensive interior design solutions by New Leaf Interiors Kochi: Modular Kitchens, Wardrobes, Living Rooms, TV Units, Bedroom Interiors, and Turnkey Solutions.',
};

export const revalidate = 60;

export default async function ServicesPage() {
  let services: Service[] = [];
  try {
    services = await fetchServices();
  } catch {
    services = [];
  }

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <SectionHeading
          badge="Specialized Expertise"
          title="Bespoke Services for Every Corner of Your Home"
          subtitle="From precision modular kitchens to complete turnkey residential transformations in Kochi."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {services.map((service) => (
            <ServiceCard key={service._id || service.slug} service={service} />
          ))}
        </div>
      </div>

      <ConsultationCta />
    </div>
  );
}

