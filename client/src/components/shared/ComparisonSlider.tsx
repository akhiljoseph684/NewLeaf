'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { Comparison, ComparisonImageMedia } from '@/types';
import { ChevronsLeftRight } from 'lucide-react';

interface ComparisonSliderProps {
  comparison: Comparison;
  className?: string;
  showTitle?: boolean;
}

export const getComparisonImageUrl = (img: string | ComparisonImageMedia | any): string => {
  if (!img) return '';
  if (typeof img === 'string') return img.trim();
  if (typeof img === 'object') {
    return (img.url || img.secure_url || '').trim();
  }
  return '';
};

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({
  comparison,
  className = '',
  showTitle = true,
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const beforeUrl = getComparisonImageUrl(comparison.beforeImage);
  const afterUrl = getComparisonImageUrl(comparison.afterImage);

  // Accurately measure container width for seamless clipped before-image alignment
  useEffect(() => {
    if (!containerRef.current) return;
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    updateWidth();

    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });

    resizeObserver.observe(containerRef.current);
    window.addEventListener('resize', updateWidth);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const width = rect.width;
    if (width <= 0) return;
    const position = Math.max(0, Math.min(100, (x / width) * 100));
    setSliderPosition(position);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      setSliderPosition((prev) => Math.max(0, prev - 5));
    } else if (e.key === 'ArrowRight') {
      setSliderPosition((prev) => Math.min(100, prev + 5));
    }
  };

  return (
    <div className={`bg-white rounded-3xl border border-borderCream shadow-subtle flex flex-col justify-between space-y-4 w-full ${className}`}>
      {showTitle && (
        <div>
          <div className="flex items-center justify-between gap-3 mb-1">
            <h3 className="font-serif text-lg sm:text-xl font-medium text-charcoal line-clamp-1">
              {comparison.title}
            </h3>
            <span className="text-[10px] uppercase tracking-widest font-semibold px-2.5 py-0.5 rounded-full bg-cream text-terracotta border border-borderCream shrink-0">
              Transformation
            </span>
          </div>
          {comparison.description && (
            <p className="text-xs text-mutedTaupe line-clamp-2 leading-relaxed font-light mt-1">
              {comparison.description}
            </p>
          )}
        </div>
      )}

      {/* Interactive Slider Element */}
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-valuenow={Math.round(sliderPosition)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Interactive transformation slider for ${comparison.title}. Use arrow keys or drag left/right to compare before and after.`}
        onKeyDown={handleKeyDown}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="relative w-full aspect-[16/10] min-h-[260px] sm:min-h-[400px] rounded-2xl overflow-hidden select-none cursor-ew-resize focus:outline-none focus:ring-2 focus:ring-terracotta border border-borderCream bg-[#FAF8F5]"
      >
        {/* After Image (Background full width) */}
        <div className="absolute inset-0">
          {afterUrl ? (
            <Image
              src={afterUrl}
              alt={`${comparison.title} - After completion`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 60vw"
              className="object-cover"
              draggable={false}
              priority={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-mutedTaupe">
              No After Image
            </div>
          )}
          <span className="absolute bottom-3 right-3 z-10 bg-[#1D3124]/90 backdrop-blur-xs text-[#E7DEC8] text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-md shadow-md border border-white/10">
            AFTER
          </span>
        </div>

        {/* Before Image (Clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${sliderPosition}%` }}
        >
          <div
            className="absolute inset-0 h-full"
            style={{ width: containerWidth ? `${containerWidth}px` : '100%' }}
          >
            {beforeUrl ? (
              <Image
                src={beforeUrl}
                alt={`${comparison.title} - Before site condition`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 60vw"
                className="object-cover"
                draggable={false}
                priority={false}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-mutedTaupe">
                No Before Image
              </div>
            )}
          </div>
          <span className="absolute bottom-3 left-3 z-10 bg-black/80 backdrop-blur-xs text-white text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-md shadow-md border border-white/10">
            BEFORE
          </span>
        </div>

        {/* Vertical Divider Line and Handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)] z-20 pointer-events-none"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-charcoal shadow-elevated flex items-center justify-center border border-borderCream">
            <ChevronsLeftRight className="w-4 h-4 text-terracotta" />
          </div>
        </div>
      </div>
    </div>
  );
};
