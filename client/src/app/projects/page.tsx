import React from 'react';
import type { Metadata } from 'next';
import { fetchProjects, fetchServices } from '@/services/api';
import { ProjectsClient } from './ProjectsClient';
import { Project, Service } from '@/types';

export const metadata: Metadata = {
  title: 'Our Projects | Residential Interior Portfolio Kochi | New Leaf Interiors',
  description:
    'Explore completed residential interior design projects across Kochi, Kerala by New Leaf Interiors. Filter by property type, associated services, or location.',
};

export const revalidate = 60;

export default async function ProjectsPage() {
  let projects: Project[] = [];
  let services: Service[] = [];

  try {
    const [projRes, servs] = await Promise.all([
      fetchProjects({ limit: 50 }).catch(() => ({ data: [] })),
      fetchServices().catch(() => []),
    ]);
    projects = projRes.data || [];
    services = servs || [];
  } catch (err) {
    console.error('Error fetching projects list:', err);
  }

  return <ProjectsClient initialProjects={projects} services={services} />;
}
