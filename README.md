# NestJS Service Worker Push Demo

这是一个使用NestJS实现的Service Worker推送通知演示项目。

## 启动时注意
1. 修改push.service.ts 中 proxy的地址


## 功能特性

- ✅ Service Worker注册和管理
- ✅ 推送通知订阅和取消订阅
- ✅ VAPID密钥管理
- ✅ 实时推送通知发送
- ✅ 自定义通知内容
- ✅ 现代化的UI界面
- ✅ 响应式设计
- ✅ 离线缓存支持

## 技术栈

- **后端**: NestJS, TypeScript
- **前端**: Vanilla JavaScript, HTML5, CSS3
- **推送服务**: Web Push API, VAPID
- **缓存**: Service Worker Cache API

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run start:dev
```

### 3. 访问应用

打开浏览器访问: http://localhost:3000

## 项目结构

```
nestjs-sw-push-demo/
├── src/
│   ├── main.ts                 # 应用入口
│   ├── app.module.ts          # 主模块
│   ├── app.controller.ts      # 主控制器
│   ├── app.service.ts         # 主服务
│   └── push/                  # 推送模块
│       ├── push.module.ts     # 推送模块定义
│       ├── push.controller.ts # 推送控制器
│       └── push.service.ts    # 推送服务
├── public/                    # 静态文件
│   ├── index.html            # 主页面
│   ├── app.js                # 前端JavaScript
│   ├── sw.js                 # Service Worker
│   ├── manifest.json         # Web App Manifest
│   └── icons/                # 图标文件
├── package.json              # 项目配置
├── tsconfig.json            # TypeScript配置
└── README.md                # 项目说明
```

## API接口

### 推送相关接口

- `GET /push/vapid-public-key` - 获取VAPID公钥
- `POST /push/subscribe` - 订阅推送通知
- `POST /push/unsubscribe` - 取消订阅推送通知
- `POST /push/send-notification` - 发送推送通知
- `GET /push/subscriptions` - 获取所有订阅

### 静态文件

- `GET /` - 主页面
- `GET /sw.js` - Service Worker文件
- `GET /manifest.json` - Web App Manifest

## 使用说明

### 1. 订阅推送通知

1. 打开应用页面
2. 点击"订阅推送"按钮
3. 允许浏览器通知权限
4. 订阅成功后可以发送测试通知

### 2. 发送通知

- **测试通知**: 点击"发送测试通知"按钮
- **自定义通知**: 在表单中填写标题和内容，然后点击"发送通知"

### 3. 取消订阅

点击"取消订阅"按钮即可取消推送通知订阅。

## 开发说明

### 环境要求

- Node.js >= 16
- npm >= 8

### 开发命令

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run start:dev

# 构建项目
npm run build

# 启动生产服务器
npm run start:prod

# 运行测试
npm run test

# 代码格式化
npm run format

# 代码检查
npm run lint
```

### 配置说明

1. **VAPID密钥**: 项目会自动生成VAPID密钥对，生产环境建议使用固定的密钥对
2. **HTTPS**: 推送通知需要HTTPS环境，开发时可以使用localhost
3. **图标文件**: 需要替换`public/`目录下的图标文件为实际的PNG文件

## 注意事项

1. **HTTPS要求**: 推送通知功能需要HTTPS环境（localhost除外）
2. **浏览器支持**: 需要支持Service Worker和Push API的现代浏览器
3. **权限要求**: 用户需要授权通知权限
4. **图标文件**: 实际部署时需要提供真实的图标文件

## 故障排除

### 常见问题

1. **Service Worker注册失败**
   - 检查浏览器是否支持Service Worker
   - 确保应用运行在HTTPS或localhost环境

2. **推送通知不工作**
   - 检查通知权限是否已授权
   - 确认VAPID密钥配置正确
   - 查看浏览器控制台错误信息

3. **图标显示问题**
   - 确保图标文件存在且路径正确
   - 检查图标文件格式和大小

## 许可证

MIT License
