<template>
	<view class="starLoader">
		<image class="loaderStar starOne" src="/static/login/star.png" mode="aspectFit" />
		<image class="loaderStar starTwo" src="/static/login/star.png" mode="aspectFit" />
		<image class="loaderStar starThree" src="/static/login/star.png" mode="aspectFit" />
	</view>
</template>
<script setup>
</script>
<style>
.starLoader {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 96rpx;
}
.loaderStar {
	display: block;
	animation: starBounce 1.15s ease-in-out infinite;
}
.starOne {
	width: 38rpx;
	height: 41rpx;
	margin-right: 22rpx;
	margin-top: 14rpx;
	opacity: 0.78;
	animation-delay: 0.18s;
}
.starTwo {
	width: 60rpx;
	height: 65rpx;
	animation-delay: 0s;
}
.starThree {
	width: 30rpx;
	height: 32rpx;
	margin-left: 22rpx;
	margin-top: 20rpx;
	opacity: 0.72;
	animation-delay: 0.36s;
}
@keyframes starBounce {
	0%,
	100% {
		transform: translateY(4rpx) scale(0.84);
		opacity: 0.5;
	}
	35% {
		transform: translateY(-18rpx) scale(1.08);
		opacity: 1;
	}
	60% {
		transform: translateY(0) scale(1);
		opacity: 0.92;
	}
}
</style>
