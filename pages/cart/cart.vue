<template>
  <view class="container">
    <!-- 购物车标题 -->
    <view class="cart-header" v-if="cartList.length > 0">
      <view class="title">
        <text class="title-icon">🛒</text>
        <text>我的购物车</text>
      </view>
      <text class="edit-btn">管理</text>
    </view>
    
    <!-- 购物车列表 -->
    <view class="cart-list" v-if="cartList.length > 0">
      <view class="cart-item" v-for="(item, index) in cartList" :key="index" :class="{ selected: item.selected }">
        <view class="checkbox" @click="toggleSelect(index)">
          <text class="iconfont" :class="item.selected ? 'icon-checkbox-checked' : 'icon-checkbox'">✓</text>
        </view>
        <image class="product-image" :src="item.image" mode="aspectFill" @click="navToDetail(item.id)"></image>
        <view class="product-info">
          <view class="product-name">{{item.name}}</view>
          <view class="product-price">{{item.price}}</view>
          <view class="quantity-control">
            <text class="minus" @click="changeQuantity(index, -1)">-</text>
            <input type="number" v-model="item.quantity" @blur="validateQuantity(index)" />
            <text class="plus" @click="changeQuantity(index, 1)">+</text>
          </view>
        </view>
        <text class="delete-btn" @click="deleteCartItem(index)">删除</text>
      </view>
    </view>
    
    <!-- 空购物车提示 -->
    <view class="empty-cart" v-else>
      <image src="/static/images/empty-cart.png" mode="aspectFit"></image>
      <text>购物车还是空的，快去选购吧~</text>
      <button class="go-shopping" @click="navToIndex">去购物</button>
    </view>
    
    <!-- 底部结算栏 -->
    <view class="footer" v-if="cartList.length > 0">
      <view class="select-all" @click="toggleSelectAll">
        <text class="iconfont" :class="isAllSelected ? 'icon-checkbox-checked' : 'icon-checkbox'">✓</text>
        <text>全选</text>
      </view>
      <view class="total-info">
        <view class="total-price">
          合计:<text class="price">¥{{totalPrice}}</text>
        </view>
        <view class="selected-count">已选{{selectedCount}}件</view>
      </view>
      <button class="checkout-btn" :class="{ disabled: selectedCount === 0 }" @click="checkout">
        结算({{selectedCount}})
      </button>
    </view>
  </view>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  data() {
    return {
      cartList: []
    }
  },
  computed: {
    ...mapState('user', ['isLogin', 'userInfo']),
    
    // 是否全选
    isAllSelected() {
      return this.cartList.length > 0 && this.cartList.every(item => item.selected)
    },
    
    // 选中商品数量
    selectedCount() {
      return this.cartList.filter(item => item.selected).length
    },
    
    // 选中的商品总价
    totalPrice() {
      return this.cartList
        .filter(item => item.selected)
        .reduce((sum, item) => sum + item.price * item.quantity, 0)
        .toFixed(2)
    }
  },
  onShow() {
    this.checkLoginAndLoadData()
  },
  methods: {
    ...mapActions('user', ['checkLogin', 'getUserInfo']),
    
    // 检查登录状态并加载数据
    async checkLoginAndLoadData() {
      if (!this.isLogin) {
        uni.showModal({
          title: '提示',
          content: '请先登录',
          success: (res) => {
            if (res.confirm) {
              uni.navigateTo({
                url: '/pages/login/login'
              })
            }
          }
        })
        return
      }
      
      try {
        // 获取最新的用户信息
        await this.getUserInfo()
        // 加载购物车数据
        this.loadCartList()
      } catch (error) {
        console.error('加载数据失败：', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      }
    },
    
    // 加载购物车列表
    loadCartList() {
      try {
        const cartData = uni.getStorageSync('cart')
        if (cartData) {
          const parsedData = typeof cartData === 'string' ? JSON.parse(cartData) : cartData
          this.cartList = Array.isArray(parsedData) ? parsedData : []
        } else {
          this.cartList = []
        }
      } catch (e) {
        console.error('加载购物车数据失败：', e)
        this.cartList = []
      }
    },
    
    // 修改数量
    changeQuantity(index, step) {
      const newQuantity = this.cartList[index].quantity + step
      if (newQuantity < 1) return
      this.cartList[index].quantity = newQuantity
      this.updateCart()
    },
    
    // 验证输入的数量
    validateQuantity(index) {
      const item = this.cartList[index]
      if (!item.quantity || item.quantity < 1) {
        item.quantity = 1
      }
      this.updateCart()
    },
    
    // 删除购物车项
    deleteCartItem(index) {
      uni.showModal({
        title: '提示',
        content: '确定要删除这个商品吗？',
        success: (res) => {
          if (res.confirm) {
            this.cartList.splice(index, 1)
            this.updateCart()
          }
        }
      })
    },
    
    // 更新购物车
    updateCart() {
      try {
        const cartData = JSON.stringify(this.cartList)
        uni.setStorageSync('cart', cartData)
      } catch (e) {
        console.error('保存购物车数据失败：', e)
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    },
    
    // 选择/取消选择商品
    toggleSelect(index) {
      this.cartList[index].selected = !this.cartList[index].selected
      this.updateCart()
    },
    
    // 全选/取消全选
    toggleSelectAll() {
      const newStatus = !this.isAllSelected
      this.cartList.forEach(item => {
        item.selected = newStatus
      })
      this.updateCart()
    },
    // 跳转到商品详情
    navToDetail(id) {
      uni.navigateTo({
        url: `/pages/product/product?id=${id}`
      })
    },
    
    // 跳转到首页
    navToIndex() {
      uni.switchTab({
        url: '/pages/index/index'
      })
    },
    
    // 结算
    checkout() {
      if (!this.isLogin) {
        uni.showModal({
          title: '提示',
          content: '请先登录',
          success: (res) => {
            if (res.confirm) {
              uni.navigateTo({
                url: '/pages/login/login'
              })
            }
          }
        })
        return
      }
      
      const selectedItems = this.cartList.filter(item => item.selected)
      if (selectedItems.length === 0) {
        uni.showToast({
          title: '请选择要结算的商品',
          icon: 'none'
        })
        return
      }
      
      // 将结算信息存储到本地
      try {
        uni.setStorageSync('checkoutItems', selectedItems)
        // 跳转到订单确认页面
        uni.navigateTo({
          url: '/pages/order/confirm'
        })
      } catch (e) {
        console.error('保存结算信息失败：', e)
        uni.showToast({
          title: '结算失败',
          icon: 'none'
        })
      }
    },

    addToCart() {
      if (!this.selectedSpec) {
        uni.showToast({
          title: '请选择规格',
          icon: 'none'
        })
        return
      }

      try {
        const cartItem = {
          id: this.product.id,
          name: this.product.name,
          price: this.product.price,
          quantity: 1,
          image: this.product.images[0],
          spec: this.selectedSpec,
          selected: true
        }

        let cart = uni.getStorageSync('cart')
        cart = cart ? JSON.parse(cart) : []
        
        // 检查商品是否已在购物车中
        const existingItem = cart.find(item => 
          item.id === cartItem.id && item.spec === cartItem.spec
        )

        if (existingItem) {
          existingItem.quantity += 1
        } else {
          cart.push(cartItem)
        }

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
    },

    loadCartCount() {
      try {
        const cart = uni.getStorageSync('cart')
        if (cart) {
          const cartItems = JSON.parse(cart)
          this.cartCount = cartItems.length
        }
      } catch (e) {
        console.error('加载购物车数量失败：', e)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding-bottom: 180rpx;
  background: #f5f7f9;
  min-height: 100vh;
  position: relative;
}

.cart-header {
  background-color: #fff;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  
  .title {
    display: flex;
    align-items: center;
    
    .title-icon {
      margin-right: 10rpx;
      font-size: 32rpx;
    }
    
    text {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }
  }
  
  .edit-btn {
    font-size: 28rpx;
    color: #42b983;
  }
}

.cart-list {
  padding: 20rpx;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  background: #fff;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  position: relative;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
}

.checkbox {
  margin-right: 20rpx;
  width: 44rpx;
  height: 44rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &:active {
    transform: scale(1.2);
  }
}

.checkbox .iconfont {
  font-size: 32rpx;
  color: transparent;
}

.checkbox .icon-checkbox-checked {
  color: #42b983;
  border-color: #42b983;
}

.product-image {
  width: 180rpx;
  height: 180rpx;
  border-radius: 12rpx;
  margin-right: 25rpx;
  box-shadow: 0 4rpx 8rpx rgba(0,0,0,0.1);
  object-fit: cover;
}

.product-info {
  flex: 1;
  padding-right: 20rpx;
}

.product-name {
  font-size: 30rpx;
  margin-bottom: 12rpx;
  color: #333;
  font-weight: 500;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-price {
  color: #42b983;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 25rpx;
  
  &::before {
    content: '¥';
    font-size: 28rpx;
    margin-right: 4rpx;
  }
}

.quantity-control {
  display: flex;
  align-items: center;
  background: #f9f9f9;
  border-radius: 40rpx;
  width: fit-content;
  padding: 4rpx;
}

.quantity-control .minus,
.quantity-control .plus {
  width: 60rpx;
  height: 60rpx;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  border-radius: 50%;
  box-shadow: 0 2rpx 6rpx rgba(0,0,0,0.1);
  color: #555;
}

.quantity-control input {
  width: 80rpx;
  height: 60rpx;
  text-align: center;
  margin: 0 15rpx;
  background: transparent;
  border-radius: 6rpx;
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.delete-btn {
  position: absolute;
  right: 20rpx;
  top: 20rpx;
  color: #999;
  font-size: 28rpx;
  padding: 10rpx 20rpx;
  background: #f5f5f5;
  border-radius: 30rpx;
  transition: all 0.2s ease;
  
  &:active {
    background: #42b983;
    color: #fff;
  }
}

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 200rpx;
}

.empty-cart image {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 30rpx;
  opacity: 0.8;
}

.empty-cart text {
  color: #999;
  font-size: 30rpx;
  margin-bottom: 40rpx;
}

.go-shopping {
  width: 280rpx;
  height: 90rpx;
  line-height: 90rpx;
  text-align: center;
  background: linear-gradient(135deg, #5ccea0, #42b983);
  color: #fff;
  border-radius: 45rpx;
  font-size: 30rpx;
  font-weight: 500;
  box-shadow: 0 6rpx 12rpx rgba(66, 185, 131, 0.3);
  transition: all 0.3s ease;
  
  &:active {
    transform: translateY(4rpx);
    box-shadow: 0 2rpx 8rpx rgba(66, 185, 131, 0.2);
  }
}

.footer {
  position: fixed;
  bottom: 100rpx;
  left: 0;
  right: 0;
  height: 120rpx;
  background: #fff;
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0,0,0,0.08);
  z-index: 999;
  border-top-left-radius: 30rpx;
  border-top-right-radius: 30rpx;
}

.select-all {
  display: flex;
  align-items: center;
  margin-right: 20rpx;
  min-width: 120rpx;
}

.select-all .iconfont {
  font-size: 32rpx;
  color: transparent;
  margin-right: 10rpx;
  width: 44rpx;
  height: 44rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.select-all .icon-checkbox-checked {
  color: #42b983;
  border-color: #42b983;
}

.select-all text {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.total-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: 0 20rpx;
}

.total-price {
  font-size: 28rpx;
  color: #333;
  line-height: 1.2;
}

.total-price .price {
  color: #42b983;
  font-size: 40rpx;
  font-weight: bold;
  margin-left: 8rpx;
}

.selected-count {
  font-size: 26rpx;
  color: #999;
  margin-top: 8rpx;
}

.checkout-btn {
  width: 220rpx;
  height: 90rpx;
  line-height: 90rpx;
  text-align: center;
  background: linear-gradient(135deg, #5ccea0, #42b983);
  color: #fff;
  border-radius: 45rpx;
  font-size: 30rpx;
  font-weight: 500;
  margin: 0;
  padding: 0;
  border: none;
  box-shadow: 0 6rpx 12rpx rgba(66, 185, 131, 0.3);
  transition: all 0.3s ease;
  
  &:active {
    transform: translateY(4rpx);
    box-shadow: 0 2rpx 8rpx rgba(66, 185, 131, 0.2);
  }
}

.checkout-btn.disabled {
  background: linear-gradient(135deg, #ccc, #999);
  box-shadow: none;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.cart-item.selected {
  border: 2rpx solid rgba(66, 185, 131, 0.3);
}

/* 添加分割线 */
.cart-list::before {
  content: '';
  display: block;
  height: 20rpx;
  background: linear-gradient(to right, transparent, #5ccea0, transparent);
  opacity: 0.1;
  margin: 0 40rpx 20rpx 40rpx;
  border-radius: 10rpx;
}
</style> 