'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, MessageCircle, ArrowRight } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';
import { formatPhoneLink, formatWhatsAppLink } from '@/store/slices/settingsSlice';

export const ConsultationCta: React.FC = () => {
  const { business } = useBusinessSettings();
  const phone = business?.phoneNumber || business?.phone;
  const whatsapp = business?.whatsappNumber || business?.whatsapp;
  const phoneLink = formatPhoneLink(phone);
  const whatsappUrl = formatWhatsAppLink(
    whatsapp,
    "Hi New Leaf Interiors, I would like to book a personal interior design consultation."
  );

  const studioLocation = [business?.address?.area, business?.address?.city]
    .filter(Boolean)
    .join(', ') || 'Kochi';

  return (
    <section className="py-20 bg-charcoal text-cream relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <span className="text-xs uppercase tracking-[0.25em] text-terracotta font-medium px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 inline-block mb-4">
          Start Your Interior Journey
        </span>

        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-white tracking-tight leading-[1.2] mb-6">
          Ready to design a home tailored to your life?
        </h2>

        <p className="text-base sm:text-lg text-cream/75 max-w-2xl mx-auto font-light leading-relaxed mb-10">
          Reach out for a personal consultation at our studio in {studioLocation}, or
          schedule an on-site visit to discuss your space and vision.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-terracotta hover:bg-terracotta/90 text-white text-xs uppercase tracking-widest font-semibold rounded-full shadow-subtle hover:shadow-elevated transition-all group"
          >
            <span>Book a Consultation</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs uppercase tracking-widest font-semibold rounded-full shadow-subtle hover:shadow-elevated transition-all"
              aria-label="Chat directly on WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          ) : null}

          {phone && phoneLink ? (
            <a
              href={phoneLink}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-white/10 hover:bg-white/20 text-cream text-xs uppercase tracking-widest font-semibold rounded-full border border-white/20 transition-all"
              aria-label={`Call ${phone}`}
            >
              <Phone className="w-4 h-4 text-terracotta" />
              <span>{phone}</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
};
