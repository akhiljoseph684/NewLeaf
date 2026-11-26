'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  RefreshCw,
  Shield,
  Smartphone,
} from 'lucide-react';
import {
  isPushNotificationSupported,
  getNotificationPermission,
  getStoredPushPreference,
  getStoredDeviceToken,
  registerDeviceToken,
  unregisterDeviceToken,
  sendBackendTestNotification,
  displayForegroundNotification,
  setupForegroundNotificationListener,
} from '@/lib/pushNotifications';

export default function PushNotificationSettings() {
  const [supported, setSupported] = useState(true);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [appPreference, setAppPreference] = useState(false);
  const [deviceToken, setDeviceToken] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const refreshState = () => {
    if (typeof window === 'undefined') return;
    const isSupp = isPushNotificationSupported();
    setSupported(isSupp);
    if (!isSupp) {
      setBrowserPermission('unsupported');
      return;
    }

    const perm = getNotificationPermission();
    setBrowserPermission(perm);

    const pref = getStoredPushPreference();
    setAppPreference(pref);

    const token = getStoredDeviceToken();
    setDeviceToken(token);
    setIsRegistered(Boolean(token && pref));
  };

  useEffect(() => {
    refreshState();
    setupForegroundNotificationListener();
  }, []);

  const handleEnable = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await registerDeviceToken();
      if (res.success && res.token) {
        setDeviceToken(res.token);
        setIsRegistered(true);
        setAppPreference(true);
        setBrowserPermission(getNotificationPermission());
        setSuccess('Push notifications enabled and device token registered successfully with backend.');
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(res.error || 'Failed to enable push notifications.');
        refreshState();
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred while enabling push notifications.');
      refreshState();
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await unregisterDeviceToken();
      if (res.success) {
        setDeviceToken(null);
        setIsRegistered(false);
        setAppPreference(false);
        setSuccess('Device token deactivated on backend and notifications disabled.');
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(res.error || 'Failed to unregister device.');
      }
    } catch (err: any) {
      setError(err?.message || 'An error occurred while disabling notifications.');
    } finally {
      setLoading(false);
      refreshState();
    }
  };

  const handleSendTest = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') {
      setError('Browser notification permission is not granted.');
      return;
    }

    try {
      // Dispatches through backend notification pipeline (consolidated service)
      const res = await sendBackendTestNotification();
      // Also show local foreground notification
      displayForegroundNotification(
        'New Leaf Interiors — Test Alert',
        'This is a test notification verifying browser foreground messaging.',
        { actionUrl: '/settings' }
      );
      if (res.success) {
        setSuccess('Test notification dispatched via backend service and displayed.');
      } else {
        setSuccess('Foreground test alert displayed.');
      }
      setTimeout(() => setSuccess(null), 4000);
    } catch (e: any) {
      setError('Could not display test notification: ' + e?.message);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EAE3D2] p-5 sm:p-6 shadow-xs space-y-5 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#EAE3D2] gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1D3124]/10 text-[#1D3124] flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-sm text-[#1D3124]">
              Push Notifications & Device Registration
            </h2>
            <p className="text-[11px] text-[#8A7B6A]">
              Receive real-time push alerts on incoming customer enquiries, consultations, and bookings.
            </p>
          </div>
        </div>

        {/* Action Toggle Button */}
        {isRegistered ? (
          <button
            type="button"
            onClick={handleDisable}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 font-semibold transition-all self-start sm:self-auto disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BellOff className="w-3.5 h-3.5" />}
            <span>Disable Push Alerts</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleEnable}
            disabled={loading || browserPermission === 'denied'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D3124] text-white hover:bg-[#284231] font-semibold transition-all self-start sm:self-auto disabled:opacity-50 shadow-xs"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Bell className="w-3.5 h-3.5" />}
            <span>Enable Push Notifications</span>
          </button>
        )}
      </div>

      {/* Messages */}
      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 font-semibold flex items-start gap-2">
          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{error}</p>
            {browserPermission !== 'denied' && (
              <button
                type="button"
                onClick={handleEnable}
                disabled={loading}
                className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800 text-[11px] font-bold"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry Registration</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3 Status Indicators Grid (Task 6 requirement) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* 1. Browser Notification Permission */}
        <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2] space-y-1.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] block">
            1. Browser Permission
          </span>
          <div className="flex items-center gap-2">
            {browserPermission === 'granted' && (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold text-[#1D3124]">Granted</span>
              </>
            )}
            {browserPermission === 'denied' && (
              <>
                <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span className="font-bold text-red-700">Blocked / Denied</span>
              </>
            )}
            {browserPermission === 'default' && (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="font-bold text-amber-800">Not Prompted</span>
              </>
            )}
            {browserPermission === 'unsupported' && (
              <>
                <XCircle className="w-4 h-4 text-stone-500 shrink-0" />
                <span className="font-bold text-stone-600">Unsupported</span>
              </>
            )}
          </div>
          <p className="text-[10px] text-[#6B5E4F]">
            {browserPermission === 'granted' && 'Browser allows New Leaf to display notifications.'}
            {browserPermission === 'denied' && 'Permission denied. Allow notifications in browser site settings.'}
            {browserPermission === 'default' && 'Click Enable to trigger the browser prompt.'}
            {browserPermission === 'unsupported' && 'Current browser does not support push.'}
          </p>
        </div>

        {/* 2. Application Notification Preference */}
        <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2] space-y-1.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] block">
            2. App Preference
          </span>
          <div className="flex items-center gap-2">
            {appPreference ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold text-[#1D3124]">Enabled by Admin</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-stone-400" />
                <span className="font-bold text-stone-600">Disabled</span>
              </>
            )}
          </div>
          <p className="text-[10px] text-[#6B5E4F]">
            {appPreference ? 'Admin has enabled push notifications.' : 'Push alerts are currently disabled.'}
          </p>
        </div>

        {/* 3. Device Registration Status */}
        <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2] space-y-1.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] block">
            3. Server Device Registration
          </span>
          <div className="flex items-center gap-2">
            {isRegistered ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold text-emerald-800">Registered & Active</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4 text-stone-400 shrink-0" />
                <span className="font-bold text-stone-600">Not Registered</span>
              </>
            )}
          </div>
          <p className="text-[10px] text-[#6B5E4F]">
            {isRegistered ? 'Token registered via POST /register-device.' : 'Device is not registered on backend.'}
          </p>
        </div>
      </div>

      {/* Token Details & Test Actions */}
      {isRegistered && (
        <div className="pt-2 border-t border-[#EAE3D2] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px]">
          <div className="text-[#6B5E4F] truncate max-w-md">
            <span className="font-semibold text-[#2C241D]">Active Token: </span>
            <code className="bg-stone-100 px-1.5 py-0.5 rounded text-[10px] text-stone-700 font-mono">
              {deviceToken ? `${deviceToken.substring(0, 24)}...${deviceToken.substring(deviceToken.length - 8)}` : 'Active'}
            </code>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSendTest}
              className="px-3 py-1.5 rounded-lg border border-[#D5C9B3] hover:bg-[#FAF8F5] font-semibold text-[#1D3124] transition-colors"
            >
              Send Test Notification
            </button>
            <button
              type="button"
              onClick={handleEnable}
              disabled={loading}
              title="Refresh device token registration"
              className="p-1.5 rounded-lg border border-[#D5C9B3] hover:bg-[#FAF8F5] text-[#8A7B6A] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      )}

      {/* Browser Denial Assistance */}
      {browserPermission === 'denied' && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span>How to unblock browser notification permission:</span>
          </p>
          <p className="text-amber-800">
            1. Click the site settings icon (padlock/tune symbol) on the left of your browser address bar.
          </p>
          <p className="text-amber-800">
            2. Toggle <strong>Notifications</strong> to <strong>Allow</strong>.
          </p>
          <p className="text-amber-800">
            3. Reload this page and click &quot;Enable Push Notifications&quot; again.
          </p>
        </div>
      )}
    </div>
  );
}
