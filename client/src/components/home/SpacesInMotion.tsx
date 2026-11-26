'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Reel } from '@/types';
import { Play, X, ExternalLink, Sparkles } from 'lucide-react';
import { useBusinessSettings } from '@/store/hooks';

interface SpacesInMotionProps {
  reels: Reel[];
}

const ReelCard: React.FC<{ reel: Reel; onOpen: () => void }> = ({ reel, onOpen }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const card = cardRef.current;
    if (!video || !card) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !prefersReducedMotion) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(card);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      onClick={onOpen}
      className="group relative w-64 sm:w-72 aspect-[9/16] bg-charcoal rounded-3xl overflow-hidden cursor-pointer shadow-elevated border border-borderCream shrink-0 select-none"
    >
      {/* Autoplaying permanently muted video with poster thumbnail */}
      <video
        ref={videoRef}
        src={reel.videoUrl}
        poster={reel.thumbnailUrl}
        muted
        loop
        playsInline
        preload="metadata"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
      />

      {/* Title/caption overlay: on hover on desktop; always accessible on touch/mobile */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-between p-5 pointer-events-none md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
        <div className="self-end w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
        </div>

        <div>
          <h4 className="text-white font-medium text-sm line-clamp-2 leading-snug drop-shadow-sm">
            {reel.title}
          </h4>
          {reel.caption && (
            <p className="text-white/80 text-[11px] font-light mt-1 line-clamp-2">
              {reel.caption}
            </p>
          )}
          <span className="inline-block mt-2 text-[10px] uppercase tracking-wider font-semibold text-warmIvory/90 bg-white/10 px-2 py-0.5 rounded-full backdrop-blur-xs">
            Watch Fullscreen
          </span>
        </div>
      </div>
    </div>
  );
};

export const SpacesInMotion: React.FC<SpacesInMotionProps> = ({ reels }) => {
  const [activeReel, setActiveReel] = useState<Reel | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const { business } = useBusinessSettings();

  const instagramUrl =
    business?.instagram || 'https://www.instagram.com/newleaf_interiors43/';

  // Display only published reels, strictly preserving order from backend
  const displayReels = (reels || []).filter((r) => r.isPublished !== false);

  // If there are enough reels, create seamless marquee loop
  const loopingReels =
    displayReels.length > 2
      ? [...displayReels, ...displayReels]
      : displayReels;

  return (
    <section className="py-24 bg-warmIvory border-t border-borderCream overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cream border border-borderCream text-xs uppercase tracking-widest text-mutedTaupe font-medium mb-3">
              <Sparkles className="w-3.5 h-3.5 text-terracotta" />
              <span>Living Architecture</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal">
              Spaces in Motion
            </h2>
            <p className="text-sm text-mutedTaupe mt-2 max-w-lg font-light leading-relaxed">
              Real site progress, carpentry detailing, and finished walkthroughs filmed directly on location in {business?.address?.city || 'Kochi'}.
            </p>
          </div>

          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 md:mt-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cream hover:bg-borderCream text-charcoal text-xs uppercase tracking-wider font-semibold border border-borderCream transition-all shadow-subtle group"
            >
              <span>Instagram Feed @newleaf_interiors43</span>
              <ExternalLink className="w-3.5 h-3.5 text-terracotta group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          )}
        </div>
      </div>

      {displayReels.length === 0 ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-16 text-center bg-white/60 rounded-3xl border border-dashed border-borderCream p-8">
            <h4 className="font-serif text-lg font-medium text-charcoal">
              New Site Walkthroughs in Production
            </h4>
            <p className="text-xs text-mutedTaupe mt-1 max-w-md mx-auto">
              Follow our Instagram feed to view live carpentry milestones and ongoing project updates.
            </p>
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-charcoal text-white text-xs uppercase tracking-wider font-semibold hover:bg-darkBrown transition-colors"
              >
                <span>View Stories on Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 text-terracotta" />
              </a>
            )}
          </div>
        </div>
      ) : (
        /* Horizontal Smooth Marquee Slider */
        <div
          className="w-full overflow-x-auto md:overflow-x-hidden relative scrollbar-none"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          <div
            ref={containerRef}
            className={`flex gap-6 w-max px-4 ${
              displayReels.length <= 2
                ? ''
                : 'motion-safe:animate-marquee motion-reduce:transform-none'
            }`}
            style={{
              animationDuration: `${Math.max(25, displayReels.length * 8)}s`,
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            {loopingReels.map((reel, idx) => (
              <ReelCard
                key={`${reel._id}-${idx}`}
                reel={reel}
                onOpen={() => setActiveReel(reel)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Video Modal Viewer */}
      {activeReel && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveReel(null)}
        >
          <div
            className="relative w-full max-w-sm aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              src={activeReel.videoUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => setActiveReel(null)}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
              aria-label="Close video viewer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black via-black/60 to-transparent text-white pointer-events-none">
              <h3 className="font-serif text-lg font-medium">{activeReel.title}</h3>
              {activeReel.caption && (
                <p className="text-xs text-white/80 font-light mt-1">{activeReel.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
