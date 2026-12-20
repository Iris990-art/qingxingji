export const defaultPhone = '19112346535'
const storageKey = 'qxLoginPhone'
export function isValidPhone(phone) {
	return /^1\d{10}$/.test(phone || '')
}
export function maskPhone(phone) {
	const value = (phone || '').replace(/\D/g, '')
	if (value.length !== 11) return value
	return value.slice(0, 3) + '****' + value.slice(7)
}
export function getSavedPhone() {
	try {
		const value = uni.getStorageSync(storageKey)
		return typeof value === 'string' ? value : ''
	} catch (e) {
		return ''
	}
}
export function savePhone(phone) {
	try {
		uni.setStorageSync(storageKey, phone)
	} catch (e) {}
}
export function showToast(title) {
	uni.showToast({
		title,
		icon: 'none',
		duration: 1800
	})
}
export function simulateLogin(phone) {
	return new Promise((resolve) => {
		setTimeout(() => {
			savePhone(phone)
			resolve()
		}, 1000)
	})
}
