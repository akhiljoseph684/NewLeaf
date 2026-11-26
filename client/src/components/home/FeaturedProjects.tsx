import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { Project } from "@/types";
import { SectionHeading } from "../shared/SectionHeading";

interface FeaturedProjectsProps {
  projects: Project[];
}

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({
  projects,
}) => {
  return (
    <section className="py-24 bg-warmIvory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <SectionHeading
            badge="Selected Works"
            title="Homes Crafted with Care Across Kochi"
            subtitle="Explore our completed residential interior projects, each shaped around its owners’ daily life."
            align="left"
            className="mb-0"
          />
          <Link
            href="/projects"
            className="mt-6 md:mt-0 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-terracotta hover:text-charcoal transition-colors group"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.slice(0, 6).map((project) => {
            const serviceNames = (project.projectServices || [])
              .map((s: any) => (typeof s === 'object' && s !== null ? s.name : String(s)))
              .filter(Boolean);
            const serviceDisplay = serviceNames.length > 0 ? serviceNames[0] : '';

            return (
              <Link
                key={project._id || project.slug}
                href={`/projects/${project.slug}`}
                className="group block bg-white rounded-2xl overflow-hidden border border-borderCream hover:border-terracotta/40 transition-all duration-300 shadow-subtle hover:shadow-elevated"
              >
                <div className="relative h-72 w-full overflow-hidden bg-cream">
                  {project.coverImage && (
                    <Image
                      src={project.coverImage}
                      alt={project.displayTitle || project.propertyType}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-medium tracking-wider uppercase text-charcoal">
                      {project.propertyType}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="font-serif text-xl sm:text-2xl font-medium tracking-tight leading-snug">
                      {project.displayTitle}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-cream/90 mt-1 font-light">
                      <MapPin className="w-3.5 h-3.5 text-terracotta" />
                      <span>{project.location}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-sm text-mutedTaupe line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-borderCream/60 flex items-center justify-between text-xs">
                    <span className="uppercase tracking-wider font-semibold text-charcoal group-hover:text-terracotta transition-colors">
                      Explore Details
                    </span>
                    {serviceDisplay ? (
                      <span className="text-mutedTaupe font-light">
                        {serviceDisplay}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
