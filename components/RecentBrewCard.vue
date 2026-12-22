<template>
  <!-- Featured Latest Brew -->
  <article
    v-if="props.isFeatured"
    class="relative bg-white/90 rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
  >
    <div
      aria-hidden="true"
      class="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-sky-400 via-sky-300 to-pink-300"
    ></div>

    <div class="p-4 sm:p-5 pl-5 sm:pl-6">
      <!-- Top: Bean + Rating -->
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0 flex-1">
          <h3 class="text-base sm:text-lg font-semibold text-[#1e2430] truncate">
            {{ beanName }}
          </h3>
          <p v-if="beanSubtitle" class="text-xs text-[#5b6474] truncate mt-0.5">
            {{ beanSubtitle }}
          </p>
        </div>

        <div
          v-if="props.brew.rating !== null && props.brew.rating !== undefined"
          class="shrink-0 flex items-center gap-1.5 rounded-full bg-pink-50/90 border border-pink-200/80 px-2.5 py-1"
          :aria-label="`Rated ${props.brew.rating} out of 5`"
        >
          <i class="pi pi-star-fill text-pink-400 text-[11px]" aria-hidden="true"></i>
          <span class="text-xs font-semibold text-[#1e2430] tabular-nums">
            {{ Number(props.brew.rating).toFixed(1) }}
          </span>
        </div>
      </div>

      <!-- Middle: Method + Date -->
      <div class="mt-3 flex items-center justify-between gap-3">
        <MyTag>{{ brewMethodName }}</MyTag>
        <span class="text-xs text-[#64748b] tabular-nums">
          {{ formatDate(props.brew.date) }}
        </span>
      </div>

      <!-- Bottom: Recipe Specs -->
      <div
        v-if="hasSpecs"
        class="mt-3.5 pt-3 border-t border-sky-100/90 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#526075] tabular-nums"
      >
        <span v-if="brew.dose && brew.yield" class="inline-flex items-center gap-1.5">
          <span class="text-[#78869a] font-medium">Ratio</span>
          <span class="font-semibold text-[#1e2430]">{{ brew.dose }}g → {{ brew.yield }}g</span>
        </span>
        <span v-if="brew.temperature" class="inline-flex items-center gap-1.5">
          <span class="text-[#78869a] font-medium">Temp</span>
          <span class="font-semibold text-[#1e2430]">{{ brew.temperature }}°C</span>
        </span>
        <span v-if="brew.time" class="inline-flex items-center gap-1.5">
          <span class="text-[#78869a] font-medium">Time</span>
          <span class="font-semibold text-[#1e2430]">{{ formatTime(brew.time) }}</span>
        </span>
      </div>
    </div>
  </article>

  <!-- Compact Ledger Row -->
  <article
    v-else
    class="px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-sky-50/45"
  >
    <div class="min-w-0 flex-1">
      <h3 class="text-sm font-semibold text-[#1e2430] truncate">
        {{ beanName }}
      </h3>
      <div class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5b6474]">
        <span class="font-medium text-sky-700">{{ brewMethodName }}</span>
        <span v-if="brew.dose && brew.yield" aria-hidden="true" class="text-sky-300">·</span>
        <span v-if="brew.dose && brew.yield" class="tabular-nums">
          {{ brew.dose }}g → {{ brew.yield }}g
        </span>
        <span v-if="brew.time" aria-hidden="true" class="text-sky-300">·</span>
        <span v-if="brew.time" class="tabular-nums">{{ formatTime(brew.time) }}</span>
      </div>
    </div>

    <div class="shrink-0 text-right">
      <div
        v-if="props.brew.rating !== null && props.brew.rating !== undefined"
        class="inline-flex items-center justify-end gap-1 text-xs font-semibold text-[#1e2430] tabular-nums"
      >
        <i class="pi pi-star-fill text-pink-400 text-[10px]" aria-hidden="true"></i>
        <span>{{ Number(props.brew.rating).toFixed(1) }}</span>
      </div>
      <div class="text-[11px] text-[#64748b] tabular-nums mt-0.5">
        {{ formatDate(props.brew.date) }}
      </div>
    </div>
  </article>
</template>

<script lang="ts" setup>
import type { Brew } from "~/types/index";

interface Props {
  brew: Brew;
  isFeatured?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isFeatured: false,
});

const beanStore = useBeanStore();
const brewMethodStore = useBrewMethodStore();

const beanData = computed(() => {
  if (!props.brew.beanId) return null;
  return (
    beanStore.beans.find((b) => b.id === String(props.brew.beanId)) ?? null
  );
});

const beanName = computed(() => beanData.value?.name || "Unknown Bean");

const beanSubtitle = computed(() => {
  if (!beanData.value) return "";
  const parts = [beanData.value.roaster, beanData.value.origin].filter(Boolean);
  return parts.join(" · ");
});

const brewMethodName = computed(() => {
  if (!props.brew.methodId) return "Unknown Method";
  const method = brewMethodStore.brewMethods.find(
    (m) => m.id === String(props.brew.methodId),
  );
  return method ? method.name : "Unknown Method";
});

const hasSpecs = computed(() =>
  Boolean(
    (props.brew.dose && props.brew.yield) ||
      props.brew.temperature ||
      props.brew.time,
  ),
);

function formatDate(dateString: string | Date): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
</script>
