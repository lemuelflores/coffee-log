<template>
  <nav
    aria-label="Primary navigation"
    class="fixed bottom-0 left-0 right-0 z-50 glass-nav"
  >
    <div class="max-w-md mx-auto flex justify-around items-center h-16 px-1.5 safe-area-pb">
      <NuxtLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        :aria-current="route.path === item.path ? 'page' : undefined"
        class="relative flex flex-1 min-w-0 flex-col items-center justify-center gap-0.5 h-12 px-1 rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 active:scale-[0.98]"
        :class="[
          route.path === item.path
            ? 'bg-gradient-to-r from-sky-200/75 to-sky-100/90 text-sky-900'
            : 'text-[#5b6474] hover:text-[#1e2430]'
        ]"
      >
        <i :class="item.icon" class="text-base leading-none" aria-hidden="true"></i>
        <span
          class="text-[11px] leading-tight transition-colors duration-150"
          :class="[
            route.path === item.path
              ? 'font-semibold text-sky-950'
              : 'font-medium'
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
.safe-area-pb {
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
