<template>
  <div class="min-h-screen flex flex-col">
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
</template>

<script lang="ts" setup>
onMounted(async () => {
  const brewMethodStore = useBrewMethodStore();
  await brewMethodStore.fetchAll();
});
</script>
