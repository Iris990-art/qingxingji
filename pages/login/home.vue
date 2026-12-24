<template>
	<view class="loginPage" :class="{ compactPage: compact }">
		<image class="loginLogo" src="/static/login/logo.png" mode="aspectFit" />
		<view class="pageSpace"></view>
		<view class="bottomBox">
			<view class="phoneText">+86 {{ maskedPhone }}</view>
			<view class="enterBtn" hover-class="enterBtnHover" @tap="onEnter">
				<text class="enterText">进入</text>
			</view>
			<view class="otherBtn" @tap="goOther">
				<text class="otherText">其他号码</text>
				<image class="otherArrow" src="/static/login/chevron.svg" mode="widthFix" />
			</view>
			<view class="thirdBox">
				<view class="thirdIcon" hover-class="thirdIconHover" @tap="openAuth('wechat')">
					<image class="wechatIcon" src="/static/login/wechat.svg" mode="aspectFit" />
				</view>
				<view class="thirdIcon" hover-class="thirdIconHover" @tap="openAuth('qq')">
					<image class="qqIcon" src="/static/login/qq.svg" mode="aspectFit" />
				</view>
			</view>
			<view class="agreeRow">
				<AgreementBar v-model="agreed" />
			</view>
		</view>
		<view v-if="authTarget" class="confirmMask" @tap="closeAuth" @touchmove.stop.prevent="noop">
			<view class="confirmBox" @tap.stop>
				<view class="confirmTitle">{{ authTitle }}</view>
				<view class="confirmBtns">
					<view class="cancelBtn" hover-class="dialogHover" @tap="closeAuth">
						<text class="cancelText">取消</text>
					</view>
					<view class="openBtn" hover-class="dialogHover" @tap="onOpenAuth">
						<text class="openText">打开</text>
					</view>
				</view>
			</view>
		</view>
		<view v-if="loading" class="enterMask" @touchmove.stop.prevent="noop">
			<StarLoader />
			<text class="enterMaskText">登录中…</text>
		</view>
	</view>
</template>
<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import AgreementBar from '@/components/AgreementBar.vue'
import StarLoader from '@/components/StarLoader.vue'
import { defaultPhone, getSavedPhone, maskPhone, showToast, simulateLogin, getToken} from '@/common/auth.js'

const phone = ref(getSavedPhone() || defaultPhone)
const agreed = ref(false)
const compact = ref(false)
const authTarget = ref('')
const loading = ref(false)
const maskedPhone = computed(() => maskPhone(phone.value))
const authTitle = computed(() => (authTarget.value === 'wechat' ? '“晴星记”想要打开 “微信”' : '“晴星记”想要打开 “QQ”'))

onLoad(() => {
	try {
		const info = uni.getSystemInfoSync()
		compact.value = info.windowHeight < info.windowWidth * (760 / 390)
	} catch (e) {
		compact.value = false
	}
})

onShow(() => {
	const saved = getSavedPhone()
	if (saved) phone.value = saved
})

function onEnter() {
  if (loading.value) return
  if (!agreed.value) {
    showToast('请先阅读并同意相关协议')
    return
  }
  uni.hideToast()
  loading.value = true
  uni.navigateTo({
    url: `/pages/login/design?phone=${encodeURIComponent(phone.value)}`
  })
  setTimeout(() => {
    loading.value = false
  }, 300)
}
function goOther() {
	uni.navigateTo({
		url: '/pages/login/design'
	})
}

function openAuth(type) {
	authTarget.value = type
}

function closeAuth() {
	authTarget.value = ''
}

function onOpenAuth() {
	const name = authTarget.value === 'wechat' ? '微信' : 'QQ'
	authTarget.value = ''
	uni.showToast({
		title: '正在打开' + name + '…',
		icon: 'none',
		duration: 1600
	})
}

function noop() {}

