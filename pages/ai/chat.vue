<template>
  <view class="container">
    <view class="chat-container">
      <!-- 搜索框和二维码扫描 -->
      <view class="header">
        <view class="title">智能客服</view>
        <view class="clear-btn" @click="showClearConfirm">
          <text>清空对话</text>
        </view>
      </view>
      
      <scroll-view 
        class="chat-body" 
        scroll-y 
        :scroll-top="scrollTop" 
        :scroll-with-animation="true"
        :show-scrollbar="false"
      >
        <view class="welcome-message" v-if="messages.length === 0">
          <view class="welcome-title">智能助手</view>
          <view class="welcome-subtitle">您好，我是您的智能购物助手，有什么可以帮您的？</view>
          <view class="quick-questions">
            <view class="question-tag" @click="sendQuickQuestion('商城有什么新品上市？')">
              商城有什么新品上市？
            </view>
            <view class="question-tag" @click="sendQuickQuestion('怎么选择合适的尺码？')">
              怎么选择合适的尺码？
            </view>
            <view class="question-tag" @click="sendQuickQuestion('如何申请退款？')">
              如何申请退款？
            </view>
            <view class="question-tag" @click="sendQuickQuestion('有什么促销活动？')">
              有什么促销活动？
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
  </view>
</template>

<script>
import { mapState } from 'vuex';
import { sendChatMessage, getChatHistory, clearChatHistory } from '../../api/api.js';

