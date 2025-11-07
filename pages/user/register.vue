<template>
  <view class="container">
    <view class="register-section">
      <view class="logo">
        <image src="/static/images/xianhua.jpg" mode="aspectFit"></image>
        <text class="app-name">鲜花商城</text>
      </view>
      
      <view class="welcome-text">
        <text class="title">创建账号</text>
        <text class="subtitle">填写信息，开始您的购物之旅</text>
      </view>
      
      <view class="form-box">
        <view class="form-item">
          <text class="iconfont icon-user">&#xe608;</text>
          <input type="text" v-model="form.username" placeholder="请输入用户名" />
        </view>
        <view class="form-item">
          <text class="iconfont icon-password">&#xe669;</text>
          <input type="password" v-model="form.password" placeholder="请输入密码" />
        </view>
        <view class="form-item">
          <text class="iconfont icon-password">&#xe669;</text>
          <input type="password" v-model="form.confirmPassword" placeholder="请确认密码" />
        </view>
        <view class="form-item">
          <text class="iconfont icon-phone">&#xe602;</text>
          <input type="number" v-model="form.phone" placeholder="请输入手机号" />
        </view>
        
        <view class="register-btn" @click="handleRegister">注册</view>
        
        <view class="login-link" @click="navToLogin">
          <text>已有账号？</text>
          <text class="link">立即登录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      form: {
        username: '',
        password: '',
        confirmPassword: '',
        phone: ''
      }
    }
  },
  methods: {
    // 处理注册
    handleRegister() {
      // 表单验证
      if (!this.form.username) {
        uni.showToast({
          title: '请输入用户名',
          icon: 'none'
        })
        return
      }
      
      if (!this.form.password) {
        uni.showToast({
          title: '请输入密码',
          icon: 'none'
        })
        return
      }
      
      if (!this.form.confirmPassword) {
        uni.showToast({
          title: '请确认密码',
          icon: 'none'
        })
        return
      }
      
      if (this.form.password !== this.form.confirmPassword) {
        uni.showToast({
          title: '两次密码不一致',
          icon: 'none'
        })
        return
      }
      
      if (!this.form.phone) {
        uni.showToast({
          title: '请输入手机号',
          icon: 'none'
        })
        return
      }
      
      if (!/^1\d{10}$/.test(this.form.phone)) {
        uni.showToast({
          title: '手机号格式不正确',
          icon: 'none'
        })
        return
      }
      
      uni.showLoading({
        title: '注册中...'
      })
      
      // 调用注册接口
      const data = {
        username: this.form.username,
        password: this.form.password,
        phone: this.form.phone
      }
      
      this.$store.dispatch('user/register', data).then(res => {
        uni.hideLoading()
        uni.showToast({
          title: '注册成功',
          icon: 'success'
        })
        
        // 跳转到登录页
        setTimeout(() => {
          uni.navigateTo({
            url: '/pages/user/login'
          })
        }, 1500)
      }).catch(err => {
        uni.hideLoading()
        uni.showToast({
          title: err.message || '注册失败',
          icon: 'none'
        })
      })
    },
    
    // 跳转到登录页
    navToLogin() {
      uni.navigateTo({
        url: '/pages/user/login'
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
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.register-section {
  padding: 60rpx 50rpx;
  
  .logo {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 60rpx;
    
    image {
      width: 180rpx;
      height: 180rpx;
      border-radius: 24rpx;
      box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.1);
    }
    
    .app-name {
      font-size: 36rpx;
      font-weight: bold;
      color: #42b983;
      margin-top: 20rpx;
    }
  }
  
  .welcome-text {
    margin-bottom: 60rpx;
    padding: 0 20rpx;
    
    .title {
      font-size: 48rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 16rpx;
      display: block;
    }
    
    .subtitle {
      font-size: 28rpx;
      color: #999;
    }
  }
  
  .form-box {
    background-color: #fff;
    border-radius: 24rpx;
    padding: 40rpx;
    box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.05);
    
    .form-item {
      height: 100rpx;
      border-bottom: 1rpx solid #f0f0f0;
      display: flex;
      align-items: center;
      margin-bottom: 30rpx;
      
      .iconfont {
        font-size: 40rpx;
        color: #42b983;
        margin-right: 20rpx;
      }
      
      input {
        flex: 1;
        height: 100%;
        font-size: 28rpx;
      }
    }
    
    .register-btn {
      height: 90rpx;
      background: linear-gradient(135deg, #5ccea0, #42b983);
      color: #fff;
      border-radius: 45rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      margin-top: 60rpx;
      box-shadow: 0 8rpx 16rpx rgba(66, 185, 131, 0.2);
      transition: all 0.3s;
      
      &:active {
        transform: translateY(3rpx);
        box-shadow: 0 4rpx 8rpx rgba(66, 185, 131, 0.2);
      }
    }
    
    .login-link {
      display: flex;
      justify-content: center;
      margin-top: 40rpx;
      font-size: 28rpx;
      color: #999;
      
      .link {
        color: #42b983;
        margin-left: 10rpx;
      }
    }
  }
}
</style> 