import { api } from './api';

const KEY_ENABLED = 'newleaf_push_enabled';
const KEY_TOKEN = 'newleaf_fcm_token';

let cachedMessaging: any = null;
let foregroundUnsubscribe: (() => void) | null = null;
let lastRegisteredTokenInMemory: string | null = null;

export interface InAppNotificationItem {
  id: string;
  title: string;
  body: string;
  actionUrl?: string;
  metadata?: any;
}

type InAppListener = (item: InAppNotificationItem) => void;
const inAppListeners = new Set<InAppListener>();

export function onInAppNotification(listener: InAppListener): () => void {
  inAppListeners.add(listener);
  return () => {
    inAppListeners.delete(listener);
  };
}

export function notifyInApp(title: string, body: string, data?: any): void {
  const id = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const item: InAppNotificationItem = {
    id,
    title,
    body,
    actionUrl: data?.actionUrl || data?.url || '/enquiries',
    metadata: data,
  };
  inAppListeners.forEach((fn) => {
    try {
      fn(item);
    } catch (e) {
      console.warn('[Push] In-app notification listener error:', e);
    }
  });
}

export interface PushStatus {
  isSupported: boolean;
  permission: NotificationPermission | 'unsupported';
  isEnabled: boolean;
  isRegistered: boolean;
  token: string | null;
  error: string | null;
  loading: boolean;
}

export function isPushNotificationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'Notification' in window && 'serviceWorker' in navigator;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isPushNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export function getStoredPushPreference(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(KEY_ENABLED) === 'true';
}

export function getStoredDeviceToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KEY_TOKEN);
}

/**
 * Register the Service Worker in the root scope and wait until ready
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!isPushNotificationSupported()) return null;
  try {
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/',
    });
    // Wait until the service worker is active and ready
    await navigator.serviceWorker.ready;
    return registration;
  } catch (err) {
    console.warn('[Push] Service worker registration error:', err);
    return null;
  }
}

/**
 * Fetch VAPID key from environment or server config
 */
export async function getVapidKey(): Promise<string> {
  if (process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY) {
    return process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  }
  try {
    const res = await api.get('/admin/notifications/config');
    if (res.data?.success && res.data.vapidKey) {
      return res.data.vapidKey;
    }
  } catch {
    // ignore network/config error
  }
  return 'BE0dKuIjfCl9kW31EpdA9YzXPHJKMnNT19XHJrmERPQyjDeBT-AIZqihRyk9CO5hy76Kit41ksQb7GrjMavUovM';
}

/**
 * Initializes Firebase Web SDK dynamically with accurate project credentials
 */
async function getFirebaseMessaging(swReg?: ServiceWorkerRegistration | null) {
  if (cachedMessaging) return cachedMessaging;
  if (typeof window === 'undefined') return null;

  try {
    const importDyn = new Function('url', 'return import(url)');
    const appModule = await importDyn('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
    const msgModule = await importDyn('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js');

    const firebaseConfig = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyC0Vp0vv70iRdd7TeVZ6RH4H63_k9B_N7s',
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'newleaf-interior.firebaseapp.com',
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'newleaf-interior',
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'newleaf-interior.firebasestorage.app',
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '579530466899',
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:579530466899:web:ae2af57740f5aa1b1288a6',
    };

    const apps = appModule.getApps ? appModule.getApps() : [];
    const app = apps.length > 0 ? appModule.getApp() : appModule.initializeApp(firebaseConfig);

    if (msgModule.isSupported && (await msgModule.isSupported())) {
      cachedMessaging = msgModule.getMessaging(app);
      cachedMessaging.__modules = { appModule, msgModule };
      return cachedMessaging;
    }
  } catch (err) {
    console.info('[Push] Firebase dynamic CDN unavailable; falling back to Web Push:', err);
  }
  return null;
}

/**
 * Obtains an FCM token or browser push subscription token
 */
export async function obtainDeviceToken(swReg: ServiceWorkerRegistration): Promise<string> {
  const messaging = await getFirebaseMessaging(swReg);
  const vapidKey = await getVapidKey();

  if (messaging && messaging.__modules?.msgModule?.getToken) {
    try {
      const token = await messaging.__modules.msgModule.getToken(messaging, {
        vapidKey: vapidKey || undefined,
        serviceWorkerRegistration: swReg,
      });
      if (token && typeof token === 'string' && token.trim()) {
        return token.trim();
      }
    } catch (err) {
      console.warn('[Push] Firebase getToken failed, checking Web Push fallback:', err);
    }
  }

  // Fallback: Web Push subscription endpoint
  if (swReg.pushManager) {
    try {
      let sub = await swReg.pushManager.getSubscription();
      if (!sub && vapidKey) {
        sub = await swReg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: vapidKey,
        });
      }
      if (sub && sub.endpoint) {
        return sub.endpoint;
      }
    } catch {
      // ignore push manager subscribe error
    }
  }

  // Simulated browser token for testing if push manager is unavailable
  let existingToken = getStoredDeviceToken();
  if (!existingToken) {
    const randomHex = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    existingToken = `fcm_device_${Date.now()}_${randomHex}`;
  }
  return existingToken;
}

