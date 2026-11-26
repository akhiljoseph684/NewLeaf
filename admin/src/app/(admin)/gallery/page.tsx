'use client';

import React from 'react';
import Link from 'next/link';
import { Image as ImageIcon, ArrowRight, ExternalLink } from 'lucide-react';

export default function GalleryManagementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-[#1D3124]">Gallery Management</h1>
        <p className="text-xs text-[#6B5E4F] mt-0.5">
          Organize categorized room photographs, curation tags, and public showcases.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8A7B6A] block mb-1">
              Photographs by Project
            </span>
            <h2 className="font-serif font-bold text-lg text-[#1D3124]">
              Manage Room Shoots in Projects
            </h2>
            <p className="text-xs text-[#4E4438] mt-2 leading-relaxed">
              Every project contains authentic photographs mapped to specific room types (Living Rooms, Modular Kitchens, Wardrobes). Upload and curate photographs directly within each project.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] w-fit shadow"
          >
            <span>Open Projects & Room Shoots</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8A7B6A] block mb-1">
              Room Categories
            </span>
            <h2 className="font-serif font-bold text-lg text-[#1D3124]">
              Manage Room Types
            </h2>
            <p className="text-xs text-[#4E4438] mt-2 leading-relaxed">
              Configure room spaces, category cover images, descriptions, and sort orders displayed across the public gallery sections.
            </p>
          </div>
          <Link
            href="/room-types"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#1D3124] text-[#1D3124] text-xs font-semibold hover:bg-[#F8F5EF] w-fit shadow-xs"
          >
            <span>Configure Room Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
