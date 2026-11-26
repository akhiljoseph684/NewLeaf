/* Firebase Cloud Messaging Service Worker for New Leaf Interiors Admin */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

const firebaseConfig = {
  apiKey: 'AIzaSyC0Vp0vv70iRdd7TeVZ6RH4H63_k9B_N7s',
  authDomain: 'newleaf-interior.firebaseapp.com',
  projectId: 'newleaf-interior',
  storageBucket: 'newleaf-interior.firebasestorage.app',
  messagingSenderId: '579530466899',
  appId: '1:579530466899:web:ae2af57740f5aa1b1288a6',
};

try {
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

  if (typeof firebase !== 'undefined') {
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }

      const messaging = firebase.messaging();

      messaging.onBackgroundMessage((payload) => {
        console.log('[firebase-messaging-sw.js] Received background message:', payload);
        const notificationTitle = payload.notification?.title || payload.data?.title || 'New Customer Enquiry';
        const notificationBody =
          payload.notification?.body ||
          payload.data?.body ||
          'You have received a new customer enquiry.';
        const notificationData = payload.data || {};
        const targetUrl = notificationData.actionUrl || notificationData.url || '/enquiries';

        const notificationOptions = {
          body: notificationBody,
          icon: '/icon-192.png',
          badge: '/badge-72.png',
          tag: notificationData.enquiryId || notificationData.referenceNumber || 'newleaf-enquiry',
          renotify: true,
          requireInteraction: true,
          data: {
            ...notificationData,
            actionUrl: targetUrl,
          },
        };

        return self.registration.showNotification(notificationTitle, notificationOptions);
      });
    }
  } catch (e) {
    console.warn('[firebase-messaging-sw.js] Firebase scripts import failed, using native push fallback:', e);
  }

  // Fallback native push listener for custom push events or when Firebase CDN is offline
  self.addEventListener('push', (event) => {
    if (!event.data) return;

    try {
      const rawData = event.data.json();
      // If this is an FCM push handled by the Firebase SDK, skip to avoid double notification
      if (typeof firebase !== 'undefined' && firebase.apps.length > 0 && (rawData.from || rawData.fcmMessageId)) {
        return;
      }

      const title = rawData.notification?.title || rawData.data?.title || rawData.title || 'New Customer Enquiry';
      const body =
        rawData.notification?.body ||
        rawData.data?.body ||
        rawData.body ||
        'You have received a new customer enquiry.';
      const data = rawData.data || rawData;
      const targetUrl = data.actionUrl || data.url || '/enquiries';

      const options = {
        body,
        icon: '/icon-192.png',
        badge: '/badge-72.png',
        tag: data.enquiryId || data.referenceNumber || 'newleaf-enquiry',
        renotify: true,
        requireInteraction: true,
        data: {
          ...data,
          actionUrl: targetUrl,
        },
      };

      event.waitUntil(self.registration.showNotification(title, options));
    } catch {
      const text = event.data ? event.data.text() : 'You have a new update.';
      event.waitUntil(
        self.registration.showNotification('New Leaf Alert', {
          body: text,
          icon: '/icon-192.png',
          badge: '/badge-72.png',
          data: { actionUrl: '/enquiries' },
        })
      );
    }
  });

  // Handle notification click: focus existing admin tab or open new window
  self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const targetPath = event.notification.data?.actionUrl || event.notification.data?.url || '/enquiries';
    const baseUrl = self.registration.scope || self.location.origin;
    const fullTargetUrl = new URL(targetPath, baseUrl).href;

    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
        // Check if an existing admin tab is open
        for (const client of windowClients) {
            try {
              const clientUrl = new URL(client.url);
              if (clientUrl.origin === self.location.origin && 'focus' in client) {
                if ('navigate' in client && client.url !== fullTargetUrl) {
                  client.navigate(fullTargetUrl);
                }
                return client.focus();
              }
            } catch {
              // ignore url parse error for malformed client urls
            }
          }

          // If no admin dashboard tab is open, open a new window
          if (clients.openWindow) {
            return clients.openWindow(fullTargetUrl);
          }
        })
    );
  });
