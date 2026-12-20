<script>
export default {
	onLaunch() {
		if (typeof plus !== 'undefined') {
			try {
				plus.navigator.setStatusBarStyle('dark')
				plus.navigator.setStatusBarBackground('#FCF6ED')
			} catch (e) {}
		}
	}
}
</script>
<style>
page {
	background-color: #FCF6ED;
}
view, text, input, image {
	box-sizing: border-box;
}
</style>
