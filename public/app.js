class PushNotificationManager {
  constructor() {
    this.vapidPublicKey = null;
    this.subscription = null;
    this.isSubscribed = false;

    this.init();
  }

  async init() {
    await this.checkServiceWorker();
    await this.checkPermission();
    await this.getVapidPublicKey();
    await this.loadSubscription();
    this.setupEventListeners();
    this.updateUI();
  }

  async checkServiceWorker() {
    if ("serviceWorker" in navigator) {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js");
        console.log("Service Worker registered:", registration);
        
        // 等待Service Worker激活
        await navigator.serviceWorker.ready;
        console.log("Service Worker ready");
        
        this.updateStatus(
          "serviceWorkerStatus",
          `Service Worker: 已注册 (${registration.scope})`
        );
        return registration;
      } catch (error) {
        console.error("Service Worker registration failed:", error);
        this.updateStatus("serviceWorkerStatus", "Service Worker: 注册失败");
        throw error;
      }
    } else {
      this.updateStatus("serviceWorkerStatus", "Service Worker: 不支持");
      throw new Error("Service Worker not supported");
    }
  }

  async checkPermission() {
    if ("Notification" in window) {
      const permission = Notification.permission;
      this.updateStatus(
        "permissionStatus",
        `权限状态: ${this.getPermissionText(permission)}`
      );
      return permission;
    } else {
      this.updateStatus("permissionStatus", "权限状态: 不支持");
      throw new Error("Notifications not supported");
    }
  }

  getPermissionText(permission) {
    const texts = {
      granted: "已授权",
      denied: "已拒绝",
      default: "未设置",
    };
    return texts[permission] || permission;
  }

  async getVapidPublicKey() {
    try {
      const response = await fetch("/push/vapid-public-key");
      const data = await response.json();
      this.vapidPublicKey = data.publicKey;
      console.log("VAPID public key:", this.vapidPublicKey);
    } catch (error) {
      console.error("Failed to get VAPID public key:", error);
      throw error;
    }
  }

  async loadSubscription() {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        this.subscription = subscription;
        this.isSubscribed = true;
        this.updateStatus("pushStatus", "推送通知: 已订阅");
        this.showSubscriptionInfo();
      } else {
        this.updateStatus("pushStatus", "推送通知: 未订阅");
      }
    }
  }

  async subscribe() {
    console.log('====come in subscribe')
    if (!this.vapidPublicKey) {
      throw new Error("VAPID public key not available");
    }

    const registration = await navigator.serviceWorker.ready;

    // 请求通知权限
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      throw new Error("Notification permission denied");
    }

    // 订阅推送
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey),
    });

    // 发送订阅信息到服务器
    await this.sendSubscriptionToServer(subscription);

    this.subscription = subscription;
    this.isSubscribed = true;
    this.updateStatus("pushStatus", "推送通知: 已订阅");
    this.showSubscriptionInfo();
    this.showNotification("订阅成功！", "success");
  }

  async unsubscribe() {
    if (this.subscription) {
      await this.subscription.unsubscribe();
      await this.sendUnsubscriptionToServer(this.subscription);

      this.subscription = null;
      this.isSubscribed = false;
      this.updateStatus("pushStatus", "推送通知: 未订阅");
      this.hideSubscriptionInfo();
      this.showNotification("取消订阅成功！", "success");
    }
  }

  async sendSubscriptionToServer(subscription) {
    const response = await fetch("/push/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(subscription),
    });

    if (!response.ok) {
      throw new Error("Failed to send subscription to server");
    }
  }

  async sendUnsubscriptionToServer(subscription) {
    const response = await fetch("/push/unsubscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(subscription),
    });

    if (!response.ok) {
      throw new Error("Failed to send unsubscription to server");
    }
  }

  async sendTestNotification() {
    await this.sendNotification({
      title: "测试通知",
      body: "这是一个测试推送通知！",
    });
  }

  async sendCustomNotification() {
    const title = document.getElementById("notificationTitle").value.trim();
    const body = document.getElementById("notificationBody").value.trim();

    if (!title || !body) {
      this.showNotification("请填写通知标题和内容", "error");
      return;
    }

    await this.sendNotification({ title, body });
  }

  async sendManualNotification() {
    try {
      // 检查通知权限
      if (Notification.permission !== 'granted') {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          this.showNotification('需要通知权限才能显示通知', 'error');
          return;
        }
      }

      // 检查Service Worker是否可用
      if (!('serviceWorker' in navigator) || !('Notification' in window)) {
        this.showNotification('浏览器不支持通知功能', 'error');
        return;
      }

      // 获取Service Worker注册
      const registration = await navigator.serviceWorker.ready;
      
      // 创建通知数据
      const notificationData = {
        title: '手动触发通知',
        body: '这是一个手动触发的通知测试！',
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        data: {
          url: window.location.href,
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };

      console.log('Showing manual notification:', notificationData);

      // 显示通知 - 使用更简单的选项确保兼容性
      await registration.showNotification(notificationData.title, {
        body: notificationData.body,
        icon: notificationData.icon,
        badge: notificationData.badge,
        data: notificationData.data,
        timestamp: new Date(notificationData.timestamp).getTime(),
        requireInteraction: false, // 改为false，允许通知自动消失
        actions: [
          {
            action: 'open',
            title: '打开',
            icon: '/icon-192x192.png'
          },
          {
            action: 'close',
            title: '关闭',
            icon: '/icon-192x192.png'
          }
        ],
        tag: `${"manual-notification"}-${Date.now()}` ,
        renotify: true,
        silent: false,
        vibrate: [200, 100, 200],
        // 添加更多选项确保通知能正确显示
        dir: 'ltr',
        lang: 'zh-CN'
      });

      this.showNotification('手动通知已触发！', 'success');
    } catch (error) {
      console.error('Manual notification failed:', error);
      this.showNotification('手动触发通知失败: ' + error.message, 'error');
    }
  }

  async sendNotification(notification) {
    try {
      const response = await fetch("/push/send-notification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(notification),
      });

      if (!response.ok) {
        throw new Error("Failed to send notification");
      }

      const result = await response.json();
      this.showNotification(
        `通知发送成功！已发送给 ${result.message}`,
        "success"
      );
    } catch (error) {
      console.error("Failed to send notification:", error);
      this.showNotification("发送通知失败", "error");
    }
  }

  urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  showSubscriptionInfo() {
    const subscriptionInfo = document.getElementById("subscriptionInfo");
    const subscriptionDetails = document.getElementById("subscriptionDetails");

    if (this.subscription) {
      subscriptionDetails.textContent = JSON.stringify(
        this.subscription,
        null,
        2
      );
      subscriptionInfo.style.display = "block";
    }
  }

  hideSubscriptionInfo() {
    const subscriptionInfo = document.getElementById("subscriptionInfo");
    subscriptionInfo.style.display = "none";
  }

  updateStatus(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = text;
    }
  }

  updateUI() {
    const subscribeBtn = document.getElementById("subscribeBtn");
    const unsubscribeBtn = document.getElementById("unsubscribeBtn");
    const testNotificationBtn = document.getElementById("testNotificationBtn");
    const sendCustomNotificationBtn = document.getElementById(
      "sendCustomNotificationBtn"
    );

    if (this.isSubscribed) {
      subscribeBtn.disabled = true;
      unsubscribeBtn.disabled = false;
      testNotificationBtn.disabled = false;
      sendCustomNotificationBtn.disabled = false;
    } else {
      subscribeBtn.disabled = false;
      unsubscribeBtn.disabled = true;
      testNotificationBtn.disabled = true;
      sendCustomNotificationBtn.disabled = true;
    }
  }

  showNotification(message, type = "success") {
    const notification = document.getElementById("notification");
    const notificationText = document.getElementById("notificationText");

    notificationText.textContent = message;
    notification.className = `notification ${type} show`;

    setTimeout(() => {
      notification.classList.remove("show");
    }, 3000);
  }

  setupEventListeners() {
    document
      .getElementById("subscribeBtn")
      .addEventListener("click", async () => {
        try {
          await this.subscribe();
          this.updateUI();
        } catch (error) {
          console.error("Subscribe failed:", error);
          this.showNotification("订阅失败: " + error.message, "error");
        }
      });

    document
      .getElementById("unsubscribeBtn")
      .addEventListener("click", async () => {
        try {
          await this.unsubscribe();
          this.updateUI();
        } catch (error) {
          console.error("Unsubscribe failed:", error);
          this.showNotification("取消订阅失败: " + error.message, "error");
        }
      });

    document
      .getElementById("testNotificationBtn")
      .addEventListener("click", async () => {
        try {
          await this.sendTestNotification();
        } catch (error) {
          console.error("Send test notification failed:", error);
          this.showNotification("发送测试通知失败: " + error.message, "error");
        }
      });

    document
      .getElementById("sendCustomNotificationBtn")
      .addEventListener("click", async () => {
        try {
          await this.sendCustomNotification();
        } catch (error) {
          console.error("Send custom notification failed:", error);
          this.showNotification(
            "发送自定义通知失败: " + error.message,
            "error"
          );
        }
      });

    document
      .getElementById("manualNotificationBtn")
      .addEventListener("click", async () => {
        try {
          await this.sendManualNotification();
        } catch (error) {
          console.error("Manual notification failed:", error);
          this.showNotification(
            "手动触发通知失败: " + error.message,
            "error"
          );
        }
      });
  }
}

// 初始化应用
document.addEventListener("DOMContentLoaded", () => {
  new PushNotificationManager();
});
