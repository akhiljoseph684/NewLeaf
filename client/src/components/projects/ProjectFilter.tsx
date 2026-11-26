'use client';

import React from 'react';
import { Search, X } from 'lucide-react';
import { Service } from '@/types';

interface ProjectFilterProps {
  services: Service[];
  selectedService: string;
  onSelectService: (serviceSlug: string) => void;
  propertyTypes: string[];
  selectedPropertyType: string;
  onSelectPropertyType: (type: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const ProjectFilter: React.FC<ProjectFilterProps> = ({
  services,
  selectedService,
  onSelectService,
  propertyTypes,
  selectedPropertyType,
  onSelectPropertyType,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-borderCream shadow-subtle space-y-6 mb-12">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-mutedTaupe" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by location (Kakkanad, Marine Drive...) or keyword"
            className="w-full pl-10 pr-9 py-2.5 bg-cream/30 border border-borderCream rounded-full text-sm text-charcoal placeholder:text-mutedTaupe/70 focus:outline-none focus:border-terracotta transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-mutedTaupe hover:text-charcoal"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Property Type Dropdown */}
        <div className="flex items-center gap-2">
          <label htmlFor="property-type" className="text-xs text-mutedTaupe font-medium whitespace-nowrap">
            Property:
          </label>
          <select
            id="property-type"
            value={selectedPropertyType}
            onChange={(e) => onSelectPropertyType(e.target.value)}
            className="py-2 px-3.5 bg-cream/30 border border-borderCream rounded-full text-xs text-charcoal focus:outline-none focus:border-terracotta cursor-pointer"
          >
            <option value="All">All Types</option>
            {propertyTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Service-Based Filter Pills */}
      {services.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs text-mutedTaupe font-medium mr-1 whitespace-nowrap">
            Service:
          </span>
          <button
            onClick={() => onSelectService('All')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              selectedService === 'All'
                ? 'bg-charcoal text-white shadow-sm'
                : 'bg-cream/40 text-charcoal hover:bg-cream border border-borderCream'
            }`}
          >
            All Services
          </button>
          {services.map((service) => {
            const isSelected = selectedService === service.slug || selectedService === service.name;
            return (
              <button
                key={service._id || service.slug}
                onClick={() => onSelectService(service.slug)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-charcoal text-white shadow-sm'
                    : 'bg-cream/40 text-charcoal hover:bg-cream border border-borderCream'
                }`}
              >
                {service.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
