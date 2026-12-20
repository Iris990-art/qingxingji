<template>
	<view class="agreeBox">
		<view class="agreeHit" @tap="onToggle">
			<view class="agreeCheck" :class="{ checked: modelValue }">
				<image v-if="modelValue" class="agreeTick" src="/static/login/check.svg" mode="aspectFit" />
			</view>
		</view>
		<view class="agreeText">
			<view class="agreeLine"><text>我已阅读并同意</text><text class="agreeLink">《用户协议》</text><text class="agreeLink">《隐私政策》</text><text class="agreeLink">《儿童/青少年</text></view>
			<view class="agreeLine"><text class="agreeLink">个人信息保护规则》</text><text class="agreeLink">《天翼账号服务与隐私协议》</text></view>
		</view>
	</view>
</template>
<script setup>
const props = defineProps({
	modelValue: {
		type: Boolean,
		default: false
	}
})
const emit = defineEmits(['update:modelValue'])
function onToggle() {
	emit('update:modelValue', !props.modelValue)
}
</script>
<style>
.agreeBox {
	display: flex;
	align-items: flex-start;
	width: 560rpx;
	font-family: "Baskerville Old Face", "Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", "Noto Serif SC", serif;
}
.agreeHit {
	position: relative;
	flex-shrink: 0;
	width: 28rpx;
	height: 28rpx;
	margin-right: 20rpx;
}
.agreeHit::after {
	content: '';
	position: absolute;
	top: -16rpx;
	right: -16rpx;
	bottom: -16rpx;
	left: -16rpx;
}
.agreeCheck {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 28rpx;
	height: 28rpx;
	border: 2rpx solid #77191F;
	border-radius: 50%;
	box-sizing: border-box;
	background-color: transparent;
}
.agreeCheck.checked {
	background-color: #77191F;
}
.agreeTick {
	display: block;
	width: 14rpx;
	height: 10rpx;
}
.agreeText {
	flex: 1;
	min-width: 0;
	font-size: 19rpx;
	line-height: 30rpx;
	letter-spacing: 0.6rpx;
	color: #82252E;
}
.agreeLine {
	white-space: nowrap;
	height: 30rpx;
}
.agreeLink {
	color: #82252E;
}
</style>
