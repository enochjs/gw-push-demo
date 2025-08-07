import { Controller, Post, Get, Body, HttpException, HttpStatus } from '@nestjs/common';
import { PushService } from './push.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

interface SubscriptionDto {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

interface NotificationDto {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: any;
}

@ApiTags('push')
@Controller('push')
export class PushController {
  private subscriptions: any[] = [];

  constructor(private readonly pushService: PushService) {}

  @Get('vapid-public-key')
  @ApiOperation({ summary: '获取VAPID公钥' })
  @ApiResponse({ status: 200, description: '返回VAPID公钥' })
  getVapidPublicKey(): { publicKey: string } {
    return { publicKey: this.pushService.getVapidPublicKey() };
  }

  @Post('subscribe')
  @ApiOperation({ summary: '订阅推送通知' })
  @ApiResponse({ status: 201, description: '订阅成功' })
  async subscribe(@Body() subscription: SubscriptionDto) {
    try {
      // 检查是否已经存在相同的订阅
      const existingIndex = this.subscriptions.findIndex(
        sub => sub.endpoint === subscription.endpoint
      );
      
      if (existingIndex >= 0) {
        this.subscriptions[existingIndex] = subscription;
      } else {
        this.subscriptions.push(subscription);
      }
      
      console.log('New subscription added:', subscription.endpoint);
      return { message: 'Subscription successful' };
    } catch (error) {
      throw new HttpException('Subscription failed', HttpStatus.BAD_REQUEST);
    }
  }

  @Post('unsubscribe')
  @ApiOperation({ summary: '取消订阅推送通知' })
  @ApiResponse({ status: 200, description: '取消订阅成功' })
  async unsubscribe(@Body() subscription: SubscriptionDto) {
    const index = this.subscriptions.findIndex(
      sub => sub.endpoint === subscription.endpoint
    );
    
    if (index >= 0) {
      this.subscriptions.splice(index, 1);
      console.log('Subscription removed:', subscription.endpoint);
      return { message: 'Unsubscription successful' };
    }
    
    return { message: 'Subscription not found' };
  }

  @Post('send-notification')
  @ApiOperation({ summary: '发送推送通知' })
  @ApiResponse({ status: 200, description: '通知发送成功' })
  async sendNotification(@Body() notification: NotificationDto) {
    if (this.subscriptions.length === 0) {
      throw new HttpException('No subscriptions found', HttpStatus.BAD_REQUEST);
    }

    const payload = {
      title: notification.title,
      body: notification.body,
      icon: notification.icon || '/icon-192x192.png',
      badge: notification.badge || '/badge-72x72.png',
      data: notification.data || {},
      timestamp: new Date().toISOString(),
    };

    try {
      await this.pushService.sendNotificationToAll(this.subscriptions, payload);
      return { 
        message: `Notification sent to ${this.subscriptions.length} subscribers`,
        payload 
      };
    } catch (error) {
      throw new HttpException('Failed to send notification', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('subscriptions')
  @ApiOperation({ summary: '获取所有订阅' })
  @ApiResponse({ status: 200, description: '返回所有订阅列表' })
  getSubscriptions() {
    return {
      count: this.subscriptions.length,
      subscriptions: this.subscriptions.map(sub => ({
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.keys.p256dh,
          auth: sub.keys.auth
        }
      }))
    };
  }
}
