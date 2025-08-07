// Service Worker for Push Notifications
const CACHE_NAME = "push-demo-v1";
const urlsToCache = ["/", "/index.html", "/app.js", "/manifest.json"];

// 安装事件
self.addEventListener("install", (event) => {
  console.log("Service Worker installing...");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Opened cache");
      return cache.addAll(urlsToCache);
    })
  );
});

// 激活事件
self.addEventListener("activate", (event) => {
  console.log("Service Worker activating...");
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log("Deleting old cache:", cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// 推送事件
self.addEventListener("push", (event) => {
  console.log("Push event received:", event);

  let notificationData = {
    title: "新通知",
    body: "您有一条新消息",
    icon: "/icon-192x192.png",
    badge: "/badge-72x72.png",
    data: {},
    timestamp: new Date().toISOString(),
  };

  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = {
        ...notificationData,
        ...data,
      };
    } catch (error) {
      console.error("Failed to parse push data:", error);
    }
  }

  console.log("Notification data:", notificationData);

  const options = {
    body: notificationData.body,
    icon: notificationData.icon,
    badge: notificationData.badge,
    data: notificationData.data,
    timestamp: new Date(notificationData.timestamp).getTime(),
    requireInteraction: false, // 改为false，允许通知自动消失
    actions: [
      {
        action: "open",
        title: "打开",
        icon: "/icon-192x192.png",
      },
      {
        action: "close",
        title: "关闭",
        icon: "/icon-192x192.png",
      },
    ],
    tag: "push-notification",
    renotify: true,
    silent: false,
    vibrate: [200, 100, 200],
  };

  console.log("Showing notification with title:", notificationData.title);
  console.log("Notification options:", options);

  // 确保通知能正确显示，即使在浏览器关闭时
  event.waitUntil(
    self.registration
      .showNotification(notificationData.title, options)
      .then(() => {
        console.log("Notification shown successfully");
      })
      .catch((error) => {
        console.error("Failed to show notification:", error);
        // 如果显示失败，尝试使用更简单的选项
        return self.registration.showNotification(notificationData.title, {
          body: notificationData.body,
          icon: notificationData.icon,
          tag: `${"push-notification-fallback"}-${Date.now()}`,
          // vibrate: [100, 50, 100],
        });
      })
  );
});

// 通知点击事件
self.addEventListener("notificationclick", (event) => {
  console.log("Notification clicked:", event);

  event.notification.close();

  if (event.action === "close") {
    return;
  }

  event.waitUntil(
    clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((clientList) => {
        // 检查是否已经有打开的窗口
        for (const client of clientList) {
          if (client.url === self.location.origin && "focus" in client) {
            return client.focus();
          }
        }

        // 如果没有打开的窗口，则打开新窗口
        if (clients.openWindow) {
          return clients.openWindow("/");
        }
      })
  );
});

// 通知关闭事件
self.addEventListener("notificationclose", (event) => {
  console.log("Notification closed:", event);
});

// 消息事件（用于与主线程通信）
self.addEventListener("message", (event) => {
  console.log("Message received in Service Worker:", event.data);

  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// 获取事件（用于缓存策略）
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // 如果缓存中有响应，则返回缓存的响应
      if (response) {
        return response;
      }

      // 否则从网络获取
      return fetch(event.request);
    })
  );
});

// self.addEventListener('push', function(event) {
//   const options = {
//     body: event.data.text(),
//     icon: '/icon.png',
//     badge: '/badge.png',
//     vibrate: [100, 50, 100],
//   };

//   event.waitUntil(
//     self.registration.showNotification('Push Notification', options)
//   );
// });

// self.addEventListener('notificationclick', function(event) {
//   event.notification.close();
//   event.waitUntil(
//     clients.openWindow('http://localhost:5173')
//   );
// });