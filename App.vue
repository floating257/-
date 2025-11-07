<script>
export default {
  onLaunch: function() {
    // 检查登录状态
    const token = uni.getStorageSync('token')
    if (token) {
      this.$store.commit('user/SET_TOKEN', token)
      this.$store.dispatch('user/getUserInfo')
    }
  },
  onShow: function() {
    // App Show
  },
  onHide: function() {
    // App Hide
  }
}
</script>

<style>
@import '@/static/fonts/iconfont.css';
/*每个页面公共css */
page {
  background-color: #f8f8f8;
  font-size: 28rpx;
  color: #333;
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica,
    Segoe UI, Arial, Roboto, 'PingFang SC', 'miui', 'Hiragino Sans GB', 'Microsoft Yahei',
    sans-serif;
}

/* 主题色 */
.theme-color {
  color: #42b983 !important;
}
.theme-bg-color {
  background-color: #42b983 !important;
}

/* 通用样式 */
.container {
  padding: 20rpx;
}

/* 通用按钮 */
.btn {
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
}
.btn-primary {
  background-color: #42b983;
  color: #fff;
}
.btn-default {
  background-color: #fff;
  color: #666;
  border: 1rpx solid #ddd;
}
</style> 