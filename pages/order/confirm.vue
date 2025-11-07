<template>
  <view class="container">
    <!-- 收货地址 -->
    <view class="address-section" @click="chooseAddress">
      <view class="address-info" v-if="address">
        <view class="user-info">
          <text class="name">{{address.name}}</text>
          <text class="phone">{{address.phone}}</text>
        </view>
        <view class="address-detail">{{address.province}}{{address.city}}{{address.area}}{{address.detail}}</view>
      </view>
      <view class="no-address" v-else>
        <text>请选择收货地址</text>
      </view>
      <text class="iconfont icon-right">></text>
    </view>

    <!-- 商品列表 -->
    <view class="goods-list">
      <view class="goods-item" v-for="(item, index) in orderItems" :key="index">
        <image class="goods-image" :src="item.image" mode="aspectFill"></image>
        <view class="goods-info">
          <view class="goods-name">{{item.name}}</view>
          <view class="goods-price">¥{{item.price}}</view>
          <view class="goods-quantity">x{{item.quantity}}</view>
        </view>
      </view>
    </view>

    <!-- 配送方式 -->
    <view class="delivery-section">
      <text class="section-title">配送方式</text>
      <view class="delivery-options">
        <view class="delivery-option" :class="{ active: deliveryType === 'express' }" @click="deliveryType = 'express'">
          <text>快递配送</text>
          <text class="delivery-fee">¥10</text>
        </view>
        <view class="delivery-option" :class="{ active: deliveryType === 'self' }" @click="deliveryType = 'self'">
          <text>到店自提</text>
          <text class="delivery-fee">免运费</text>
        </view>
      </view>
    </view>

    <!-- 订单备注 -->
    <view class="remark-section">
      <text class="section-title">订单备注</text>
      <input type="text" v-model="remark" placeholder="请输入订单备注（选填）" />
    </view>

    <!-- 底部结算栏 -->
    <view class="footer">
      <view class="total-info">
        <text>共{{totalQuantity}}件商品</text>
        <text class="total-price">合计：¥{{totalAmount}}</text>
      </view>
      <button class="submit-btn" @click="submitOrder">立即支付</button>
    </view>
  </view>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data() {
    return {
      address: null,
      orderItems: [],
      deliveryType: 'express',
      remark: ''
    }
  },
  computed: {
    ...mapState('user', ['userInfo']),
    
    totalQuantity() {
      return this.orderItems.reduce((sum, item) => sum + item.quantity, 0)
    },
    
    totalAmount() {
      const goodsAmount = this.orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
      const deliveryFee = this.deliveryType === 'express' ? 10 : 0
      return (goodsAmount + deliveryFee).toFixed(2)
    }
  },
  onLoad() {
    this.loadCheckoutItems()
    this.loadAddress()
  },
  onShow() {
    // 页面每次显示时重新加载地址，确保从地址页面返回时能更新选中的地址
    this.loadAddress()
  },
  methods: {
    // 加载结算商品信息
    loadCheckoutItems() {
      try {
        const items = uni.getStorageSync('checkoutItems')
        if (items) {
          this.orderItems = items
        } else {
          uni.showToast({
            title: '未找到结算商品',
            icon: 'none'
          })
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      } catch (e) {
        console.error('加载结算商品失败：', e)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      }
    },
    
    // 加载默认收货地址
    loadAddress() {
      // 先查看是否有选中的地址
      const selectedAddress = uni.getStorageSync('selectedAddress')
      if (selectedAddress) {
        this.address = selectedAddress
        // 使用后清除，避免影响下次选择
        uni.removeStorageSync('selectedAddress')
        return
      }
      
      // 如果没有选中的地址，则加载默认地址
      try {
        const addressList = uni.getStorageSync('addressList')
        if (addressList) {
          const addresses = JSON.parse(addressList)
          // 查找默认地址
          const defaultAddress = addresses.find(item => item.isDefault)
          if (defaultAddress) {
            this.address = defaultAddress
          } else if (addresses.length > 0) {
            // 如果没有默认地址，使用第一个地址
            this.address = addresses[0]
          }
        }
      } catch (e) {
        console.error('加载地址失败：', e)
      }
    },
    
    // 选择收货地址
    chooseAddress() {
      uni.navigateTo({
        url: '/pages/user/address?choose=1'
      })
    },
    
    // 提交订单
    async submitOrder() {
      if (!this.address) {
        uni.showToast({
          title: '请选择收货地址',
          icon: 'none'
        })
        return
      }
      
      // 获取用户ID，如果没有则使用临时ID
      const userId = (this.userInfo && this.userInfo.id) ? this.userInfo.id : 1
      
      try {
        // 显示加载提示
        uni.showLoading({
          title: '正在提交订单...'
        })
        
        // 确保商品数据格式正确
        const formattedItems = this.orderItems.map(item => ({
          id: parseInt(item.id || item.productId || 1),
          name: item.name || item.productName || '商品',
          image: item.image || item.productImage || 'default.jpg',
          price: parseFloat(item.price || item.productPrice || 0),
          quantity: parseInt(item.quantity || 1)
        }))
        
        // 创建订单数据，直接包含商品信息
        const orderData = {
          userId: userId,
          receiverName: this.address.name,
          receiverPhone: this.address.phone,
          receiverAddress: `${this.address.province}${this.address.city}${this.address.area}${this.address.detail}`,
          items: formattedItems
        }
        
        // 调用后端API创建订单
        const [err, res] = await uni.request({
          url: 'http://localhost:8080/api/orders/create',
          method: 'POST',
          header: {
            'Content-Type': 'application/json'
          },
          data: JSON.stringify(orderData)
        })
        
        // 处理请求错误
        if (err) {
          throw new Error('网络请求失败: ' + JSON.stringify(err))
        }
        
        if (!res) {
          throw new Error('未收到服务器响应')
        }
        
        if (res.statusCode !== 200) {
          throw new Error(`服务器响应错误(${res.statusCode}): ${res.data ? JSON.stringify(res.data) : '无响应数据'}`)
        }
        
        if (!res.data || res.data.code !== 200) {
          throw new Error(res.data ? res.data.message : '创建订单失败，服务器未返回错误信息')
        }
        
        // 获取订单号
        const orderNo = res.data.data
        
        if (!orderNo) {
          throw new Error('创建订单成功但未返回订单号')
        }
        
        // 模拟支付过程
        uni.showLoading({
          title: '正在支付...'
        })
        
        // 延迟模拟支付完成
        setTimeout(async () => {
          try {
            // 调用后端支付API
            const [payErr, payRes] = await uni.request({
              url: `http://localhost:8080/api/orders/pay/${orderNo}`,
              method: 'POST'
            })
            
            // 隐藏加载提示
            uni.hideLoading()
            
            // 处理支付请求错误
            if (payErr || !payRes || payRes.statusCode !== 200 || payRes.data.code !== 200) {
              throw new Error((payRes && payRes.data && payRes.data.message) || '支付失败')
            }
            
            // 清除结算信息
            uni.removeStorageSync('checkoutItems')
            
            // 显示支付成功提示
            uni.showModal({
              title: '支付成功',
              content: '订单已提交成功',
              showCancel: false,
              success: () => {
                // 删除已结算的商品
                this.removeSettledItems()
                
                // 跳转到购物车页面
                uni.switchTab({
                  url: '/pages/cart/cart'
                })
              }
            })
          } catch (error) {
            uni.hideLoading()
            console.error('支付失败:', error)
            uni.showToast({
              title: error.message || '支付失败',
              icon: 'none',
              duration: 3000
            })
          }
        }, 1500)
      } catch (error) {
        uni.hideLoading()
        console.error('订单提交失败:', error)
        uni.showToast({
          title: error.message || '订单提交失败',
          icon: 'none',
          duration: 3000
        })
      }
    },
    
    // 删除已结算的商品
    removeSettledItems() {
      try {
        const settledItemIds = this.orderItems.map(item => item.id)
        
        // 更新本地存储的购物车
        const cart = uni.getStorageSync('cart')
        if (cart) {
          const cartItems = JSON.parse(cart)
          const newCartItems = cartItems.filter(item => !settledItemIds.includes(item.id))
          uni.setStorageSync('cart', JSON.stringify(newCartItems))
        }
      } catch (e) {
        console.error('删除已结算商品失败：', e)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding-bottom: 120rpx;
  background: #f5f5f5;
  min-height: 100vh;
}

.address-section {
  background: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  position: relative;
}

.address-info {
  flex: 1;
}

.user-info {
  margin-bottom: 10rpx;
}

.name {
  font-size: 32rpx;
  font-weight: bold;
  margin-right: 20rpx;
}

.phone {
  color: #666;
}

.address-detail {
  font-size: 28rpx;
  color: #333;
}

.no-address {
  color: #999;
  font-size: 28rpx;
}

.icon-right {
  color: #999;
  font-size: 32rpx;
}

.goods-list {
  background: #fff;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.goods-item {
  display: flex;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #eee;
}

.goods-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 10rpx;
  margin-right: 20rpx;
}

.goods-info {
  flex: 1;
}

.goods-name {
  font-size: 28rpx;
  margin-bottom: 10rpx;
}

.goods-price {
  color: #42b983;
  font-size: 32rpx;
  font-weight: bold;
}

.goods-quantity {
  color: #999;
  font-size: 28rpx;
}

.delivery-section,
.remark-section {
  background: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 20rpx;
}

.delivery-options {
  display: flex;
  gap: 20rpx;
}

.delivery-option {
  flex: 1;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #ddd;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.delivery-option.active {
  border-color: #42b983;
  color: #42b983;
}

.delivery-fee {
  margin-left: 10rpx;
  color: #999;
}

.remark-section input {
  width: 100%;
  height: 80rpx;
  background: #f5f5f5;
  border-radius: 10rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
}

.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
}

.total-info {
  flex: 1;
  font-size: 28rpx;
}

.total-price {
  color: #42b983;
  font-size: 36rpx;
  font-weight: bold;
  margin-left: 20rpx;
}

.submit-btn {
  width: 240rpx;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  background: linear-gradient(135deg, #5ccea0, #42b983);
  color: #fff;
  border-radius: 40rpx;
  font-size: 28rpx;
  box-shadow: 0 4rpx 10rpx rgba(66, 185, 131, 0.3);
}
</style> 