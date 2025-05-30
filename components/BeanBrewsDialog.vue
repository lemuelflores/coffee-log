<template>
  <Dialog
    v-model:visible="visible"
    modal
    closable
    :draggable="false"
    :style="{ width: '28rem', maxWidth: '90vw' }"
    class="p-fluid"
  >
    <template #header>
      <div class="flex items-center gap-2">
        <i class="pi pi-coffee text-xl"></i>
        <span class="text-xl font-semibold line-clamp-1">
          {{ bean?.name || 'Unknown Bean' }}
        </span>
      </div>
    </template>

    <div class="space-y-6">
      <!-- Method Filter -->
      <div class="flex items-center gap-4">
        <FloatLabel variant="on" class="w-full">
          <Select
            id="methodFilter"
            v-model="selectedMethodId"
            :options="methodOptionsWithAll"
            optionLabel="name"
            optionValue="id"
            class="w-full"
          />
          <label for="methodFilter">Brew method</label>
        </FloatLabel>
      </div>

      <!-- Radar Chart -->
      <div v-if="filteredBrews.length > 0 && hasFlavorData" class="mb-6">
        <h3 class="text-lg font-semibold mb-4">Flavor Profiles</h3>
        <div class="flex justify-center">
          <div class="w-80 h-80">
            <Chart type="radar" :data="radarData" :options="radarOptions" class="w-full h-full" />
          </div>
        </div>
      </div>

      <!-- Brews List -->
      <div>
        <h3 class="text-lg font-semibold mb-4">
          Brew History
          <span class="text-sm font-normal text-surface-600">({{ filteredBrews.length }} brews)</span>
        </h3>

        <div v-if="filteredBrews.length === 0" class="text-center py-8 text-surface-500">
          <i class="pi pi-filter-slash text-3xl mb-2"></i>
          <p>No brews found{{ selectedMethodId ? ' for the selected method' : '' }}</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="(brew, index) in filteredBrews"
            :key="brew.id"
            class="p-4 rounded-lg"
            :class="getBorderColor(index)"
          >
            <div class="flex justify-between items-start mb-2">
              <div class="flex flex-col gap-2 items-start">
                <MyTag v-if="!selectedMethodId || selectedMethodId === 'all'">{{ getMethodName(brew.methodId) }}</MyTag>
                <span
                  class="text-xs text-blue-600 dark:text-blue-400 cursor-pointer hover:underline"
                  @click="toggleBrewDetails(brew.id!)"
                >
                  {{ expandedBrews.has(brew.id!) ? 'Hide details' : 'Show details' }}
                </span>
              </div>
              <div class="flex flex-col items-end gap-1">
                <span class="text-xs text-surface-500 dark:text-surface-400">{{ formatDate(brew.date) }}</span>
                <div class="flex flex-col items-end gap-2">
                  <Rating v-if="brew.rating" :modelValue="brew.rating" readonly :cancel="false" class="text-amber-400" />
                </div>
              </div>
            </div>

            <!-- Brew Details -->
            <div v-if="expandedBrews.has(brew.id!)" class="mb-3 p-3 rounded text-sm bg-surface-800 text-surface-0 dark:bg-surface-50 dark:text-surface-900">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div v-if="brew.grinderId">
                  <span class="font-medium">Grinder:</span> {{ getGrinderName(brew.grinderId) }}
                  <span v-if="brew.grindSetting" class="text-surface-500"> ({{ brew.grindSetting }})</span>
                </div>
                <div v-if="brew.temperature">
                  <span class="font-medium">Temperature:</span> {{ brew.temperature }}°C
                </div>
                <div v-if="brew.bloomTime">
                  <span class="font-medium">Bloom Time:</span> {{ formatTime(brew.bloomTime) }}
                </div>
                <div>
                  <span class="font-medium">Ratio:</span> 1:{{ Math.round((brew.yield / brew.dose) * 10) / 10 }}
                </div>
              </div>
            </div>

            <!-- Flavor Profile for this brew -->
            <div v-if="hasBrewFlavorData(brew)" class="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <div v-if="brew.sweetness" class="bg-red-50 dark:bg-red-900/20 p-2 rounded text-center">
                <div class="font-medium">Sweetness</div>
                <div class="text-red-600 dark:text-red-400">{{ brew.sweetness }}/5</div>
              </div>
              <div v-if="brew.bitterness" class="bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded text-center">
                <div class="font-medium">Bitterness</div>
                <div class="text-yellow-600 dark:text-yellow-400">{{ brew.bitterness }}/5</div>
              </div>
              <div v-if="brew.acidity" class="bg-green-50 dark:bg-green-900/20 p-2 rounded text-center">
                <div class="font-medium">Acidity</div>
                <div class="text-green-600 dark:text-green-400">{{ brew.acidity }}/5</div>
              </div>
              <div v-if="brew.body" class="bg-blue-50 dark:bg-blue-900/20 p-2 rounded text-center">
                <div class="font-medium">Body</div>
                <div class="text-blue-600 dark:text-blue-400">{{ brew.body }}/5</div>
              </div>
            </div>

            <div v-if="brew.notes" class="mt-2 text-sm italic text-surface-600 bg-surface-50 dark:bg-surface-800 p-2 rounded">
              {{ brew.notes }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { $dt } from "@primeuix/themes";
import type { Bean, Brew } from "~/composables/useStorage";

interface Props {
  bean: Bean | null;
}

const props = defineProps<Props>();
const visible = defineModel<boolean>("visible", { default: false });

const brewStore = useBrewStore();
const brewMethodStore = useBrewMethodStore();
const grinderStore = useGrinderStore();

const selectedMethodId = ref<string | number | null>("all");
const expandedBrews = ref<Set<number>>(new Set());

const beanBrews = computed(() => {
  if (!props.bean?.id) return [];
  const beanId = props.bean.id;
  return brewStore.brews.filter((brew) => brew.beanId === beanId);
});

const filteredBrews = computed(() => {
  let brews = beanBrews.value;
  if (selectedMethodId.value && selectedMethodId.value !== "all") {
    brews = brews.filter((brew) => brew.methodId === selectedMethodId.value);
  }
  return brews
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
});

const methodOptionsWithAll = computed(() => {
  return [{ id: "all", name: "All Methods" }, ...brewMethodStore.brewMethods];
});

const hasFlavorData = computed(() => {
  return filteredBrews.value.some(
    (brew) => brew.sweetness || brew.bitterness || brew.acidity || brew.body,
  );
});

const radarData = computed(() => {
  if (filteredBrews.value.length === 0) return undefined;

  const brewsWithFlavor = filteredBrews.value.filter(
    (brew) => brew.sweetness || brew.bitterness || brew.acidity || brew.body,
  );

  if (brewsWithFlavor.length === 0) return undefined;

  const colors = [
    $dt("blue.500").value,
    $dt("green.500").value,
    $dt("amber.500").value,
    $dt("red.500").value,
    $dt("purple.500").value,
  ];

  const datasets = brewsWithFlavor.map((brew, index) => ({
    label: `Brew ${index + 1}`,
    data: [
      brew.sweetness || 0,
      brew.bitterness || 0,
      brew.acidity || 0,
      brew.body || 0,
    ],
    borderColor: colors[index % colors.length],
    backgroundColor: `${colors[index % colors.length]}20`,
    pointBackgroundColor: colors[index % colors.length],
    pointBorderColor: "#fff",
    pointHoverBackgroundColor: "#fff",
    pointHoverBorderColor: colors[index % colors.length],
  }));

  return {
    labels: ["Sweetness", "Bitterness", "Acidity", "Body"],
    datasets,
  };
});

const radarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    r: {
      beginAtZero: true,
      max: 5,
      gridColor: $dt("surface.200").value,
      pointLabelColor: $dt("surface.600").value,
      ticks: {
        stepSize: 1,
        display: false,
        color: $dt("surface.500").value,
      },
    },
  },
  plugins: {
    legend: {
      display: false,
    },
  },
};

