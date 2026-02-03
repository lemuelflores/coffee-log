<template>
  <div class="glass-card-vibrant rounded-xl p-6 shadow-glow relative overflow-hidden">
    <!-- Subtle gradient overlay -->
    <div class="absolute inset-0 gradient-vibrant opacity-0 transition-opacity duration-500 pointer-events-none rounded-lg"></div>

    <div class="relative">
      <slot></slot>
    </div>
  </div>
</template>
