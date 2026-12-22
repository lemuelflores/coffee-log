<template>
  <div
    class="bg-white/90 rounded-2xl border border-slate-200/80 shadow-sm"
    :class="props.small ? 'p-3' : 'p-4 md:p-5'"
  >
    <div
      class="flex flex-col"
      :class="props.small ? 'space-y-1' : 'space-y-1.5'"
    >
      <div>
        <h3
          class="font-display font-semibold text-[#1e2430]"
          :class="props.small ? 'text-base' : 'text-lg'"
        >{{ props.title }}</h3>
      </div>

      <div v-if="!props.small && showTrend" class="flex items-center text-sm font-medium">
        <span :class="trendBadgeClass" class="px-1.5 py-0.5 rounded-full">{{ props.trendValue }}</span>
      </div>
    </div>

    <div :class="props.small ? 'mt-2 text-left' : 'mt-2 text-left md:text-center'">
      <p
        class="font-medium text-[#1e2430] tabular-nums"
        :class="props.small ? 'text-xl' : 'text-2xl md:text-3xl'"
      >{{ props.value }}</p>
    </div>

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
    return "bg-emerald-50 text-emerald-700 border border-emerald-200/80";
  if (props.trendDirection === "down")
    return "bg-rose-50 text-rose-700 border border-rose-200/80";
  return "bg-sky-50 text-sky-800 border border-sky-200/80";
});
</script>
