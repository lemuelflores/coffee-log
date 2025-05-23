<template>
  <header class="sticky top-0 z-50 backdrop-blur-sm bg-gradient-to-r from-slate-100 to-slate-200 text-slate-900 shadow-lg border-b border-slate-300 dark:from-slate-700 dark:to-slate-900 dark:text-white dark:shadow-xl dark:border-b dark:border-white/10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
      <NuxtLink to="/" class="flex items-center space-x-3">
        <div class="text-primary-400 text-2xl">☕</div>
        <h1 class="font-display text-xl md:text-2xl lg:text-3xl font-bold tracking-tight">
          Coffee Journal
        </h1>
      </NuxtLink>

      <!-- Desktop Navigation (hidden on small screens) -->
      <nav class="hidden md:flex">
        <ul class="flex space-x-2">
          <li v-for="item in navItems" :key="item.path">
            <NuxtLink
              :to="item.path"
              class="nav-link flex items-center space-x-2 px-3 py-2 rounded-xl text-sm md:text-base transition"
              :class="[
                route.path === item.path
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-slate-700 hover:text-primary-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700/40'
              ]"
            >
              <i :class="item.icon" class="text-sm"></i>
              <span class="hidden md:inline font-medium">{{ item.name }}</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<script setup>
const route = useRoute();

const navItems = [
  { name: "Dashboard", path: "/", icon: "pi pi-home" },
  { name: "Beans", path: "/beans", icon: "pi pi-box" },
  { name: "Grinders", path: "/grinders", icon: "pi pi-cog" },
  { name: "Brew Methods", path: "/methods", icon: "pi pi-filter" },
  { name: "Journal", path: "/journal", icon: "pi pi-book" },
];
</script>
