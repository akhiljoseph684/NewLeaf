import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Service } from '@/types';

interface ServiceCardProps {
  service: Service;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-borderCream shadow-subtle hover:shadow-elevated transition-all flex flex-col group">
      <div className="relative h-64 w-full overflow-hidden bg-cream">
        {service.coverImage ? (
          <Image
            src={service.coverImage}
            alt={service.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="font-serif text-2xl font-medium tracking-tight">
            {service.name}
          </h3>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <p className="text-sm text-mutedTaupe leading-relaxed font-light">
          {service.description}
        </p>

        {service.content?.features && service.content.features.length > 0 && (
          <div className="space-y-1.5 py-2 border-y border-borderCream/60">
            {service.content.features.slice(0, 3).map((feat, idx) => (
              <p key={idx} className="text-xs text-charcoal/80 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-terracotta shrink-0" />
                <span className="line-clamp-1">{feat}</span>
              </p>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cream hover:bg-charcoal hover:text-white text-xs font-semibold uppercase tracking-wider text-charcoal transition-all group-hover:border-transparent"
          >
            <span>Explore Service</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href={`/contact?service=${encodeURIComponent(service.name)}`}
            className="text-xs font-semibold uppercase tracking-wider text-terracotta hover:underline"
          >
            Enquire
          </Link>
        </div>
      </div>
    </div>
  );
};