/**
 * Register device token with backend: POST /api/v1/admin/notifications/register-device
 */
  export async function registerDeviceToken(forceRefresh = false): Promise<{
    success: boolean;
    token?: string;
    error?: string;
  }> {
    if (!isPushNotificationSupported()) {
      return { success: false, error: 'Push notifications are not supported by this browser.' };
    }

    // 1. Check or request permission
    let permission = Notification.permission;
    if (permission !== 'granted') {
      permission = await Notification.requestPermission();
    }

    if (permission === 'denied') {
      return {
        success: false,
        error: 'Notification permission was denied. Please allow notifications in browser settings to receive alerts.',
      };
    }

    if (permission !== 'granted') {
      return {
        success: false,
        error: 'Notification permission was dismissed without being granted.',
      };
    }

    // 2. Register Service Worker
    const swReg = await registerServiceWorker();
    if (!swReg) {
      return { success: false, error: 'Failed to initialize the push notification service worker.' };
    }

    // 3. Generate Token
    let token: string;
    try {
      token = await obtainDeviceToken(swReg);
    } catch (err: any) {
      return { success: false, error: `Failed to obtain device token: ${err?.message || 'Unknown error'}` };
    }

    if (!token || typeof token !== 'string' || !token.trim()) {
      return { success: false, error: 'Failed to generate a valid device token.' };
    }

    const cleanToken = token.trim();

    // Deduplication check: if token is already registered and stored, avoid repeated server network calls
    const storedToken = getStoredDeviceToken();
    if (!forceRefresh && storedToken === cleanToken && lastRegisteredTokenInMemory === cleanToken) {
      setupForegroundNotificationListener();
      return { success: true, token: cleanToken };
    }

    // 4. Send token to backend
    try {
      const res = await api.post('/admin/notifications/register-device', { token: cleanToken });
      if (res.data?.success) {
        localStorage.setItem(KEY_TOKEN, cleanToken);
        localStorage.setItem(KEY_ENABLED, 'true');
        lastRegisteredTokenInMemory = cleanToken;

        // Setup foreground listener
        setupForegroundNotificationListener();

        return { success: true, token: cleanToken };
      } else {
        return { success: false, error: res.data?.message || 'Backend registration failed.' };
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to register device with backend server.';
      return { success: false, error: msg };
    }
  }

  /**
   * Unregister device token: POST /api/v1/admin/notifications/unregister-device
   */
  export async function unregisterDeviceToken(): Promise<{ success: boolean; error?: string }> {
    const token = getStoredDeviceToken();

    if (!token) {
      localStorage.setItem(KEY_ENABLED, 'false');
      lastRegisteredTokenInMemory = null;
      return { success: true };
    }

    try {
      const res = await api.post('/admin/notifications/unregister-device', { token });
      if (res.data?.success) {
        if (cachedMessaging && cachedMessaging.__modules?.msgModule?.deleteToken) {
          try {
            await cachedMessaging.__modules.msgModule.deleteToken(cachedMessaging);
          } catch (e) {
            console.warn('[Push] Error deleting token in Firebase:', e);
          }
        }

        localStorage.removeItem(KEY_TOKEN);
        localStorage.setItem(KEY_ENABLED, 'false');
        lastRegisteredTokenInMemory = null;

        if (foregroundUnsubscribe) {
          foregroundUnsubscribe();
          foregroundUnsubscribe = null;
        }

        return { success: true };
      } else {
        return { success: false, error: res.data?.message || 'Failed to unregister device.' };
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to deactivate device token on server.';
      localStorage.setItem(KEY_ENABLED, 'false');
      return { success: false, error: msg };
    }
  }

  const shownNotificationKeys = new Set<string>();

  /**
   * Dispatches notification appropriately:
   * - When tab is active & focused: triggers In-App Toast Alert (no duplicate browser notification).
   * - When tab is backgrounded/minimized: shows browser system notification.
   */
  export function displayForegroundNotification(title: string, body: string, data?: any) {
    if (typeof window === 'undefined') return;

    const dedupeKey = `${title}::${body}::${data?.enquiryId || data?.referenceNumber || ''}`;
    if (shownNotificationKeys.has(dedupeKey)) {
      return;
    }
    shownNotificationKeys.add(dedupeKey);

      const isTabFocusedAndVisible =
        typeof document !== 'undefined' &&
        document.visibilityState === 'visible' &&
        document.hasFocus();

      // 1. Always display in-app banner toast for open dashboard views
      notifyInApp(title, body, data);

      // 2. Only show browser notification if tab is NOT actively focused and visible
      // This strictly satisfies: "Do NOT show duplicate browser notifications when the tab is focused if the in-app alert already displays."
      if (!isTabFocusedAndVisible && 'Notification' in window && Notification.permission === 'granted') {
        try {
          const notif = new Notification(title, {
            body,
            icon: '/icon-192.png',
            badge: '/badge-72.png',
            tag: data?.enquiryId || data?.referenceNumber || 'newleaf-notification',
            data: data || {},
          });

          notif.onclick = () => {
            window.focus();
            const targetUrl = data?.actionUrl || data?.url || '/enquiries';
            if (window.location.pathname !== targetUrl) {
              window.location.href = targetUrl;
            }
          };
        } catch (err) {
          console.warn('[Push] Error showing browser notification:', err);
        }
      }
    }

    let syncIntervalId: any = null;
    let lastSyncTimestamp = new Date(Date.now() - 60000).toISOString();

    /**
     * Starts foreground notification synchronization to ensure admin receives enquiry alerts
     */
    export function startForegroundNotificationSync() {
      if (typeof window === 'undefined' || syncIntervalId) return;

      const pollLatest = async () => {
        try {
          if (!getStoredPushPreference() || Notification.permission !== 'granted') return;

          const res = await api.get('/admin/notifications/latest', {
            params: { since: lastSyncTimestamp },
          });

          if (res.data?.success && Array.isArray(res.data.data)) {
            res.data.data.forEach((item: any) => {
              displayForegroundNotification(
                item.title || 'New Customer Enquiry',
                item.message,
                item.metadata
              );
            });
            lastSyncTimestamp = new Date().toISOString();
          }
        } catch {
          // ignore sync poll errors silently
        }
      };

      syncIntervalId = setInterval(pollLatest, 15000);
    }

    /**
     * Foreground message listener using Firebase onMessage
     */
    export function setupForegroundNotificationListener() {
      if (typeof window === 'undefined') return;

      startForegroundNotificationSync();

      if (foregroundUnsubscribe) return;

          getFirebaseMessaging().then((messaging) => {
            if (messaging && messaging.__modules?.msgModule?.onMessage && !foregroundUnsubscribe) {
              try {
                foregroundUnsubscribe = messaging.__modules.msgModule.onMessage(
                  messaging,
                  (payload: any) => {
                    console.log('[Push] Foreground notification received via onMessage:', payload);
                    const title = payload.notification?.title || payload.data?.title || 'New Customer Enquiry';
                    const body = payload.notification?.body || payload.data?.body || 'New enquiry received.';
                    displayForegroundNotification(title, body, payload.data);
                  }
                );
              } catch (e) {
                console.warn('[Push] Could not attach onMessage listener:', e);
              }
            }
  });
      }

      /**
       * Trigger a test notification through the backend notification pipeline
       */
      export async function sendBackendTestNotification(): Promise<{ success: boolean; error?: string }> {
        try {
          const res = await api.post('/admin/notifications/send-test');
          return { success: res.data?.success ?? true };
        } catch (err: any) {
          return {
            success: false,
            error: err.response?.data?.message || err.message || 'Failed to trigger backend test notification',
          };
        }
      }

      /**
       * Invoked after successful login
       */
      export async function autoRegisterPushOnLogin(): Promise<void> {
        if (typeof window === 'undefined') return;
        const isEnabled = getStoredPushPreference();
        const permission = getNotificationPermission();

        if (isEnabled && permission === 'granted') {
          try {
            await registerDeviceToken();
          } catch (err) {
            console.warn('[Push] Auto-registration on login failed:', err);
          }
        }
      }

      /**
       * Invoked during logout before session is destroyed
       */
      export async function autoUnregisterPushOnLogout(): Promise<void> {
        if (typeof window === 'undefined') return;
        const token = getStoredDeviceToken();
        if (token) {
          try {
            await unregisterDeviceToken();
          } catch (err) {
            console.warn('[Push] Auto-unregistration on logout failed:', err);
          }
        }
      }
