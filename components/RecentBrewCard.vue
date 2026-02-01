<template>
  <div class="py-4">
    <!-- Row 1: Bean Name and Rating -->
    <div class="flex justify-between items-center gap-3">
      <h4 class="font-semibold flex-grow text-surface-900 dark:text-surface-800">{{ beanName }}</h4>
      <div class="flex-shrink-0">
        <Rating :modelValue="props.brew.rating" readonly :cancel="false" />
      </div>
    </div>

    <!-- Row 2: Brew Method and Date -->
    <div class="flex justify-between items-baseline gap-3 mt-1">
      <MyTag>{{ brewMethodName }}</MyTag>
      <p class="text-xs text-surface-500 dark:text-surface-400 flex-shrink-0">{{ formatDate(props.brew.date) }}</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Brew } from "~/composables/useStorage";

interface Props {
  brew: Brew;
}

const props = defineProps<Props>();

const beanStore = useBeanStore();
const brewMethodStore = useBrewMethodStore();

const beanName = computed(() => {
  const bean = beanStore.beans.find((b) => b.id === props.brew.beanId);
  return bean ? bean.name : "Unknown Bean";
});

const brewMethodName = computed(() => {
  const method = brewMethodStore.brewMethods.find(
    (m) => m.id === props.brew.methodId,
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
</script>
