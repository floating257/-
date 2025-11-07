import request from '../utils/request.js'

// 商品相关接口
export const getProductList = (params = {}) => {
  return request.get('/products', params)
}

export const getProductDetail = (id) => {
  return request.get(`/products/${id}`)
}

export const getProductsByCategory = (categoryId) => {
  return request.get(`/products/category/${categoryId}`)
}

// 分类相关接口
export const getCategoryList = () => {
  return request.get('/categories')
}

export const getCategoryDetail = (id) => {
  return request.get(`/categories/${id}`)
}

// 用户相关接口
export const login = (data) => {
  return request.post('/users/login', data)
}

export const register = (data) => {
  return request.post('/users/register', data)
}

export const getUserInfo = (id) => {
  return request.get(`/users/${id}`)
}

export const updateUserInfo = (data) => {
  return request.put('/users', data)
}

export const uploadAvatar = (filePath) => {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: 'http://localhost:8080/api/users/avatar',
      filePath: filePath,
      name: 'file',
      success: (res) => {
        if (res.statusCode === 200) {
          const data = JSON.parse(res.data)
          resolve(data)
        } else {
          reject(new Error('上传失败'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

// 购物车相关接口
export const getCartList = (userId) => {
  return request.get(`/carts/user/${userId}`)
}

export const addToCart = (data) => {
  return request.post('/carts', data)
}

export const updateCart = (data) => {
  return request.put('/carts', data)
}

export const deleteCartItem = (id) => {
  return request.delete(`/carts/${id}`)
}

export const deleteCartItemByUserIdAndProductId = (userId, productId) => {
  return request.delete(`/carts/user/${userId}/product/${productId}`)
}

// 订单相关接口
export const getOrderList = (userId) => {
  return request.get(`/orders/user/${userId}`)
}

export const getOrderDetail = (id) => {
  return request.get(`/orders/${id}`)
}

export const getOrderByOrderNo = (orderNo) => {
  return request.get(`/orders/no/${orderNo}`)
}

export const getOrderItems = (orderId) => {
  return request.get(`/orders/items/${orderId}`)
}

export const getOrderItemsByOrderNo = (orderNo) => {
  return request.get(`/orders/items/no/${orderNo}`)
}

export const createOrder = (data) => {
  return request.post('/orders/create', data)
}

export const payOrder = (orderNo) => {
  return request.post(`/orders/pay/${orderNo}`)
}

export const cancelOrder = (orderNo) => {
  return request.post(`/orders/cancel/${orderNo}`)
}

export const confirmReceiveOrder = (orderNo) => {
  return request.post('/orders/receive', { orderNo })
}

// 聊天相关接口
export const sendChatMessage = (data) => {
  return request.post('/chat/send', data)
}

export const getChatHistory = (userId, limit = 20) => {
  return request.get(`/chat/history?userId=${userId}&limit=${limit}`)
}

export const clearChatHistory = (userId) => {
  return request.delete(`/chat/history?userId=${userId}`)
} 