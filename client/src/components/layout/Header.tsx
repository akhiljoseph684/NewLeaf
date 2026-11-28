"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, MessageCircle } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useBusinessSettings } from "@/store/hooks";
import {
  formatPhoneLink,
  formatWhatsAppLink,
} from "@/store/slices/settingsSlice";
import Image from "next/image";

export const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const { business } = useBusinessSettings();
  const phone = business?.phoneNumber || business?.phone;
  const whatsapp = business?.whatsappNumber || business?.whatsapp;
  const phoneLink = formatPhoneLink(phone);
  const whatsappUrl = formatWhatsAppLink(
    whatsapp,
    "Hi New Leaf Interiors, I would like to enquire about your interior design services.",
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
        isScrolled
          ? "bg-warmIvory/90 backdrop-blur-md shadow-subtle py-3 border-b border-borderCream/60"
          : "bg-warmIvory/70 backdrop-blur-sm py-5",
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0">
            <Image
              src="/images/logo.png"
              alt="New Leaf Interiors"
              fill
              priority
              sizes="56px"
              className="object-contain"
            />
          </div>

          <div className="flex flex-col">
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-charcoal group-hover:text-terracotta transition-colors leading-tight">
              {business?.businessName || "New Leaf"}
            </span>

            <span className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-mutedTaupe font-sans font-medium mt-1">
              Interiors • {business?.address?.city || "Kochi"}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-8">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm tracking-wide transition-colors font-medium py-1 relative",
                  isActive
                    ? "text-terracotta font-semibold"
                    : "text-charcoal hover:text-terracotta",
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-terracotta rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Header CTAs */}
        <div className="hidden sm:flex items-center space-x-3">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs uppercase tracking-wider font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-full border border-emerald-200 transition-all"
              aria-label="Chat on WhatsApp with New Leaf Interiors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp</span>
            </a>
          ) : null}

          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-5 py-2.5 text-xs uppercase tracking-widest font-semibold text-white bg-terracotta hover:bg-terracotta/90 rounded-full transition-all shadow-sm hover:shadow-md"
          >
            Start a Project
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 lg:hidden">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-emerald-700 bg-emerald-50 rounded-full border border-emerald-200"
              aria-label="Chat on WhatsApp with New Leaf Interiors"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
          ) : null}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-charcoal hover:text-terracotta rounded-lg focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-warmIvory border-b border-borderCream px-4 pt-4 pb-6 space-y-3 animate-in slide-in-from-top duration-200 shadow-elevated">
          <div className="flex flex-col space-y-2">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "px-3 py-2.5 rounded-md text-base font-medium transition-colors",
                    isActive
                      ? "bg-cream text-terracotta font-semibold"
                      : "text-charcoal hover:bg-cream/60",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-borderCream flex flex-col gap-2.5">
            {phone && phoneLink ? (
              <a
                href={phoneLink}
                className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-medium text-charcoal bg-cream rounded-full border border-borderCream"
                aria-label={`Call ${phone}`}
              >
                <Phone className="w-4 h-4 text-terracotta" />
                <span>{phone}</span>
              </a>
            ) : null}
            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center w-full py-3 text-sm font-semibold uppercase tracking-wider text-white bg-terracotta rounded-full shadow-sm"
            >
              Start a Project
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
