<template>
  <view class="container">
    <!-- 订单状态标签页 -->
    <view class="tabs">
      <view 
        class="tab-item" 
        v-for="(tab, index) in tabs" 
        :key="index"
        :class="{ active: currentTab === index }"
        @click="currentTab = index"
      >
        {{tab}}
      </view>
    </view>

    <!-- 订单列表 -->
    <view class="order-list" v-if="filteredOrders.length > 0">
      <view class="order-item" v-for="(order, index) in filteredOrders" :key="index" @click="goToDetail(order.id)">
        <view class="order-header">
          <text class="order-no">订单号：{{order.orderNo}}</text>
          <text class="order-status">{{getStatusText(order.status)}}</text>
        </view>
        
        <view class="goods-list" v-if="order.orderItems && order.orderItems.length > 0">
          <view class="goods-item" v-for="(item, itemIndex) in order.orderItems" :key="itemIndex">
            <image class="goods-image" :src="item.productImage" mode="aspectFill"></image>
            <view class="goods-info">
              <view class="goods-name">{{item.productName}}</view>
              <view class="goods-price">¥{{item.productPrice}}</view>
              <view class="goods-quantity">x{{item.quantity}}</view>
            </view>
          </view>
        </view>
        
        <view class="order-footer">
          <view class="total-info">
            <text>共{{getTotalQuantity(order.orderItems || [])}}件商品</text>
            <text class="total-price">合计：¥{{order.totalAmount}}</text>
          </view>
          <view class="order-actions">
            <button 
              class="action-btn" 
              v-if="order.status === 0"
              @click.stop="cancelOrder(order)"
            >取消订单</button>
            <button 
              class="action-btn primary" 
              v-if="order.status === 0"
              @click.stop="payOrder(order)"
            >立即支付</button>
            <button 
              class="action-btn" 
              v-if="order.status === 2"
              @click.stop="confirmReceive(order)"
            >确认收货</button>
            <button 
              class="action-btn" 
              v-if="order.status === 3"
              @click.stop="deleteOrder(order)"
            >删除订单</button>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <image src="/static/images/empty-cart.png" mode="aspectFit"></image>
      <text>暂无相关订单</text>
    </view>
  </view>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data() {
    return {
      tabs: ['全部', '待付款', '待发货', '待收货', '已完成'],
      currentTab: 0,
      orders: []
    }
  },
  computed: {
    ...mapState('user', ['userInfo']),
    
    filteredOrders() {
      if (this.currentTab === 0) return this.orders
      
      // 修正状态映射：0-待付款，1-待发货，2-待收货，3-已完成，4-已取消
      return this.orders.filter(order => order.status === this.currentTab - 1)
    }
  },
  onLoad(options) {
    // 如果有currentTab参数，则切换到对应标签
    if (options.currentTab !== undefined) {
      this.currentTab = parseInt(options.currentTab)
    }
  },
  onShow() {
    if (this.userInfo && this.userInfo.id) {
      this.loadOrders()
    } else {
      uni.showToast({
        title: '请先登录',
        icon: 'none'
      })
      setTimeout(() => {
        uni.navigateTo({
          url: '/pages/user/login'
        })
      }, 1500)
    }
  },
  methods: {
    // 加载订单列表
    async loadOrders() {
      try {
        uni.showLoading({
          title: '加载中...'
        })
        
        const res = await this.$api.getOrderList(this.userInfo.id)
        
        if (res.code === 200) {
          this.orders = res.data || []
          
          // 获取每个订单的订单项
          for (let order of this.orders) {
            await this.loadOrderItems(order)
          }
        } else {
          throw new Error(res.message)
        }
        
        uni.hideLoading()
      } catch (e) {
        uni.hideLoading()
        console.error('加载订单失败：', e)
        uni.showToast({
          title: '加载订单失败',
          icon: 'none'
        })
      }
    },
    
    // 加载订单项
    async loadOrderItems(order) {
      try {
        const res = await this.$api.getOrderItemsByOrderNo(order.orderNo)
        if (res.code === 200) {
          order.orderItems = res.data || []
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
    
    // 计算商品总数量
    getTotalQuantity(items) {
      return items.reduce((sum, item) => sum + item.quantity, 0)
    },
    
    // 跳转到订单详情
    goToDetail(id) {
      uni.navigateTo({
        url: `/pages/order/detail?id=${id}`
      })
    },
    
    // 取消订单
    async cancelOrder(order) {
      uni.showModal({
        title: '提示',
        content: '确定要取消该订单吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({
                title: '处理中...'
              })
              
              const result = await this.$api.cancelOrder(order.orderNo)
              
              uni.hideLoading()
              if (result.code === 200) {
                uni.showToast({
                  title: '取消成功',
                  icon: 'success'
                })
                this.loadOrders()
              } else {
                throw new Error(result.message)
              }
            } catch (error) {
              uni.hideLoading()
              uni.showToast({
                title: error.message || '取消订单失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },
    
    // 支付订单
    async payOrder(order) {
      uni.showLoading({
        title: '正在支付...'
      })
      
      try {
        const result = await this.$api.payOrder(order.orderNo)
        
        uni.hideLoading()
        if (result.code === 200) {
          uni.showModal({
            title: '支付成功',
            content: '订单已支付成功',
            showCancel: false,
            success: () => {
              this.loadOrders()
            }
          })
        } else {
          throw new Error(result.message)
        }
      } catch (error) {
        uni.hideLoading()
        uni.showToast({
          title: error.message || '支付失败',
          icon: 'none'
        })
      }
    },
    
    // 确认收货
    async confirmReceive(order) {
      uni.showModal({
        title: '提示',
        content: '确定要确认收货吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({
                title: '处理中...'
              })
              
              const result = await this.$api.confirmReceiveOrder(order.orderNo)
              
              uni.hideLoading()
              if (result.code === 200) {
                uni.showToast({
                  title: '确认收货成功',
                  icon: 'success'
                })
                this.loadOrders()
              } else {
                throw new Error(result.message)
              }
            } catch (error) {
              uni.hideLoading()
              uni.showToast({
                title: error.message || '确认收货失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },
    
    // 删除订单
    async deleteOrder(order) {
      uni.showModal({
        title: '提示',
        content: '确定要删除该订单吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({
                title: '处理中...'
              })
              
              const result = await this.$api.deleteCartItem(order.id)
              
              uni.hideLoading()
              if (result.code === 200) {
                uni.showToast({
                  title: '删除成功',
                  icon: 'success'
                })
                this.loadOrders()
              } else {
                throw new Error(result.message)
              }
            } catch (error) {
              uni.hideLoading()
              uni.showToast({
                title: error.message || '删除订单失败',
                icon: 'none'
              })
            }
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f5f7f9;
  position: relative;
  padding-bottom: 30rpx;
}

.tabs {
  display: flex;
  background: #fff;
  padding: 20rpx 0;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.tab-item {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  color: #666;
  position: relative;
  padding: 16rpx 0;
  transition: all 0.3s;
  
  &.active {
    color: #42b983;
    font-weight: bold;
    
    &::after {
      content: '';
      position: absolute;
      bottom: -4rpx;
      left: 50%;
      transform: translateX(-50%);
      width: 40rpx;
      height: 4rpx;
      background: #42b983;
      border-radius: 2rpx;
    }
  }
}

.order-list {
  padding: 20rpx;
}

.order-item {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  
  &:active {
    transform: scale(0.99);
  }
}

.order-header {
  padding: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-no {
  font-size: 24rpx;
  color: #999;
}

.order-status {
  font-size: 28rpx;
  color: #42b983;
  font-weight: 500;
}

.goods-list {
  padding: 24rpx;
}

.goods-item {
  display: flex;
  margin-bottom: 24rpx;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.goods-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  margin-right: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.goods-name {
  font-size: 28rpx;
  margin-bottom: 10rpx;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.goods-price {
  color: #42b983;
  font-size: 32rpx;
  font-weight: bold;
}

.goods-quantity {
  color: #999;
  font-size: 28rpx;
  margin-top: 8rpx;
}

.order-footer {
  padding: 24rpx;
  border-top: 1rpx solid #f0f0f0;
  background-color: #fafafa;
}

.total-info {
  text-align: right;
  margin-bottom: 20rpx;
  font-size: 28rpx;
  color: #666;
}

.total-price {
  color: #42b983;
  font-size: 36rpx;
  font-weight: bold;
  margin-left: 20rpx;
}

.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 20rpx;
}

.action-btn {
  min-width: 160rpx;
  height: 60rpx;
  line-height: 60rpx;
  text-align: center;
  border-radius: 30rpx;
  font-size: 24rpx;
  background: #f5f7f9;
  color: #666;
  border: 1rpx solid #e0e0e0;
  
  &.primary {
    background: linear-gradient(135deg, #5ccea0, #42b983);
    color: #fff;
    border: none;
    box-shadow: 0 4rpx 8rpx rgba(66, 185, 131, 0.2);
  }
}

.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  width: 100%;
  
  image {
    width: 240rpx;
    height: 240rpx;
    margin-bottom: 30rpx;
    opacity: 0.8;
  }
  
  text {
    font-size: 32rpx;
    color: #999;
    display: block;
  }
}
</style> 