<template>
  <view class="container">
    <!-- 收货地址 -->
    <view class="address-section" @click="navToAddress">
      <view class="address-info" v-if="address">
        <view class="info-row">
          <text class="name">{{ address.name }}</text>
          <text class="phone">{{ address.phone }}</text>
        </view>
        <view class="address">{{ address.province + address.city + address.district + address.detail }}</view>
      </view>
      <view class="address-empty" v-else>
        <text>请选择收货地址</text>
      </view>
      <text class="iconfont icon-right"></text>
    </view>
    
    <!-- 商品列表 -->
    <view class="product-section">
      <view class="section-title">商品信息</view>
      <view class="product-list">
        <view class="product-item" v-for="(item, index) in cartItems" :key="index">
          <image :src="item.product.image || '/static/images/product-default.png'" mode="aspectFill"></image>
          <view class="product-info">
            <text class="product-name">{{ item.product.name }}</text>
            <view class="product-price-box">
              <text class="product-price">¥{{ item.price }}</text>
              <text class="product-quantity">×{{ item.quantity }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 订单信息 -->
    <view class="order-info-section">
      <view class="info-item">
        <text class="label">配送方式</text>
        <text class="value">普通快递</text>
      </view>
      <view class="info-item">
        <text class="label">优惠券</text>
        <text class="value">无可用</text>
      </view>
      <view class="info-item">
        <text class="label">订单备注</text>
        <input class="input" type="text" v-model="remark" placeholder="选填，请先和商家协商一致" />
      </view>
    </view>
    
    <!-- 订单金额 -->
    <view class="amount-section">
      <view class="amount-item">
        <text class="label">商品金额</text>
        <text class="value">¥{{ totalAmount }}</text>
      </view>
      <view class="amount-item">
        <text class="label">运费</text>
        <text class="value">¥0.00</text>
      </view>
      <view class="amount-item">
        <text class="label">优惠</text>
        <text class="value">-¥0.00</text>
      </view>
      <view class="amount-item total">
        <text class="label">实付款</text>
        <text class="value">¥{{ totalAmount }}</text>
      </view>
    </view>
    
    <!-- 底部结算栏 -->
    <view class="footer">
      <view class="total-box">
        <text>合计：</text>
        <text class="price">¥{{ totalAmount }}</text>
      </view>
      <view class="submit-btn" @click="submitOrder">提交订单</view>
    </view>
  </view>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data() {
    return {
      cartItems: [],
      address: null,
      remark: '',
      isDirect: false // 是否直接购买
    }
  },
  computed: {
    ...mapState('user', ['userInfo']),
    
    // 商品总金额
    totalAmount() {
      return this.cartItems.reduce((total, item) => {
        return total + item.price * item.quantity
      }, 0).toFixed(2)
    }
  },
  onLoad(options) {
    // 判断是否直接购买
    if (options.direct) {
      this.isDirect = true
    }
    
    this.loadCartItems()
    this.loadAddress()
  },
  methods: {
    // 加载购物车商品
    loadCartItems() {
      // 从本地存储获取结算商品
      const checkoutItems = uni.getStorageSync('checkoutItems')
      if (checkoutItems) {
        this.cartItems = checkoutItems
      } else {
        // 如果没有结算商品，则获取全部购物车商品
        if (this.userInfo && this.userInfo.id) {
          this.$api.getCartList(this.userInfo.id).then(res => {
            if (res.code === 200) {
              this.cartItems = res.data
              // 获取商品详情
              this.cartItems.forEach(item => {
                this.$api.getProductDetail(item.productId).then(res => {
                  if (res.code === 200) {
                    item.product = res.data
                  }
                })
              })
            }
          })
        }
      }
    },
    
    // 加载收货地址
    loadAddress() {
      // 模拟获取默认收货地址
      this.address = {
        id: 1,
        name: '张三',
        phone: '13800138000',
        province: '广东省',
        city: '深圳市',
        district: '南山区',
        detail: '科技园1号楼',
        isDefault: 1
      }
    },
    
    // 跳转到地址管理页
    navToAddress() {
      uni.navigateTo({
        url: '/pages/user/address'
      })
    },
    
    // 提交订单
    submitOrder() {
      if (!this.address) {
        uni.showToast({
          title: '请选择收货地址',
          icon: 'none'
        })
        return
      }
      
      if (this.cartItems.length === 0) {
        uni.showToast({
          title: '请选择商品',
          icon: 'none'
        })
        return
      }
      
      uni.showLoading({
        title: '提交中...'
      })
      
      // 构建订单数据
      const orderData = {
        userId: this.userInfo.id,
        receiverName: this.address.name,
        receiverPhone: this.address.phone,
        receiverAddress: this.address.province + this.address.city + this.address.district + this.address.detail,
        totalAmount: this.totalAmount,
        remark: this.remark,
        orderItems: this.cartItems.map(item => {
          return {
            productId: item.productId,
            productName: item.product.name,
            image: item.product.image,
            price: item.price,
            quantity: item.quantity
          }
        })
      }
      
      // 调用创建订单接口
      this.$api.createOrder(orderData).then(res => {
        uni.hideLoading()
        if (res.code === 200) {
          // 清除结算商品
          uni.removeStorageSync('checkoutItems')
          
          // 跳转到订单详情页
          uni.redirectTo({
            url: `/pages/order/detail?id=${res.data.id}`
          })
        } else {
          uni.showToast({
            title: res.message || '提交失败',
            icon: 'none'
          })
        }
      }).catch(() => {
        uni.hideLoading()
        uni.showToast({
          title: '提交失败',
          icon: 'none'
        })
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 0;
  padding-bottom: 100rpx;
}

/* 收货地址 */
.address-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  position: relative;
  
  .address-info {
    flex: 1;
    
    .info-row {
      display: flex;
      align-items: center;
      margin-bottom: 10rpx;
      
      .name {
        font-size: 30rpx;
        font-weight: bold;
        color: #333;
        margin-right: 20rpx;
      }
      
      .phone {
        font-size: 28rpx;
        color: #666;
      }
    }
    
    .address {
      font-size: 28rpx;
      color: #666;
      line-height: 1.5;
    }
  }
  
  .address-empty {
    flex: 1;
    font-size: 30rpx;
    color: #999;
  }
  
  .iconfont {
    font-size: 40rpx;
    color: #ccc;
  }
  
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 10rpx;
    background-image: linear-gradient(to right, #ff6b6b 0%, #ffb88c 100%);
    transform: scaleY(0.5);
  }
}

/* 商品列表 */
.product-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .section-title {
    font-size: 30rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 30rpx;
  }
  
  .product-list {
    .product-item {
      display: flex;
      margin-bottom: 30rpx;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      image {
        width: 160rpx;
        height: 160rpx;
        border-radius: 10rpx;
        margin-right: 20rpx;
      }
      
      .product-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        
        .product-name {
          font-size: 28rpx;
          color: #333;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          overflow: hidden;
        }
        
        .product-price-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          
          .product-price {
            font-size: 30rpx;
            color: #fa436a;
          }
          
          .product-quantity {
            font-size: 26rpx;
            color: #999;
          }
        }
      }
    }
  }
}

