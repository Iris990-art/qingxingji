import {
  getToken,
  getRefreshToken,
  saveSession,
  clearAuth
} from './auth.js'

const BASE_URL = 'https://6a60f9c1.r54.cpolar.top'
const REQUEST_TIMEOUT = 10000

function request(options) {
  return new Promise((resolve, reject) => {
    const token = getToken()
    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      timeout: REQUEST_TIMEOUT,
      header: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : ''
      },
      success: async (res) => {
        const body = res.data || {}
        if (res.statusCode === 401) {
          const refreshed = await handleRefresh()
          if (refreshed) {
            try {
              const retry = await request(options)
              resolve(retry)
            } catch (error) {
              reject(error)
            }
          } else {
            clearAuth()
            uni.reLaunch({
              url: '/pages/login/home'
            })
            reject(new Error(body.message || '登录已过期'))
          }
          return
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(body)
        } else {
          const message = body.message || '请求失败'
          uni.showToast({
            title: message,
            icon: 'none',
            duration: 1800
          })
          reject({
            statusCode: res.statusCode,
            message,
            data: body
          })
        }
      },
      fail: (error) => {
        uni.showToast({
          title: '网络异常，请稍后重试',
          icon: 'none',
          duration: 1800
        })
        reject(error)
      }
    })
  })
}

let refreshing = false
let refreshPromise = null

function handleRefresh() {
  if (refreshing && refreshPromise) {
    return refreshPromise
  }
  const refreshTokenValue = getRefreshToken()
  if (!refreshTokenValue) {
    return Promise.resolve(false)
  }
  refreshing = true
  refreshPromise = new Promise((resolve) => {
    uni.request({
      url: BASE_URL + '/api/auth/refresh',
      method: 'POST',
      data: {
        refreshToken: refreshTokenValue
      },
      timeout: REQUEST_TIMEOUT,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        const body = res.data || {}
        if (res.statusCode === 200 && body.token) {
          saveSession({
            userId: body.userId,
            phone: body.phone,
            token: body.token,
            expiresAt: body.expiresAt,
            refreshToken: body.refreshToken,
            refreshExpiresAt: body.refreshExpiresAt
          })
          resolve(true)
        } else {
          clearAuth()
          resolve(false)
        }
      },
      fail: () => {
        clearAuth()
        resolve(false)
      },
      complete: () => {
        refreshing = false
        refreshPromise = null
      }
    })
  })
  return refreshPromise
}

export default request
