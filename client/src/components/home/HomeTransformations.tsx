'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Comparison } from '@/types';
import { ComparisonSlider } from '@/components/shared/ComparisonSlider';
import { SplitSquareVertical, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface HomeTransformationsProps {
  transformations: Comparison[];
}

export const HomeTransformations: React.FC<HomeTransformationsProps> = ({
  transformations,
}) => {
  // All hooks must be called unconditionally before any early return
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const total = (transformations || []).length;

  const scrollToIndex = useCallback((index: number) => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const targetScroll = container.clientWidth * index;
    container.scrollTo({
      left: targetScroll,
      behavior: 'smooth',
    });
    setActiveIndex(index);
  }, []);

  const handlePrev = () => {
    if (activeIndex > 0) {
      scrollToIndex(activeIndex - 1);
    }
  };

  const handleNext = () => {
    if (activeIndex < total - 1) {
      scrollToIndex(activeIndex + 1);
    }
  };

  // Sync activeIndex during touch/swipe or mouse scroll
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!container) return;
          const scrollLeft = container.scrollLeft;
          const itemWidth = container.clientWidth;
          if (itemWidth > 0) {
            const newIndex = Math.round(scrollLeft / itemWidth);
            const clampedIndex = Math.max(0, Math.min(total - 1, newIndex));
            setActiveIndex(clampedIndex);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [total]);

  return (
    <section className="py-20 sm:py-24 bg-cream/40 border-t border-borderCream relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cream border border-borderCream text-xs uppercase tracking-widest text-mutedTaupe font-medium mb-3">
            <SplitSquareVertical className="w-3.5 h-3.5 text-terracotta" />
            <span>Real Site Progress</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-charcoal mb-3 tracking-tight">
            Before &amp; After Transformations
          </h2>

          <p className="text-sm sm:text-base text-mutedTaupe leading-relaxed font-light">
            See how we transform spaces into beautiful, functional interiors.
          </p>
        </div>

        {/* Carousel / Slider Container */}
        <div className="relative">
          {/* Main Horizontal Single-Item Viewport */}
          <div
            ref={scrollContainerRef}
            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none scroll-smooth touch-pan-x"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {transformations.map((t, index) => (
              <div
                key={t._id || index}
                className="w-full min-w-full flex-shrink-0 snap-center snap-always px-0 sm:px-2"
              >
                <div className="max-w-4xl mx-auto">
                  <ComparisonSlider comparison={t} showTitle={false} />
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Controls: Only shown if multiple transformations exist */}
          {total > 1 && (
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto px-2">
              {/* Counter Indicator */}
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider font-semibold text-charcoal">
                  Transformation {activeIndex + 1}
                </span>
                <span className="text-xs text-mutedTaupe font-light">of {total}</span>
                {activeIndex === 0 && (
                  <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-[#1D3124] text-[#E7DEC8] ml-1">
                    Latest
                  </span>
                )}
              </div>

              {/* Pagination Dots */}
              <div className="flex items-center gap-1.5 order-last sm:order-none">
                {transformations.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    onClick={() => scrollToIndex(dotIdx)}
                    className={`transition-all duration-300 rounded-full h-2 focus:outline-none ${
                      dotIdx === activeIndex
                        ? 'w-6 bg-terracotta'
                        : 'w-2 bg-borderCream hover:bg-mutedTaupe/60'
                    }`}
                    aria-label={`Go to transformation ${dotIdx + 1}`}
                  />
                ))}
              </div>

              {/* Prev / Next Arrows */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  disabled={activeIndex === 0}
                  className="p-2.5 rounded-full bg-white border border-borderCream text-charcoal hover:bg-cream disabled:opacity-30 disabled:cursor-not-allowed shadow-xs transition-all"
                  aria-label="Previous transformation"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  disabled={activeIndex === total - 1}
                  className="p-2.5 rounded-full bg-white border border-borderCream text-charcoal hover:bg-cream disabled:opacity-30 disabled:cursor-not-allowed shadow-xs transition-all"
                  aria-label="Next transformation"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