/* 订单信息 */
.order-info-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .info-item {
    display: flex;
    align-items: center;
    margin-bottom: 30rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .label {
      width: 160rpx;
      font-size: 28rpx;
      color: #333;
    }
    
    .value {
      flex: 1;
      font-size: 28rpx;
      color: #666;
    }
    
    .input {
      flex: 1;
      height: 60rpx;
      font-size: 28rpx;
    }
  }
}

/* 订单金额 */
.amount-section {
  background-color: #fff;
  padding: 30rpx;
  
  .amount-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    &.total {
      border-top: 1rpx solid #f5f5f5;
      padding-top: 20rpx;
      
      .label, .value {
        font-size: 30rpx;
        font-weight: bold;
        color: #fa436a;
      }
    }
    
    .label {
      font-size: 28rpx;
      color: #333;
    }
    
    .value {
      font-size: 28rpx;
      color: #333;
    }
  }
}

/* 底部结算栏 */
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
  
  .total-box {
    flex: 1;
    padding-left: 30rpx;
    font-size: 28rpx;
    color: #333;
    
    .price {
      font-size: 32rpx;
      color: #fa436a;
      font-weight: bold;
    }
  }
  
  .submit-btn {
    width: 280rpx;
    height: 100%;
    background-color: #fa436a;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 30rpx;
  }
}
</style> 