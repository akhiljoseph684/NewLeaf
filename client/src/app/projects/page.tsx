import React from 'react';
import type { Metadata } from 'next';
import { fetchProjects } from '@/services/api';
import { ProjectsClient } from './ProjectsClient';
import { Project } from '@/types';

export const metadata: Metadata = {
  title: 'Our Projects | Residential Interior Portfolio Kochi | New Leaf Interiors',
  description:
    'Explore completed residential interior design projects across Kochi, Kerala by New Leaf Interiors. Filter by property type, category, or location.',
};

export const revalidate = 60;

export default async function ProjectsPage() {
  let projects: Project[] = [];
  try {
    const res = await fetchProjects({ limit: 50 });
    projects = res.data;
  } catch (err) {
    console.error('Error fetching projects list:', err);
  }

  return <ProjectsClient initialProjects={projects} />;
}

