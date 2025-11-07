<template>
  <view class="service-chat" :class="{ 'is-open': isOpen }">
    <!-- 聊天窗口 -->
    <view class="chat-window" v-show="isOpen">
      <view class="chat-header">
        <text class="title">智能客服</text>
        <text class="close-btn" @click="closeChat">×</text>
      </view>
      
      <scroll-view 
        class="chat-body" 
        scroll-y 
        :scroll-top="scrollTop" 
        :scroll-with-animation="true"
      >
        <view class="welcome-message" v-if="messages.length === 0">
          <view class="welcome-title">您好，有什么可以帮助您的？</view>
          <view class="quick-questions">
            <view class="question-tag" @click="sendQuickQuestion('如何查看我的订单？')">
              如何查看我的订单？
            </view>
            <view class="question-tag" @click="sendQuickQuestion('如何修改收货地址？')">
              如何修改收货地址？
            </view>
            <view class="question-tag" @click="sendQuickQuestion('如何申请退款？')">
              如何申请退款？
            </view>
          </view>
        </view>
        
        <view class="message-list">
          <view 
            v-for="(message, index) in messages" 
            :key="index" 
            :class="['message-item', message.role === 'user' ? 'user-message' : 'ai-message']"
          >
            <view class="avatar">
              <image 
                :src="message.role === 'user' ? userAvatar : '/static/images/logo.jpg'" 
                mode="aspectFill"
              ></image>
            </view>
            <view class="message-content">
              <view class="message-text">{{ message.content }}</view>
              <view class="message-time">{{ formatTime(message.createTime) }}</view>
            </view>
          </view>
        </view>
        
        <view class="typing-indicator" v-if="isLoading">
          <view class="typing-dot"></view>
          <view class="typing-dot"></view>
          <view class="typing-dot"></view>
        </view>
      </scroll-view>
      
      <view class="chat-footer">
        <input 
          class="message-input" 
          type="text" 
          v-model="inputMessage" 
          placeholder="请输入您的问题..." 
          @confirm="sendMessage"
          :disabled="isLoading"
        />
        <button class="send-btn" @click="sendMessage" :disabled="isLoading || !inputMessage.trim()">
          发送
        </button>
      </view>
    </view>
    
    <!-- 悬浮按钮 -->
    <view class="service-btn" @click="toggleChat" v-if="!isOpen">
      <text class="iconfont icon-service">&#xe61e;</text>
    </view>
  </view>
</template>

<script>
import { mapState } from 'vuex';
import { sendChatMessage, getChatHistory } from '../api/api.js';

export default {
  data() {
    return {
      isOpen: false,
      inputMessage: '',
      messages: [],
      isLoading: false,
      scrollTop: 0,
      userAvatar: '/static/images/defaultHeadImage.jpg'
    }
  },
  computed: {
    ...mapState('user', ['userInfo'])
  },
  created() {
    // 如果用户已登录，使用用户头像
    if (this.userInfo && this.userInfo.avatar) {
      this.userAvatar = this.userInfo.avatar;
    }
  },
  methods: {
    // 打开/关闭聊天窗口
    toggleChat() {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        this.loadChatHistory();
      }
    },
    
    // 关闭聊天窗口
    closeChat() {
      this.isOpen = false;
    },
    
    // 加载聊天历史
    async loadChatHistory() {
      if (!this.userInfo) return;
      
      try {
        const userId = this.userInfo.id;
        const res = await getChatHistory(userId);
        
        if (res.code === 200) {
          this.messages = res.data;
          this.$nextTick(() => {
            this.scrollToBottom();
          });
        }
      } catch (error) {
        console.error('加载聊天历史失败:', error);
      }
    },
    
    // 发送消息
    async sendMessage() {
      if (!this.inputMessage.trim() || this.isLoading) return;
      
      // 如果用户未登录，提示登录
      if (!this.userInfo) {
        uni.showToast({
          title: '请先登录',
          icon: 'none'
        });
        
        setTimeout(() => {
          uni.navigateTo({
            url: '/pages/user/login'
          });
        }, 1500);
        
        return;
      }
      
      const content = this.inputMessage;
      this.inputMessage = '';
      
      // 设置加载状态
      this.isLoading = true;
      
      try {
        // 调用API发送消息
        const res = await sendChatMessage({
          userId: this.userInfo.id,
          content: content
        });
        
        if (res.code === 200) {
          // 更新消息列表
          this.loadChatHistory();
        } else {
          throw new Error(res.message || '发送消息失败');
        }
      } catch (error) {
        console.error('发送消息失败:', error);
        
        uni.showToast({
          title: '发送失败，请重试',
          icon: 'none'
        });
      } finally {
        this.isLoading = false;
      }
    },
    
    // 发送快速问题
    sendQuickQuestion(question) {
      this.inputMessage = question;
      this.sendMessage();
    },
    
    // 滚动到底部
    scrollToBottom() {
      // 获取消息列表的高度
      const query = uni.createSelectorQuery().in(this);
      query.select('.message-list').boundingClientRect(data => {
        if (data) {
          this.scrollTop = data.height + 1000; // 确保滚动到底部
        }
      }).exec();
    },
    
    // 格式化时间
    formatTime(timestamp) {
      if (!timestamp) return '';
      
      const date = new Date(timestamp);
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    }
  }
}
</script>

