<template>
  <view class="container">
    <view class="login-section">
      <view class="logo">
        <image src="/static/images/xianhua.jpg" mode="aspectFit"></image>
        <text class="app-name">鲜花商城</text>
      </view>
      
      <view class="welcome-text">
        <text class="title">欢迎回来</text>
        <text class="subtitle">请登录您的账号继续购物体验</text>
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
        
        <view class="login-btn" @click="handleLogin">登录</view>
        
        <view class="register-link" @click="navToRegister">
          <text>还没有账号？</text>
          <text class="link">立即注册</text>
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
        password: ''
      }
    }
  },
  methods: {
    // 处理登录
    handleLogin() {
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
      
      uni.showLoading({
        title: '登录中...'
      })
      
      // 调用登录接口
      this.$api.login(this.form).then(res => {
        uni.hideLoading()
        
        if (res.code === 200) {
          const { token, user } = res.data
          
          // 保存到Vuex
          this.$store.commit('user/SET_TOKEN', token)
          this.$store.commit('user/SET_USER_INFO', user)
          
          uni.showToast({
            title: '登录成功',
            icon: 'success'
          })
          
          // 跳转到用户页面
          setTimeout(() => {
            uni.switchTab({
              url: '/pages/user/user'
            })
          }, 1500)
        } else {
          uni.showToast({
            title: res.message || '登录失败',
            icon: 'none'
          })
        }
      }).catch(err => {
        uni.hideLoading()
        uni.showToast({
          title: err.message || '登录失败',
          icon: 'none'
        })
      })
    },
    
    // 跳转到注册页
    navToRegister() {
      uni.navigateTo({
        url: '/pages/user/register'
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

.login-section {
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
    
    .login-btn {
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
    
    .register-link {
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