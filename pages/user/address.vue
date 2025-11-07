<template>
  <view class="container">
    <!-- 地址列表 -->
    <view class="address-list" v-if="addressList.length > 0">
      <view class="address-item" v-for="(item, index) in addressList" :key="index" :class="{ 'default-address': item.isDefault }">
        <view class="address-info" @click="selectAddress(item)">
          <view class="user-info">
            <text class="name">{{item.name}}</text>
            <text class="phone">{{item.phone}}</text>
            <text class="default-tag" v-if="item.isDefault">默认</text>
          </view>
          <view class="address-detail">
            <text class="region">{{item.province}} {{item.city}} {{item.area}} {{item.detail}}</text>
          </view>
        </view>
        <view class="address-actions">
          <view class="default-switch">
            <text class="switch-label">默认地址</text>
            <switch 
              :checked="item.isDefault" 
              @change="setDefaultAddress(index)" 
              color="#ff6b6b"
              :disabled="item.isDefault"
              style="transform: scale(0.7);"
            />
          </view>
          <view class="action-btns">
            <view class="action-btn edit-btn" @click="editAddress(item)">
              <text class="iconfont icon-edit">编辑</text>
            </view>
            <view class="action-btn delete-btn" @click="deleteAddress(index)">
              <text class="iconfont icon-delete">删除</text>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view class="empty-state" v-else>
      <image src="/static/images/empty-address.png" mode="aspectFit"></image>
      <text>暂无收货地址</text>
    </view>
    
    <!-- 底部按钮 -->
    <view class="footer">
      <button class="add-btn" @click="showAddressModal">新增收货地址</button>
    </view>
    
    <!-- 地址编辑弹窗 -->
    <uni-popup ref="addressPopup" type="center" :mask-click="false">
      <view class="popup-content">
        <view class="popup-header">
          <text class="title">{{isEdit ? '编辑地址' : '新增地址'}}</text>
          <text class="close" @click="closeAddressModal">×</text>
        </view>
        <scroll-view scroll-y class="form-content">
          <view class="form-item">
            <text class="label">收货人</text>
            <input type="text" v-model="addressForm.name" placeholder="请输入收货人姓名" />
          </view>
          <view class="form-item">
            <text class="label">手机号码</text>
            <input type="number" v-model="addressForm.phone" placeholder="请输入手机号码" maxlength="11" />
          </view>
          <view class="form-item">
            <text class="label">所在地区</text>
            <view class="region-picker">
              <picker @change="handleProvinceChange" :value="provinceIndex" :range="provinceList" @click="loadProvinceList">
                <view class="picker-item">
                  <text>{{addressForm.province || '请选择省份'}}</text>
                </view>
              </picker>
              <picker @change="handleCityChange" :value="cityIndex" :range="cityList" :disabled="!addressForm.province" @click="loadCityList(addressForm.province)">
                <view class="picker-item">
                  <text>{{addressForm.city || '请选择城市'}}</text>
                </view>
              </picker>
              <picker @change="handleAreaChange" :value="areaIndex" :range="areaList" :disabled="!addressForm.city" @click="loadAreaList(addressForm.province, addressForm.city)">
                <view class="picker-item">
                  <text>{{addressForm.area || '请选择地区'}}</text>
                </view>
              </picker>
            </view>
          </view>
          <view class="form-item">
            <text class="label">详细地址</text>
            <textarea 
              :value="addressForm.detail"
              @input="handleDetailInput"
              placeholder="请输入详细地址，如街道、门牌号等" 
              class="address-textarea" 
            />
          </view>
          <view class="form-item switch-item">
            <text class="switch-label">设为默认地址</text>
            <switch 
              :checked="addressForm.isDefault" 
              @change="toggleDefaultAddress" 
              color="#ff6b6b"
              style="transform: scale(0.7);"
            />
          </view>
        </scroll-view>
        <view class="popup-footer">
          <button class="submit-btn" @click="submitAddress">确定</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data() {
    return {
      addressList: [],
      isEdit: false,
      currentIndex: -1,
      addressForm: {
        name: '',
        phone: '',
        province: '',
        city: '',
        area: '',
        detail: '',
        isDefault: false
      },
      // 省市区数据
      provinceList: [],
      cityList: [],
      areaList: [],
      // 选中的索引
      provinceIndex: 0,
      cityIndex: 0,
      areaIndex: 0
    }
  },
  onLoad(options) {
    // 页面加载时初始化数据
    this.loadAddressList()
    this.loadProvinceList()
    
    // 禁用WebSocket连接，避免CORS错误
    if (window && window.__webpack_dev_server_client__) {
      window.__webpack_dev_server_client__.sockWrite = function() {}
    }
  },
  onShow() {
    // 页面显示时刷新地址列表
    this.loadAddressList()
  },
  methods: {
    // 加载地址列表
    loadAddressList() {
      try {
        const addressList = uni.getStorageSync('addressList')
        if (addressList) {
          this.addressList = JSON.parse(addressList)
        } else {
          this.addressList = []
        }
      } catch (e) {
        console.error('加载地址列表失败：', e)
        this.addressList = []
      }
    },
    
    // 保存地址列表
    saveAddressList() {
      try {
        const addressListStr = JSON.stringify(this.addressList)
        uni.setStorageSync('addressList', addressListStr)
      } catch (e) {
        console.error('保存地址列表失败：', e)
        uni.showToast({
          title: '保存失败，请重试',
          icon: 'none'
        })
      }
    },
    
    // 显示地址编辑弹窗
    async showAddressModal(address = null) {
      // 确保省份列表已加载
      if (this.provinceList.length === 0) {
        await this.loadProvinceList()
      }
      
      this.isEdit = !!address
      if (address) {
        this.addressForm = { ...address }
        
        // 加载城市和地区数据
        await this.loadCityList(address.province)
        await this.loadAreaList(address.province, address.city)
        
        // 设置省份索引
        this.provinceIndex = this.provinceList.findIndex(p => p === address.province)
        if (this.provinceIndex < 0) this.provinceIndex = 0
        
        // 设置城市索引
        this.cityIndex = this.cityList.findIndex(c => c === address.city)
        if (this.cityIndex < 0) this.cityIndex = 0
        
        // 设置地区索引
        this.areaIndex = this.areaList.findIndex(a => a === address.area)
        if (this.areaIndex < 0) this.areaIndex = 0
        
        this.currentIndex = this.addressList.findIndex(item => 
          item.name === address.name && 
          item.phone === address.phone &&
          item.detail === address.detail
        )
      } else {
        // 重置表单数据
        this.addressForm = {
          name: '',
          phone: '',
          province: '',
          city: '',
          area: '',
          detail: '',
          isDefault: false
        }
        this.provinceIndex = 0
        this.cityIndex = 0
        this.areaIndex = 0
        this.cityList = []
        this.areaList = []
        this.currentIndex = -1
      }
      this.$refs.addressPopup.open()
    },
    
    // 关闭地址编辑弹窗
    closeAddressModal() {
      this.$refs.addressPopup.close()
    },
    
    // 切换默认地址状态
    toggleDefaultAddress(e) {
      this.addressForm.isDefault = e.detail.value
    },
    
    // 设置默认地址
    setDefaultAddress(index, e) {
      if (!this.addressList[index].isDefault) {
        // 将所有地址的默认状态设为false
        this.addressList.forEach(item => {
          item.isDefault = false
        })
        
        // 将当前地址设为默认
        this.addressList[index].isDefault = true
        
        // 保存到本地存储
        this.saveAddressList()
        
        // 显示成功提示
        uni.showToast({
          title: '设置默认地址成功',
          icon: 'success'
        })
      }
    },
    
    // 提交地址
    submitAddress() {
      // 表单验证
      if (!this.addressForm.name) {
        uni.showToast({
          title: '请输入收货人姓名',
          icon: 'none'
        })
        return
      }
      if (!this.addressForm.phone) {
        uni.showToast({
          title: '请输入手机号码',
          icon: 'none'
        })
        return
      }
      if (!/^1\d{10}$/.test(this.addressForm.phone)) {
        uni.showToast({
          title: '手机号码格式不正确',
          icon: 'none'
        })
        return
      }
      if (!this.addressForm.province) {
        uni.showToast({
          title: '请选择省份',
          icon: 'none'
        })
        return
      }
      if (!this.addressForm.city) {
        uni.showToast({
          title: '请选择城市',
          icon: 'none'
        })
        return
      }
      if (!this.addressForm.area) {
        uni.showToast({
          title: '请选择地区',
          icon: 'none'
        })
        return
      }
      if (!this.addressForm.detail) {
        uni.showToast({
          title: '请输入详细地址',
          icon: 'none'
        })
        return
      }
      
      try {
        // 创建新的地址对象，确保包含所有必要字段
        const newAddress = {
          name: this.addressForm.name,
          phone: this.addressForm.phone,
          province: this.addressForm.province,
          city: this.addressForm.city,
          area: this.addressForm.area,
          detail: this.addressForm.detail,
          isDefault: this.addressForm.isDefault
        }
        
        // 如果设置为默认地址，需要将其他地址设为非默认
        if (newAddress.isDefault) {
          this.addressList.forEach(item => {
            item.isDefault = false
          })
        }
        
        if (this.isEdit && this.currentIndex !== -1) {
          // 编辑地址
          this.addressList[this.currentIndex] = newAddress
        } else {
          // 新增地址
          // 如果是第一个地址，自动设为默认地址
          if (this.addressList.length === 0) {
            newAddress.isDefault = true
          }
          this.addressList.push(newAddress)
        }
        
        // 保存到本地存储
        this.saveAddressList()
        
        // 关闭弹窗
        this.closeAddressModal()
        
        // 显示成功提示
        uni.showToast({
          title: this.isEdit ? '修改成功' : '添加成功',
          icon: 'success'
        })
        
        // 刷新地址列表
        this.loadAddressList()
        
        // 检查是否是从订单确认页面跳转来选择地址的
        const pages = getCurrentPages()
        const currentPage = pages[pages.length - 1]
        const isChoose = currentPage && currentPage.options && currentPage.options.choose === '1'
        
        // 如果是从订单确认页面跳转来的，选择后返回
        if (isChoose) {
          uni.setStorageSync('selectedAddress', newAddress)
          uni.navigateBack()
        }
      } catch (e) {
        console.error('保存地址失败：', e)
        uni.showToast({
          title: '保存失败，请重试',
          icon: 'none'
        })
      }
    },
    
    // 编辑地址
    editAddress(address) {
      this.showAddressModal(address)
    },
    
    // 删除地址
    deleteAddress(index) {
      uni.showModal({
        title: '提示',
        content: '确定要删除这个地址吗？',
        success: (res) => {
          if (res.confirm) {
            try {
              // 如果删除的是默认地址且还有其他地址，则将第一个地址设为默认
              const isDefault = this.addressList[index].isDefault
              this.addressList.splice(index, 1)
              
              if (isDefault && this.addressList.length > 0) {
                this.addressList[0].isDefault = true
              }
              
              this.saveAddressList()
              
              // 刷新地址列表
              this.loadAddressList()
              
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              })
            } catch (e) {
              console.error('删除地址失败：', e)
              uni.showToast({
                title: '删除失败，请重试',
                icon: 'none'
              })
            }
          }
        }
      })
    },
    
    // 选择地址
    selectAddress(address) {
      // 检查是否是从订单确认页面跳转来选择地址的
      const pages = getCurrentPages()
      const currentPage = pages[pages.length - 1]
      const isChoose = currentPage && currentPage.options && currentPage.options.choose === '1'
      
      // 如果是从订单确认页面跳转来的，选择后返回
      if (isChoose) {
        // 确保地址对象包含所有必要字段
        const selectedAddress = {
          name: address.name,
          phone: address.phone,
          province: address.province,
          city: address.city,
          area: address.area,
          detail: address.detail,
          isDefault: address.isDefault
        }
        
        uni.setStorageSync('selectedAddress', selectedAddress)
        uni.navigateBack()
      }
    },
    
    // 加载省份列表
    async loadProvinceList() {
      if (this.provinceList.length > 0) return
      
      try {
        const [err, res] = await uni.request({
          url: 'https://hmajax.itheima.net/api/province'
        })
        if (err) {
          throw err
        }
        if (res.statusCode === 200 && res.data.message === '获取省份成功') {
          this.provinceList = res.data.list
        } else {
          throw new Error(res.data.message || '获取省份失败')
        }
      } catch (e) {
        console.error('加载省份列表失败：', e)
        uni.showToast({
          title: '加载省份列表失败',
          icon: 'none'
        })
      }
    },
    
    // 加载城市列表
    async loadCityList(province) {
      if (!province) return
      
      try {
        const [err, res] = await uni.request({
          url: 'https://hmajax.itheima.net/api/city',
          data: { pname: province }
        })
        if (err) {
          throw err
        }
        if (res.statusCode === 200 && res.data.message === '获取城市成功') {
          this.cityList = res.data.list
        } else {
          throw new Error(res.data.message || '获取城市失败')
        }
      } catch (e) {
        console.error('加载城市列表失败：', e)
        uni.showToast({
          title: '加载城市列表失败',
          icon: 'none'
        })
      }
    },
    
    // 加载地区列表
    async loadAreaList(province, city) {
      if (!province || !city) return
      
      try {
        const [err, res] = await uni.request({
          url: 'https://hmajax.itheima.net/api/area',
          data: { 
            pname: province,
            cname: city
          }
        })
        if (err) {
          throw err
        }
        if (res.statusCode === 200) {
          if (res.data.message.includes('获取地区')) {
            this.areaList = res.data.list
          } else {
            throw new Error(res.data.message || '获取地区失败')
          }
        } else {
          throw new Error('获取地区失败')
        }
      } catch (e) {
        console.error('加载地区列表失败：', e)
        uni.showToast({
          title: '加载地区列表失败',
          icon: 'none'
        })
      }
    },
    
    // 处理省份选择
    async handleProvinceChange(e) {
      const index = e.detail.value
      this.provinceIndex = index
      this.addressForm.province = this.provinceList[index]
      this.addressForm.city = ''
      this.addressForm.area = ''
      this.cityList = []
      this.areaList = []
      this.cityIndex = 0
      this.areaIndex = 0
      await this.loadCityList(this.addressForm.province)
    },
    
    // 处理城市选择
    async handleCityChange(e) {
      const index = e.detail.value
      this.cityIndex = index
      this.addressForm.city = this.cityList[index]
      this.addressForm.area = ''
      this.areaList = []
      this.areaIndex = 0
      await this.loadAreaList(this.addressForm.province, this.addressForm.city)
    },
    
    // 处理地区选择
    handleAreaChange(e) {
      const index = e.detail.value
      this.areaIndex = index
      this.addressForm.area = this.areaList[index]
    },
    
    // 处理详细地址输入
    handleDetailInput(e) {
      this.addressForm.detail = e.detail.value
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  padding: 0;
  background-color: #f5f7f9;
  min-height: 100vh;
  padding-bottom: 150rpx;
}

