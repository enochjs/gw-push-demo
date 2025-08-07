// 测试推送功能的脚本
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000';

async function testPushAPI() {
    console.log('🚀 开始测试推送API...\n');

    try {
        // 1. 测试获取VAPID公钥
        console.log('1. 测试获取VAPID公钥...');
        const vapidResponse = await fetch(`${BASE_URL}/push/vapid-public-key`);
        const vapidData = await vapidResponse.json();
        console.log('✅ VAPID公钥:', vapidData.publicKey.substring(0, 20) + '...');
        console.log('');

        // 2. 测试获取订阅列表
        console.log('2. 测试获取订阅列表...');
        const subscriptionsResponse = await fetch(`${BASE_URL}/push/subscriptions`);
        const subscriptionsData = await subscriptionsResponse.json();
        console.log('✅ 当前订阅数量:', subscriptionsData.count);
        console.log('');

        // 3. 测试发送通知（如果没有订阅会失败，这是正常的）
        console.log('3. 测试发送通知...');
        const notificationData = {
            title: '测试通知',
            body: '这是一个来自测试脚本的通知！'
        };

        const notificationResponse = await fetch(`${BASE_URL}/push/send-notification`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(notificationData)
        });

        if (notificationResponse.ok) {
            const notificationResult = await notificationResponse.json();
            console.log('✅ 通知发送成功:', notificationResult.message);
        } else {
            const errorData = await notificationResponse.json();
            console.log('⚠️  通知发送失败（这是正常的，因为没有订阅）:', errorData.message);
        }
        console.log('');

        console.log('🎉 测试完成！');
        console.log('');
        console.log('📝 使用说明:');
        console.log('1. 打开浏览器访问: http://localhost:3000');
        console.log('2. 点击"订阅推送"按钮');
        console.log('3. 允许浏览器通知权限');
        console.log('4. 订阅成功后可以发送测试通知');
        console.log('5. 或者使用此脚本发送通知');

    } catch (error) {
        console.error('❌ 测试失败:', error.message);
    }
}

// 如果直接运行此脚本
if (require.main === module) {
    testPushAPI();
}

module.exports = { testPushAPI };
