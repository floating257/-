<template>
  <view class="container">
    <view class="category-container">
      <!-- 左侧分类导航 -->
      <scroll-view class="nav-left" scroll-y>
        <view 
          v-for="(item, index) in categoryList" 
          :key="index" 
          class="nav-item" 
          :class="{ active: currentCategoryIndex === index }"
          @click="changeCategory(index)"
        >
          <text>{{ item.name }}</text>
        </view>
      </scroll-view>
      
      <!-- 右侧商品列表 -->
      <scroll-view class="product-right" scroll-y>
        <view class="category-title">
          <text>{{ currentCategory ? currentCategory.name : '全部商品' }}</text>
        </view>
        <view class="product-list">
          <view 
            class="product-item" 
            v-for="(item, index) in productList" 
            :key="index"
            @click="navToDetail(item.id)"
          >
            <image :src="item.image || '/static/images/product-default.png'" mode="aspectFill"></image>
            <view class="product-info">
              <text class="product-name">{{ item.name }}</text>
              <text class="product-price">¥ {{ item.price }}</text>
            </view>
          </view>
          
          <!-- 空状态 -->
          <view class="empty" v-if="productList.length === 0">
            <text>暂无商品</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      categoryList: [],
      currentCategoryIndex: 0,
      productList: []
    }
  },
  computed: {
    currentCategory() {
      return this.categoryList[this.currentCategoryIndex] || null
    }
  },
  onLoad(options) {
    // 如果有分类ID参数，则切换到对应分类
    if (options.id) {
      this.loadCategoryList().then(() => {
        const index = this.categoryList.findIndex(item => item.id == options.id)
        if (index !== -1) {
          this.changeCategory(index)
        }
      })
    } else {
      this.loadCategoryList().then(() => {
        this.loadProductList()
      })
    }
  },
  methods: {
    // 加载分类列表
    loadCategoryList() {
      return new Promise((resolve) => {
        this.$api.getCategoryList().then(res => {
          if (res.code === 200) {
            this.categoryList = res.data
            resolve()
          }
        })
      })
    },
    
    // 加载商品列表
    loadProductList() {
      if (!this.currentCategory) return
      
      uni.showLoading({
        title: '加载中...'
      })
      
      this.$api.getProductsByCategory(this.currentCategory.id).then(res => {
        uni.hideLoading()
        if (res.code === 200) {
          this.productList = res.data
        }
      }).catch(() => {
        uni.hideLoading()
      })
    },
    
    // 切换分类
    changeCategory(index) {
      if (this.currentCategoryIndex === index) return
      
      this.currentCategoryIndex = index
      this.productList = []
      this.loadProductList()
    },
    
    // 跳转到商品详情
    navToDetail(id) {
      uni.navigateTo({
        url: `/pages/product/product?id=${id}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 0;
  background-color: #f5f7f9;
}

.category-container {
  display: flex;
  height: 100vh;
  background-color: #fff;
}

/* 左侧分类导航 */
.nav-left {
  width: 200rpx;
  height: 100%;
  background-color: #f5f7f9;
  
  .nav-item {
    height: 100rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    color: #333;
    position: relative;
    
    &.active {
      color: #42b983;
      background-color: #fff;
      
      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 8rpx;
        height: 30rpx;
        background-color: #42b983;
      }
    }
  }
}

/* 右侧商品列表 */
.product-right {
  flex: 1;
  height: 100%;
  padding: 0 20rpx;
  
  .category-title {
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    color: #333;
    font-weight: bold;
    border-bottom: 1rpx solid #f5f5f5;
    position: relative;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60rpx;
      height: 4rpx;
      background-color: #42b983;
      border-radius: 2rpx;
    }
  }
  
  .product-list {
    display: flex;
    flex-wrap: wrap;
    padding-top: 20rpx;
    
    .product-item {
      width: 50%;
      padding: 10rpx;
      box-sizing: border-box;
      margin-bottom: 20rpx;
      
      image {
        width: 100%;
        height: 220rpx;
        border-radius: 12rpx;
        box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
      }
      
      .product-info {
        padding: 10rpx 0;
        
        .product-name {
          font-size: 26rpx;
          color: #333;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
          overflow: hidden;
        }
        
        .product-price {
          font-size: 30rpx;
          color: #42b983;
          margin-top: 10rpx;
          font-weight: bold;
        }
      }
    }
    
    .empty {
      width: 100%;
      height: 200rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #999;
      font-size: 28rpx;
    }
  }
}
</style> 