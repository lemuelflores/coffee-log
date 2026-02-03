<template>
  <div
    :class="[
      'group relative overflow-hidden rounded-xl p-4 md:p-5',
      props.isFeatured
        ? 'glass-card shadow-glow'
        : 'glass-card shadow-sm'
    ]"
  >

    <!-- Main Content -->
    <div class="relative">
      <!-- Row 1: Bean Name and Rating -->
      <div class="flex justify-between items-start gap-3 mb-3">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <i class="pi pi-box text-azure-500"></i>
            <h4
              :class="[
                'font-semibold truncate text-slate-900',
                props.isFeatured ? 'text-xl' : 'text-base'
              ]"
            >
              {{ beanName }}
            </h4>
          </div>
          <!-- Bean details for featured card -->
          <div v-if="props.isFeatured && beanData && beanData.origin" class="flex items-center gap-2 text-xs text-slate-600 ml-6">
            <span>{{ beanData.origin }}</span>
          </div>
        </div>
        <div class="flex-shrink-0">
          <Rating
            v-if="props.brew.rating !== null && props.brew.rating !== undefined"
            :modelValue="props.brew.rating"
            readonly
            :cancel="false"
            class="text-sm"
          />
        </div>
      </div>

      <!-- Row 2: Brew Method and Date -->
      <div class="flex justify-between items-center gap-3">
        <div class="flex items-center gap-2">
          <i class="pi pi-cog text-azure-500"></i>
          <MyTag class="text-xs">{{ brewMethodName }}</MyTag>
        </div>
        <div class="flex items-center gap-1 text-xs text-slate-500">
          <i class="pi pi-calendar"></i>
          <span class="font-medium">{{ formatDate(props.brew.date) }}</span>
        </div>
      </div>

      <!-- Additional Details for Featured Brew -->
      <div v-if="props.isFeatured && (brew.dose || brew.yield || brew.temperature || brew.time)" class="mt-3 pt-3 border-t border-slate-200">
        <div class="flex flex-wrap items-center gap-3 text-xs">
          <span v-if="brew.dose && brew.yield" class="flex items-center gap-1 text-slate-600">
            <i class="pi pi-arrows-h text-azure-500"></i>
            <span class="font-medium">{{ brew.dose }}g → {{ brew.yield }}g</span>
          </span>
          <span v-if="brew.temperature" class="flex items-center gap-1 text-slate-600">
            <i class="pi pi-sun text-azure-500"></i>
            <span class="font-medium">{{ brew.temperature }}°C</span>
          </span>
          <span v-if="brew.time" class="flex items-center gap-1 text-slate-600">
            <i class="pi pi-clock text-azure-500"></i>
            <span class="font-medium">{{ formatTime(brew.time) }}</span>
          </span>
        </div>
      </div>

      <!-- Placeholder for featured cards without extra details -->
      <div v-else-if="props.isFeatured" class="mt-3 pt-3 border-t border-slate-200">
        <div class="flex items-center gap-2 text-xs text-slate-500">
          <i class="pi pi-star-fill text-amber-500"></i>
          <span>Featured Brew</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Brew } from "~/composables/useStorage";

interface Props {
  brew: Brew;
  isFeatured?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isFeatured: false,
});

const beanStore = useBeanStore();
const brewMethodStore = useBrewMethodStore();

const beanName = computed(() => {
  if (!props.brew.beanId) return "Unknown Bean";
  const bean = beanStore.beans.find((b) => b.id === String(props.brew.beanId));
  return bean ? bean.name : "Unknown Bean";
});

const beanData = computed(() => {
  if (!props.brew.beanId) return null;
  return beanStore.beans.find((b) => b.id === String(props.brew.beanId));
});

const brewMethodName = computed(() => {
  if (!props.brew.methodId) return "Unknown Method";
  const method = brewMethodStore.brewMethods.find(
    (m) => m.id === String(props.brew.methodId),
  );
  return method ? method.name : "Unknown Method";
});

function formatDate(dateString: string | Date): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return "Unknown date";
  }
  return date.toLocaleDateString();
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}m`;
}
</script>
