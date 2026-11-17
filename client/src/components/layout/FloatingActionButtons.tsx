'use client';

import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/constants';

export const FloatingActionButtons: React.FC = () => {
  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end space-y-3 pointer-events-none">
      {/* Call Button */}
      <a
        href={`tel:${BUSINESS_INFO.phoneClean}`}
        className="pointer-events-auto flex items-center gap-2 p-3.5 sm:px-4 sm:py-3 bg-charcoal text-white rounded-full shadow-elevated hover:bg-darkBrown transition-all duration-300 group border border-white/10"
        aria-label="Call New Leaf Interiors"
      >
        <Phone className="w-5 h-5 text-cream group-hover:scale-110 transition-transform" />
        <span className="hidden sm:inline text-xs font-medium tracking-wider">
          Call Us
        </span>
      </a>

      {/* WhatsApp Floating Button */}
      <a
        href={BUSINESS_INFO.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto flex items-center gap-2 p-3.5 sm:px-4 sm:py-3 bg-emerald-600 text-white rounded-full shadow-elevated hover:bg-emerald-700 transition-all duration-300 group border border-emerald-400/30"
        aria-label="Chat on WhatsApp with New Leaf Interiors"
      >
        <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
        <span className="hidden sm:inline text-xs font-medium tracking-wider">
          WhatsApp
        </span>
      </a>
    </div>
  );
};

