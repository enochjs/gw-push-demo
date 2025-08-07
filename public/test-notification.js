// 测试通知功能的脚本
async function testNotification() {
  console.log('Testing notification functionality...');
  
  // 检查通知支持
  if (!('Notification' in window)) {
    console.error('Notifications not supported');
    return;
  }
  
  // 检查Service Worker支持
  if (!('serviceWorker' in navigator)) {
    console.error('Service Worker not supported');
    return;
  }
  
  // 检查权限
  if (Notification.permission === 'denied') {
    console.error('Notification permission denied');
    return;
  }
  
  // 请求权限
  if (Notification.permission === 'default') {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.error('Notification permission not granted');
      return;
    }
  }
  
  // 获取Service Worker注册
  const registration = await navigator.serviceWorker.ready;
  console.log('Service Worker ready:', registration);
  
  // 测试通知
  try {
    await registration.showNotification('测试通知', {
      body: '这是一个测试通知',
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      tag: `test-notification-${Date.now()}`,
      requireInteraction: false,
      silent: false,
      vibrate: [200, 100, 200]
    });
    console.log('Test notification shown successfully');
  } catch (error) {
    console.error('Failed to show test notification:', error);
  }
}

// 如果直接运行此脚本
if (typeof window !== 'undefined') {
  window.testNotification = testNotification;
}
