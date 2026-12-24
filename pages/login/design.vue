<template>
	<view class="accountPage" :class="{ compactPage: compact, editingPage: keypadVisible }">
		<image class="accountLogo" src="/static/login/logo.png" mode="aspectFit" @tap="hideKeypad" />
		<view v-if="!keypadVisible" class="accountSpace"></view>
		<view class="accountBody">
			<view class="fieldList">
				<view class="field" :class="{ fieldFocus: keypadVisible && focusField === 'phone' }" @tap="editField('phone')">
					<text class="fieldPrefix">+86</text>
					<text v-if="phone" class="fieldValue">{{ phone }}</text>
					<text v-else class="fieldPlaceholder">手机号</text>
				</view>
				<view class="field codeField" :class="{ fieldFocus: keypadVisible && focusField === 'code' }" @tap="editField('code')">
					<text v-if="code" class="fieldValue">{{ code }}</text>
					<text v-else class="fieldPlaceholder">验证码</text>
					<view class="sendBtn" @tap.stop="onSend">
						<text class="sendText">{{ sendText }}</text>
					</view>
				</view>
			</view>
			<view class="loginBtn" :class="{ loginDisabled: !canSubmit }" hover-class="loginHover" @tap="onLogin">
				<text class="loginBtnText">登录</text>
			</view>
			<view class="agreeWrap">
				<AgreementBar v-model="agreed" />
			</view>
		</view>
		<view v-if="keypadVisible" class="keypad">
			<view class="keypadGrid">
				<view
					v-for="(k, index) in keys"
					:key="index"
					class="key"
					:class="{
						keyBlank: k.type === 'blank',
						keyBack: k.type === 'back',
						keyDigit: k.type === 'digit'
					}"
					:hover-class="k.type === 'digit' ? 'keyHover' : ''"
					@tap="onKeyTap(k)"
				>
					<template v-if="k.type === 'digit'">
						<text class="keyNum" :class="{ keyNumSolo: !k.letters }">{{ k.num }}</text>
						<text v-if="k.letters" class="keyLetters">{{ k.letters }}</text>
					</template>
					<image v-else-if="k.type === 'back'" class="keyBackIcon" src="/static/login/backspace.svg" mode="aspectFit" />
				</view>
			</view>
		</view>
		<view v-if="loggingIn" class="loadingMask" @touchmove.stop.prevent="noop">
			<StarLoader />
			<text class="loadingText">登录中…</text>
		</view>
	</view>
