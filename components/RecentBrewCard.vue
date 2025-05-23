<template>
  <div class="py-3">
    <!-- Row 1: Bean Name and Rating -->
    <div class="flex justify-between items-center gap-3">
      <h4 class="font-semibold flex-grow">{{ beanName }}</h4>
      <div class="flex-shrink-0">
        <Rating :modelValue="props.brew.rating" readonly :cancel="false" />
      </div>
    </div>

    <!-- Row 2: Brew Method and Date -->
    <div class="flex justify-between items-baseline gap-3 mt-1">
      <p class="text-sm text-gray-700 flex-grow">{{ brewMethodName }}</p>
      <p class="text-xs text-gray-500 flex-shrink-0">{{ formatDate(props.brew.date) }}</p>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  brew: {
    type: Object,
    required: true,
  },
});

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

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString();
}
</script>
