<template>
  <view class="container">
    <!-- 商品轮播图 -->
    <swiper class="swiper" indicator-dots autoplay :interval="3000" :duration="1000" circular>
      <swiper-item>
        <image :src="product.image || '/static/images/product-default.jpg'" mode="aspectFill"></image>
      </swiper-item>
    </swiper>
    
    <!-- 商品信息 -->
    <view class="product-info">
      <view class="price-box">
        <text class="price">¥{{ product.price }}</text>
        <text class="stock">库存: {{ product.stock }}</text>
      </view>
      <view class="name-box">
        <text class="name">{{ product.name }}</text>
      </view>
    </view>
    
    <!-- 商品描述 -->
    <view class="description-section">
      <view class="section-title">
        <text>商品描述</text>
      </view>
      <view class="section-content">
        <text>{{ product.description || '暂无描述' }}</text>
      </view>
    </view>
    
    <!-- 商品详情 -->
    <view class="detail-section">
      <view class="section-title">商品详情</view>
      
      <view class="detail-content">
        <rich-text :nodes="product.detail || '暂无详情'"></rich-text>
      </view>
    </view>
    
    <!-- 底部操作栏 -->
    <view class="footer">
      <view class="icon-btn" @click="goToHome">
        <view class="icon">
          <text class="iconfont icon-home"></text>
        </view>
        <text>首页</text>
      </view>
      <view class="icon-btn" @click="goToCart">
        <view class="icon">
          <text class="iconfont icon-cart"></text>
          <text class="badge" v-if="cartCount > 0">{{ cartCount }}</text>
        </view>
        <text>购物车</text>
      </view>
      <view class="action-btn cart-btn" @click="addToCart">加入购物车</view>
      <view class="action-btn buy-btn" @click="buyNow">立即购买</view>
    </view>
    
    <!-- 数量选择弹窗 -->
    <view class="popup-mask" v-if="showPopup" @click="closePopup"></view>
    <view class="popup-content" v-if="showPopup">
      <view class="popup-header">
        <image :src="product.image || '/static/images/product-default.png'" mode="aspectFill"></image>
        <view class="popup-info">
          <view class="popup-price">¥{{product.price}}</view>
          <view class="popup-stock">库存: {{product.stock || 999}}</view>
        </view>
      </view>
      <view class="popup-body">
        <view class="quantity-title">购买数量</view>
        <view class="quantity-control">
          <text class="minus" @click="changeQuantity(-1)">-</text>
          <input type="number" v-model="quantity" />
          <text class="plus" @click="changeQuantity(1)">+</text>
        </view>
      </view>
      <view class="popup-footer">
        <button class="confirm-btn" @click="confirmAction">确定</button>
      </view>
    </view>
  </view>
</template>

<script>
import { mapState } from 'vuex'
import { getProductDetail } from '../../api/api.js'

export default {
  components: {
    'uni-popup': () => import('@/uni_modules/uni-popup/components/uni-popup/uni-popup.vue')
  },
  computed: {
    ...mapState({
      userInfo: state => state.user.userInfo
    })
  },
  data() {
    return {
      id: null,
      product: {},
      quantity: 1,
      actionType: '', // 'cart' or 'buy'
      cartCount: 0,
      showPopup: false,
      selectedSpec: null,
      isLoading: true,
      aiDescription: ''
    }
  },
  onLoad(options) {
    if (options.id) {
      this.id = options.id
      this.getProductDetail(options.id)
    }
    this.loadCartCount()
  },
  methods: {
    // 加载商品详情
    getProductDetail(id) {
      this.$api.getProductDetail(id).then(res => {
        if (res.code === 200) {
          this.product = res.data
          this.isLoading = false
        }
      })
    },
    
    // 获取购物车数量
    getCartCount() {
      const userInfo = this.$store.state.user.userInfo
      if (userInfo && userInfo.id) {
        this.cartCount = userInfo.cart.length
      }
    },
    
    // 添加到购物车
    addToCart() {
      // 如果商品没有规格或已选择规格，则继续
      if (this.product.hasSpecs && !this.selectedSpec) {
        uni.showToast({
          title: '请选择规格',
          icon: 'none'
        })
        return
      }

      this.actionType = 'cart'
      this.showPopup = true
    },
    
    // 立即购买
    buyNow() {
      if (!this.userInfo || !this.userInfo.id) {
        uni.navigateTo({
          url: '/pages/user/login'
        })
        return
      }
      
      this.actionType = 'buy'
      this.showPopup = true
    },
    
    // 关闭弹窗
    closePopup() {
      this.showPopup = false
    },
    
    // 修改数量
    changeQuantity(step) {
      const newQuantity = this.quantity + step
      if (newQuantity < 1) return
      this.quantity = newQuantity
    },
    
    // 确认加入购物车
    confirmAction() {
      if (this.actionType === 'cart') {
        try {
          const cartItem = {
            id: this.id,
            name: this.product.name,
            price: this.product.price,
            quantity: this.quantity,
            image: this.product.image,
            spec: this.selectedSpec,
            selected: true
          }
  
          let cart = uni.getStorageSync('cart')
          // 确保cart是数组
          cart = cart ? (typeof cart === 'string' ? JSON.parse(cart) : cart) : []
          if (!Array.isArray(cart)) {
            cart = []
          }
          
          // 检查商品是否已在购物车中
          const existingItem = cart.find(item => 
            item.id === cartItem.id && item.spec === cartItem.spec
          )
  
          if (existingItem) {
            existingItem.quantity += this.quantity
          } else {
            cart.push(cartItem)
          }
  
          // 确保存储的是字符串
          uni.setStorageSync('cart', JSON.stringify(cart))
          this.cartCount = cart.length
  
          uni.showToast({
            title: '已加入购物车',
            icon: 'success'
          })
        } catch (e) {
          console.error('添加到购物车失败：', e)
          uni.showToast({
            title: '添加失败',
            icon: 'none'
          })
        }
      } else if (this.actionType === 'buy') {
        // 立即购买逻辑
        uni.navigateTo({
          url: '/pages/order/create?products=' + encodeURIComponent(JSON.stringify([{
            id: this.id,
            name: this.product.name,
            price: this.product.price,
            quantity: this.quantity,
            image: this.product.image,
            spec: this.selectedSpec
          }]))
        })
      }
      
      this.closePopup()
    },

    // 加载购物车数量
    loadCartCount() {
      try {
        const cart = uni.getStorageSync('cart')
        if (cart) {
          const cartItems = typeof cart === 'string' ? JSON.parse(cart) : cart
          this.cartCount = Array.isArray(cartItems) ? cartItems.length : 0
        }
      } catch (e) {
        console.error('加载购物车数量失败：', e)
        this.cartCount = 0
      }
    },

    // 跳转到首页
    goToHome() {
      uni.switchTab({
        url: '/pages/index/index'
      })
    },

    // 跳转到购物车页面
    goToCart() {
      uni.switchTab({
        url: '/pages/cart/cart'
      })
    },
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 0;
  padding-bottom: 100rpx;
}

/* 商品轮播图 */
.swiper {
  width: 100%;
  height: 750rpx;
  
  image {
    width: 100%;
    height: 100%;
  }
}

/* 商品信息 */
.product-info {
  background-color: #fff;
  padding: 30rpx;
  
  .price-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    
    .price {
      font-size: 40rpx;
      color: #fa436a;
      font-weight: bold;
    }
    
    .stock {
      font-size: 26rpx;
      color: #999;
    }
  }
  
  .name-box {
    .name {
      font-size: 32rpx;
      color: #333;
      line-height: 1.5;
    }
  }
}

