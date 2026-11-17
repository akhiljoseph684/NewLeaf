import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Phone,
  Clock,
  Instagram,
  MessageCircle,
  ArrowUpRight,
} from 'lucide-react';
import { BUSINESS_INFO, NAV_LINKS, INITIAL_SERVICES } from '@/lib/constants';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-cream/90 pt-16 pb-12 border-t border-charcoal/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-14">
          {/* Column 1: Brand & Founder */}
          <div className="space-y-4">
            <div>
              <span className="font-serif text-2xl font-semibold text-white tracking-tight">
                New Leaf Interiors
              </span>
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta mt-1 font-medium">
                Founder: {BUSINESS_INFO.founder}
              </p>
            </div>
            <p className="text-sm text-cream/70 leading-relaxed font-light">
              {BUSINESS_INFO.description}
            </p>
            <div className="pt-2 flex items-center space-x-3">
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full bg-white/5 hover:bg-terracotta text-cream hover:text-white transition-all border border-white/10"
                aria-label="New Leaf Interiors on Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={BUSINESS_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full bg-white/5 hover:bg-emerald-600 text-cream hover:text-white transition-all border border-white/10"
                aria-label="Chat on WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg text-white font-medium border-b border-white/10 pb-2">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm font-light">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-terracotta transition-colors flex items-center gap-1 group"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-0.5 group-hover:opacity-100 transition-opacity text-terracotta" />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-terracotta transition-colors flex items-center gap-1 group"
                >
                  <span>Privacy Policy</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-0.5 group-hover:opacity-100 transition-opacity text-terracotta" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Interior Services */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg text-white font-medium border-b border-white/10 pb-2">
              Our Services
            </h3>
            <ul className="space-y-2 text-sm font-light text-cream/70">
              {INITIAL_SERVICES.map((service) => {
                const slug = service.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                return (
                  <li key={service}>
                    <Link
                      href={`/services/${slug}`}
                      className="hover:text-terracotta transition-colors"
                    >
                      {service}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 4: Contact & Business Hours */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg text-white font-medium border-b border-white/10 pb-2">
              Studio & Hours
            </h3>
            <div className="space-y-3 text-sm font-light text-cream/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <a
                  href={BUSINESS_INFO.address.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors leading-relaxed"
                >
                  {BUSINESS_INFO.address.full}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-terracotta shrink-0" />
                <a
                  href={`tel:${BUSINESS_INFO.phoneClean}`}
                  className="hover:text-white transition-colors"
                >
                  {BUSINESS_INFO.phone}
                </a>
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <div className="text-xs space-y-0.5">
                  <p>{BUSINESS_INFO.businessHours.weekdays}</p>
                  <p className="text-cream/50">{BUSINESS_INFO.businessHours.sunday}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-cream/50 space-y-3 sm:space-y-0">
          <p>
            &copy; {currentYear} {BUSINESS_INFO.name}. All rights reserved.
          </p>
          <p className="tracking-wide">
            Kochi, Kerala &bull; {BUSINESS_INFO.address.postalCode}
          </p>
        </div>
      </div>
    </footer>
  );
};

