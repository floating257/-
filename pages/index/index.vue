<template>
  <view class="container">
    <!-- 搜索框和二维码扫描 -->
    <view class="header">
      <view class="search-box">
        <view class="search-input">
          <input type="text" placeholder="搜索商品或分类" v-model="searchKeyword" @confirm="searchProducts" confirm-type="search" />
        </view>
        <view class="scan-btn" @click="scanCode">
          <text>扫一扫</text>
        </view>
      </view>
    </view>
    
    <!-- 轮播图 -->
    <swiper class="banner" indicator-dots indicator-color="rgba(255, 255, 255, 0.6)" indicator-active-color="#ffffff" autoplay :interval="3000" :duration="1000" circular>
      <swiper-item v-for="(item, index) in bannerList" :key="index" @click="navTo(item.url)">
        <image :src="item.image" mode="aspectFill"></image>
      </swiper-item>
    </swiper>
    
    <!-- 活动专区 -->
    <view class="activity-section">
      <view class="section-title">
        <text class="title-text">活动专区</text>
        <text class="more" @click="navTo('/pages/category/category')">更多</text>
      </view>
      <view class="activity-box">
        <view class="activity-item big">
          <image src="/static/images/banner1.png" mode="aspectFill"></image>
          <view class="activity-info">
            <text class="activity-title">限时特惠</text>
            <text class="activity-desc">全场低至5折</text>
          </view>
        </view>
        <view class="activity-right">
          <view class="activity-item small">
            <image src="/static/images/banner2.webp" mode="aspectFill"></image>
            <view class="activity-info">
              <text class="activity-title">新品上市</text>
            </view>
          </view>
          <view class="activity-item small">
            <image src="/static/images/banner3.jpg" mode="aspectFill"></image>
            <view class="activity-info">
              <text class="activity-title">品牌特卖</text>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 商品列表 -->
    <view class="product-section">
      <view class="section-title">
        <text class="title-text">{{ currentTitle }}</text>
        <view class="view-switch">
          <text class="view-btn grid" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">
            网格
          </text>
          <text class="view-btn list" :class="{ active: viewMode === 'list' }" @click="viewMode = 'list'">
            列表
          </text>
        </view>
      </view>
      
      <!-- 网格视图 -->
      <view class="product-grid" v-if="viewMode === 'grid'">
        <view class="product-item" v-for="item in filteredProducts" :key="item.id" @click="navTo(`/pages/product/product?id=${item.id}`)">
          <image :src="item.image || '/static/images/product-default.jpg'" mode="aspectFill"></image>
          <view class="product-info">
            <text class="product-name">{{item.name}}</text>
            <view class="product-price-box">
              <text class="product-price">¥{{item.price}}</text>
              <text class="product-sales">已售{{item.sales || 0}}件</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 列表视图 -->
      <view class="product-list" v-else>
        <view class="list-item" v-for="item in filteredProducts" :key="item.id" @click="navTo(`/pages/product/product?id=${item.id}`)">
          <image :src="item.image || '/static/images/product-default.jpg'" mode="aspectFill"></image>
          <view class="list-info">
            <text class="product-name">{{item.name}}</text>
            <text class="product-desc">{{item.description || '暂无描述'}}</text>
            <view class="list-bottom">
              <text class="product-price">¥{{item.price}}</text>
              <button class="add-cart-btn" @click.stop="addToCart(item)">加入购物车</button>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-if="filteredProducts.length === 0">
        <image src="/static/images/empty-cart.png" mode="aspectFit"></image>
        <text>暂无相关商品</text>
      </view>
      
      <!-- 加载更多 -->
      <view class="load-more" v-if="filteredProducts.length > 0 && hasMore">
        <text @click="loadMore">点击加载更多</text>
      </view>
      <view class="load-more" v-if="filteredProducts.length > 0 && !hasMore">
        <text>没有更多商品了</text>
      </view>
    </view>
    
    <!-- 返回顶部按钮 -->
    <view class="back-to-top" v-if="showBackToTop" @click="backToTop">
      <text>置顶</text>
    </view>
    
    <!-- 智能客服按钮 -->
    <view class="ai-service-btn" @click="navToAiService">
      <text class="iconfont icon-service">&#xe61e;</text>
    </view>
  </view>
</template>

<script>
import { getProductList, getCategoryList } from '../../api/api.js'

