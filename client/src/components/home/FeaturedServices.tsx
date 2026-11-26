import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Service } from '@/types';
import { SectionHeading } from '../shared/SectionHeading';

interface FeaturedServicesProps {
  services: Service[];
}

export const FeaturedServices: React.FC<FeaturedServicesProps> = ({ services }) => {
  return (
    <section className="py-24 bg-cream/30 border-t border-borderCream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <SectionHeading
            badge="What We Deliver"
            title="Comprehensive Design & Turnkey Solutions"
            subtitle="Tailored modular cabinetry, architectural styling, and complete turnkey execution."
            align="left"
            className="mb-0"
          />
          <Link
            href="/services"
            className="mt-6 md:mt-0 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-terracotta hover:text-charcoal transition-colors group"
          >
            <span>View All Services</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.slice(0, 8).map((service) => (
            <Link
              key={service._id || service.slug}
              href={`/services/${service.slug}`}
              className="group bg-warmIvory rounded-2xl overflow-hidden border border-borderCream hover:border-terracotta/40 transition-all duration-300 shadow-subtle hover:shadow-elevated flex flex-col"
            >
              <div className="relative h-48 w-full overflow-hidden bg-cream">
                {service.coverImage ? (
                  <Image
                    src={service.coverImage}
                    alt={service.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />
                <div className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-sm group-hover:bg-terracotta group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg font-medium text-charcoal group-hover:text-terracotta transition-colors mb-2">
                    {service.name}
                  </h3>
                  <p className="text-xs text-mutedTaupe line-clamp-3 leading-relaxed">
                    {service.description}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-borderCream/60 flex items-center text-xs font-semibold uppercase tracking-wider text-charcoal group-hover:text-terracotta transition-colors">
                  <span>Explore Service</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

