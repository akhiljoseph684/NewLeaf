'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, ArrowRight } from 'lucide-react';
import { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  // Extract associated service names
  const serviceNames = (project.projectServices || [])
    .map((s: any) => (typeof s === 'object' && s !== null ? s.name : String(s)))
    .filter(Boolean);

  const displayServiceText = serviceNames.length > 0 ? serviceNames.slice(0, 2).join(', ') : '';

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group block bg-white rounded-2xl overflow-hidden border border-borderCream hover:border-terracotta/40 transition-all duration-300 shadow-subtle hover:shadow-elevated flex flex-col"
    >
      <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-cream">
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={project.displayTitle || project.propertyType}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-transparent" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-medium tracking-wider uppercase text-charcoal shadow-sm">
            {project.propertyType}
          </span>
          {project.isFeatured && (
            <span className="px-2.5 py-1 rounded-full bg-terracotta text-white text-[10px] font-semibold tracking-wider uppercase">
              Featured
            </span>
          )}
        </div>

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="font-serif text-2xl font-medium tracking-tight leading-snug">
            {project.displayTitle}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-cream/90 mt-1 font-light">
            <MapPin className="w-3.5 h-3.5 text-terracotta" />
            <span>{project.location}</span>
          </div>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between">
        <p className="text-sm text-mutedTaupe line-clamp-3 leading-relaxed">
          {project.description}
        </p>

        <div className="mt-5 pt-4 border-t border-borderCream/60 flex items-center justify-between text-xs">
          <span className="uppercase tracking-wider font-semibold text-charcoal group-hover:text-terracotta transition-colors flex items-center gap-1">
            <span>View Project</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
          {displayServiceText ? (
            <span className="text-mutedTaupe font-light line-clamp-1 max-w-[50%] text-right">
              {displayServiceText}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
};
