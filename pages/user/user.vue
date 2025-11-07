<template>
  <view class="container">
    <!-- 用户信息 -->
    <view class="user-section">
      <view class="user-info" v-if="userInfo">
        <view class="avatar-container">
          <image class="avatar" :src="userInfo.avatar || '/static/images/defaultHeadImage.jpg'" mode="aspectFill"></image>
          <view class="edit-avatar" @click="chooseAvatar">
            <text class="iconfont icon-camera">&#xe663;</text>
          </view>
        </view>
        <view class="info-box">
          <view class="user-detail">
            <text class="nickname">{{ userInfo.nickname || userInfo.username }}</text>
            <text class="phone">{{ userInfo.phone || '未绑定手机号' }}</text>
          </view>
        </view>
      </view>
      <view class="user-info" v-else @click="navToLogin">
        <view class="avatar-container">
          <image class="avatar not-login-avatar" src="/static/images/logo.jpg" mode="aspectFill"></image>
        </view>
        <view class="info-box">
          <view class="user-detail">
            <text class="nickname">点击登录</text>
            <text class="phone">登录后享受更多服务</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 我的订单 -->
    <view class="card-section order-section">
      <view class="section-header">
        <text class="title-text">我的订单</text>
        <view class="more" @click="navToOrder">
          <text>全部订单</text>
          <text class="iconfont icon-right">&#xe61f;</text>
        </view>
      </view>
      <view class="order-type">
        <view class="type-item" @click="navToOrder(0)">
          <view class="icon">
            <text class="iconfont icon-pay">&#xe896;</text>
          </view>
          <text>待付款</text>
        </view>
        <view class="type-item" @click="navToOrder(1)">
          <view class="icon">
            <text class="iconfont icon-send">&#xe681;</text>
          </view>
          <text>待发货</text>
        </view>
        <view class="type-item" @click="navToOrder(2)">
          <view class="icon">
            <text class="iconfont icon-deliver">&#xe602;</text>
          </view>
          <text>待收货</text>
        </view>
        <view class="type-item" @click="navToOrder(3)">
          <view class="icon">
            <text class="iconfont icon-comment">&#xe669;</text>
          </view>
          <text>已完成</text>
        </view>
      </view>
    </view>
    
    <!-- 我的服务 -->
    <view class="card-section service-section">
      <view class="section-header">
        <text class="title-text">我的服务</text>
      </view>
      <view class="service-list">
        <view class="service-item" @click="navToAddress">
          <view class="icon">
            <text class="iconfont icon-address">&#xe608;</text>
          </view>
          <text>收货地址</text>
        </view>
        <view class="service-item" @click="contactService">
          <view class="icon">
            <text class="iconfont icon-service">&#xe61e;</text>
          </view>
          <text>联系客服</text>
        </view>
        <view class="service-item" @click="aboutUs">
          <view class="icon">
            <text class="iconfont icon-about"></text>
          </view>
          <text>关于我们</text>
        </view>
      </view>
    </view>
    
    <!-- 退出登录 -->
    <view class="logout-btn" v-if="userInfo" @click="logout">
      退出登录
    </view>
  </view>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

