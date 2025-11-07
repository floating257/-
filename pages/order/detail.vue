<template>
  <view class="container">
    <!-- 订单状态 -->
    <view class="status-section" :class="{ 'status-paid': order.status > 0 }">
      <view class="status-box">
        <text class="status-text">{{ getStatusText(order.status) }}</text>
        <text class="status-desc">{{ getStatusDesc(order.status) }}</text>
      </view>
    </view>
    
    <!-- 收货地址 -->
    <view class="address-section">
      <view class="address-info">
        <view class="info-row">
          <text class="name">{{ order.receiverName }}</text>
          <text class="phone">{{ order.receiverPhone }}</text>
        </view>
        <view class="address">{{ order.receiverAddress }}</view>
      </view>
    </view>
    
    <!-- 商品列表 -->
    <view class="product-section">
      <view class="product-item" v-for="(item, index) in orderItems" :key="index">
        <image :src="item.productImage || '/static/images/product-default.png'" mode="aspectFill"></image>
        <view class="product-info">
          <text class="product-name">{{ item.productName }}</text>
          <view class="product-price-box">
            <text class="product-price">¥{{ item.productPrice }}</text>
            <text class="product-quantity">×{{ item.quantity }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 订单信息 -->
    <view class="order-info-section">
      <view class="info-item">
        <text class="label">订单编号：</text>
        <text class="value">{{ order.orderNo }}</text>
      </view>
      <view class="info-item">
        <text class="label">创建时间：</text>
        <text class="value">{{ formatDate(order.createTime) }}</text>
      </view>
      <view class="info-item" v-if="order.payTime">
        <text class="label">支付时间：</text>
        <text class="value">{{ formatDate(order.payTime) }}</text>
      </view>
      <view class="info-item" v-if="order.deliveryTime">
        <text class="label">发货时间：</text>
        <text class="value">{{ formatDate(order.deliveryTime) }}</text>
      </view>
      <view class="info-item" v-if="order.receiveTime">
        <text class="label">收货时间：</text>
        <text class="value">{{ formatDate(order.receiveTime) }}</text>
      </view>
    </view>
    
    <!-- 订单金额 -->
    <view class="amount-section">
      <view class="amount-item">
        <text class="label">商品金额</text>
        <text class="value">¥{{ order.totalAmount }}</text>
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
        <text class="value">¥{{ order.totalAmount }}</text>
      </view>
    </view>
    
    <!-- 底部操作栏 -->
    <view class="footer" v-if="order.status === 0 || order.status === 2">
      <view class="btn btn-default" v-if="order.status === 0" @click="cancelOrder">取消订单</view>
      <view class="btn btn-primary" v-if="order.status === 0" @click="payOrder">立即付款</view>
      <view class="btn btn-primary" v-if="order.status === 2" @click="confirmReceive">确认收货</view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      id: null,
      orderNo: null,
      order: {},
      orderItems: []
    }
  },
  onLoad(options) {
    this.id = options.id
    this.orderNo = options.orderNo
    this.loadOrderDetail()
  },
  methods: {
    // 加载订单详情
    async loadOrderDetail() {
      uni.showLoading({
        title: '加载中...'
      })
      
      try {
        let res
        if (this.id) {
          res = await this.$api.getOrderDetail(this.id)
        } else if (this.orderNo) {
          res = await this.$api.getOrderByOrderNo(this.orderNo)
        } else {
          throw new Error('缺少订单ID或订单号')
        }
        
        if (res.code === 200) {
          this.order = res.data
          // 获取订单项
          await this.loadOrderItems()
        } else {
          throw new Error(res.message || '获取订单详情失败')
        }
        
        uni.hideLoading()
      } catch (error) {
        uni.hideLoading()
        uni.showToast({
          title: error.message || '加载订单详情失败',
          icon: 'none'
        })
        
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      }
    },
    
    // 加载订单项
    async loadOrderItems() {
      try {
        let res
        if (this.order.id) {
          res = await this.$api.getOrderItems(this.order.id)
        } else if (this.order.orderNo) {
          res = await this.$api.getOrderItemsByOrderNo(this.order.orderNo)
        }
        
        if (res && res.code === 200) {
          this.orderItems = res.data || []
        }
      } catch (e) {
        console.error('加载订单项失败：', e)
      }
    },
    
    // 获取订单状态文本
    getStatusText(status) {
      const statusMap = {
        0: '待付款',
        1: '待发货',
        2: '待收货',
        3: '已完成',
        4: '已取消'
      }
      return statusMap[status] || '未知状态'
    },
    
    // 获取订单状态描述
    getStatusDesc(status) {
      const descMap = {
        0: '请在30分钟内完成支付，超时订单将自动取消',
        1: '商家正在备货中，请耐心等待',
        2: '商品已发出，请注意查收',
        3: '订单已完成',
        4: '订单已取消'
      }
      return descMap[status] || ''
    },
    
    // 格式化日期
    formatDate(timestamp) {
      if (!timestamp) return ''
      
      const date = new Date(timestamp)
      const year = date.getFullYear()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const hour = date.getHours().toString().padStart(2, '0')
      const minute = date.getMinutes().toString().padStart(2, '0')
      const second = date.getSeconds().toString().padStart(2, '0')
      
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`
    },
    
    // 取消订单
    cancelOrder() {
      uni.showModal({
        title: '提示',
        content: '确定要取消该订单吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({
              title: '处理中...'
            })
            
            this.$api.cancelOrder(this.order.orderNo).then(res => {
              uni.hideLoading()
              if (res.code === 200) {
                uni.showToast({
                  title: '取消成功',
                  icon: 'success'
                })
                
                // 重新加载订单详情
                this.loadOrderDetail()
              } else {
                uni.showToast({
                  title: res.message || '取消失败',
                  icon: 'none'
                })
              }
            }).catch(() => {
              uni.hideLoading()
              uni.showToast({
                title: '取消失败',
                icon: 'none'
              })
            })
          }
        }
      })
    },
    
    // 支付订单
    payOrder() {
      uni.showLoading({
        title: '处理中...'
      })
      
      this.$api.payOrder(this.order.orderNo).then(res => {
        uni.hideLoading()
        if (res.code === 200) {
          uni.showToast({
            title: '支付成功',
            icon: 'success'
          })
          
          // 重新加载订单详情
          this.loadOrderDetail()
        } else {
          uni.showToast({
            title: res.message || '支付失败',
            icon: 'none'
          })
        }
      }).catch(() => {
        uni.hideLoading()
        uni.showToast({
          title: '支付失败',
          icon: 'none'
        })
      })
    },
    
    // 确认收货
    confirmReceive() {
      uni.showModal({
        title: '提示',
        content: '确认已收到商品？',
        success: (res) => {
          if (res.confirm) {
            uni.showLoading({
              title: '处理中...'
            })
            
            this.$api.confirmReceiveOrder(this.order.orderNo).then(res => {
              uni.hideLoading()
              if (res.code === 200) {
                uni.showToast({
                  title: '确认收货成功',
                  icon: 'success'
                })
                
                // 重新加载订单详情
                this.loadOrderDetail()
              } else {
                uni.showToast({
                  title: res.message || '确认收货失败',
                  icon: 'none'
                })
              }
            }).catch(err => {
              uni.hideLoading()
              uni.showToast({
                title: '确认收货失败',
                icon: 'none'
              })
            })
          }
        }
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

/* 订单状态 */
.status-section {
  background-color: #fa436a;
  padding: 40rpx 30rpx;
  color: #fff;
  
  &.status-paid {
    background-color: #27ba9b;
  }
  
  .status-box {
    .status-text {
      font-size: 36rpx;
      font-weight: bold;
      margin-bottom: 10rpx;
      display: block;
    }
    
    .status-desc {
      font-size: 26rpx;
      opacity: 0.8;
    }
  }
}

/* 收货地址 */
.address-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .address-info {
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
}

/* 商品列表 */
.product-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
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

/* 订单信息 */
.order-info-section {
  background-color: #fff;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .info-item {
    display: flex;
    margin-bottom: 20rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .label {
      width: 160rpx;
      font-size: 26rpx;
      color: #999;
    }
    
    .value {
      flex: 1;
      font-size: 26rpx;
      color: #333;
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
      font-size: 26rpx;
      color: #666;
    }
    
    .value {
      font-size: 26rpx;
      color: #333;
    }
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
  justify-content: flex-end;
  padding: 0 30rpx;
  box-sizing: border-box;
  box-shadow: 0 -1px 5px rgba(0, 0, 0, 0.1);
  
  .btn {
    height: 70rpx;
    padding: 0 40rpx;
    border-radius: 35rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    margin-left: 20rpx;
  }
  
  .btn-default {
    background-color: #fff;
    color: #666;
    border: 1rpx solid #ddd;
  }
  
  .btn-primary {
    background-color: #fa436a;
    color: #fff;
  }
}
</style> 