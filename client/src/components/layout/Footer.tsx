"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  Instagram,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { useBusinessSettings } from "@/store/hooks";
import {
  formatPhoneLink,
  formatWhatsAppLink,
} from "@/store/slices/settingsSlice";
import { fetchServices } from "@/services/api";

const DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
] as const;

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { business } = useBusinessSettings();

  const [services, setServices] = useState<any[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const response = await fetchServices();
        setServices(response);
      } catch (error) {
        console.error("Failed to fetch footer services:", error);
      } finally {
        setIsLoadingServices(false);
      }
    };

    loadServices();
  }, []);

  const businessName = business?.businessName || "New Leaf Interiors";
  const founderName = business?.founderName || "Manu Augustine";
  const description =
    business?.description ||
    "Thoughtfully designed interiors that bring together comfort, functionality and timeless aesthetics.";
  const phone = business?.phoneNumber || business?.phone;
  const whatsapp = business?.whatsappNumber || business?.whatsapp;
  const phoneLink = formatPhoneLink(phone);
  const whatsappUrl = formatWhatsAppLink(
    whatsapp,
    "Hi New Leaf Interiors, I would like to enquire about your interior design services.",
  );
  const instagramUrl =
    business?.instagram || "https://www.instagram.com/newleaf_interiors43/";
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
      .join(", ") ||
    "14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002";
  const mapsUrl =
    business?.address?.googleMapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`;

  return (
    <footer className="bg-charcoal text-cream/90 pt-16 pb-12 border-t border-charcoal/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-14">
          {/* Column 1: Brand & Founder */}
          <div className="space-y-4">
            <div>
              <span className="font-serif text-2xl font-semibold text-white tracking-tight">
                {businessName}
              </span>
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta mt-1 font-medium">
                Founder: {founderName}
              </p>
            </div>
            <p className="text-sm text-cream/70 leading-relaxed font-light">
              {description}
            </p>
            <div className="pt-2 flex items-center space-x-3">
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full bg-white/5 hover:bg-terracotta text-cream hover:text-white transition-all border border-white/10"
                  aria-label={`${businessName} on Instagram`}
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full bg-white/5 hover:bg-emerald-600 text-cream hover:text-white transition-all border border-white/10"
                  aria-label="Chat on WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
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
              {isLoadingServices ? (
                <li className="text-cream/40">Loading services...</li>
              ) : services.length > 0 ? (
                services.map((service) => (
                  <li key={service._id}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="hover:text-terracotta transition-colors"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-cream/40">No services available.</li>
              )}
            </ul>
          </div>

          {/* Column 4: Contact & Seven-Day Business Hours */}
          <div className="space-y-4">
            <h3 className="font-serif text-lg text-white font-medium border-b border-white/10 pb-2">
              Studio & Hours
            </h3>
            <div className="space-y-3 text-sm font-light text-cream/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors leading-relaxed"
                >
                  {fullAddress}
                </a>
              </div>

              {phone && phoneLink ? (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-terracotta shrink-0" />
                  <a
                    href={phoneLink}
                    className="hover:text-white transition-colors"
                  >
                    {phone}
                  </a>
                </div>
              ) : null}

              {/* 7-Day Business Hours */}
              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <div className="text-xs space-y-1 w-full">
                  <p className="font-medium text-cream/90 uppercase tracking-wider text-[11px] mb-1">
                    Studio Timings
                  </p>
                  {business?.businessHours?.monday ? (
                    <div className="grid grid-cols-1 gap-0.5">
                      {DAYS.map(({ key, label }) => {
                        const sched = business.businessHours?.[key];
                        return (
                          <div
                            key={key}
                            className="flex justify-between items-center text-cream/70"
                          >
                            <span className="text-[11px] text-cream/90">
                              {label}:
                            </span>
                            <span
                              className={
                                sched?.isOpen
                                  ? "text-cream/90"
                                  : "text-cream/40"
                              }
                            >
                              {sched?.isOpen
                                ? `${sched.openingTime} – ${sched.closingTime}`
                                : "Closed"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-cream/70">
                      <p>Mon–Sat: 10:00 AM – 06:00 PM</p>
                      <p className="text-cream/50 italic">Sunday: Closed</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-cream/50 space-y-3 sm:space-y-0">
          <p>
            &copy; {currentYear} {businessName}. All rights reserved.
          </p>
          <p className="tracking-wide">
            {business?.address?.city || "Kochi"},{" "}
            {business?.address?.state || "Kerala"}
            {business?.address?.postalCode
              ? ` \u2022 ${business.address.postalCode}`
              : ""}
          </p>
        </div>
      </div>
    </footer>
  );
};
