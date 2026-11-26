import React from "react";
import { Hero } from "@/components/home/Hero";
import { BusinessIntro } from "@/components/home/BusinessIntro";
import { AboutPreview } from "@/components/home/AboutPreview";
import { FeaturedServices } from "@/components/home/FeaturedServices";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { HomeTransformations } from "@/components/home/HomeTransformations";
import { DesignApproach } from "@/components/home/DesignApproach";
import { RoomGalleryPreview } from "@/components/home/RoomGalleryPreview";
import { ConsultationCta } from "@/components/home/ConsultationCta";
import { GoogleReviewsSection } from "@/components/home/GoogleReviewsSection";
import { SpacesInMotion } from "@/components/home/SpacesInMotion";
import {
  fetchFeaturedProjects,
  fetchServices,
  fetchRoomTypes,
  fetchReels,
  fetchGoogleReviews,
  fetchComparisons,
} from "@/services/api";
import {
  Project,
  Service,
  RoomType,
  Reel,
  GooglePlacesData,
  Comparison,
} from "@/types";

export const revalidate = 60;

export default async function HomePage() {
  let projects: Project[] = [];
  let projectsError: string | null = null;

  let services: Service[] = [];
  let servicesError: string | null = null;

  let roomTypes: RoomType[] = [];
  let roomTypesError: string | null = null;

  let reels: Reel[] = [];
  let googleReviewsData: GooglePlacesData | undefined = undefined;
  let comparisons: Comparison[] = [];

  // Fetch sections independently with individual error boundaries
  try {
    projects = await fetchFeaturedProjects();
  } catch {
    projectsError = "Unable to load featured projects at this time.";
  }

  try {
    services = await fetchServices();
  } catch {
    servicesError = "Unable to load interior services at this time.";
  }

  try {
    roomTypes = await fetchRoomTypes();
  } catch {
    roomTypesError = "Unable to load room collections at this time.";
  }

  try {
    reels = await fetchReels();
  } catch {
    reels = [];
  }

  try {
    comparisons = await fetchComparisons();
  } catch {
    comparisons = [];
  }

  try {
    googleReviewsData = await fetchGoogleReviews();
  } catch {
    googleReviewsData = undefined;
  }

  return (
    <>
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Business Introduction */}
      <BusinessIntro />

      {/* 3. About New Leaf Interiors */}
      <AboutPreview />

      {/* 4. Featured Services */}
      {servicesError ? (
        <section className="py-16 bg-cream/30 text-center border-t border-borderCream">
          <p className="text-sm text-mutedTaupe">{servicesError}</p>
        </section>
      ) : services.length > 0 ? (
        <FeaturedServices services={services} />
      ) : (
        <section className="py-16 bg-cream/30 text-center border-t border-borderCream">
          <p className="text-sm text-mutedTaupe">
            Our interior design service offerings are currently being updated.
          </p>
        </section>
      )}

      {/* 5. Featured Projects */}
      {projectsError ? (
        <section className="py-16 bg-warmIvory text-center">
          <p className="text-sm text-mutedTaupe">{projectsError}</p>
        </section>
      ) : projects.length > 0 ? (
        <FeaturedProjects projects={projects} />
      ) : (
        <section className="py-16 bg-warmIvory text-center">
          <p className="text-sm text-mutedTaupe">
            New residential portfolios are currently being photographed.
          </p>
        </section>
      )}

      {/* 6. Before & After Transformations (Single-item horizontal showcase) */}
      <HomeTransformations transformations={comparisons} />

      {/* 7. Spaces in Motion — Vertical Reels */}
      <SpacesInMotion reels={reels} />

      {/* 8. Our Design Approach */}
      <DesignApproach />

      {/* 9. Room Gallery Preview */}
      {roomTypesError ? (
        <section className="py-16 bg-warmIvory text-center border-t border-borderCream">
          <p className="text-sm text-mutedTaupe">{roomTypesError}</p>
        </section>
      ) : roomTypes.length > 0 ? (
        <RoomGalleryPreview roomTypes={roomTypes} />
      ) : null}

      {/* 10. Verified Google Reviews */}
      <GoogleReviewsSection data={googleReviewsData} />

      {/* 11. Contact and Consultation CTA */}
      <ConsultationCta />
    </>
  );
}
