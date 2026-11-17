import React from 'react';
import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactInfoCard } from '@/components/contact/ContactInfoCard';
import { MapEmbed } from '@/components/contact/MapEmbed';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { BUSINESS_INFO } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Contact Us | Studio in Nazareth, Kochi | New Leaf Interiors',
  description:
    'Get in touch with New Leaf Interiors in Kochi, Kerala. Book a consultation for modular kitchens, complete home interiors, and turnkey design solutions. Call +91 95671 32445.',
};

interface ContactPageProps {
  searchParams?: {
    service?: string;
  };
}

export default function ContactPage({ searchParams }: ContactPageProps) {
  const initialService = searchParams?.service || '';

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <SectionHeading
          badge="Connect With Us"
          title="Start Your Interior Consultation"
          subtitle="Visit our design studio in Nazareth, Kochi or send us your project details for an exploratory conversation."
        />

        {/* Contact Grid: Form & Info Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-12 items-start">
          <div className="lg:col-span-7">
            <ContactForm initialService={initialService} />
          </div>

          <div className="lg:col-span-5">
            <ContactInfoCard />
          </div>
        </div>

        {/* Studio Location & Map */}
        <div className="mt-16">
          <MapEmbed />
        </div>
      </div>
    </div>
  );
}

