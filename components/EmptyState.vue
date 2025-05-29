<template>
  <div class="card p-8 text-center">
    <div class="text-4xl text-coffee-300 mb-4">{{ icon }}</div>
    <h2 class="text-xl mb-2">{{ title }}</h2>
    <p class="text-gray-500 mb-4">{{ description }}</p>
    <Button
      v-if="action"
      :label="action.label"
      :icon="action.icon"
      @click="action.onClick"
    />
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  icon: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  action: {
    type: Object,
    default: null,
  },
});
</script>
