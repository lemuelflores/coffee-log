<template>
  <div class="relative min-h-[100dvh] flex flex-col candy-canvas text-[#241b29]">
    <div class="relative z-10 flex-1 flex flex-col">
      <NuxtLayout>
        <TheHeader />
        <main class="flex-1 mx-auto max-w-3xl w-full pt-5 sm:pt-7 px-4 sm:px-6 lg:px-8 pb-24">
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
onMounted(async () => {
  try {
    const auth = useAuth();
    await auth.initAuth();
  } catch (error) {
    console.error("Auth initialization error:", error);
  }
});
</script>

<style scoped>
.candy-canvas {
  background-color: var(--candy-paper);
  background-image:
    radial-gradient(ellipse 72% 52% at 14% 12%, var(--candy-wash-pink), transparent 66%),
    radial-gradient(ellipse 75% 58% at 86% 10%, var(--candy-wash-sky), transparent 68%),
    radial-gradient(ellipse 68% 52% at 82% 86%, var(--candy-wash-mint), transparent 65%),
    radial-gradient(ellipse 68% 54% at 16% 84%, var(--candy-wash-sky-soft), transparent 66%);
  background-attachment: fixed;
}
</style>
