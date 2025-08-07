import { Injectable } from '@nestjs/common';
import * as webpush from 'web-push';

@Injectable()
export class PushService {
  private readonly vapidKeys: webpush.VapidKeys;

  constructor() {
    // 生成VAPID密钥对
    this.vapidKeys = webpush.generateVAPIDKeys();
    
    // 设置VAPID详情
    webpush.setVapidDetails(
      'mailto:test@example.com',
      this.vapidKeys.publicKey,
      this.vapidKeys.privateKey
    );
  }

  getVapidPublicKey(): string {
    return this.vapidKeys.publicKey;
  }

  async sendPushNotification(subscription: webpush.PushSubscription, payload: any): Promise<void> {

    console.log('====come in sendPushNotification', subscription, payload)
    try {
      await webpush.sendNotification(subscription, JSON.stringify(payload), {
        proxy: 'http://127.0.0.1:21087',
      });
    } catch (error) {
      console.error('Error sending push notification:', error);
      throw error;
    }
  }

  async sendNotificationToAll(subscriptions: webpush.PushSubscription[], payload: any): Promise<void> {
    const promises = subscriptions.map(subscription => 
      this.sendPushNotification(subscription, payload).catch(error => {
        console.error('Failed to send notification to subscription:', error);
        return null;
      })
    );
    
    await Promise.all(promises);
  }
}
