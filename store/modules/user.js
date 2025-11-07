import * as api from '../../api/api.js'

const state = {
  token: uni.getStorageSync('token') || '',
  userInfo: uni.getStorageSync('userInfo') || null,
  isLogin: !!uni.getStorageSync('token')
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
    state.isLogin = !!token
    uni.setStorageSync('token', token)
  },
  SET_USER_INFO(state, userInfo) {
    state.userInfo = userInfo
    uni.setStorageSync('userInfo', userInfo)
  },
  CLEAR_USER(state) {
    state.token = ''
    state.userInfo = null
    state.isLogin = false
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
  }
}

const actions = {
  // 登录
  async login({ commit }, loginData) {
    try {
      const res = await api.login(loginData)
      
      if (res.code === 200) {
        const { token, user } = res.data
        commit('SET_TOKEN', token)
        commit('SET_USER_INFO', user)
        return Promise.resolve({ token, userInfo: user })
      } else {
        return Promise.reject(new Error(res.message || '登录失败'))
      }
    } catch (error) {
      return Promise.reject(error)
    }
  },
  
  // 注册
  async register({ commit }, registerData) {
    try {
      const res = await api.register(registerData)
      
      if (res.code === 200) {
        return Promise.resolve(res.data)
      } else {
        return Promise.reject(new Error(res.message || '注册失败'))
      }
    } catch (error) {
      return Promise.reject(error)
    }
  },
  
  // 退出登录
  logout({ commit }) {
    commit('CLEAR_USER')
  },
  
  // 检查登录状态
  checkLogin({ state }) {
    return state.isLogin
  },
  
  // 获取用户信息
  async getUserInfo({ state, commit }) {
    if (!state.token) {
      return Promise.reject(new Error('未登录'))
    }
    
    try {
      if (state.userInfo && state.userInfo.id) {
        const res = await api.getUserInfo(state.userInfo.id)
        
        if (res.code === 200) {
          commit('SET_USER_INFO', res.data)
          return Promise.resolve(res.data)
        } else {
          return Promise.reject(new Error(res.message || '获取用户信息失败'))
        }
      } else {
        return Promise.reject(new Error('用户ID不存在'))
      }
    } catch (error) {
      return Promise.reject(error)
    }
  },
  
  // 上传头像
  async uploadAvatar({ state, commit }, filePath) {
    if (!state.token) {
      return Promise.reject(new Error('未登录'))
    }
    
    try {
      // 上传头像
      const uploadRes = await api.uploadAvatar(filePath)
      
      if (uploadRes.code === 200) {
        // 更新用户信息中的头像
        const userInfo = { ...state.userInfo, avatar: uploadRes.data.avatar }
        commit('SET_USER_INFO', userInfo)
        return Promise.resolve(uploadRes.data)
      } else {
        return Promise.reject(new Error(uploadRes.message || '上传头像失败'))
      }
    } catch (error) {
      return Promise.reject(error)
    }
  },
  
  // 更新用户信息
  async updateUserInfo({ state, commit }, userData) {
    if (!state.token) {
      return Promise.reject(new Error('未登录'))
    }
    
    try {
      const res = await api.updateUserInfo({ ...userData, id: state.userInfo.id })
      
      if (res.code === 200) {
        // 更新用户信息
        const userInfo = { ...state.userInfo, ...userData }
        commit('SET_USER_INFO', userInfo)
        return Promise.resolve(userInfo)
      } else {
        return Promise.reject(new Error(res.message || '更新用户信息失败'))
      }
    } catch (error) {
      return Promise.reject(error)
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
} 