'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';

export interface LightboxImage {
  url: string;
  altText: string;
  caption?: string;
  project?: {
    slug: string;
    title: string;
    location: string;
  };
}

interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: LightboxImage[];
  currentIndex: number;
  onNavigate: (index: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  isOpen,
  onClose,
  images,
  currentIndex,
  onNavigate,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onNavigate((currentIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight') {
        onNavigate((currentIndex + 1) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, currentIndex, images.length, onClose, onNavigate]);

  if (!isOpen || images.length === 0) return null;

  const current = images[currentIndex];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNavigate((currentIndex - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNavigate((currentIndex + 1) % images.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between text-white z-10 w-full max-w-7xl mx-auto py-2"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-sm font-light text-cream/70 tracking-wider">
          {currentIndex + 1} / {images.length}
        </span>
        <button
          onClick={onClose}
          aria-label="Close fullscreen view"
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white focus:outline-none"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Image Stage */}
      <div className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-2 overflow-hidden">
        {images.length > 1 && (
          <button
            onClick={handlePrev}
            aria-label="Previous image"
            className="absolute left-2 sm:left-4 z-20 p-3 rounded-full bg-charcoal/80 text-white hover:bg-terracotta transition-colors border border-white/10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div
          className="relative w-full h-[65vh] sm:h-[75vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <Image
            src={current.url}
            alt={current.altText || 'Interior view'}
            fill
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-contain"
            priority
          />
        </div>

        {images.length > 1 && (
          <button
            onClick={handleNext}
            aria-label="Next image"
            className="absolute right-2 sm:right-4 z-20 p-3 rounded-full bg-charcoal/80 text-white hover:bg-terracotta transition-colors border border-white/10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Caption & Project Info Footer */}
      <div
        className="w-full max-w-4xl mx-auto text-center text-white py-3 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {current.caption && (
          <p className="font-serif text-lg sm:text-xl text-cream mb-1">
            {current.caption}
          </p>
        )}
        {current.project && (
          <div className="flex items-center justify-center gap-2 text-sm text-mutedTaupe">
            <span>
              {current.project.title} &bull; {current.project.location}
            </span>
            <Link
              href={`/projects/${current.project.slug}`}
              className="inline-flex items-center gap-1 text-terracotta hover:underline ml-2"
              onClick={onClose}
            >
              View Project <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

