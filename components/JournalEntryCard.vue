<template>
  <MyCard class="card-vibrant-hover">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0 flex-1">
        <h3 class="text-base sm:text-lg font-semibold text-[#1e2430] truncate">{{ getBeanName(props.brew.beanId) }}</h3>
        <div class="mt-1.5 flex flex-wrap items-center gap-2">
          <MyTag>{{ getMethodName(props.brew.methodId) }}</MyTag>
          <span class="text-xs text-[#64748b] tabular-nums">{{ formattedDateTime }}</span>
        </div>
      </div>
      <div class="shrink-0 flex items-center gap-2">
        <div v-if="props.brew.rating !== null && props.brew.rating !== undefined" class="flex items-center gap-1.5 rounded-full bg-pink-50/90 border border-pink-200/80 px-2.5 py-1" :aria-label="`Rated ${props.brew.rating} out of 5`">
          <i class="pi pi-star-fill text-pink-400 text-[11px]" aria-hidden="true"></i>
          <span class="text-xs font-semibold text-[#1e2430] tabular-nums">{{ Number(props.brew.rating).toFixed(1) }}</span>
        </div>
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          aria-label="Brew actions"
          class="p-button-text p-button-rounded p-button-sm text-[#64748b] hover:text-sky-700 hover:bg-sky-50 h-8 w-8"
          @click="toggleItemMenu"
        />
      </div>
    </div>
    <div class="mt-3 pt-3 border-t border-sky-100/90 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#526075] tabular-nums">
      <span v-if="props.brew.dose != null && props.brew.yield != null" class="inline-flex items-center gap-1.5">
        <span class="text-[#78869a] font-medium">Ratio</span>
        <span class="font-semibold text-[#1e2430]">{{ props.brew.dose }}g → {{ props.brew.yield }}g</span>
      </span>
      <span v-if="props.brew.temperature !== null && props.brew.temperature !== undefined" class="inline-flex items-center gap-1.5">
        <span class="text-[#78869a] font-medium">Temp</span>
        <span class="font-semibold text-[#1e2430]">{{ props.brew.temperature }}°C</span>
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="text-[#78869a] font-medium">Time</span>
        <span class="font-semibold text-[#1e2430]">{{ formatTime(props.brew.time) }}</span>
      </span>
      <span v-if="props.brew.bloomTime !== null && props.brew.bloomTime !== undefined" class="inline-flex items-center gap-1.5">
        <span class="text-[#78869a] font-medium">Bloom</span>
        <span class="font-semibold text-[#1e2430]">{{ formatBloomTime(props.brew.bloomTime) }}</span>
      </span>
      <span v-if="props.brew.grinderId && getGrinderName(props.brew.grinderId) !== 'Unknown Grinder'" class="inline-flex items-center gap-1.5">
        <span class="text-[#78869a] font-medium">Grinder</span>
        <span class="font-medium text-[#1e2430]">{{ getGrinderName(props.brew.grinderId) }}</span>
        <span v-if="props.brew.grindSetting" class="rounded-full bg-sky-100/90 border border-sky-200 px-2 py-0.5 text-[11px] font-medium text-sky-900">{{ props.brew.grindSetting }}</span>
      </span>
    </div>
    <div v-if="props.brew.notes && props.brew.notes.trim() !== ''" class="mt-3 rounded-xl bg-slate-50/80 border border-slate-200/70 px-3 py-2 text-xs text-[#526075] leading-relaxed">
      <span v-if="expandedNotes || props.brew.notes.length <= 70">{{ props.brew.notes }}</span>
      <span v-else>{{ props.brew.notes.substring(0, 70) }}...</span>
      <button
        v-if="props.brew.notes.length > 70"
        type="button"
        @click="expandedNotes = !expandedNotes"
        class="ml-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
      >
        {{ expandedNotes ? 'Show less' : 'Read more' }}
      </button>
    </div>
  </MyCard>
</template>

<script lang="ts" setup>
import type Menu from "primevue/menu";
import type { Brew } from "~/composables/useStorage";

interface Props {
  brew: Brew;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  edit: [brew: Brew];
  delete: [brew: Brew];
}>();

const expandedNotes = ref(false);
const itemMenu = ref<InstanceType<typeof Menu> | null>(null);

watch(() => props.brew.id, () => {
  expandedNotes.value = false;
});

const menuItems = computed(() => [
  {
    label: "Edit",
    icon: "pi pi-pencil",
    command: () => emit("edit", props.brew),
  },
  {
    label: "Delete",
    icon: "pi pi-trash",
    command: () => emit("delete", props.brew),
  },
]);

function toggleItemMenu(event: Event) {
  if (itemMenu.value) {
    itemMenu.value.toggle(event);
  }
}

const beanStore = useBeanStore();
const brewMethodStore = useBrewMethodStore();
const grinderStore = useGrinderStore();

function formatShortDate(date: string | Date): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return "Unknown";
  }
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatTimePart(date: string | Date): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return "";
  }
  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const formattedDateTime = computed(() =>
  [formatShortDate(props.brew.date), formatTimePart(props.brew.date)]
    .filter(Boolean)
    .join(" · "),
);

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}m`;
}

function formatBloomTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}s`;
}

const getBeanName = (beanId: string | undefined): string => {
  if (!beanId) return "Unknown Bean";
  const bean = beanStore.beans.find((b) => b.id === String(beanId));
  return bean ? bean.name : "Unknown Bean";
};

const getMethodName = (methodId: string | undefined): string => {
  if (!methodId) return "Unknown Method";
  const method = brewMethodStore.brewMethods.find((m) => m.id === String(methodId));
  return method ? method.name : "Unknown Method";
};

const getGrinderName = (grinderId: string | undefined): string => {
  if (!grinderId) return "Unknown Grinder";
  const grinder = grinderStore.grinders.find((g) => g.id === String(grinderId));
  return grinder ? grinder.name : "Unknown Grinder";
};
</script>
