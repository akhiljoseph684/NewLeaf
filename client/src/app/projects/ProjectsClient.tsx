'use client';

import React, { useState, useMemo } from 'react';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectFilter } from '@/components/projects/ProjectFilter';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ConsultationCta } from '@/components/home/ConsultationCta';
import { Project } from '@/types';

interface ProjectsClientProps {
  initialProjects: Project[];
}

export const ProjectsClient: React.FC<ProjectsClientProps> = ({ initialProjects }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPropertyType, setSelectedPropertyType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 9;

  // Extract unique categories and property types from projects
  const categories = useMemo(() => {
    const set = new Set<string>();
    initialProjects.forEach((p) => {
      if (p.projectCategory) set.add(p.projectCategory);
    });
    return Array.from(set);
  }, [initialProjects]);

  const propertyTypes = useMemo(() => {
    const set = new Set<string>();
    initialProjects.forEach((p) => {
      if (p.propertyType) set.add(p.propertyType);
    });
    return Array.from(set);
  }, [initialProjects]);

  // Filter projects
  const filteredProjects = useMemo(() => {
    return initialProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        project.projectCategory?.toLowerCase() === selectedCategory.toLowerCase();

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

      return matchesCategory && matchesPropertyType && matchesSearch;
    });
  }, [initialProjects, selectedCategory, selectedPropertyType, searchQuery]);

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

        {/* Filter & Search Bar */}
        <ProjectFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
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
            <p className="font-serif text-2xl text-charcoal">
              No matching projects found
            </p>
            <p className="text-sm text-mutedTaupe mt-1">
              Try adjusting your search query or filter selections.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {paginatedProjects.map((project) => (
              <ProjectCard key={project._id || project.slug} project={project} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => {
                    setCurrentPage(pageNum);
                    window.scrollTo({ top: 300, behavior: 'smooth' });
                  }}
                  className={`w-10 h-10 rounded-full text-xs font-semibold transition-all ${
                    currentPage === pageNum
                      ? 'bg-charcoal text-white shadow-sm'
                      : 'bg-white text-charcoal hover:bg-cream border border-borderCream'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <ConsultationCta />
    </div>
  );
};