export default {
  data() {
    return {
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
  onLoad() {
    // 显示欢迎提示
    uni.showToast({
      title: '欢迎使用智能客服',
      icon: 'none',
      duration: 2000
    });
    
    // 加载聊天历史
    this.loadChatHistory();
    
    // 如果用户已登录，使用用户头像
    if (this.userInfo && this.userInfo.avatar) {
      this.userAvatar = this.userInfo.avatar;
    }
  },
  methods: {
    // 加载聊天历史
    async loadChatHistory() {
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
      
      // 先添加用户消息到列表
      const userMessage = {
        role: 'user',
        content: content,
        createTime: new Date()
      };
      this.messages.push(userMessage);
      this.scrollToBottom();
      
      // 设置加载状态
      this.isLoading = true;
      
      try {
        // 调用API发送消息
        const res = await sendChatMessage({
          userId: this.userInfo.id,
          content: content
        });
        
        if (res.code === 200) {
          // 添加AI回复
          this.messages.push(res.data);
          this.scrollToBottom();
        } else {
          throw new Error(res.message || '发送消息失败');
        }
      } catch (error) {
        console.error('发送消息失败:', error);
        
        // 添加错误消息
        this.messages.push({
          role: 'assistant',
          content: '抱歉，我遇到了一些问题，请稍后再试。',
          createTime: new Date()
        });
        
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
      this.$nextTick(() => {
        const query = uni.createSelectorQuery().in(this);
        query.select('.message-list').boundingClientRect(data => {
          if (data) {
            this.scrollTop = data.height + 1000; // 确保滚动到底部
          }
        }).exec();
      });
    },
    
    // 格式化时间
    formatTime(timestamp) {
      if (!timestamp) return '';
      
      const date = new Date(timestamp);
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    },
    
         // 显示清空对话确认
     showClearConfirm() {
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
       
       uni.showModal({
         title: '确认清空对话',
         content: '确定要清空所有对话吗？',
         success: async (res) => {
           if (res.confirm) {
             try {
               uni.showLoading({
                 title: '清空中...',
                 mask: true
               });
               
               // 调用API清空历史记录
               const userId = this.userInfo.id;
               await clearChatHistory(userId);
               
               // 清空本地消息
               this.messages = [];
               this.inputMessage = '';
               this.scrollToBottom();
               
               uni.hideLoading();
               uni.showToast({
                 title: '对话已清空',
                 icon: 'success'
               });
             } catch (error) {
               console.error('清空对话失败:', error);
               uni.hideLoading();
               uni.showToast({
                 title: '清空失败，请重试',
                 icon: 'none'
               });
             }
           }
         }
       });
     }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 0;
  background-color: #f8f8f8;
  height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
  padding-bottom: 120rpx; /* 为底部输入框预留空间 */
  width: 100%;
}

.chat-body {
  flex: 1;
  padding: 20rpx;
  padding-top: 30rpx;
  overflow-y: auto;
  width: 100%;
  box-sizing: border-box;
  height: calc(100vh - 180rpx); /* 减去头部和底部的高度 */
}

.welcome-message {
  background: #f0f9f4;
  border-radius: 12rpx;
  padding: 30rpx;
  margin: 30rpx auto;
  width: 90%;
  max-width: 650rpx;
  box-sizing: border-box;
  
  .welcome-title {
    font-size: 36rpx;
    font-weight: bold;
    margin-bottom: 16rpx;
    color: #42b983;
  }
  
  .welcome-subtitle {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 30rpx;
  }
  
  .quick-questions {
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;
    justify-content: center;
    
    .question-tag {
      background: #fff;
      color: #42b983;
      padding: 16rpx 24rpx;
      border-radius: 30rpx;
      font-size: 24rpx;
      border: 1rpx solid rgba(66, 185, 131, 0.3);
      box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
      flex-grow: 0;
      flex-shrink: 0;
      text-align: center;
      
      &:active {
        background: #f0f9f4;
        transform: scale(0.98);
      }
    }
  }
}

.message-list {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0 20rpx;
  box-sizing: border-box;
}

.message-item {
  display: flex;
  margin-bottom: 30rpx;
  width: 100%;
  box-sizing: border-box;
  
  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    overflow: hidden;
    margin-right: 20rpx;
    flex-shrink: 0;
    
    image {
      width: 100%;
      height: 100%;
    }
  }
  
  .message-content {
    max-width: 70%;
    display: flex;
    flex-direction: column;
    
    .message-text {
      padding: 20rpx;
      border-radius: 12rpx;
      font-size: 28rpx;
      word-break: break-word;
      line-height: 1.6;
      width: fit-content;
      max-width: 100%;
    }
    
    .message-time {
      font-size: 20rpx;
      color: #999;
      margin-top: 10rpx;
    }
  }
  
  &.user-message {
    flex-direction: row-reverse;
    justify-content: flex-start;
    
    .avatar {
      margin-right: 0;
      margin-left: 20rpx;
    }
    
    .message-content {
      align-items: flex-end;
      
      .message-text {
        background: #42b983;
        color: #fff;
        border-radius: 12rpx 2rpx 12rpx 12rpx;
        align-self: flex-end;
      }
      
      .message-time {
        text-align: right;
        width: 100%;
      }
    }
  }
  
  &.ai-message {
    justify-content: flex-start;
    
    .message-content {
      align-items: flex-start;
      
      .message-text {
        background: #fff;
        color: #333;
        border-radius: 2rpx 12rpx 12rpx 12rpx;
        box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
        align-self: flex-start;
      }
      
      .message-time {
        width: 100%;
      }
    }
  }
}

.typing-indicator {
  display: flex;
  align-items: center;
  padding: 16rpx;
  background: #fff;
  border-radius: 12rpx;
  width: fit-content;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  
  .typing-dot {
    width: 12rpx;
    height: 12rpx;
    background: #42b983;
    border-radius: 50%;
    margin: 0 6rpx;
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
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  background: #fff;
  border-top: 1rpx solid #eee;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
  width: 100%;
  box-sizing: border-box;
  z-index: 10;
  
  .message-input {
    flex: 1;
    height: 80rpx;
    background: #f5f7f9;
    border-radius: 40rpx;
    padding: 0 30rpx;
    font-size: 28rpx;
    margin-right: 20rpx;
    box-shadow: inset 0 1rpx 3rpx rgba(0, 0, 0, 0.1);
  }
  
  .send-btn {
    width: 120rpx;
    height: 80rpx;
    line-height: 80rpx;
    text-align: center;
    background: linear-gradient(135deg, #5ccea0, #42b983);
    color: #fff;
    border-radius: 40rpx;
    font-size: 28rpx;
    padding: 0;
    box-shadow: 0 2rpx 5rpx rgba(66, 185, 131, 0.3);
    
    &:disabled {
      background: #ccc;
      color: #fff;
      box-shadow: none;
    }
    
    &:active {
      transform: translateY(1rpx);
      box-shadow: 0 1rpx 3rpx rgba(66, 185, 131, 0.3);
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

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background: #fff;
  border-bottom: 1rpx solid #eee;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  width: 100%;
  box-sizing: border-box;
  position: sticky;
  top: 0;
  z-index: 10;
  
  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }
  
  .clear-btn {
    padding: 12rpx 24rpx;
    background: #42b983;
    color: #fff;
    border-radius: 30rpx;
    font-size: 24rpx;
    text-align: center;
    box-shadow: 0 2rpx 5rpx rgba(66, 185, 131, 0.3);
    
    &:active {
      transform: scale(0.98);
    }
  }
}
</style> 