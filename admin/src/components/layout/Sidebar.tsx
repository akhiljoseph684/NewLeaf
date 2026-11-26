"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  Boxes,
  Image as ImageIcon,
  SplitSquareVertical,
  Video,
  Mail,
  MessageSquareQuote,
  Star,
  FolderOpen,
  Settings,
  Users,
  X,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const navItems = [
  { name: "Overview", href: "/overview", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Services", href: "/services", icon: Wrench },
  { name: "Room Types", href: "/room-types", icon: Boxes },
  { name: "Gallery", href: "/gallery", icon: ImageIcon },
  { name: "Before & After", href: "/comparisons", icon: SplitSquareVertical },
  { name: "Reels", href: "/reels", icon: Video },
  { name: "Enquiries", href: "/enquiries", icon: Mail },
  { name: "Google Reviews", href: "/reviews", icon: Star },
  { name: "Website Settings", href: "/settings", icon: Settings },
  { name: "Admin Users", href: "/users", icon: Users, superAdminOnly: true },
];

export default function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-[#1D3124] text-[#F8F5EF] flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 border-r border-[#2A4332]",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-[#2A4332]">
          <Link href="/overview" className="flex items-center gap-3">
            <div className="relative w-12 h-12 shrink-0">
              <Image
                src="/images/logo.png"
                alt="New Leaf Interiors Logo"
                fill
                priority
                className="object-contain"
                sizes="56px"
              />
            </div>
            <div>
              <span className="font-serif text-lg font-bold tracking-tight text-[#E7DEC8] block leading-tight">
                New Leaf
              </span>
              <span className="text-[10px] tracking-widest text-[#B5A992] uppercase block font-semibold">
                Interior Admin
              </span>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 rounded-lg text-[#B5A992] hover:text-white hover:bg-[#2A4332]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5 custom-scrollbar">
          <div className="px-3 pb-2 text-[10px] uppercase font-bold tracking-wider text-[#8FA393]">
            Website Modules
          </div>

          {navItems.map((item) => {
            if (item.superAdminOnly && user?.role !== "SUPER_ADMIN") {
              return null;
            }

            const active =
              pathname === item.href ||
              (item.href !== "/overview" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  active
                    ? "bg-[#E7DEC8] text-[#1D3124] shadow font-semibold"
                    : "text-[#D1C7B7] hover:bg-[#253D2D] hover:text-white",
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-4 h-4 transition-transform group-hover:scale-110",
                      active ? "text-[#1D3124]" : "text-[#A3B8A7]",
                    )}
                  />
                  <span>{item.name}</span>
                </div>
                {active && <ChevronRight className="w-4 h-4 text-[#1D3124]" />}
              </Link>
            );
          })}
        </div>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-[#2A4332] bg-[#16271D]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#E7DEC8]/20 border border-[#E7DEC8]/30 flex items-center justify-center font-bold text-sm text-[#E7DEC8]">
                {user?.username?.[0]?.toUpperCase() || "A"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#F8F5EF] truncate">
                  {user?.username || "Administrator"}
                </p>
                <span className="inline-block text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#2A4332] text-[#A3B8A7]">
                  {user?.role || "EDITOR"}
                </span>
              </div>
            </div>

            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-2 rounded-lg text-[#A3B8A7] hover:text-red-400 hover:bg-[#2A4332] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