/* 商品描述 */
.description-section {
  margin-top: 20rpx;
  background-color: #fff;
  padding: 30rpx;
  
  .section-title {
    font-size: 32rpx;
    color: #333;
    font-weight: bold;
    margin-bottom: 20rpx;
  }
  
  .section-content {
    font-size: 28rpx;
    color: #666;
    line-height: 1.5;
  }
}

/* 商品详情 */
.detail-section {
  background-color: #fff;
  margin-top: 20rpx;
  padding: 30rpx;
  
  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 20rpx;
    position: relative;
    padding-left: 20rpx;
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 8rpx;
      height: 32rpx;
      background-color: #42b983;
      border-radius: 4rpx;
    }
  }
  
  .detail-content {
    font-size: 28rpx;
    line-height: 1.6;
  }
}

/* 底部操作栏 */
.footer {
  position: fixed;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 100rpx;
  background-color: #fff;
  display: flex;
  align-items: center;
  box-shadow: 0 -1px 5px rgba(0, 0, 0, 0.1);
  
  .icon-btn {
    width: 120rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 24rpx;
    color: #666;
    
    .icon {
      position: relative;
      
      .iconfont {
        font-size: 44rpx;
      }
      
      .badge {
        position: absolute;
        top: -10rpx;
        right: -10rpx;
        background-color: #fa436a;
        color: #fff;
        font-size: 20rpx;
        width: 30rpx;
        height: 30rpx;
        border-radius: 15rpx;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
  
  .action-btn {
    flex: 1;
    height: 80rpx;
    margin: 0 10rpx;
    border-radius: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
  }
  
  .cart-btn {
    background-color: #ffb800;
    color: #fff;
  }
  
  .buy-btn {
    background-color: #fa436a;
    color: #fff;
  }
}

/* 数量选择弹窗 */
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 998;
}

.popup-content {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  z-index: 999;
  border-radius: 20rpx 20rpx 0 0;
  padding: 30rpx;
  
  .popup-header {
    display: flex;
    margin-bottom: 30rpx;
    
    image {
      width: 160rpx;
      height: 160rpx;
      border-radius: 10rpx;
      margin-right: 20rpx;
    }
    
    .popup-info {
      flex: 1;
    }
  }
  
  .popup-body {
    .quantity-title {
      font-size: 28rpx;
      margin-bottom: 20rpx;
    }
    
    .quantity-control {
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 20rpx 0;
    }
    
    .quantity-control .minus,
    .quantity-control .plus {
      width: 60rpx;
      height: 60rpx;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36rpx;
    }
    
    .quantity-control input {
      width: 100rpx;
      height: 60rpx;
      text-align: center;
      margin: 0 20rpx;
      background: #f5f5f5;
    }
  }
  
  .popup-footer {
    .confirm-btn {
      width: 100%;
      height: 80rpx;
      line-height: 80rpx;
      text-align: center;
      background: #ff6b6b;
      color: #fff;
      border-radius: 40rpx;
      margin-top: 30rpx;
    }
  }
}
</style> 