import * as api from '../../api/api.js'

const state = {
  cartList: [],
  totalPrice: 0,
  totalCount: 0
}

const mutations = {
  SET_CART_LIST(state, cartList) {
    state.cartList = cartList
    // 计算总价和总数量
    let totalPrice = 0
    let totalCount = 0
    cartList.forEach(item => {
      totalPrice += item.price * item.quantity
      totalCount += item.quantity
    })
    state.totalPrice = totalPrice
    state.totalCount = totalCount
  },
  
  UPDATE_CART_ITEM(state, { index, quantity }) {
    if (index >= 0 && index < state.cartList.length) {
      state.cartList[index].quantity = quantity
      // 重新计算总价和总数量
      let totalPrice = 0
      let totalCount = 0
      state.cartList.forEach(item => {
        totalPrice += item.price * item.quantity
        totalCount += item.quantity
      })
      state.totalPrice = totalPrice
      state.totalCount = totalCount
    }
  },
  
  REMOVE_CART_ITEM(state, index) {
    if (index >= 0 && index < state.cartList.length) {
      state.cartList.splice(index, 1)
      // 重新计算总价和总数量
      let totalPrice = 0
      let totalCount = 0
      state.cartList.forEach(item => {
        totalPrice += item.price * item.quantity
        totalCount += item.quantity
      })
      state.totalPrice = totalPrice
      state.totalCount = totalCount
    }
  },
  
  CLEAR_CART(state) {
    state.cartList = []
    state.totalPrice = 0
    state.totalCount = 0
  }
}

const actions = {
  // 获取购物车列表
  getCartList({ commit, rootState }) {
    return new Promise((resolve, reject) => {
      const userInfo = rootState.user.userInfo
      if (!userInfo || !userInfo.id) {
        reject('未登录')
        return
      }
      
      api.getCartList(userInfo.id).then(res => {
        if (res.code === 200) {
          commit('SET_CART_LIST', res.data)
          resolve(res.data)
        } else {
          reject(res)
        }
      }).catch(err => {
        reject(err)
      })
    })
  },
  
  // 添加商品到购物车
  addToCart({ dispatch, rootState }, { productId, quantity, price }) {
    return new Promise((resolve, reject) => {
      const userInfo = rootState.user.userInfo
      if (!userInfo || !userInfo.id) {
        reject('未登录')
        return
      }
      
      const data = {
        userId: userInfo.id,
        productId,
        quantity,
        price
      }
      
      api.addToCart(data).then(res => {
        if (res.code === 200) {
          // 重新获取购物车列表
          dispatch('getCartList')
          resolve(res)
        } else {
          reject(res)
        }
      }).catch(err => {
        reject(err)
      })
    })
  },
  
  // 更新购物车商品数量
  updateCartItem({ commit, state, rootState }, { id, quantity }) {
    return new Promise((resolve, reject) => {
      const userInfo = rootState.user.userInfo
      if (!userInfo || !userInfo.id) {
        reject('未登录')
        return
      }
      
      // 查找购物车中的商品
      const index = state.cartList.findIndex(item => item.id === id)
      if (index === -1) {
        reject('商品不存在')
        return
      }
      
      const data = {
        id,
        userId: userInfo.id,
        productId: state.cartList[index].productId,
        quantity,
        price: state.cartList[index].price
      }
      
      api.updateCart(data).then(res => {
        if (res.code === 200) {
          // 更新本地购物车
          commit('UPDATE_CART_ITEM', { index, quantity })
          resolve(res)
        } else {
          reject(res)
        }
      }).catch(err => {
        reject(err)
      })
    })
  },
  
  // 删除购物车商品
  removeCartItem({ commit, state, rootState }, id) {
    return new Promise((resolve, reject) => {
      const userInfo = rootState.user.userInfo
      if (!userInfo || !userInfo.id) {
        reject('未登录')
        return
      }
      
      // 查找购物车中的商品
      const index = state.cartList.findIndex(item => item.id === id)
      if (index === -1) {
        reject('商品不存在')
        return
      }
      
      api.deleteCartItem(id).then(res => {
        if (res.code === 200) {
          // 更新本地购物车
          commit('REMOVE_CART_ITEM', index)
          resolve(res)
        } else {
          reject(res)
        }
      }).catch(err => {
        reject(err)
      })
    })
  },
  
  // 清空购物车
  clearCart({ commit, rootState }) {
    return new Promise((resolve, reject) => {
      const userInfo = rootState.user.userInfo
      if (!userInfo || !userInfo.id) {
        reject('未登录')
        return
      }
      
      // 这里应该调用批量删除购物车的接口，但是后端没有提供，所以直接清空本地购物车
      commit('CLEAR_CART')
      resolve()
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
} 