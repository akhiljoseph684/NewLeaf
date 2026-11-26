'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import {
  FolderKanban,
  Mail,
  Wrench,
  Boxes,
  Eye,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

export default function OverviewPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/admin/dashboard/stats');
        if (res.data?.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#1D3124]" />
      </div>
    );
  }

  const counts = data?.counts || {};

  const statCards = [
    {
      title: 'Total Projects',
      value: counts.projects ?? 0,
      sub: `${counts.publishedProjects ?? 0} published (${counts.featuredProjects ?? 0} featured)`,
      icon: FolderKanban,
      href: '/projects',
    },
    {
      title: 'Customer Enquiries',
      value: counts.enquiries ?? 0,
      sub: `${counts.newEnquiries ?? 0} pending response`,
      icon: Mail,
      href: '/enquiries',
      highlight: (counts.newEnquiries ?? 0) > 0,
    },
    {
      title: 'Active Services',
      value: counts.services ?? 0,
      sub: 'All services mapped to rooms',
      icon: Wrench,
      href: '/services',
    },
    {
      title: 'Room Categories',
      value: counts.roomTypes ?? 0,
      sub: `${counts.rooms ?? 0} total room shoots`,
      icon: Boxes,
      href: '/room-types',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-serif font-bold text-[#1D3124]">
          Dashboard Overview
        </h1>
        <p className="text-sm text-[#6B5E4F] mt-1">
          Real-time summary of New Leaf Interiors website content, projects, and enquiries.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              href={c.href}
              className={`p-6 rounded-2xl bg-white border transition-all duration-200 hover:shadow-md block ${
                c.highlight ? 'border-amber-300 ring-2 ring-amber-100' : 'border-[#EAE3D2]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold tracking-wider text-[#8A7B6A]">
                  {c.title}
                </span>
                <div className="w-9 h-9 rounded-xl bg-[#F8F5EF] text-[#1D3124] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-serif text-[#1D3124]">{c.value}</span>
              </div>
              <p className="mt-1 text-xs text-[#6B5E4F]">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Two Column Grid: Recent Projects & Recent Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Projects */}
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D2]">
            <h2 className="text-lg font-serif font-bold text-[#1D3124]">Recent Projects</h2>
            <Link
              href="/projects"
              className="text-xs font-semibold text-[#1D3124] hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#F0EAE1]">
            {data?.recentProjects?.length > 0 ? (
              data.recentProjects.map((p: any) => (
                <div key={p._id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2C241D] truncate">
                      {p.showOwnerName ? `${p.ownerName} Residence` : `${p.propertyType} - ${p.location}`}
                    </p>
                    <p className="text-xs text-[#8A7B6A]">
                      {p.location} • {formatDate(p.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                      p.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#8A7B6A] py-6 text-center">No projects registered yet.</p>
            )}
          </div>
        </div>

        {/* Recent Enquiries */}
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D2]">
            <h2 className="text-lg font-serif font-bold text-[#1D3124]">Latest Enquiries</h2>
            <Link
              href="/enquiries"
              className="text-xs font-semibold text-[#1D3124] hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#F0EAE1]">
            {data?.recentEnquiries?.length > 0 ? (
              data.recentEnquiries.map((e: any) => (
                <div key={e._id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#2C241D] truncate">{e.name}</span>
                      <span className="text-[10px] text-[#8A7B6A] font-mono">({e.referenceNumber})</span>
                    </div>
                    <p className="text-xs text-[#8A7B6A] truncate">
                      {e.projectLocation} • {e.phone}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                      e.status === 'new'
                        ? 'bg-amber-100 text-amber-800'
                        : e.status === 'contacted'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {e.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#8A7B6A] py-6 text-center">No customer enquiries received yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
