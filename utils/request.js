const BASE_URL = 'http://localhost:8080/api'

// 请求拦截器
const beforeRequest = (config) => {
  // 获取token
  const token = uni.getStorageSync('token')
  if (token) {
    config.header = {
      ...config.header,
      'Authorization': 'Bearer ' + token
    }
  }
  return config
}

// 响应拦截器
const handleResponse = (res) => {
  if (res.statusCode === 200) {
    // 请求成功
    if (res.data.code === 200) {
      return res.data
    } else {
      // 业务错误
      console.error('业务错误:', res.data.message)
      return Promise.reject(res.data)
    }
  } else if (res.statusCode === 401) {
    // 未登录或token过期
    console.error('未登录或token过期')
    // 清除token
    uni.removeStorageSync('token')
    return Promise.reject(res.data)
  } else {
    // 其他错误
    console.error('网络错误:', res.statusCode)
    return Promise.reject(res.data)
  }
}

// 封装请求方法
const request = (options) => {
  options.url = BASE_URL + options.url
  options = beforeRequest(options)
  
  return new Promise((resolve, reject) => {
    uni.request({
      ...options,
      success: (res) => {
        try {
          const result = handleResponse(res)
          resolve(result)
        } catch (e) {
          reject(e)
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '网络请求失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

// 封装GET请求
const get = (url, data = {}, options = {}) => {
  return request({
    url,
    data,
    method: 'GET',
    ...options
  })
}

// 封装POST请求
const post = (url, data = {}, options = {}) => {
  return request({
    url,
    data,
    method: 'POST',
    ...options
  })
}

// 封装PUT请求
const put = (url, data = {}, options = {}) => {
  return request({
    url,
    data,
    method: 'PUT',
    ...options
  })
}

// 封装DELETE请求
const del = (url, data = {}, options = {}) => {
  return request({
    url,
    data,
    method: 'DELETE',
    ...options
  })
}

export default {
  request,
  get,
  post,
  put,
  delete: del
} 