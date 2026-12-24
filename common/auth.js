export const defaultPhone = '19112346535'

const phoneStorageKey = 'qxLoginPhone'
const tokenStorageKey = 'qxToken'
const refreshTokenStorageKey = 'qxRefreshToken'
const userInfoStorageKey = 'qxUserInfo'

export function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone || '')
}

export function maskPhone(phone) {
  const value = String(phone || '').replace(/\D/g, '')

  if (value.length !== 11) return value

  return value.slice(0, 3) + '****' + value.slice(7)
}

export function getSavedPhone() {
  try {
    const value = uni.getStorageSync(phoneStorageKey)
    return typeof value === 'string' ? value : ''
  } catch (e) {
    return ''
  }
}

export function savePhone(phone) {
  try {
    uni.setStorageSync(phoneStorageKey, phone)
  } catch (e) {}
}

export function showToast(title) {
  uni.showToast({
    title,
    icon: 'none',
    duration: 1800
  })
}

export function saveAuth(data = {}) {
  if (data.token) {
    uni.setStorageSync(tokenStorageKey, data.token)
  }

  if (data.refreshToken) {
    uni.setStorageSync(refreshTokenStorageKey, data.refreshToken)
  }

  if (data.userInfo) {
    uni.setStorageSync(userInfoStorageKey, data.userInfo)
  }

  if (data.phone) {
    savePhone(data.phone)
  }
}

export function saveToken(token) {
  try {
    uni.setStorageSync(tokenStorageKey, token || '')
  } catch (e) {}
}

export function getToken() {
  try {
    return uni.getStorageSync(tokenStorageKey) || ''
  } catch (e) {
    return ''
  }
}

export function saveRefreshToken(refreshToken) {
  try {
    uni.setStorageSync(refreshTokenStorageKey, refreshToken || '')
  } catch (e) {}
}

export function getRefreshToken() {
  try {
    return uni.getStorageSync(refreshTokenStorageKey) || ''
  } catch (e) {
    return ''
  }
}

export function saveUserInfo(userInfo) {
  try {
    uni.setStorageSync(userInfoStorageKey, userInfo || {})
  } catch (e) {}
}

export function getUserInfo() {
  try {
    return uni.getStorageSync(userInfoStorageKey) || null
  } catch (e) {
    return null
  }
}

export function saveSession(session = {}) {
  saveToken(session.token)
  saveRefreshToken(session.refreshToken)

  saveUserInfo({
    userId: session.userId,
    phone: session.phone,
    expiresAt: session.expiresAt,
    refreshExpiresAt: session.refreshExpiresAt
  })

  if (session.phone) {
    savePhone(session.phone)
  }
}

export function isLoggedIn() {
  return !!getToken()
}

export function clearAuth() {
  try {
    uni.removeStorageSync(tokenStorageKey)
    uni.removeStorageSync(refreshTokenStorageKey)
    uni.removeStorageSync(userInfoStorageKey)
  } catch (e) {}
}

export function simulateLogin(phone) {
  return new Promise((resolve) => {
    setTimeout(() => {
      savePhone(phone)
      resolve()
    }, 1000)
  })
}
