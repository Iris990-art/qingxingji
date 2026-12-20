<template>
	<view class="welcomePage" @tap="goLogin">
		<image class="welcomeLogo" src="/static/login/logo.png" mode="aspectFit" />
		<view class="welcomeSlogan">
			<view class="sloganLine sloganIndent">记录每一份心动</view>
			<view class="sloganLine">与闪闪发光的日常</view>
		</view>
		<view class="welcomeLoading">
			<StarLoader />
		</view>
	</view>
</template>
<script setup>
import { onMounted, onUnmounted } from 'vue'
import StarLoader from '@/components/StarLoader.vue'
let timer = null
let leaving = false
function goLogin() {
	if (leaving) return
	leaving = true
	if (timer) {
		clearTimeout(timer)
		timer = null
	}
	uni.reLaunch({
		url: '/pages/login/home'
	})
}
onMounted(() => {
	timer = setTimeout(goLogin, 1800)
})
onUnmounted(() => {
	if (timer) {
		clearTimeout(timer)
		timer = null
	}
})
</script>
<style>
page {
	background-color: #FCF6ED;
}
.welcomePage {
	position: relative;
	width: 750rpx;
	height: 100vh;
	margin-left: auto;
	margin-right: auto;
	background-color: #FCF6ED;
	overflow: hidden;
}
.welcomeLogo {
	position: absolute;
	left: 80.8rpx;
	top: 205.8rpx;
	width: 590.4rpx;
	height: 350rpx;
}
.welcomeSlogan {
	position: absolute;
	left: 175rpx;
	top: 651.9rpx;
	width: 410rpx;
	font-family: "PingFang SC", "Source Han Sans CN", "Noto Sans SC", "Microsoft YaHei", sans-serif;
	font-size: 30.8rpx;
	font-weight: 300;
	line-height: 35.6rpx;
	letter-spacing: 19.2rpx;
	color: #824244;
}
.sloganLine {
	white-space: nowrap;
	height: 35.6rpx;
}
.sloganIndent {
	padding-left: 29rpx;
}
.welcomeLoading {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 110rpx;
	display: flex;
	justify-content: center;
}
</style>
