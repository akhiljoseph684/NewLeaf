'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, X, ExternalLink } from 'lucide-react';
import { onInAppNotification, InAppNotificationItem } from '@/lib/pushNotifications';

export default function InAppNotificationToast() {
  const [notifications, setNotifications] = useState<InAppNotificationItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onInAppNotification((item) => {
      setNotifications((prev) => [item, ...prev].slice(0, 3)); // show at most 3 stacked

      // Auto-dismiss after 8 seconds
      setTimeout(() => {
        setNotifications((current) => current.filter((n) => n.id !== item.id));
      }, 8000);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleDismiss = (id: string) => {
    setNotifications((current) => current.filter((n) => n.id !== id));
  };

  const handleAction = (item: InAppNotificationItem) => {
    handleDismiss(item.id);
    const targetUrl = item.actionUrl || '/enquiries';
    router.push(targetUrl);
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className="pointer-events-auto bg-white rounded-2xl border border-[#D5C9B3] shadow-xl p-4 flex flex-col gap-2.5 transition-all transform animate-in fade-in slide-in-from-top-4 duration-300"
          role="alert"
          aria-live="assertive"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#1D3124] text-[#E7DEC8] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4 animate-bounce" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-xs text-[#1D3124] leading-tight">
                  {notif.title}
                </h4>
                <span className="text-[10px] text-[#8A7B6A]">Just now</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDismiss(notif.id)}
              className="text-[#8A7B6A] hover:text-[#1D3124] p-1 rounded-lg transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-[#4E4438] leading-relaxed pl-1">
            {notif.body}
          </p>

          <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#EAE3D2]">
            <button
              type="button"
              onClick={() => handleAction(notif)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1D3124] hover:bg-[#284231] text-white text-[11px] font-semibold transition-all shadow-xs"
            >
              <span>View Enquiry</span>
              <ExternalLink className="w-3 h-3 text-[#E7DEC8]" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
