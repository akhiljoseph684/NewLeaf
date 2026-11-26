'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import TopNav from '@/components/layout/TopNav';
import InAppNotificationToast from '@/components/notifications/InAppNotificationToast';
import { Loader2 } from 'lucide-react';
import { setupForegroundNotificationListener } from '@/lib/pushNotifications';

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, authState, retry } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Redirect unauthenticated or session expired users
  useEffect(() => {
    if (!loading && (authState === 'UNAUTHENTICATED' || authState === 'SESSION_EXPIRED')) {
      router.replace('/login');
    }
  }, [authState, loading, router]);

  // Initialize foreground notification listener and real-time sync for authenticated admins
  useEffect(() => {
    if (authState === 'AUTHENTICATED') {
      setupForegroundNotificationListener();
    }
  }, [authState]);

  // UI for various error states
  const renderError = () => {
    let title = '';
    let message = '';
    let showRetry = false;
    let showSignIn = false;

    if (authState === 'NETWORK_ERROR') {
      title = 'Unable to Connect';
      message = "We couldn't connect to the authentication server. Please check your internet connection or try again.";
      showRetry = true;
    } else if (authState === 'SERVER_ERROR') {
      title = 'Server Temporarily Unavailable';
      message = "The server could not complete your authentication request. Please try again shortly.";
      showRetry = true;
    } else if (authState === 'SESSION_EXPIRED') {
      title = 'Session Expired';
      message = 'Your session has expired. Please sign in again.';
      showSignIn = true;
    } else if (authState === 'UNAUTHENTICATED') {
      title = 'Authentication Required';
      message = 'Please sign in with administrative credentials to access the portal.';
      showSignIn = true;
    } else {
      return null;
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F5EF] p-4 text-center">
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#1D3124] mb-2">{title}</h2>
        <p className="text-xs sm:text-sm text-[#4E4438] mb-6 max-w-md leading-relaxed">{message}</p>
        <div className="flex items-center gap-3">
          {showRetry && (
            <button
              onClick={retry}
              className="px-5 py-2.5 bg-[#1D3124] text-white text-xs font-semibold rounded-xl hover:bg-[#284231] shadow transition-all"
            >
              Retry Connection
            </button>
          )}
          {showSignIn && (
            <button
              onClick={() => router.replace('/login')}
              className="px-5 py-2.5 bg-[#1D3124] text-white text-xs font-semibold rounded-xl hover:bg-[#284231] shadow transition-all"
            >
              Sign In to Portal
            </button>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5EF]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#1D3124]" />
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8A7B6A]">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  if (authState !== 'AUTHENTICATED') {
    return renderError();
  }

  // Authenticated UI
  return (
    <div className="flex min-h-screen bg-[#F8F5EF]">
      <InAppNotificationToast />
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
