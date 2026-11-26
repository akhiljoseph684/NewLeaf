import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Image as ImageIcon } from 'lucide-react';
import { RoomType } from '@/types';

interface RoomCategoryCardProps {
  roomType: RoomType;
}

export const RoomCategoryCard: React.FC<RoomCategoryCardProps> = ({ roomType }) => {
  if(roomType.totalImages === 0)return null
  return (
    <Link
      href={`/gallery/${roomType.slug}`}
      className="group bg-white rounded-2xl overflow-hidden border border-borderCream shadow-subtle hover:shadow-elevated transition-all flex flex-col"
    >
      <div className="relative h-72 w-full overflow-hidden bg-cream">
        {roomType.coverImage ? (
          <Image
            src={roomType.coverImage}
            alt={roomType.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />

        {roomType.totalImages !== undefined && (
          <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold text-charcoal flex items-center gap-1.5 shadow-sm">
            <ImageIcon className="w-3.5 h-3.5 text-terracotta" />
            <span>{roomType.totalImages} Photos</span>
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="font-serif text-2xl font-medium tracking-tight">
            {roomType.name}
          </h3>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between">
        <p className="text-sm text-mutedTaupe line-clamp-2 leading-relaxed font-light">
          {roomType.description}
        </p>

        <div className="mt-5 pt-4 border-t border-borderCream/60 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-charcoal group-hover:text-terracotta transition-colors">
          <span>Explore Gallery</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
};

