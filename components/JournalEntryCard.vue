<template>
  <MyCard class="journal-entry-card-fixed-height text-sm"> <!-- Base text size -->
    <!-- Top Row: Name and Actions -->
    <div class="flex justify-between items-start mb-2">
      <div class="flex-1 min-w-0 pr-2">
        <!-- Coffee Bean and Brew Method -->
        <div class="mb-1 flex items-center gap-2">
          <span class="text-lg font-semibold text-surface-900 dark:text-surface-800">{{ getBeanName(props.brew.beanId) }}</span>
          <MyTag>{{ getMethodName(props.brew.methodId) }}</MyTag>
        </div>

        <!-- Rating and Date/Time - shown on mobile -->
        <div class="flex items-center gap-2 flex-wrap sm:hidden">
          <Rating v-if="props.brew.rating !== null && props.brew.rating !== undefined" :modelValue="props.brew.rating" readonly :cancel="false" class="text-amber-400 text-xs" />
          <span class="text-xs text-surface-500 dark:text-surface-400">{{ formatShortDate(props.brew.date) }} • {{ formatTimePart(props.brew.date) }}</span>
        </div>
      </div>

      <!-- Desktop: Rating, Date/Time, and 3-dot menu together -->
      <div class="hidden sm:flex items-center gap-3 flex-shrink-0">
        <div class="flex items-center gap-2">
          <Rating v-if="props.brew.rating !== null && props.brew.rating !== undefined" :modelValue="props.brew.rating" readonly :cancel="false" class="text-amber-400 text-xs" />
          <span class="text-xs text-surface-500 dark:text-surface-400">{{ formatShortDate(props.brew.date) }} • {{ formatTimePart(props.brew.date) }}</span>
        </div>
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 hover:bg-surface-200 dark:hover:bg-surface-700 h-7 w-7"
          @click="toggleItemMenu"
        />
      </div>

      <!-- Mobile: 3-dot menu only -->
      <div class="flex items-center flex-shrink-0 sm:hidden">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 hover:bg-surface-200 dark:hover:bg-surface-700 h-7 w-7"
          @click="toggleItemMenu"
        />
      </div>
    </div>

    <!-- Line 2: Key Metrics -->
    <div class="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 text-xs text-surface-700 dark:text-surface-500 mb-2">
      <span v-if="props.brew.dose !== null && props.brew.yield !== null" class="flex items-center">
        <span class="mr-0.5">⚖️</span> {{ props.brew.dose }}g → {{ props.brew.yield }}g
      </span>
      <span v-if="props.brew.temperature !== null && props.brew.temperature !== undefined" class="flex items-center">
        <span class="mr-0.5">🌡️</span> {{ props.brew.temperature }}°C
      </span>
      <span class="flex items-center">
        <span class="mr-0.5">⏱️</span> {{ formatTime(props.brew.time) }}
      </span>
      <span v-if="props.brew.bloomTime !== null && props.brew.bloomTime !== undefined" class="flex items-center">
        <span class="mr-0.5">🌸</span> {{ formatBloomTime(props.brew.bloomTime) }}
      </span>
    </div>

    <!-- Line 3: Grind Details -->
    <div v-if="props.brew.grinderId && getGrinderName(props.brew.grinderId) !== 'Unknown Grinder'" class="flex flex-wrap items-center text-xs text-surface-600 dark:text-surface-400 mb-2 gap-x-2">
      <span>Grinder: {{ getGrinderName(props.brew.grinderId) }}</span>
      <span v-if="props.brew.grindSetting" class="bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-500 text-[0.65rem] px-2 py-0.5 rounded-full ml-1 sm:ml-2">{{ props.brew.grindSetting }}</span>
    </div>

    <!-- Line 4: Flavor Notes -->
    <div v-if="props.brew.notes && props.brew.notes.trim() !== ''" class="text-xs italic text-surface-600 dark:text-surface-400 bg-surface-50 dark:bg-surface-800 p-2 rounded-md">
      <span v-if="expandedNotes || props.brew.notes.length <= 70">{{ props.brew.notes }}</span>
      <span v-else>{{ props.brew.notes.substring(0, 70) }}...</span>
      <button
        v-if="props.brew.notes.length > 70"
        @click="expandedNotes = !expandedNotes"
        class="ml-1 text-xs font-medium text-coffee-600 hover:text-coffee-700 dark:text-coffee-400 dark:hover:text-coffee-300 cursor-pointer"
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

const getBeanName = (beanId: number | undefined): string => {
  if (!beanId) return "Unknown Bean";
  const bean = beanStore.beans.find((b) => b.id === beanId);
  return bean ? bean.name : "Unknown Bean";
};

const getMethodName = (methodId: number | undefined): string => {
  if (!methodId) return "Unknown Method";
  const method = brewMethodStore.brewMethods.find((m) => m.id === methodId);
  return method ? method.name : "Unknown Method";
};

const getGrinderName = (grinderId: number | undefined): string => {
  if (!grinderId) return "Unknown Grinder";
  const grinder = grinderStore.grinders.find((g) => g.id === grinderId);
  return grinder ? grinder.name : "Unknown Grinder";
};
</script>