.address-list {
  padding: 20rpx;
}

.address-item {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
  
  &.default-address {
    border: 1rpx solid rgba(66, 185, 131, 0.3);
    
    &::before {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      border-width: 0 40rpx 40rpx 0;
      border-style: solid;
      border-color: transparent #42b983 transparent transparent;
    }
  }
}

.address-info {
  margin-bottom: 20rpx;
}

.user-info {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.name {
  font-size: 32rpx;
  font-weight: bold;
  margin-right: 20rpx;
}

.phone {
  color: #666;
  font-size: 28rpx;
}

.default-tag {
  text-align: center;
  line-height: 50rpx;
  width: 80rpx;
  height: 50rpx;
  background: #42b983;
  color: #fff;
  font-size: 25rpx;
  border-radius: 25rpx;
  margin-left: 16rpx;
}

.address-detail {
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
  display: flex;
  flex-direction: column;
}

.region {
  margin-bottom: 8rpx;
  color: #666;
}

.address-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1rpx solid #f0f0f0;
  padding-top: 20rpx;
  margin-top: 10rpx;
}

.default-switch {
  display: flex;
  align-items: center;
}

.switch-label {
  font-size: 26rpx;
  color: #666;
  margin-right: 10rpx;
}

.action-btns {
  display: flex;
}

