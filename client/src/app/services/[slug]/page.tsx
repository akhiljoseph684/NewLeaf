import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, MapPin, PackageCheck } from 'lucide-react';
import { fetchServiceProjects, fetchServiceBySlug } from '@/services/api';
import { ServicePortfolioGallery } from '@/components/services/ServicePortfolioGallery';
import { ConsultationCta } from '@/components/home/ConsultationCta';
import { SectionHeading } from '@/components/shared/SectionHeading';

interface ServiceDetailPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  try {
    const service = await fetchServiceBySlug(params.slug);
    if (!service) return { title: 'Service Details | New Leaf Interiors' };

    return {
      title: `${service.name} in Kochi | New Leaf Interiors`,
      description: service.description,
      openGraph: {
        title: `${service.name} | New Leaf Interiors Kochi`,
        description: service.description,
        images: service.coverImage ? [{ url: service.coverImage }] : [],
      },
    };
  } catch {
    return { title: 'Service Details | New Leaf Interiors' };
  }
}

export const revalidate = 60;

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  let data;
  try {
    data = await fetchServiceProjects(params.slug);
  } catch (err) {
    console.error(`Failed to load service portfolio for ${params.slug}:`, err);
  }

  if (!data || !data.service) {
    notFound();
  }

  const { service, projects, photographs } = data;
  const features = service.content?.features || [];
  const deliverables = service.content?.deliverables || [];
  const overview = service.content?.overview || service.description;

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      {/* Service Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-block px-3.5 py-1 rounded-full bg-cream text-terracotta text-xs uppercase tracking-widest font-semibold border border-borderCream">
              Interior Service
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-charcoal tracking-tight leading-[1.15]">
              {service.name}
            </h1>

            <p className="text-base sm:text-lg text-mutedTaupe leading-relaxed font-light">
              {service.description}
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                href={`/contact?service=${encodeURIComponent(service.name)}`}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-terracotta hover:bg-terracotta/90 text-white text-xs uppercase tracking-widest font-semibold rounded-full shadow-subtle hover:shadow-elevated transition-all"
              >
                <span>Request {service.name} Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-[420px] sm:h-[480px] rounded-2xl overflow-hidden shadow-elevated border border-borderCream bg-cream">
              {service.coverImage ? (
                <Image
                  src={service.coverImage}
                  alt={service.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Service Overview, Features & Deliverables */}
      {(overview || features.length > 0 || deliverables.length > 0) && (
        <section className="py-20 bg-cream/40 border-y border-borderCream mb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5 space-y-4">
                <span className="text-xs uppercase tracking-[0.2em] text-terracotta font-medium">
                  Detailed Scope
                </span>
                <h2 className="font-serif text-3xl font-medium text-charcoal">
                  Our Engineering & Design Approach
                </h2>
                <p className="text-sm sm:text-base text-mutedTaupe leading-relaxed font-light">
                  {overview}
                </p>
              </div>

              <div className="lg:col-span-7 space-y-8">
                {/* Features List */}
                {features.length > 0 && (
                  <div>
                    <h3 className="font-serif text-xl font-medium text-charcoal mb-4">
                      Key Specifications & Inclusions
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {features.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-4 bg-warmIvory rounded-xl border border-borderCream"
                        >
                          <CheckCircle2 className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
                          <span className="text-sm text-charcoal/90">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Deliverables List */}
                {deliverables.length > 0 && (
                  <div className="pt-6 border-t border-borderCream/80">
                    <h3 className="font-serif text-xl font-medium text-charcoal mb-4 flex items-center gap-2">
                      <PackageCheck className="w-5 h-5 text-emerald-700" />
                      <span>Tangible Handover Deliverables</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {deliverables.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-4 bg-warmIvory rounded-xl border border-borderCream"
                        >
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-sm text-charcoal/90">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Automatic Service Portfolio Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <SectionHeading
          badge="Live Portfolio"
          title={`${service.name} Gallery`}
          subtitle={`Aggregated real photographs of completed ${service.name} collections from our published Kochi projects.`}
        />

        {photographs && photographs.length > 0 ? (
          <ServicePortfolioGallery
            photographs={photographs}
            serviceName={service.name}
          />
        ) : (
          <div className="py-16 text-center bg-white/60 rounded-2xl border border-dashed border-borderCream p-8">
            <p className="text-sm text-mutedTaupe">
              No photographs currently aggregated for this service offering.
            </p>
          </div>
        )}
      </section>

      {/* Projects featuring this Service */}
      {projects && projects.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24 border-t border-borderCream pt-20">
          <SectionHeading
            badge="Executed Homes"
            title={`Completed Projects Featuring ${service.name}`}
            subtitle="Homes where this exact interior space was executed by New Leaf Interiors."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
            {projects.map((proj) => (
              <Link
                key={proj._id || proj.slug}
                href={`/projects/${proj.slug}`}
                className="group bg-white rounded-2xl overflow-hidden border border-borderCream shadow-subtle hover:shadow-elevated transition-all flex flex-col"
              >
                <div className="relative h-64 w-full overflow-hidden bg-cream">
                  {proj.coverImage && (
                    <Image
                      src={proj.coverImage}
                      alt={proj.displayTitle}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h4 className="font-serif text-xl font-medium">
                      {proj.displayTitle}
                    </h4>
                    <div className="flex items-center gap-1.5 text-xs text-cream/90 mt-1 font-light">
                      <MapPin className="w-3.5 h-3.5 text-terracotta" />
                      <span>{proj.location}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-charcoal group-hover:text-terracotta transition-colors">
                  <span>View Project Details</span>
                  <ArrowRight className="w-4 h-4" />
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
