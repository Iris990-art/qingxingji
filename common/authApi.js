//这个页面调用api
import request from './request.js'

export function sendSmsCode(phone) {
  return request({
    url: '/api/auth/sms/send',
    method: 'POST',
    data: {
      phone
    }
  })
}

export function verifySmsCode(phone, code, deviceName) {
  return request({
    url: '/api/auth/sms/verify',
    method: 'POST',
    data: {
      phone,
      code
    },
    header: {
      'X-Device-Name': deviceName || 'H5'
    }
  })
}

export function fetchCurrentUser() {
  return request({
    url: '/api/auth/me',
    method: 'GET'
  })
}

export function logoutApi() {
  return request({
    url: '/api/auth/logout',
    method: 'POST'
  })
}

export function logoutAllApi() {
  return request({
    url: '/api/auth/logout-all',
    method: 'POST'
  })
}

export function fetchSessions() {
  return request({
    url: '/api/auth/sessions',
    method: 'GET'
  })
}

export function revokeSession(sessionId) {
  return request({
    url: `/api/auth/sessions/${sessionId}/revoke`,
    method: 'POST'
  })
}