.action-btn {
  margin-left: 30rpx;
  color: #666;
  font-size: 26rpx;
}

.edit-btn {
  color: #42b983;
}

.delete-btn {
  color: #ff6b6b;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 200rpx;
  
  image {
    width: 240rpx;
    height: 240rpx;
    margin-bottom: 30rpx;
    opacity: 0.8;
  }
  
  text {
    color: #999;
    font-size: 28rpx;
  }
}

.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
}

.add-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  text-align: center;
  background: linear-gradient(135deg, #5ccea0, #42b983);
  color: #fff;
  border-radius: 45rpx;
  font-size: 30rpx;
  font-weight: 500;
  box-shadow: 0 4rpx 10rpx rgba(66, 185, 131, 0.3);
}

.popup-content {
  background: #fff;
  border-radius: 16rpx;
  padding: 40rpx;
  width: 650rpx;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
  box-sizing: border-box;
}

.popup-header .title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
}

.popup-header .close {
  font-size: 40rpx;
  color: #999;
  padding: 10rpx;
}

.form-content {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 30rpx;
}

.form-item {
  margin-bottom: 24rpx;
  box-sizing: border-box;
}

.form-item .label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 12rpx;
  font-weight: 500;
}

.form-item input,
.form-item textarea {
  width: 100%;
  background: #f5f7f9;
  border-radius: 12rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
  border: 1rpx solid #eee;
}

.form-item input {
  height: 80rpx;
}

.address-textarea {
  width: 100%;
  height: 160rpx;
  padding: 20rpx;
  box-sizing: border-box;
  background: #f5f7f9;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: 1rpx solid #eee;
}

.region-picker {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.picker-item {
  width: 100%;
  height: 80rpx;
  background: #f5f7f9;
  border-radius: 12rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  border: 1rpx solid #eee;
  
  text {
    color: #333;
  }
}

.switch-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10rpx;
}

.popup-footer {
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
}

.submit-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  text-align: center;
  background: linear-gradient(135deg, #5ccea0, #42b983);
  color: #fff;
  border-radius: 45rpx;
  font-size: 30rpx;
  font-weight: 500;
  box-shadow: 0 4rpx 10rpx rgba(66, 185, 131, 0.3);
}
</style> 