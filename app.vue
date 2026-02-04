<template>
  <div class="relative min-h-[100dvh] flex flex-col">
    <!-- Layer 0: Fixed Gradient Background -->
    <div class="fixed inset-0 z-0 glass-gradient-bg"></div>

    <!-- Layer 1b: Static Cotton Candy Orbs (above blur) -->
    <div class="fixed top-0 left-1/2 -translate-x-1/2 z-[15] pointer-events-none min-w-[1920px] min-h-[1080px] w-screen h-[100dvh]">
      <div class="absolute -top-40 -right-40 w-96 h-96 bg-pink-400/50 rounded-full blur-3xl"></div>
      <div class="absolute top-20 -left-20 w-72 h-72 bg-sky-400/45 rounded-full blur-3xl"></div>
      <div class="absolute bottom-40 right-20 w-56 h-56 bg-green-300/35 rounded-full blur-3xl"></div>
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pink-300/40 rounded-full blur-3xl"></div>
    </div>

    <!-- Layer 1: Semi-transparent Blur Overlay -->
    <div class="fixed inset-0 z-10 glass-blur-overlay"></div>

    <!-- Layer 2: Content -->
    <div class="relative z-20 flex flex-col">
      <NuxtLayout>
        <TheHeader class="fixed top-0 left-0 right-0 z-50" />
        <main class="flex-1 mx-auto max-w-3xl w-full pt-6 px-4 sm:px-6 lg:px-8 pb-24">
          <NuxtPage />
        </main>
        <BottomNav />
        <Toast position="bottom-center" />
        <ConfirmDialog />
      </NuxtLayout>
    </div>
  </div>
</template>

<script lang="ts" setup>
/**
 * App initialization
 *
 * On mount, this will:
 * 1. Initialize authentication state
 * 2. Seed default brew methods if needed
 */
onMounted(async () => {
	try {
		// Initialize authentication (checks for existing session)
		const auth = useAuth();
		await auth.initAuth();
	} catch (error) {
		console.error("Auth initialization error:", error);
	}

	try {
		// Seed default brew methods if needed
		const brewMethodStore = useBrewMethodStore();
		await brewMethodStore.fetchAll();
	} catch (error) {
		console.error("Error initializing brew methods:", error);
	}
});
</script>

<style scoped>
.glass-gradient-bg {
	--bg-width: max(1920px, 100vw);
	--bg-height: max(1080px, 100dvh);

	background: radial-gradient(circle at 20% 30%, #fbcfe8 0%, transparent 50%),
		radial-gradient(circle at 80% 20%, #7dd3fc 0%, transparent 50%),
		radial-gradient(circle at 40% 80%, #bae6fd 0%, transparent 50%),
		radial-gradient(circle at 90% 70%, #dcfce7 0%, transparent 50%),
		radial-gradient(circle at 10% 70%, #fab9de 0%, transparent 50%), #f0f9ff;
	background-size: 125% 125%;
	background-position: center;
	animation: wavyGradient 15s ease-in-out infinite;
}

@keyframes wavyGradient {
	0% {
		background-position: 50% 50%;
	}
	25% {
		background-position: 70% 35%;
	}
	50% {
		background-position: 50% 65%;
	}
	75% {
		background-position: 30% 35%;
	}
	100% {
		background-position: 50% 50%;
	}
}

.glass-blur-overlay {
	background: rgba(226, 232, 240, 0.35);
	backdrop-filter: blur(20px) saturate(150%);
	-webkit-backdrop-filter: blur(20px) saturate(150%);
}
</style>
