<template>
  <MyCard class="text-sm">
    <!-- Top Row: Name and Actions -->
    <div class="flex justify-between items-start mb-1.5 sm:mb-2">
      <div class="flex-1 min-w-0 pr-1.5 sm:pr-2">
        <!-- Coffee Bean Name -->
        <div class="mb-0.5 sm:mb-0.5">
          <span class="text-base sm:text-lg font-semibold text-slate-900 truncate">{{ getBeanName(props.brew.beanId) }}</span>
        </div>

        <!-- Brew Method -->
        <div class="mb-1 sm:mb-1 flex justify-start">
          <MyTag class="text-[0.7rem] sm:text-xs">{{ getMethodName(props.brew.methodId) }}</MyTag>
        </div>

        <!-- Rating and Date/Time - shown on mobile -->
        <div class="flex flex-col gap-0.5 sm:hidden">
          <div v-if="props.brew.rating !== null && props.brew.rating !== undefined">
            <Rating :modelValue="props.brew.rating" readonly :cancel="false" class="text-azure-500" style="fontSize: 0.7rem; width: 3.2rem;" />
          </div>
          <span class="text-[0.7rem] text-slate-500">{{ formatShortDate(props.brew.date) }} • {{ formatTimePart(props.brew.date) }}</span>
        </div>
      </div>

      <!-- Desktop: Rating, Date/Time, and 3-dot menu together -->
      <div class="hidden sm:flex items-center gap-3 flex-shrink-0">
        <div class="flex items-center gap-2">
          <Rating v-if="props.brew.rating !== null && props.brew.rating !== undefined" :modelValue="props.brew.rating" readonly :cancel="false" class="text-azure-500 text-xs" />
          <span class="text-xs text-slate-500">{{ formatShortDate(props.brew.date) }} • {{ formatTimePart(props.brew.date) }}</span>
        </div>
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-slate-500 hover:text-azure-600 hover:bg-slate-100 h-8 w-8"
          @click="toggleItemMenu"
        />
      </div>

      <!-- Mobile: 3-dot menu only -->
      <div class="flex items-center flex-shrink-0 sm:hidden -mr-1">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded text-slate-500 hover:text-azure-600 hover:bg-slate-100 h-8 w-8 min-h-8"
          @click="toggleItemMenu"
        />
      </div>
    </div>

    <!-- Line 2: Key Metrics -->
    <div class="flex flex-wrap items-center gap-x-1.5 sm:gap-x-3 gap-y-1 text-[0.7rem] sm:text-xs text-slate-700 mb-1.5 sm:mb-2">
      <span v-if="props.brew.dose !== null && props.brew.yield !== null" class="flex items-center">
        <i class="pi pi-arrows-h mr-0.5 sm:mr-1 text-azure-500 text-[0.65rem] sm:text-xs"></i> {{ props.brew.dose }}g → {{ props.brew.yield }}g
      </span>
      <span v-if="props.brew.temperature !== null && props.brew.temperature !== undefined" class="flex items-center">
        <i class="pi pi-sun mr-0.5 sm:mr-1 text-azure-500 text-[0.65rem] sm:text-xs"></i> {{ props.brew.temperature }}°C
      </span>
      <span class="flex items-center">
        <i class="pi pi-clock mr-0.5 sm:mr-1 text-azure-500 text-[0.65rem] sm:text-xs"></i> {{ formatTime(props.brew.time) }}
      </span>
      <span v-if="props.brew.bloomTime !== null && props.brew.bloomTime !== undefined" class="flex items-center">
        <i class="pi pi-star-fill mr-0.5 sm:mr-1 text-azure-500 text-[0.65rem] sm:text-xs"></i> {{ formatBloomTime(props.brew.bloomTime) }}
      </span>
    </div>

    <!-- Line 3: Grind Details -->
    <div v-if="props.brew.grinderId && getGrinderName(props.brew.grinderId) !== 'Unknown Grinder'" class="flex flex-wrap items-center text-[0.7rem] sm:text-xs text-slate-600 mb-1.5 sm:mb-2 gap-x-1.5 sm:gap-x-2">
      <span>Grinder: {{ getGrinderName(props.brew.grinderId) }}</span>
      <span v-if="props.brew.grindSetting" class="bg-azure-100 text-azure-700 text-[0.6rem] sm:text-[0.65rem] px-1.5 sm:px-2 py-0.5 rounded-full ml-0.5 sm:ml-2">{{ props.brew.grindSetting }}</span>
    </div>

    <!-- Line 4: Flavor Notes -->
    <div v-if="props.brew.notes && props.brew.notes.trim() !== ''" class="text-[0.7rem] sm:text-xs italic text-slate-600 bg-slate-50 p-1.5 sm:p-2 rounded-md">
      <span v-if="expandedNotes || props.brew.notes.length <= 70">{{ props.brew.notes }}</span>
      <span v-else>{{ props.brew.notes.substring(0, 70) }}...</span>
      <button
        v-if="props.brew.notes.length > 70"
        @click="expandedNotes = !expandedNotes"
        class="ml-1 text-[0.7rem] sm:text-xs font-medium text-azure-600 hover:text-azure-700 cursor-pointer"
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
