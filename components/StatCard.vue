<template>
  <div
    class="group relative overflow-hidden bg-surface-0 backdrop-blur-sm rounded-xl border border-surface-200 dark:border-surface-700 shadow-sm hover:shadow-md transition-all duration-300"
    :class="props.small ? 'p-3' : 'p-4 md:p-5'"
  >
    <div
      class="flex flex-col"
      :class="props.small ? 'space-y-1' : 'space-y-1.5'"
    >
      <div>
        <h3
          class="font-display font-semibold text-surface-900 dark:text-surface-800"
          :class="props.small ? 'text-base' : 'text-lg'"
        >{{ props.title }}</h3>
      </div>

      <div v-if="!props.small && showTrend" class="flex items-center text-sm font-medium">
        <span :class="trendBadgeClass" class="px-1.5 py-0.5 rounded-md">{{ props.trendValue }}</span>
      </div>
    </div>

    <div :class="props.small ? 'mt-2 text-left' : 'mt-2 text-left md:text-center'">
      <p
        class="font-medium text-surface-700 dark:text-surface-600"
        :class="props.small ? 'text-xl' : 'text-2xl md:text-3xl'"
      >{{ props.value }}</p>
    </div>

    <!-- Subtle gradient overlay on hover -->
    <div
      v-if="!props.small"
      class="absolute inset-0 bg-gradient-to-br from-primary-50/0 to-primary-100/0 group-hover:from-primary-50/20 group-hover:to-primary-100/10 transition-all duration-500 rounded-xl pointer-events-none"
    ></div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: [String, Number],
    required: true,
  },
  trendValue: {
    type: String,
    default: "",
  },
  trendDirection: {
    type: String,
    default: "none",
    validator: (value: string) => ["up", "down", "none"].includes(value),
  },
  small: {
    type: Boolean,
    default: false,
  },
});

const showTrend = computed(() => props.trendValue !== "");

const trendBadgeClass = computed(() => {
  if (props.trendDirection === "up")
    return "bg-sage-100 dark:bg-sage-800 text-sage-700 dark:text-sage-300";
  if (props.trendDirection === "down")
    return "bg-red-100 dark:bg-red-800 text-red-700 dark:text-red-300";
  return "bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-400";
});
</script>