export default {
  data() {
    return {
      searchKeyword: '',
      currentTitle: '商品推荐',
      bannerList: [
        {
          image: '/static/images/banner1.png',
          url: '/pages/product/product?id=1'
        },
        {
          image: '/static/images/banner2.webp',
          url: '/pages/product/product?id=2'
        },
        {
          image: '/static/images/banner3.jpg',
          url: '/pages/category/category?id=1'
        }
      ],
      productList: [],
      viewMode: 'grid', // grid 或 list
      currentPage: 1,
      pageSize: 10,
      hasMore: true,
      showBackToTop: false,
      scrollTop: 0,
      loadedProductIds: new Set(), // 用于跟踪已加载的商品ID
      recommendedProducts: []
    }
  },
  computed: {
    filteredProducts() {
      return this.productList;
    }
  },
  onLoad() {
    this.getProducts()
  },
  onPullDownRefresh() {
    this.resetSearch()
    this.getProducts(() => {
      uni.stopPullDownRefresh()
    })
  },
  onPageScroll(e) {
    this.scrollTop = e.scrollTop
    this.showBackToTop = e.scrollTop > 300
  },
  onReachBottom() {
    if (this.hasMore) {
      this.loadMore()
    }
  },
  methods: {
    // 获取商品列表
    async getProducts(callback) {
      try {
        const res = await getProductList({
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          keyword: this.searchKeyword
        })
        if (res.code === 200) {
          // 处理商品数据，避免重复
          const newProducts = res.data.filter(item => !this.loadedProductIds.has(item.id));
          
          // 更新已加载商品ID集合
          newProducts.forEach(item => {
            this.loadedProductIds.add(item.id);
          });
          
          if (this.currentPage === 1) {
            // 重置数据
            this.loadedProductIds.clear();
            newProducts.forEach(item => this.loadedProductIds.add(item.id));
            this.productList = newProducts;
          } else {
            // 追加新数据
            this.productList = [...this.productList, ...newProducts];
          }
          
          this.hasMore = res.data.length === this.pageSize && newProducts.length > 0;
        }
        callback && callback()
      } catch (e) {
        console.error('获取商品列表失败:', e)
        callback && callback()
      }
    },
    
    // 重置搜索
    resetSearch() {
      this.currentPage = 1
      this.hasMore = true
      this.loadedProductIds.clear()
    },
    
    // 加载更多
    loadMore() {
      if (!this.hasMore) return
      this.currentPage++
      this.getProducts()
    },
    
    // 页面跳转
    navTo(url) {
      uni.navigateTo({
        url
      })
    },
    
    // 跳转到搜索页
    goSearch() {
      uni.navigateTo({
        url: '/pages/search/search'
      })
    },
    
    // 搜索商品
    searchProducts() {
      this.currentTitle = this.searchKeyword ? `"${this.searchKeyword}"的搜索结果` : '商品推荐';
      
      this.resetSearch();
      this.getProducts();
    },
    
    // 扫描二维码
    scanCode() {
      uni.scanCode({
        scanType: ['qrCode', 'barCode'],
        success: (res) => {
          // 处理扫码结果
          try {
            const data = JSON.parse(res.result)
            if (data.type === 'product' && data.id) {
              this.navTo(`/pages/product/product?id=${data.id}`)
            } else {
              this.searchKeyword = res.result
              this.searchProducts()
            }
          } catch (e) {
            // 如果不是JSON格式，直接当作关键词搜索
            this.searchKeyword = res.result
            this.searchProducts()
          }
        }
      })
    },
    
    // 添加到购物车
    addToCart(product) {
      this.$store.dispatch('cart/addToCart', product)
      uni.showToast({
        title: '已添加到购物车',
        icon: 'success'
      })
    },
    
    // 返回顶部
    backToTop() {
      uni.pageScrollTo({
        scrollTop: 0,
        duration: 300
      })
    },
    
    // 跳转到详情页
    goToDetail(id) {
      this.navTo(`/pages/product/product?id=${id}`)
    },
    
         // 跳转到智能客服页面
     navToAiService() {
       this.navTo('/pages/ai/chat')
     }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 0;
  background-color: #f5f7f9;
}

/* 头部区域 */
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: #fff;
  padding: 20rpx 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

/* 搜索框 */
.search-box {
  display: flex;
  align-items: center;
  
  .search-input {
    flex: 1;
    height: 70rpx;
    background-color: #f5f7f9;
    border-radius: 35rpx;
    display: flex;
    align-items: center;
    padding: 0 30rpx;
    margin-right: 20rpx;
    
    input {
      flex: 1;
      height: 70rpx;
      font-size: 28rpx;
      color: #333;
      background-color: transparent;
    }
  }
  
  .scan-btn {
    width: 140rpx;
    height: 70rpx;
    background-color: #42b983;
    border-radius: 35rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    
    text {
      color: #fff;
      font-size: 28rpx;
    }
  }
}

/* 轮播图 */
.banner {
  width: 100%;
  height: 350rpx;
  margin-bottom: 20rpx;
  
  image {
    width: 100%;
    height: 100%;
  }
}

/* 活动专区 */
.activity-section {
  background-color: #fff;
  margin: 0 20rpx 20rpx;
  padding: 20rpx;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 20rpx rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 6rpx;
    background: linear-gradient(to right, #42b983, #2c9c6a);
    border-radius: 3rpx;
  }
  
  .activity-box {
    display: flex;
    margin-top: 20rpx;
    height: 380rpx;
    
    .activity-item {
      position: relative;
      overflow: hidden;
      border-radius: 12rpx;
      
      &.big {
        flex: 3;
        margin-right: 10rpx;
      }
      
      &.small {
        flex: 2;
        height: calc(50% - 5rpx);
      }
      
      image {
        width: 100%;
        height: 100%;
      }
      
      .activity-info {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 20rpx;
        background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
        
        .activity-title {
          font-size: 28rpx;
          color: #fff;
          font-weight: bold;
        }
        
        .activity-desc {
          font-size: 24rpx;
          color: #fff;
          margin-top: 10rpx;
        }
      }
    }
    
    .activity-right {
      flex: 2;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
  }
}

/* 标题栏 */
.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  
  .title-text {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    position: relative;
    padding-left: 20rpx;
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 8rpx;
      height: 30rpx;
      background-color: #42b983;
      border-radius: 4rpx;
    }
  }
  
  .more {
    font-size: 24rpx;
    color: #999;
  }
  
  .view-switch {
    display: flex;
    
    .view-btn {
      width: 80rpx;
      height: 60rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #999;
      font-size: 24rpx;
      margin-left: 10rpx;
      
      &.active {
        color: #42b983;
      }
    }
  }
}

