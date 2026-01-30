<template>
  <nav class="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-lg dark:bg-slate-900/95 dark:border-slate-700">
    <div class="max-w-md mx-auto flex justify-around items-center h-16 px-2 safe-area-pb">
      <NuxtLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="flex flex-col items-center justify-center space-y-0.5 px-2 py-1 transition-all duration-200 rounded-xl"
        :class="[
          route.path === item.path
            ? 'text-primary-600 dark:text-primary-400'
            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
        ]"
      >
        <div class="relative">
          <i
            :class="item.icon"
            class="text-lg transition-transform duration-200"
            :style="{ transform: route.path === item.path ? 'scale(1.1)' : 'scale(1)' }"
          ></i>
          <!-- Active indicator dot -->
          <div
            v-if="route.path === item.path"
            class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-primary-500 rounded-full animate-pulse"
          ></div>
        </div>
        <span
          class="text-xs font-medium transition-all duration-200"
          :class="[
            route.path === item.path
              ? 'opacity-100 font-semibold'
              : 'opacity-75'
          ]"
        >
          {{ item.shortName }}
        </span>
      </NuxtLink>
    </div>
  </nav>
</template>

<script lang="ts" setup>
const route = useRoute();

const navItems = [
  { name: "Dashboard", shortName: "Home", path: "/", icon: "pi pi-home" },
  { name: "Beans", shortName: "Beans", path: "/beans", icon: "pi pi-box" },
  {
    name: "Grinders",
    shortName: "Grinders",
    path: "/grinders",
    icon: "pi pi-cog",
  },
  {
    name: "Methods",
    shortName: "Methods",
    path: "/methods",
    icon: "pi pi-filter",
  },
  {
    name: "Journal",
    shortName: "Journal",
    path: "/journal",
    icon: "pi pi-book",
  },
  {
    name: "Settings",
    shortName: "Settings",
    path: "/settings",
    icon: "pi pi-sliders-h",
  },
];
</script>

<style scoped>
/* Safe area padding for devices with home indicators */
.safe-area-pb {
  padding-bottom: env(safe-area-inset-bottom);
}

/* Smooth transitions for active states */
.router-link-active {
  transform: translateY(-2px);
}
</style>