</template>
<script setup>
import { computed, ref, onUnmounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AgreementBar from '@/components/AgreementBar.vue'
import StarLoader from '@/components/StarLoader.vue'
import { useCountdown } from '@/common/useCountdown.js'
import { isValidPhone, showToast, saveSession} from '@/common/auth.js'
import { sendSmsCode, verifySmsCode } from '@/common/authApi'

const keys = [
	{ type: 'digit', num: '1' },
	{ type: 'digit', num: '2', letters: 'ABC' },
	{ type: 'digit', num: '3', letters: 'DEF' },
	{ type: 'digit', num: '4', letters: 'GHI' },
	{ type: 'digit', num: '5', letters: 'JKL' },
	{ type: 'digit', num: '6', letters: 'MNO' },
	{ type: 'digit', num: '7', letters: 'PQRS' },
	{ type: 'digit', num: '8', letters: 'TUV' },
	{ type: 'digit', num: '9', letters: 'WXYZ' },
	{ type: 'blank' },
	{ type: 'digit', num: '0' },
	{ type: 'back' }
]
const phone = ref('')
const code = ref('')
const agreed = ref(false)
const focusField = ref('')
const compact = ref(false)
const keypadVisible = ref(true)
const sent = ref(false)
const loggingIn = ref(false)
const { count, start } = useCountdown(60)
const canSubmit = computed(() => isValidPhone(phone.value) && code.value.length === 6)
const sendText = computed(() => {
	if (count.value > 0) return count.value + '秒后重发'
	if (sent.value) return '重新发送'
	return '发送验证码'
})
const sending = ref(false)

onLoad((options) => {
	try {
		const info = uni.getSystemInfoSync()
		compact.value = info.windowHeight < info.windowWidth * (790 / 390)
	} catch (e) {
		compact.value = false
	}
	if (options && options.phone) {
		phone.value = String(options.phone).replace(/\D/g, '').slice(0, 11)
	}
	if (options && String(options.auto) === '1') {
		keypadVisible.value = false
		focusField.value = ''
		if (isValidPhone(phone.value)) {
			sent.value = true
			start(60)
		}
	} else {
		keypadVisible.value = true
		focusField.value = ''
	}
})

function editField(field) {
	focusField.value = field
	keypadVisible.value = true
}

function hideKeypad() {
	keypadVisible.value = false
	focusField.value = ''
}

function onKeyTap(k) {
	if (k.type === 'digit') {
		onKey(k.num)
	} else if (k.type === 'back') {
		onDelete()
	}
}

function onKey(num) {
	const field = focusField.value || 'phone'
	focusField.value = field
	if (field === 'phone') {
		if (phone.value.length >= 11) return
		phone.value += num
	} else {
		if (code.value.length >= 6) return
		code.value += num
		if (code.value.length === 6) {
			hideKeypad()
		}
	}
}

function onDelete() {
	const field = focusField.value || 'phone'
	focusField.value = field
	if (field === 'phone') {
		phone.value = phone.value.slice(0, -1)
	} else {
		code.value = code.value.slice(0, -1)
	}
}

async function onSend() {
	if (sending.value) return
	if (!isValidPhone(phone.value)) {
		focusField.value = 'phone'
		keypadVisible.value = true
		showToast('请输入正确的手机号')
		return
	}
	if (count.value > 0) {
		showToast('验证码已发送，请稍后重试')
		return
	}
	sending.value = true
	try {
		const data = await sendSmsCode(phone.value)
		sent.value = true
		start(data.cooldownSeconds || 60)
		focusField.value = 'code'
		keypadVisible.value = true
		if (data.devCode) {
			showToast(`开发验证码：${data.devCode}`)
		} else {
			showToast('验证码已发送')
		}
	} catch (error) {
	} finally {
		sending.value = false
	}
}

async function onLogin() {
	if (loggingIn.value) return
	if (!isValidPhone(phone.value)) {
		focusField.value = 'phone'
		keypadVisible.value = true
		showToast('请输入正确的手机号')
		return
	}
	if (code.value.length !== 6) {
		focusField.value = 'code'
		keypadVisible.value = true
		showToast('请输入6位验证码')
		return
	}
	if (!agreed.value) {
		showToast('请先阅读并同意相关协议')
		return
	}
	uni.hideToast()
	loggingIn.value = true
	try {
		const data = await verifySmsCode(
			phone.value,
			code.value,
			'H5'
		)
		saveSession({
			userId: data.userId,
			phone: data.phone || phone.value,
			token: data.token,
			expiresAt: data.expiresAt,
			refreshToken: data.refreshToken,
			refreshExpiresAt: data.refreshExpiresAt
		})
		uni.showToast({
			title: '登录成功',
			icon: 'success',
			duration: 1600
		})
		//写完首页这里弄跳转
		//setTimeout(() => {
			//uni.reLaunch({
				//url: '/pages/index/homepage'
			//})
		//}, 800)
	} catch (error) {
	} finally {
		loggingIn.value = false
	}
}

function noop() {}

</script>
<style>
page {
	background-color: #FCF6ED;
}
.accountPage {
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 750rpx;
	height: 100vh;
	margin-left: auto;
	margin-right: auto;
	background-color: #FCF6ED;
	overflow: hidden;
}
.accountLogo {
	flex-shrink: 0;
	margin-top: 65.4rpx;
	width: 590.4rpx;
	height: 350rpx;
}
.accountSpace {
	flex: 1;
	min-height: 0;
	width: 100%;
}
.accountBody {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 100%;
}
.accountPage.editingPage .accountBody {
	margin-top: 88.5rpx;
}
.accountPage:not(.editingPage) .accountBody {
	padding-bottom: 57.7rpx;
}
.fieldList {
	display: flex;
	flex-direction: column;
	gap: 13.5rpx;
	width: 723.1rpx;
}
.field {
	position: relative;
	display: flex;
	align-items: center;
	width: 100%;
	height: 109.6rpx;
	padding: 0 52rpx;
	box-sizing: border-box;
	border: 2rpx solid transparent;
	border-radius: 63.5rpx;
	background-color: #FFFFFF;
}
.field.fieldFocus {
	border-color: rgba(118, 24, 28, 0.22);
}
.fieldPrefix {
	flex-shrink: 0;
	margin-right: 60rpx;
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26.9rpx;
	font-weight: 500;
	color: #824244;
}
.fieldValue {
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26.9rpx;
	font-weight: 500;
	letter-spacing: 1.5rpx;
	color: #824244;
}
.fieldPlaceholder {
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26.9rpx;
	font-weight: 500;
	color: #DDD7D0;
}
.codeField {
	justify-content: space-between;
}
.codeField .fieldValue,
.codeField .fieldPlaceholder {
	flex: 1;
	min-width: 0;
}
.sendBtn {
	flex-shrink: 0;
	padding: 20rpx 0 20rpx 24rpx;
	user-select: none;
}
.sendText {
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26.9rpx;
	font-weight: 500;
	color: #824244;
	white-space: nowrap;
}
.loginBtn {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 75rpx;
	width: 682.7rpx;
	height: 100rpx;
	border-radius: 50rpx;
	background-color: #76181C;
	user-select: none;
}
.loginBtn.loginDisabled {
	opacity: 0.6;
}
.loginHover {
	opacity: 0.86;
	transform: scale(0.985);
}
.loginBtnText {
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26.9rpx;
	font-weight: 500;
	color: #EDDAD9;
	letter-spacing: 0;
}
.agreeWrap {
	width: 100%;
	box-sizing: border-box;
	flex-shrink: 0;
	margin-top: 53.8rpx;
	padding-left: 96.2rpx;
}
.keypad {
	flex: 1;
	min-height: 0;
	width: 750rpx;
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-top: 57.7rpx;
	padding-top: 25rpx;
	box-sizing: border-box;
	border-radius: 32.7rpx 32.7rpx 0 0;
	background-color: #F7EFE4;
	overflow: hidden;
}
.keypadGrid {
	display: flex;
	flex-wrap: wrap;
	align-content: flex-start;
	gap: 7.7rpx;
	width: 713.5rpx;
}
.key {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	width: 232.7rpx;
	height: 96.2rpx;
	border-radius: 32.7rpx;
	background-color: #FCFAFA;
	box-sizing: border-box;
	user-select: none;
}
.keyDigit {
	background-color: #FCFAFA;
}
.keyHover {
	background-color: #F1E8DD;
}
.keyBlank,
.keyBack {
	background-color: transparent;
}
.keyNum {
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 38.5rpx;
	font-weight: 400;
	line-height: 48rpx;
	color: #79292E;
}
.keyNumSolo {
	line-height: 54rpx;
}
.keyLetters {
	margin-top: 1rpx;
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 19.2rpx;
	font-weight: 500;
	line-height: 24rpx;
	letter-spacing: 0.8rpx;
	color: #854042;
}
.keyBackIcon {
	width: 46.2rpx;
	height: 34.6rpx;
}
.accountPage.compactPage.editingPage .accountLogo {
	margin-top: 30rpx;
	width: 430rpx;
	height: 255rpx;
}
.accountPage.compactPage.editingPage .accountBody {
	margin-top: 36rpx;
}
.accountPage.compactPage.editingPage .loginBtn {
	margin-top: 36rpx;
}
.accountPage.compactPage.editingPage .agreeWrap {
	margin-top: 28rpx;
}
.accountPage.compactPage.editingPage .keypad {
	margin-top: 22rpx;
	padding-top: 16rpx;
}
.loadingMask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 999;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background-color: rgba(252, 246, 237, 0.88);
}
.loadingText {
	margin-top: 18rpx;
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26rpx;
	font-weight: 400;
	letter-spacing: 4rpx;
	color: #824244;
}
</style>
