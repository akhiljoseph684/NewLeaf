'use client';

import React from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import { ProjectRoom } from '@/types';

interface RoomSectionProps {
  room: ProjectRoom;
  onImageClick: (imageIndex: number) => void;
}

export const RoomSection: React.FC<RoomSectionProps> = ({ room, onImageClick }) => {
  if (!room.images || room.images.length === 0) return null;

  return (
    <div className="py-10 border-b border-borderCream/80 last:border-b-0">
      <div className="flex flex-col md:flex-row md:items-baseline justify-between mb-6">
        <div>
          <div className="inline-block px-3 py-1 rounded-full bg-cream text-terracotta text-xs uppercase tracking-wider font-semibold mb-2">
            {typeof room.roomType === 'object' ? room.roomType.name : room.title}
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium text-charcoal">
            {room.title}
          </h3>
        </div>
        {room.description && (
          <p className="text-sm text-mutedTaupe max-w-xl mt-2 md:mt-0 font-light leading-relaxed">
            {room.description}
          </p>
        )}
      </div>

      {/* Responsive Editorial Image Grid */}
      <div
        className={`grid gap-4 ${
          room.images.length === 1
            ? 'grid-cols-1'
            : room.images.length === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {room.images.map((image, idx) => (
          <div
            key={image._id || idx}
            onClick={() => onImageClick(idx)}
            className="group relative h-80 sm:h-96 rounded-2xl overflow-hidden bg-cream cursor-pointer border border-borderCream shadow-subtle hover:shadow-elevated transition-all"
          >
            <Image
              src={image.url}
              alt={image.altText || room.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/40 transition-colors flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity p-3 rounded-full bg-white/90 text-charcoal shadow-md">
                <Maximize2 className="w-5 h-5" />
              </div>
            </div>

            {image.caption && (
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-charcoal/80 via-charcoal/40 to-transparent p-4 text-white">
                <p className="text-xs font-light text-cream/95 leading-snug">
                  {image.caption}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

