'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  MapPin,
  Calendar,
  Layers,
  ArrowLeft,
  Share2,
  CheckCircle2,
} from 'lucide-react';
import { Project, ProjectRoom } from '@/types';
import { RoomSection } from '@/components/projects/RoomSection';
import { LightboxModal, LightboxImage } from '@/components/shared/LightboxModal';
import { formatDate } from '@/lib/utils';
import { ConsultationCta } from '@/components/home/ConsultationCta';

interface ProjectDetailClientProps {
  project: Project;
}

export const ProjectDetailClient: React.FC<ProjectDetailClientProps> = ({ project }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<LightboxImage[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const rooms = project.rooms || [];

  // Flatten all images across all rooms for overall project lightbox navigation
  const allProjectImages: LightboxImage[] = rooms.flatMap((room) =>
    (room.images || []).map((img) => ({
      url: img.url,
      altText: img.altText || `${room.title} - ${project.displayTitle}`,
      caption: img.caption || `${room.title} &bull; ${project.location}`,
      project: {
        slug: project.slug,
        title: project.displayTitle,
        location: project.location,
      },
    }))
  );

  const handleOpenRoomImage = (roomIndex: number, imageIndex: number) => {
    // Calculate the global index of this image
    let globalIdx = 0;
    for (let r = 0; r < roomIndex; r++) {
      globalIdx += (rooms[r].images || []).length;
    }
    globalIdx += imageIndex;

    setLightboxImages(allProjectImages);
    setCurrentImageIndex(globalIdx);
    setLightboxOpen(true);
  };

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      {/* Top Breadcrumb & Return Link */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mutedTaupe hover:text-charcoal transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Projects</span>
        </Link>
      </div>

      {/* Project Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-cream border border-borderCream text-xs uppercase tracking-widest text-terracotta font-semibold">
                {project.projectCategory}
              </span>
              <span className="px-3 py-1 rounded-full bg-charcoal text-white text-xs uppercase tracking-widest font-semibold">
                {project.propertyType}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-charcoal tracking-tight leading-[1.15]">
              {project.displayTitle}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-sm text-mutedTaupe pt-2">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-terracotta" />
                <span className="text-charcoal font-medium">{project.location}</span>
              </div>

              {project.completionDate && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-mutedTaupe" />
                  <span>Handover: {formatDate(project.completionDate)}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-mutedTaupe" />
                <span>{rooms.length} Custom Room Collections</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <Link
              href={`/contact?service=${encodeURIComponent(project.displayTitle)}`}
              className="inline-flex items-center justify-center px-7 py-3.5 bg-terracotta hover:bg-terracotta/90 text-white text-xs uppercase tracking-widest font-semibold rounded-full shadow-subtle hover:shadow-elevated transition-all"
            >
              Start Similar Project
            </Link>
          </div>
        </div>

        {/* Project Cover Image */}
        <div className="relative h-[460px] sm:h-[580px] rounded-2xl overflow-hidden mt-10 shadow-elevated border border-borderCream">
          <Image
            src={project.coverImage}
            alt={project.displayTitle}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
        </div>
      </section>

      {/* Project Narrative & Context */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-borderCream shadow-subtle space-y-4">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            About the Project
          </h2>
          <p className="text-base text-mutedTaupe leading-relaxed font-light">
            {project.description}
          </p>
        </div>
      </section>

      {/* Actual Dynamic Room Collections for this specific project */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="border-t border-borderCream pt-12 mb-8">
          <span className="text-xs uppercase tracking-[0.25em] text-terracotta font-medium block mb-2">
            Dynamic Room Breakdown
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-charcoal">
            Custom Spaces in this Residence
          </h2>
          <p className="text-sm text-mutedTaupe mt-1 max-w-xl font-light">
            Each room was uniquely structured, custom-carpentered, and styled for this home.
          </p>
        </div>

        {rooms.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-borderCream">
            <p className="font-serif text-xl text-charcoal">
              Detailed room breakdown is being cataloged.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {rooms.map((room, roomIdx) => (
              <RoomSection
                key={room._id || room.slug || roomIdx}
                room={room}
                onImageClick={(imgIdx) => handleOpenRoomImage(roomIdx, imgIdx)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Fullscreen Lightbox */}
      <LightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={lightboxImages}
        currentIndex={currentImageIndex}
        onNavigate={(newIdx) => setCurrentImageIndex(newIdx)}
      />

      {/* CTA */}
      <ConsultationCta />
    </div>
  );
};

