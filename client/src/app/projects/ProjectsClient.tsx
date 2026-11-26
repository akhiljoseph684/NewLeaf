'use client';

import React, { useState, useMemo } from 'react';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectFilter } from '@/components/projects/ProjectFilter';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ConsultationCta } from '@/components/home/ConsultationCta';
import { Project, Service } from '@/types';

interface ProjectsClientProps {
  initialProjects: Project[];
  services: Service[];
}

export const ProjectsClient: React.FC<ProjectsClientProps> = ({
  initialProjects,
  services,
}) => {
  const [selectedService, setSelectedService] = useState<string>('All');
  const [selectedPropertyType, setSelectedPropertyType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 9;

  // Extract unique property types
  const propertyTypes = useMemo(() => {
    const set = new Set<string>();
    initialProjects.forEach((p) => {
      if (p.propertyType) set.add(p.propertyType);
    });
    return Array.from(set);
  }, [initialProjects]);

  // Filter projects by service, property type, and search query
  const filteredProjects = useMemo(() => {
    return initialProjects.filter((project) => {
      // Service filter matching projectServices
      let matchesService = selectedService === 'All';
      if (!matchesService && project.projectServices) {
        matchesService = project.projectServices.some((s: any) => {
          if (typeof s === 'object' && s !== null) {
            return s.slug === selectedService || s._id === selectedService || s.name === selectedService;
          }
          return s === selectedService;
        });
      }

      const matchesPropertyType =
        selectedPropertyType === 'All' ||
        project.propertyType?.toLowerCase() === selectedPropertyType.toLowerCase();

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === '' ||
        project.location.toLowerCase().includes(query) ||
        (project.ownerName && project.ownerName.toLowerCase().includes(query)) ||
        project.propertyType.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query);

      return matchesService && matchesPropertyType && matchesSearch;
    });
  }, [initialProjects, selectedService, selectedPropertyType, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProjects.slice(start, start + itemsPerPage);
  }, [filteredProjects, currentPage, itemsPerPage]);

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <SectionHeading
          badge="Completed Portfolios"
          title="Our Work Across Kochi"
          subtitle="Explore residential interiors designed around authentic lifestyles, durable materials, and calm aesthetics."
        />

        {/* Filter & Search Bar with Service Filtering */}
        <ProjectFilter
          services={services}
          selectedService={selectedService}
          onSelectService={(serviceSlug) => {
            setSelectedService(serviceSlug);
            setCurrentPage(1);
          }}
          propertyTypes={propertyTypes}
          selectedPropertyType={selectedPropertyType}
          onSelectPropertyType={(type) => {
            setSelectedPropertyType(type);
            setCurrentPage(1);
          }}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setCurrentPage(1);
          }}
        />

        {/* Project Grid */}
        {paginatedProjects.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-borderCream">
            <h4 className="font-serif text-xl font-medium text-charcoal">
              No Projects Found
            </h4>
            <p className="text-sm text-mutedTaupe mt-2">
              Try adjusting your filter or search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {paginatedProjects.map((project) => (
              <ProjectCard key={project._id || project.slug} project={project} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded-full border border-borderCream bg-white disabled:opacity-40 hover:bg-cream transition-colors"
            >
              Previous
            </button>
            <span className="text-xs text-mutedTaupe px-3">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded-full border border-borderCream bg-white disabled:opacity-40 hover:bg-cream transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <ConsultationCta />
    </div>
  );
};