</script>
<style>
page {
	background-color: #FCF6ED;
}
.loginPage {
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
.loginLogo {
	flex-shrink: 0;
	margin-top: 415.4rpx;
	width: 590.4rpx;
	height: 350rpx;
}
.pageSpace {
	flex: 1;
	min-height: 0;
}
.bottomBox {
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 100%;
	flex-shrink: 0;
	padding-bottom: 149.6rpx;
}
.phoneText {
	height: 53.8rpx;
	line-height: 53.8rpx;
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 38.5rpx;
	font-weight: 500;
	letter-spacing: 1.5rpx;
	color: #7F191F;
	white-space: nowrap;
}
.enterBtn {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 30.8rpx;
	width: 623.1rpx;
	height: 100rpx;
	border-radius: 46.2rpx;
	background-color: #75191F;
	user-select: none;
}
.enterBtnHover {
	opacity: 0.86;
	transform: scale(0.985);
}
.enterText {
	padding-left: 3.8rpx;
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 34.6rpx;
	font-weight: 400;
	letter-spacing: 3.8rpx;
	color: #F0E2E1;
}
.otherBtn {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 38.5rpx;
	height: 38.5rpx;
	user-select: none;
}
.otherText {
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26.9rpx;
	line-height: 38.5rpx;
	color: #83393A;
}
.otherArrow {
	margin-left: 19.2rpx;
	width: 11.5rpx;
	height: 19.2rpx;
}
.thirdBox {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 65.4rpx;
	margin-top: 65.4rpx;
	height: 88.5rpx;
}
.thirdIcon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 88.5rpx;
	height: 88.5rpx;
	border-radius: 50%;
	background-color: #F0E3D0;
	user-select: none;
}
.thirdIconHover {
	opacity: 0.82;
	transform: scale(0.94);
}
.wechatIcon {
	width: 47.2rpx;
	height: 38.5rpx;
}
.qqIcon {
	width: 34.6rpx;
	height: 41.2rpx;
}
.agreeRow {
	width: 100%;
	box-sizing: border-box;
	margin-top: 63.5rpx;
	padding-left: 96.2rpx;
}
.loginPage.compactPage .loginLogo {
	margin-top: 269.2rpx;
}
.loginPage.compactPage .bottomBox {
	padding-bottom: 92.3rpx;
}
.loginPage.compactPage .thirdBox {
	margin-top: 46.2rpx;
}
.loginPage.compactPage .agreeRow {
	margin-top: 46.2rpx;
}
.confirmMask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: rgba(0, 0, 0, 0.2);
	animation: maskShow 0.18s ease-out;
}
.confirmBox {
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 596.2rpx;
	height: 236.5rpx;
	box-sizing: border-box;
	padding: 34.6rpx 28.8rpx 0;
	border-radius: 61.5rpx;
	box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
	background-color: rgba(231, 226, 218, 0.92);
	transform: translateY(24rpx);
	animation: dialogShow 0.18s ease-out;
}
.confirmTitle {
	height: 48rpx;
	line-height: 48rpx;
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 32.7rpx;
	color: #3A1218;
	white-space: nowrap;
}
.confirmBtns {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 15.4rpx;
	width: 100%;
	margin-top: 36.6rpx;
}
.cancelBtn {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88.5rpx;
	border-radius: 44.2rpx;
	background-color: #D2CCC2;
	user-select: none;
}
.openBtn {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88.5rpx;
	border-radius: 44.2rpx;
	background-color: #5C121B;
	user-select: none;
}
.dialogHover {
	opacity: 0.84;
}
.cancelText {
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 32.7rpx;
	color: #3A1218;
}
.openText {
	font-family: "Source Han Sans CN", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 32.7rpx;
	color: #EDE8E2;
}
@keyframes maskShow {
	from {
		opacity: 0;
	}
	to {
		opacity: 1;
	}
}
@keyframes dialogShow {
	from {
		opacity: 0;
		transform: translateY(24rpx) scale(0.96);
	}
	to {
		opacity: 1;
		transform: translateY(24rpx) scale(1);
	}
}
.enterMask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 1001;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background-color: rgba(252, 246, 237, 0.88);
}
.enterMaskText {
	margin-top: 18rpx;
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 26rpx;
	font-weight: 400;
	letter-spacing: 4rpx;
	color: #824244;
}
</style>
