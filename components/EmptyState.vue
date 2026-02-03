<template>
  <div class="glass-card rounded-2xl p-8 md:p-12 text-center">
    <div v-if="icon" class="w-16 h-16 mx-auto mb-4 rounded-xl bg-azure-100 flex items-center justify-center">
      <i :class="`${icon} text-3xl text-azure-500`"></i>
    </div>
    <h2 class="text-xl font-semibold text-slate-900 mb-2">{{ title }}</h2>
    <p class="text-slate-600 mb-6">{{ description }}</p>
    <Button
      v-if="action"
      :label="action.label"
      :icon="action.icon"
      class="p-button-primary shadow-glow"
      @click="action.onClick"
    />
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  icon: {
    type: String,
    default: "pi pi-info-circle",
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
