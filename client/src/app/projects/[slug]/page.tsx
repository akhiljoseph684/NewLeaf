import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchProjectBySlug } from '@/services/api';
import { ProjectDetailClient } from './ProjectDetailClient';

interface ProjectDetailPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  try {
    const project = await fetchProjectBySlug(params.slug);
    if (!project) return { title: 'Project Details | New Leaf Interiors' };

    return {
      title: `${project.displayTitle} | New Leaf Interiors Kochi`,
      description: project.description,
      openGraph: {
        title: `${project.displayTitle} - ${project.location}`,
        description: project.description,
        images: [{ url: project.coverImage }],
      },
    };
  } catch {
    return { title: 'Project Details | New Leaf Interiors' };
  }
}

export const revalidate = 60;

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  let project;
  try {
    project = await fetchProjectBySlug(params.slug);
  } catch (err) {
    console.error(`Error loading project ${params.slug}:`, err);
  }

  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} />;
}

