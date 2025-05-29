<template>
  <header class="sticky top-0 z-50 backdrop-blur-sm bg-gradient-to-r from-slate-100 to-slate-200 text-slate-900 shadow-lg border-b border-slate-300 dark:from-slate-700 dark:to-slate-900 dark:text-white dark:shadow-xl dark:border-b dark:border-white/10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
      <NuxtLink to="/" class="flex items-center space-x-3">
        <div class="text-primary-400 text-2xl">☕</div>
        <h1 class="font-display text-xl md:text-2xl lg:text-3xl font-bold tracking-tight">
          Coffee Journal
        </h1>
      </NuxtLink>

      <!-- Dark Mode Toggle -->
      <Button
        @click="toggleColorMode"
        :icon="colorMode.preference === 'dark' ? 'pi pi-sun' : 'pi pi-moon'"
        text
        rounded
        :title="colorMode.preference === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        class="!text-slate-700 dark:!text-slate-300 hover:!bg-slate-200/60 dark:hover:!bg-slate-700/40"
      />
    </div>
  </header>
</template>

<script lang="ts" setup>
const colorMode = useColorMode();

const toggleColorMode = () => {
  colorMode.preference = colorMode.preference === "dark" ? "light" : "dark";
};
</script>
