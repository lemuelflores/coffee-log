<template>
  <header class="sticky top-0 z-50 glass-header text-[#241b29]">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
      <NuxtLink
        to="/"
        class="inline-flex items-center gap-2.5 rounded-xl py-1 pr-2 -ml-1 transition-colors duration-150 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
      >
        <span
          class="w-8 h-8 rounded-xl flex items-center justify-center border border-sky-200/95 bg-gradient-to-br from-sky-200/80 via-sky-100 to-pink-100/80 text-sky-800 shadow-xs shrink-0"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            class="w-4 h-4"
            stroke="currentColor"
            stroke-width="1.85"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M5 6h14l-5.5 7.5v3.5h-3v-3.5L5 6z" />
            <path d="M8 20h8" />
          </svg>
        </span>
        <span class="font-display text-lg font-bold tracking-tight text-[#241b29]">
          Coffee Log
        </span>
      </NuxtLink>
    </div>
  </header>
</template>
