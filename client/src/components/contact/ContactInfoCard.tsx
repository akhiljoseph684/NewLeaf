import React from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Instagram,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/constants';

export const ContactInfoCard: React.FC = () => {
  return (
    <div className="bg-charcoal text-cream p-8 sm:p-10 rounded-2xl border border-white/10 shadow-elevated space-y-8 flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-terracotta font-medium">
            Kochi Studio
          </span>
          <h3 className="font-serif text-3xl font-medium text-white mt-1">
            New Leaf Interiors
          </h3>
          <p className="text-xs text-cream/70 mt-1">
            Led by Founder & Principal: {BUSINESS_INFO.founder}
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
                {BUSINESS_INFO.address.full}
              </p>
              <a
                href={BUSINESS_INFO.address.googleMapsUrl}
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
              <a
                href={`tel:${BUSINESS_INFO.phoneClean}`}
                className="text-white hover:text-terracotta transition-colors text-base font-serif"
              >
                {BUSINESS_INFO.phone}
              </a>
              <div className="mt-1">
                <a
                  href={BUSINESS_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat directly on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Working Hours */}
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-full bg-white/10 text-terracotta shrink-0 mt-0.5">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="font-medium text-white text-xs uppercase tracking-wider mb-0.5">
                Studio Hours
              </p>
              <p className="text-cream/90 text-sm">
                {BUSINESS_INFO.businessHours.weekdays}
              </p>
              <p className="text-cream/50 text-xs mt-0.5">
                {BUSINESS_INFO.businessHours.sunday}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Social and Quick Reach */}
      <div className="pt-6 border-t border-white/10 flex items-center justify-between">
        <span className="text-xs text-cream/70">Connect with our projects:</span>
        <div className="flex items-center space-x-3">
          <a
            href={BUSINESS_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-full bg-white/10 hover:bg-terracotta text-white transition-colors"
            aria-label="Instagram"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href={BUSINESS_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            aria-label="WhatsApp"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};

