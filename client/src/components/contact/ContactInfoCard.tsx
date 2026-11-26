'use client';

import React from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Instagram,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';
import { formatPhoneLink, formatWhatsAppLink } from '@/store/slices/settingsSlice';

const DAYS = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
] as const;

export const ContactInfoCard: React.FC = () => {
  const { business } = useBusinessSettings();

  const businessName = business?.businessName || 'New Leaf Interiors';
  const founderName = business?.founderName || 'Manu Augustine';
  const phone = business?.phoneNumber || business?.phone;
  const whatsapp = business?.whatsappNumber || business?.whatsapp;
  const phoneLink = formatPhoneLink(phone);
  const whatsappUrl = formatWhatsAppLink(
    whatsapp,
    "Hi New Leaf Interiors, I would like to enquire about your interior design services."
  );
  const instagramUrl =
    business?.instagram || 'https://www.instagram.com/newleaf_interiors43/';
  const fullAddress =
    business?.address?.fullAddress ||
    [
      business?.address?.street || business?.address?.line1,
      business?.address?.area,
      business?.address?.city,
      business?.address?.state,
      business?.address?.postalCode,
    ]
      .filter(Boolean)
      .join(', ') ||
    '14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002';
  const mapsUrl =
    business?.address?.googleMapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`;

  return (
    <div className="bg-charcoal text-cream p-8 sm:p-10 rounded-2xl border border-white/10 shadow-elevated space-y-8 flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-terracotta font-medium">
            {business?.address?.city || 'Kochi'} Studio
          </span>
          <h3 className="font-serif text-3xl font-medium text-white mt-1">
            {businessName}
          </h3>
          <p className="text-xs text-cream/70 mt-1">
            Led by Founder & Principal: {founderName}
          </p>
        </div>

        <div className="space-y-5 pt-4 text-sm font-light">
          {/* Address */}
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-full bg-white/10 text-terracotta shrink-0 mt-0.5">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="font-medium text-white text-xs uppercase tracking-wider mb-0.5">
                Studio Address
              </p>
              <p className="text-cream/80 leading-relaxed text-sm">
                {fullAddress}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-terracotta hover:underline mt-1.5"
              >
                <span>Get Directions via Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Phone & WhatsApp */}
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-full bg-white/10 text-terracotta shrink-0 mt-0.5">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <p className="font-medium text-white text-xs uppercase tracking-wider mb-0.5">
                Phone & Direct Consultation
              </p>
              {phone && phoneLink ? (
                <a
                  href={phoneLink}
                  className="text-white hover:text-terracotta transition-colors text-base font-serif"
                >
                  {phone}
                </a>
              ) : null}
              {whatsappUrl ? (
                <div className="mt-1">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Chat directly on WhatsApp</span>
                  </a>
                </div>
              ) : null}
            </div>
          </div>

          {/* 7-Day Business Hours */}
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-full bg-white/10 text-terracotta shrink-0 mt-0.5">
              <Clock className="w-4 h-4" />
            </div>
            <div className="w-full">
              <p className="font-medium text-white text-xs uppercase tracking-wider mb-1.5">
                Studio Hours
              </p>
              {business?.businessHours?.monday ? (
                <div className="space-y-1 text-xs text-cream/80">
                  {DAYS.map(({ key, label }) => {
                    const sched = business.businessHours?.[key];
                    return (
                      <div key={key} className="flex justify-between items-center pr-4">
                        <span className="text-[11px] text-cream/70">{label}:</span>
                        <span className={sched?.isOpen ? 'text-cream/90 font-medium' : 'text-cream/40'}>
                          {sched?.isOpen
                            ? `${sched.openingTime} – ${sched.closingTime}`
                            : 'Closed'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs text-cream/80 space-y-0.5">
                  <p>Mon–Sat: 10:00 AM – 06:00 PM</p>
                  <p className="text-cream/40 italic">Sunday: Closed</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Social / Direct Connect */}
      <div className="pt-6 border-t border-white/10 flex items-center justify-between">
        <span className="text-xs text-cream/60">Follow our design log:</span>
        <div className="flex items-center gap-3">
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white/5 hover:bg-terracotta text-cream hover:text-white transition-colors"
              aria-label="Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
          )}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white/5 hover:bg-emerald-600 text-cream hover:text-white transition-colors"
              aria-label="WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