/* 商品网格视图 */
.product-section {
  background-color: #fff;
  margin: 0 20rpx;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 20rpx rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 6rpx;
    background: linear-gradient(to right, #42b983, #2c9c6a);
    border-radius: 3rpx;
  }
  
  .product-grid {
    display: flex;
    flex-wrap: wrap;
    padding: 0 10rpx;
    
    .product-item {
      width: 50%;
      padding: 10rpx;
      box-sizing: border-box;
      
      image {
        width: 100%;
        height: 340rpx;
        border-radius: 12rpx;
      }
      
      .product-info {
        padding: 16rpx;
        
        .product-name {
          font-size: 28rpx;
          color: #333;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          overflow: hidden;
          line-height: 1.4;
        }
        
        .product-price-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 16rpx;
          
          .product-price {
            font-size: 32rpx;
            color: #42b983;
            font-weight: bold;
          }
          
          .product-sales {
            font-size: 22rpx;
            color: #999;
          }
        }
      }
    }
  }
}

/* 商品列表视图 */
.product-list {
  padding: 10rpx 20rpx;
  
  .list-item {
    display: flex;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #f5f5f5;
    
    image {
      width: 200rpx;
      height: 200rpx;
      border-radius: 12rpx;
      margin-right: 20rpx;
    }
    
    .list-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      
      .product-name {
        font-size: 28rpx;
        color: #333;
        line-height: 1.4;
      }
      
      .product-desc {
        font-size: 24rpx;
        color: #999;
        margin: 10rpx 0;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }
      
      .list-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .product-price {
          font-size: 32rpx;
          color: #42b983;
          font-weight: bold;
        }
        
        .add-cart-btn {
          background-color: #42b983;
          color: #fff;
          font-size: 24rpx;
          padding: 0 30rpx;
          height: 60rpx;
          line-height: 60rpx;
          border-radius: 30rpx;
        }
      }
    }
  }
}

/* 空状态 */
.empty-state {
  padding: 100rpx 0;
  text-align: center;
  
  image {
    width: 200rpx;
    height: 200rpx;
    margin-bottom: 20rpx;
  }
  
  text {
    font-size: 28rpx;
    color: #999;
  }
}

/* 加载更多 */
.load-more {
  text-align: center;
  padding: 30rpx 0;
  color: #999;
  font-size: 26rpx;
}

/* 返回顶部按钮 */
.back-to-top {
  position: fixed;
  right: 30rpx;
  bottom: 120rpx;
  width: 80rpx;
  height: 80rpx;
  background-color: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.2);
  font-size: 24rpx;
  color: #666;
  border: 1rpx solid rgba(66, 185, 131, 0.3);
}

/* 智能客服按钮 */
.ai-service-btn {
  position: fixed;
  right: 30rpx;
  bottom: 240rpx;
  width: 80rpx;
  height: 80rpx;
  background-color: #42b983;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.2);
  font-size: 36rpx;
  color: #fff;
}
</style> 