function getMethodName(methodId: number): string {
  const method = brewMethodStore.brewMethods.find((m) => m.id === methodId);
  return method ? method.name : "Unknown Method";
}

function getGrinderName(grinderId: number): string {
  const grinder = grinderStore.grinders.find((g) => g.id === grinderId);
  return grinder ? grinder.name : "Unknown Grinder";
}

function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}m`;
}

function hasBrewFlavorData(brew: Brew): boolean {
  return !!(brew.sweetness || brew.bitterness || brew.acidity || brew.body);
}

function toggleBrewDetails(brewId: number) {
  if (expandedBrews.value.has(brewId)) {
    expandedBrews.value.delete(brewId);
  } else {
    expandedBrews.value.add(brewId);
  }
}

function getBorderColor(index: number) {
  const brewsWithFlavor = filteredBrews.value.filter(
    (brew) => brew.sweetness || brew.bitterness || brew.acidity || brew.body,
  );

  if (brewsWithFlavor.length === 0)
    return "border-2 border-surface-200 dark:border-surface-700";

  // Check if current brew has flavor data
  const currentBrew = filteredBrews.value[index];
  if (!hasBrewFlavorData(currentBrew))
    return "border-2 border-surface-200 dark:border-surface-700";

  // Find the position of this brew in the brews with flavor data
  const brewIndex = brewsWithFlavor.findIndex((b) => b.id === currentBrew.id);
  if (brewIndex === -1)
    return "border-2 border-surface-200 dark:border-surface-700";

  const colorClasses = [
    "border-2 border-blue-500",
    "border-2 border-green-500",
    "border-2 border-amber-500",
    "border-2 border-red-500",
    "border-2 border-purple-500",
  ];

  return colorClasses[brewIndex % colorClasses.length];
}

// Reset filter when dialog opens
watch(
  () => visible.value,
  (newVisible) => {
    if (newVisible) {
      selectedMethodId.value = "all";
      expandedBrews.value.clear();
      // Ensure stores are loaded
      brewStore.fetchAll();
      brewMethodStore.fetchAll();
      grinderStore.fetchAll();
    }
  },
);
</script>
