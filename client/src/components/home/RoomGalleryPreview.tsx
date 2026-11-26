import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { RoomType } from '@/types';
import { SectionHeading } from '../shared/SectionHeading';

interface RoomGalleryPreviewProps {
  roomTypes: RoomType[];
}

export const RoomGalleryPreview: React.FC<RoomGalleryPreviewProps> = ({ roomTypes }) => {
  return (
    <section className="py-24 bg-warmIvory border-t border-borderCream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <SectionHeading
            badge="Room Galleries"
            title="Browse by Room Category"
            subtitle="Explore curated interior spaces across our portfolio by functional zones."
            align="left"
            className="mb-0"
          />
          <Link
            href="/gallery"
            className="mt-6 md:mt-0 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-terracotta hover:text-charcoal transition-colors group"
          >
            <span>View All Galleries</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {roomTypes.slice(0, 6).map((rt) => (
            <Link
              key={rt._id || rt.slug}
              href={`/gallery/${rt.slug}`}
              className="group relative h-80 rounded-2xl overflow-hidden shadow-subtle hover:shadow-elevated border border-borderCream transition-all duration-300 block"
            >
              {rt.coverImage ? (
                <Image
                  src={rt.coverImage}
                  alt={rt.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/30 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="text-[11px] uppercase tracking-[0.2em] text-terracotta font-semibold">
                  Room Collection
                </span>
                <h3 className="font-serif text-2xl font-medium mt-1">
                  {rt.name}
                </h3>
                <p className="text-xs text-cream/80 mt-1 line-clamp-1 font-light">
                  {rt.description}
                </p>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-cream group-hover:text-terracotta transition-colors">
                  <span>Browse Category</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

