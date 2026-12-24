import { ref, onUnmounted } from 'vue'

export function useCountdown(seconds = 60) {
	const count = ref(0)
	let timer = null
	function stop() {
		if (timer) {
			clearInterval(timer)
			timer = null
		}
	}
	function start(total = seconds) {
		stop()
		count.value = total
		timer = setInterval(() => {
			count.value -= 1
			if (count.value <= 0) {
				count.value = 0
				stop()
			}
		}, 1000)
	}
	onUnmounted(stop)
	return { count, start, stop }
}
