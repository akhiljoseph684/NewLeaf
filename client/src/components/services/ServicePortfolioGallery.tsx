'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Maximize2, MapPin, ExternalLink } from 'lucide-react';
import { AggregatedPhotograph } from '@/types';
import { LightboxModal } from '../shared/LightboxModal';

interface ServicePortfolioGalleryProps {
  photographs: AggregatedPhotograph[];
  serviceName: string;
}

export const ServicePortfolioGallery: React.FC<ServicePortfolioGalleryProps> = ({
  photographs,
  serviceName,
}) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (photographs.length === 0) {
    return (
      <div className="py-16 text-center bg-warmIvory rounded-2xl border border-dashed border-borderCream">
        <p className="font-serif text-xl text-charcoal">
          Portfolio Gallery Currently in Curation
        </p>
        <p className="text-sm text-mutedTaupe mt-1 max-w-md mx-auto">
          Completed photographs for {serviceName} will appear here directly as new project rooms are documented.
        </p>
      </div>
    );
  }

  const handleOpenLightbox = (index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {photographs.map((photo, idx) => (
          <div
            key={photo.id || idx}
            className="group bg-white rounded-2xl overflow-hidden border border-borderCream shadow-subtle hover:shadow-elevated transition-all flex flex-col"
          >
            <div
              onClick={() => handleOpenLightbox(idx)}
              className="relative h-72 w-full overflow-hidden bg-cream cursor-pointer"
            >
              <Image
                src={photo.url}
                alt={photo.altText || `${serviceName} interior design`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/40 transition-colors flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity p-3 rounded-full bg-white/90 text-charcoal shadow-md">
                  <Maximize2 className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="font-serif text-base font-medium text-charcoal line-clamp-1">
                  {photo.caption || photo.roomTitle}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-mutedTaupe mt-1">
                  <MapPin className="w-3.5 h-3.5 text-terracotta shrink-0" />
                  <span>{photo.project.location}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-borderCream/60 flex items-center justify-between text-xs">
                <span className="text-mutedTaupe truncate max-w-[150px]">
                  {photo.project.title}
                </span>
                <Link
                  href={`/projects/${photo.project.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-terracotta hover:underline"
                >
                  <span>Project</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <LightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={photographs.map((p) => ({
          url: p.url,
          altText: p.altText,
          caption: p.caption || p.roomTitle,
          project: p.project,
        }))}
        currentIndex={currentIndex}
        onNavigate={(newIdx) => setCurrentIndex(newIdx)}
      />
    </>
  );
};