export default {
  computed: {
    ...mapState('user', ['userInfo'])
  },
  methods: {
    // 选择并上传头像
    chooseAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0]
          this.uploadAvatar(tempFilePath)
        }
      })
    },
    
    // 上传头像
    uploadAvatar(filePath) {
      uni.showLoading({
        title: '上传中...'
      })
      
      // 修改上传头像API调用
      uni.uploadFile({
        url: 'http://localhost:8080/api/users/avatar',
        filePath: filePath,
        name: 'file',
        formData: {
          userId: this.userInfo.id
        },
        success: (res) => {
          uni.hideLoading()
          
          if (res.statusCode === 200) {
            const data = JSON.parse(res.data)
            if (data.code === 200) {
              // 更新用户信息中的头像
              this.$store.commit('user/SET_USER_INFO', {
                ...this.userInfo,
                avatar: data.data.avatar
              })
              
              uni.showToast({
                title: '头像更新成功',
                icon: 'success'
              })
            } else {
              uni.showToast({
                title: data.message || '上传失败',
                icon: 'none'
              })
            }
          } else {
            uni.showToast({
              title: '上传失败',
              icon: 'none'
            })
          }
        },
        fail: () => {
          uni.hideLoading()
          uni.showToast({
            title: '上传失败',
            icon: 'none'
          })
        }
      })
    },
    
    // 跳转到登录页
    navToLogin() {
      uni.navigateTo({
        url: '/pages/user/login'
      })
    },
    
    // 跳转到订单页
    navToOrder(status) {
      if (!this.userInfo) {
        this.navToLogin()
        return
      }
      
      if (status !== undefined) {
        uni.navigateTo({
          url: `/pages/order/list?currentTab=${status + 1}`
        })
      } else {
        uni.navigateTo({
          url: '/pages/order/list?currentTab=0'
        })
      }
    },
    
    // 跳转到地址管理页
    navToAddress() {
      if (!this.userInfo) {
        this.navToLogin()
        return
      }
      
      uni.navigateTo({
        url: '/pages/user/address'
      })
    },
    
    // 联系客服
    contactService() {
      uni.navigateTo({
        url: '/pages/ai/chat'
      })
    },
    
    // 关于我们
    aboutUs() {
      uni.showToast({
        title: '商城V1.0.0',
        icon: 'none'
      })
    },
    
    // 退出登录
    logout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            this.$store.dispatch('user/logout').then(() => {
              uni.showToast({
                title: '退出成功',
                icon: 'success'
              })
            })
          }
        }
      })
    },

    navigateTo(url) {
      uni.navigateTo({
        url: url
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 0;
  background-color: #f5f7f9;
  min-height: 100vh;
}

/* 用户信息 */
.user-section {
  background: linear-gradient(135deg, #42b983, #2c9c6a);
  padding: 60rpx 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(66, 185, 131, 0.3);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -100rpx;
    right: -100rpx;
    width: 300rpx;
    height: 300rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
  }
  
  &::after {
    content: '';
    position: absolute;
    bottom: -80rpx;
    left: -80rpx;
    width: 200rpx;
    height: 200rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
  }
  
  .user-info {
    display: flex;
    align-items: center;
    position: relative;
    z-index: 1;
    
    .avatar-container {
      position: relative;
      
      .avatar {
        width: 140rpx;
        height: 140rpx;
        border-radius: 50%;
        border: 4rpx solid rgba(255, 255, 255, 0.8);
        box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.15);
        
        &.not-login-avatar {
          width: 120rpx;
          height: 120rpx;
        }
      }
      
      .edit-avatar {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 50rpx;
        height: 50rpx;
        background-color: #fff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.2);
        
        .iconfont {
          font-size: 30rpx;
          color: #42b983;
        }
      }
    }
    
    .info-box {
      margin-left: 30rpx;
      color: #fff;
      
      .user-detail {
        display: flex;
        flex-direction: column;
      }
      
      .nickname {
        font-size: 40rpx;
        font-weight: bold;
        margin-bottom: 16rpx;
        text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.1);
      }
      
      .phone {
        font-size: 24rpx;
        opacity: 0.9;
        background: rgba(255, 255, 255, 0.2);
        padding: 6rpx 16rpx;
        border-radius: 30rpx;
        display: inline-block;
      }
    }
  }
}

/* 卡片通用样式 */
.card-section {
  background-color: #fff;
  margin: 20rpx 20rpx;
  padding: 30rpx;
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
}

/* 标题栏 */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30rpx;
  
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
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: #999;
    
    .iconfont {
      margin-left: 10rpx;
    }
  }
}

/* 我的订单 */
.order-section {
  .order-type {
    display: flex;
    justify-content: space-between;
    
    .type-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .icon {
        width: 90rpx;
        height: 90rpx;
        background-color: #f5f7f9;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 15rpx;
        transition: all 0.3s;   
        
        .iconfont {
          font-size: 44rpx;
          color: #42b983;
        }
        
        .icon-deliver {
          font-size: 60rpx;
        }
      }
      
      text {
        font-size: 26rpx;
        color: #333;
      }
      
      &:active .icon {
        background-color: rgba(66, 185, 131, 0.1);
        transform: scale(0.95);
      }
    }
  }
}

/* 我的服务 */
.service-section {
  .service-list {
    display: flex;
    flex-wrap: wrap;
    
    .service-item {
      width: 33.33%;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 30rpx;
      
      .icon {
        width: 90rpx;
        height: 90rpx;
        background-color: #f5f7f9;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 15rpx;
        transition: all 0.3s;
        
        .iconfont {
          font-size: 44rpx;
          color: #42b983;
        }
      }
      
      text {
        font-size: 26rpx;
        color: #333;
      }
      
      &:active .icon {
        background-color: rgba(66, 185, 131, 0.1);
        transform: scale(0.95);
      }
    }
  }
}

/* 退出登录 */
.logout-btn {
  margin: 50rpx 30rpx;
  height: 90rpx;
  background-color: #fff;
  color: #42b983;
  border: 1rpx solid #42b983;
  border-radius: 45rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 500;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  
  &:active {
    background-color: rgba(66, 185, 131, 0.1);
    transform: scale(0.98);
  }
}
</style> 