<style lang="scss" scoped>
.service-chat {
  position: fixed;
  right: 20rpx;
  bottom: 160rpx;
  z-index: 999;
  
  .service-btn {
    width: 100rpx;
    height: 100rpx;
    background: linear-gradient(135deg, #5ccea0, #42b983);
    border-radius: 50%;
    box-shadow: 0 4rpx 16rpx rgba(66, 185, 131, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s;
    
    .iconfont {
      font-size: 50rpx;
      color: #fff;
    }
    
    &:active {
      transform: scale(0.95);
    }
  }
  
  .chat-window {
    position: fixed;
    right: 20rpx;
    bottom: 160rpx;
    width: 600rpx;
    height: 800rpx;
    background: #fff;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 30rpx rgba(0, 0, 0, 0.15);
    display: flex;
    flex-direction: column;
    transform: scale(0);
    opacity: 0;
    transform-origin: bottom right;
    transition: all 0.3s;
    overflow: hidden;
    
    .chat-header {
      background: linear-gradient(135deg, #5ccea0, #42b983);
      color: #fff;
      padding: 20rpx 30rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .title {
        font-size: 32rpx;
        font-weight: bold;
      }
      
      .close-btn {
        font-size: 40rpx;
        padding: 0 10rpx;
      }
    }
    
    .chat-body {
      flex: 1;
      padding: 20rpx;
      overflow-y: auto;
    }
    
    .welcome-message {
      background: #f0f9f4;
      border-radius: 12rpx;
      padding: 20rpx;
      margin-bottom: 20rpx;
      
      .welcome-title {
        font-size: 28rpx;
        font-weight: bold;
        margin-bottom: 16rpx;
      }
      
      .quick-questions {
        display: flex;
        flex-wrap: wrap;
        gap: 10rpx;
        
        .question-tag {
          background: #fff;
          color: #42b983;
          padding: 8rpx 16rpx;
          border-radius: 20rpx;
          font-size: 24rpx;
          border: 1rpx solid rgba(66, 185, 131, 0.3);
        }
      }
    }
    
    .message-list {
      display: flex;
      flex-direction: column;
    }
    
    .message-item {
      display: flex;
      margin-bottom: 20rpx;
      
      .avatar {
        width: 70rpx;
        height: 70rpx;
        border-radius: 50%;
        overflow: hidden;
        margin-right: 16rpx;
        
        image {
          width: 100%;
          height: 100%;
        }
      }
      
      .message-content {
        max-width: 70%;
        
        .message-text {
          padding: 16rpx;
          border-radius: 12rpx;
          font-size: 26rpx;
          word-break: break-word;
          line-height: 1.5;
        }
        
        .message-time {
          font-size: 20rpx;
          color: #999;
          margin-top: 6rpx;
        }
      }
      
      &.user-message {
        flex-direction: row-reverse;
        
        .avatar {
          margin-right: 0;
          margin-left: 16rpx;
        }
        
        .message-content {
          align-items: flex-end;
          
          .message-text {
            background: #42b983;
            color: #fff;
            border-radius: 12rpx 2rpx 12rpx 12rpx;
          }
          
          .message-time {
            text-align: right;
          }
        }
      }
      
      &.ai-message {
        .message-content {
          .message-text {
            background: #f5f7f9;
            color: #333;
            border-radius: 2rpx 12rpx 12rpx 12rpx;
          }
        }
      }
    }
    
    .typing-indicator {
      display: flex;
      align-items: center;
      padding: 16rpx;
      background: #f5f7f9;
      border-radius: 12rpx;
      width: fit-content;
      margin-bottom: 20rpx;
      
      .typing-dot {
        width: 10rpx;
        height: 10rpx;
        background: #42b983;
        border-radius: 50%;
        margin: 0 5rpx;
        animation: typing 1.5s infinite ease-in-out;
        
        &:nth-child(1) {
          animation-delay: 0s;
        }
        
        &:nth-child(2) {
          animation-delay: 0.2s;
        }
        
        &:nth-child(3) {
          animation-delay: 0.4s;
        }
      }
    }
    
    .chat-footer {
      padding: 16rpx;
      display: flex;
      align-items: center;
      border-top: 1rpx solid #eee;
      
      .message-input {
        flex: 1;
        height: 70rpx;
        background: #f5f7f9;
        border-radius: 35rpx;
        padding: 0 20rpx;
        font-size: 26rpx;
        margin-right: 16rpx;
      }
      
      .send-btn {
        width: 100rpx;
        height: 70rpx;
        line-height: 70rpx;
        text-align: center;
        background: linear-gradient(135deg, #5ccea0, #42b983);
        color: #fff;
        border-radius: 35rpx;
        font-size: 26rpx;
        padding: 0;
        
        &:disabled {
          background: #ccc;
          color: #fff;
        }
      }
    }
  }
  
  &.is-open {
    .chat-window {
      transform: scale(1);
      opacity: 1;
    }
  }
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-6rpx);
  }
}
</style> 