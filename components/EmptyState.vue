<template>
  <div class="bg-white/90 rounded-2xl border border-slate-200/80 px-6 py-8 text-center shadow-sm">
    <div v-if="icon" class="w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800">
      <i :class="`${icon} text-base`"></i>
    </div>
    <h2 class="text-sm font-semibold text-[#241b29]">{{ title }}</h2>
    <p class="text-sm text-[#6c5e75] mt-1 mb-4 max-w-xs mx-auto">{{ description }}</p>
    <Button
      v-if="action"
      :label="action.label"
      :icon="action.icon"
      class="p-button-primary"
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
