# 商城UniApp移动端

本项目是基于UniApp开发的跨平台移动端商城应用，支持H5、微信小程序、App等多端运行。

## 技术栈

- Vue 2
- UniApp 框架
- Vuex 状态管理
- uView UI 组件库
- Sass 预处理器

## 项目结构

```
uniapp/
├── api/              # API接口封装
│   └── api.js        # 接口定义
├── components/       # 公共组件
│   └── service-chat.vue # 客服聊天组件
├── pages/            # 页面文件
│   ├── ai/           # AI聊天页面
│   ├── cart/         # 购物车页面
│   ├── category/     # 分类页面
│   ├── index/        # 首页
│   ├── order/        # 订单相关页面
│   ├── product/      # 商品详情页面
│   └── user/         # 用户中心页面
├── static/           # 静态资源
│   ├── fonts/        # 字体文件
│   └── images/       # 图片资源
├── store/            # Vuex状态管理
│   ├── index.js      # Vuex入口文件
│   └── modules/      # 状态模块
│       ├── cart.js   # 购物车状态
│       └── user.js   # 用户状态
├── utils/            # 工具函数
│   └── request.js    # 请求封装
├── App.vue           # 应用入口组件
├── main.js           # 应用入口JS
├── manifest.json     # 应用配置
└── pages.json        # 页面路由配置
```

## 功能模块

### 1. 首页模块
- 轮播图展示
- 商品推荐
- 分类快捷入口
- 搜索功能

### 2. 分类模块
- 分类列表展示
- 分类商品展示
- 商品筛选功能

### 3. 商品模块
- 商品详情展示
- 商品规格选择
- 商品评价展示
- 相关商品推荐

### 4. 购物车模块
- 购物车商品管理
- 商品数量修改
- 商品选择结算
- 金额计算

### 5. 订单模块
- 订单创建
- 订单支付
- 订单列表
- 订单详情
- 订单确认收货

### 6. 用户模块
- 用户登录/注册
- 个人信息管理
- 地址管理
- 收藏管理

### 7. AI聊天模块
- 智能客服聊天
- 聊天历史记录
- 消息通知

## API接口

项目中包含以下主要API接口：

### 商品相关
- `getProductList`: 获取商品列表
- `getProductDetail`: 获取商品详情
- `getProductsByCategory`: 获取分类商品

### 分类相关
- `getCategoryList`: 获取分类列表
- `getCategoryDetail`: 获取分类详情

### 用户相关
- `login`: 用户登录
- `register`: 用户注册
- `getUserInfo`: 获取用户信息
- `updateUserInfo`: 更新用户信息
- `uploadAvatar`: 上传用户头像

### 购物车相关
- `getCartList`: 获取购物车列表
- `addToCart`: 添加商品到购物车
- `updateCart`: 更新购物车
- `deleteCartItem`: 删除购物车项

### 订单相关
- `getOrderList`: 获取订单列表
- `getOrderDetail`: 获取订单详情
- `createOrder`: 创建订单
- `payOrder`: 支付订单
- `cancelOrder`: 取消订单
- `confirmReceiveOrder`: 确认收货

### 聊天相关
- `sendChatMessage`: 发送聊天消息
- `getChatHistory`: 获取聊天历史
- `clearChatHistory`: 清除聊天历史

## 状态管理

使用Vuex管理以下全局状态：

### 用户状态
- 用户登录信息
- 用户基本信息
- 用户地址信息

### 购物车状态
- 购物车商品列表
- 选中商品信息
- 购物车总金额

## 项目运行

### 开发环境
- Node.js 12+
- HBuilderX

### 安装依赖
```bash
npm install
```

### 运行开发服务
1. 使用HBuilderX打开项目
2. 点击"运行"按钮
3. 选择需要运行的平台（浏览器、小程序模拟器等）

### 发布构建
1. 使用HBuilderX点击"发行"
2. 选择对应平台（H5、小程序、App）
3. 按照提示完成发布

## 项目配置

### manifest.json
配置应用的名称、图标、版本号、模块权限等信息

### pages.json
配置页面路由、导航栏、底部导航等信息

## 注意事项

1. 开发前请确保已安装最新版HBuilderX
2. 微信小程序开发需要配置小程序AppID
3. App开发需要安装相应的插件和SDK
4. 接口请求基于后端接口，需确保后端服务正常运行 