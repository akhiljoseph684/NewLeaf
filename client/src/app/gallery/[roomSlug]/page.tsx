import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { fetchGalleryByRoomSlug } from '@/services/api';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { ConsultationCta } from '@/components/home/ConsultationCta';

interface GalleryRoomPageProps {
  params: {
    roomSlug: string;
  };
  searchParams?: {
    page?: string;
  };
}

export async function generateMetadata({
  params,
}: GalleryRoomPageProps): Promise<Metadata> {
  try {
    const data = await fetchGalleryByRoomSlug(params.roomSlug, 1, 1);
    if (!data || !data.roomType) {
      return { title: 'Room Gallery | New Leaf Interiors' };
    }
    return {
      title: `${data.roomType.name} Gallery | New Leaf Interiors Kochi`,
      description: data.roomType.description,
      openGraph: {
        title: `${data.roomType.name} Portfolio - Kochi Interiors`,
        description: data.roomType.description,
        images: [{ url: data.roomType.coverImage }],
      },
    };
  } catch {
    return { title: 'Room Gallery | New Leaf Interiors' };
  }
}

export const revalidate = 60;

export default async function GalleryRoomPage({
  params,
  searchParams,
}: GalleryRoomPageProps) {
  const currentPage = parseInt(searchParams?.page || '1', 10);
  let galleryData;

  try {
    galleryData = await fetchGalleryByRoomSlug(params.roomSlug, currentPage, 18);
  } catch (err) {
    console.error(`Error loading gallery for ${params.roomSlug}:`, err);
  }

  if (!galleryData || !galleryData.roomType) {
    notFound();
  }

  const { roomType, images, pagination, relatedCategories } = galleryData;

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      {/* Return to Galleries Landing */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <Link
          href="/gallery"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mutedTaupe hover:text-charcoal transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Room Categories</span>
        </Link>
      </div>

      {/* Hero Category Heading */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <SectionHeading
          badge="Room Gallery"
          title={`${roomType.name} Designs`}
          subtitle={
            roomType.description ||
            `Curated ${roomType.name} collections from completed residential projects across Kochi, Kerala.`
          }
        />

        {/* Gallery Grid with Lightbox */}
        <div className="mt-10">
          <GalleryGrid images={images} roomTypeName={roomType.name} />
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-14 flex items-center justify-center gap-2">
            {Array.from({ length: pagination.totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <Link
                  key={pageNum}
                  href={`/gallery/${params.roomSlug}?page=${pageNum}`}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                    pagination.page === pageNum
                      ? 'bg-charcoal text-white shadow-sm'
                      : 'bg-white text-charcoal hover:bg-cream border border-borderCream'
                  }`}
                >
                  {pageNum}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Related Room Categories */}
      {relatedCategories && relatedCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 border-t border-borderCream pt-16">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-serif text-2xl font-medium text-charcoal">
              Explore Other Spaces
            </h3>
            <Link
              href="/gallery"
              className="text-xs uppercase tracking-wider font-semibold text-terracotta hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {relatedCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/gallery/${cat.slug}`}
                className="group bg-white rounded-xl overflow-hidden border border-borderCream shadow-subtle hover:shadow-elevated transition-all block text-center"
              >
                <div className="relative h-28 w-full overflow-hidden bg-cream">
                  {cat.coverImage ? (
                    <Image
                      src={cat.coverImage}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 16vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-charcoal/20 group-hover:bg-charcoal/40 transition-colors" />
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-medium text-charcoal group-hover:text-terracotta transition-colors truncate">
                    {cat.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Consultation CTA */}
      <ConsultationCta />
    </div>
  );
}

