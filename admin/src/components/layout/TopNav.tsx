'use client';

import React from 'react';
import Link from 'next/link';
import { Menu, ExternalLink, ShieldCheck, Bell } from 'lucide-react';
import { useAuth } from '@/lib/auth';

interface TopNavProps {
  onMenuClick: () => void;
}

export default function TopNav({ onMenuClick }: TopNavProps) {
  const { user } = useAuth();

  return (
    <header className="h-20 bg-white border-b border-[#EAE3D2] px-6 lg:px-10 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-[#6B5E4F] hover:bg-[#F8F5EF]"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="hidden sm:block">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1D3124]" />
            <span className="text-xs font-semibold tracking-wide uppercase text-[#8A7B6A]">
              New Leaf Content Engine
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <a
          href="https://newleaf-interior.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5C9B3] text-xs font-medium text-[#4E4438] hover:bg-[#F8F5EF] transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#8A7B6A]" />
        </a>

        <div className="h-6 w-px bg-[#EAE3D2]" />

        <Link
          href="/settings"
          title="Notification Settings"
          className="p-2 rounded-lg text-[#6B5E4F] hover:bg-[#F8F5EF] hover:text-[#1D3124] transition-colors relative"
        >
          <Bell className="w-4 h-4" />
        </Link>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#1D3124] text-[#E7DEC8] flex items-center justify-center font-bold text-xs">
            {user?.username?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="hidden md:block text-left">
            <span className="block text-xs font-bold text-[#2C241D] leading-none">
              {user?.username}
            </span>
            <span className="text-[10px] text-[#8A7B6A] leading-tight capitalize">
              {user?.role?.toLowerCase().replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
