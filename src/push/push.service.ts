import { Injectable } from '@nestjs/common';
import * as webpush from 'web-push';
import { HttpsProxyAgent } from 'https-proxy-agent';
import type { Agent as HttpsAgent } from 'https';

@Injectable()
export class PushService {
  private readonly vapidKeys: webpush.VapidKeys;
    private readonly proxyAgent: HttpsAgent;

  constructor() {
    // 生成VAPID密钥对
    // 换成 固定 固定的一对 VAPID key
    // this.vapidKeys = webpush.generateVAPIDKeys();

    this.vapidKeys = {
      publicKey: 'BIrhvojf0UuPFVimkyFU0OHcPbYyDYGSX3Z2Z8r77D8dzUPrWWOja76asRFCQPxrGJvJnpnizKqu1rSArH0XMoc',
      privateKey: 'tjBf30detTM42ctrz1EFIMZk6xQH7E_d0XJFoKhy5_4'
    }

    this.proxyAgent = new HttpsProxyAgent('http://127.0.0.1:21087')  as HttpsAgent;;

    console.log('====vapidKeys', this.vapidKeys)
    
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
    await new Promise(resolve => setTimeout(resolve, 3000))
    try {
      const result = await webpush.sendNotification(subscription, JSON.stringify(payload), {
        proxy: 'http://127.0.0.1:21087',
        // agent: this.proxyAgent,
      });
      console.log('====result', result)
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
