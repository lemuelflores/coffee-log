<template>
  <Dialog
    v-model:visible="visible"
    :aria-label="bean?.name || 'Bean Brews'"
    modal
    closable
    :draggable="false"
    :style="{ width: '28rem', maxWidth: '90vw' }"
    class="p-fluid"
  >
    <template #header>
      <div class="flex items-center gap-2">
        <span class="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800" aria-hidden="true"><i class="pi pi-box"></i></span>
        <span class="text-base font-semibold text-ink line-clamp-1">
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
        <h3 class="text-sm font-semibold text-ink mb-4">Flavor Profiles</h3>
        <div class="flex justify-center">
          <div class="w-80 h-80">
            <Chart type="radar" :data="radarData" :options="radarOptions" class="w-full h-full" />
          </div>
        </div>
      </div>

      <!-- Brews List -->
      <div>
        <h3 class="text-sm font-semibold text-ink mb-4">
          Brew History
          <span class="text-sm font-normal text-ink-subtle tabular-nums">({{ filteredBrews.length }} brews)</span>
        </h3>

        <div v-if="filteredBrews.length === 0" class="text-center py-8 text-slate-500">
          <i class="pi pi-filter-slash text-3xl mb-2"></i>
          <p>No brews found{{ selectedMethodId ? ' for the selected method' : '' }}</p>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="(brew, index) in filteredBrews"
            :key="brew.id"
            class="relative overflow-hidden bg-white/90 rounded-xl border border-slate-200/80 py-3.5 pr-3.5 pl-4 sm:py-4 sm:pr-4 sm:pl-5 shadow-xs"
          >
            <div aria-hidden="true" class="absolute inset-y-0 left-0 w-[3px]" :class="getAccentBarClass(index)"></div>
            <div class="flex justify-between items-start mb-2">
              <div class="flex flex-col gap-2 items-start">
                <MyTag v-if="!selectedMethodId || selectedMethodId === 'all'">{{ getMethodName(brew.methodId) }}</MyTag>
                <button
                  type="button"
                  class="text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
                  @click="toggleBrewDetails(brew.id)"
                >
                  {{ expandedBrews.has(brew.id) ? 'Hide details' : 'Show details' }}
                </button>
              </div>
              <div class="flex flex-col items-end gap-1">
                <span class="text-xs text-slate-500">{{ formatDate(brew.date) }}</span>
                <div class="flex flex-col items-end gap-2">
                  <Rating v-if="brew.rating" :modelValue="brew.rating" readonly class="text-amber-400" />
                </div>
              </div>
            </div>

            <!-- Brew Details -->
            <div v-if="expandedBrews.has(brew.id)" class="mt-2.5 mb-2.5 rounded-xl bg-surface-subtle border border-sky-100 p-3 text-xs text-ink-muted tabular-nums">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div v-if="brew.grinderId">
                  <span class="font-medium text-ink">Grinder:</span> {{ getGrinderName(brew.grinderId) }}
                  <span v-if="brew.grindSetting" class="text-slate-500"> ({{ brew.grindSetting }})</span>
                </div>
                <div v-if="brew.temperature">
                  <span class="font-medium text-ink">Temperature:</span> {{ brew.temperature }}°C
                </div>
                <div v-if="brew.bloomTime">
                  <span class="font-medium text-ink">Bloom Time:</span> {{ formatTime(brew.bloomTime) }}
                </div>
                <div>
                  <span class="font-medium text-ink">Ratio:</span> 1:{{ Math.round((brew.yield / brew.dose) * 10) / 10 }}
                </div>
              </div>
            </div>

            <!-- Flavor Profile for this brew -->
            <div v-if="hasBrewFlavorData(brew)" class="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <div v-if="brew.sweetness" class="bg-pink-50/80 border border-pink-200/70 text-pink-900 p-2 rounded-xl text-center tabular-nums">
                <div class="font-medium text-ink">Sweetness</div>
                <div>{{ brew.sweetness }}/5</div>
              </div>
              <div v-if="brew.bitterness" class="bg-amber-50/80 border border-amber-200/70 text-amber-900 p-2 rounded-xl text-center tabular-nums">
                <div class="font-medium text-ink">Bitterness</div>
                <div>{{ brew.bitterness }}/5</div>
              </div>
              <div v-if="brew.acidity" class="bg-emerald-50/80 border border-emerald-200/70 text-emerald-900 p-2 rounded-xl text-center tabular-nums">
                <div class="font-medium text-ink">Acidity</div>
                <div>{{ brew.acidity }}/5</div>
              </div>
              <div v-if="brew.body" class="bg-sky-50/80 border border-sky-200/70 text-sky-900 p-2 rounded-xl text-center tabular-nums">
                <div class="font-medium text-ink">Body</div>
                <div>{{ brew.body }}/5</div>
              </div>
            </div>

            <div v-if="brew.notes" class="mt-2.5 rounded-xl bg-slate-50/80 border border-slate-200/70 px-3 py-2 text-xs text-ink-muted">
              {{ brew.notes }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import type { Bean, Brew } from "~/types/index";

interface Props {
  bean: Bean | null;
}

const props = defineProps<Props>();
const visible = defineModel<boolean>("visible", { default: false });

const brewStore = useBrewStore();
const brewMethodStore = useBrewMethodStore();
const grinderStore = useGrinderStore();

const selectedMethodId = ref<string | number | null>("all");
const expandedBrews = ref<Set<string>>(new Set());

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
  return [...brews]
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (Number.isNaN(dateA)) return Number.isNaN(dateB) ? 0 : 1;
      if (Number.isNaN(dateB)) return -1;
      return dateB - dateA;
    })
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

  const colors = ["#0ea5e9", "#ec4899", "#10b981", "#a78bfa", "#f59e0b"];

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
      grid: { color: "rgba(219, 39, 119, 0.1)" },
      angleLines: { color: "rgba(219, 39, 119, 0.1)" },
      pointLabels: {
        color: "#5b4e63",
        font: { size: 11, family: "Figtree, sans-serif" },
      },
      ticks: {
        stepSize: 1,
        display: false,
      },
    },
  },
  plugins: {
    legend: {
      display: false,
    },
  },
};

function getMethodName(methodId: string): string {
  const method = brewMethodStore.brewMethods.find((m) => m.id === methodId);
  return method ? method.name : "Unknown Method";
}

function getGrinderName(grinderId: string): string {
  const grinder = grinderStore.grinders.find((g) => g.id === grinderId);
  return grinder ? grinder.name : "Unknown Grinder";
}

function formatDate(date: string | Date): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return d.toLocaleDateString(undefined, {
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

function toggleBrewDetails(brewId: string) {
  if (expandedBrews.value.has(brewId)) {
    expandedBrews.value.delete(brewId);
  } else {
    expandedBrews.value.add(brewId);
  }
}

function getAccentBarClass(index: number) {
  const brewsWithFlavor = filteredBrews.value.filter(
    (brew) => brew.sweetness || brew.bitterness || brew.acidity || brew.body,
  );

  if (brewsWithFlavor.length === 0) return "bg-slate-200";

  // Check if current brew has flavor data
  const currentBrew = filteredBrews.value[index];
  if (!hasBrewFlavorData(currentBrew)) return "bg-slate-200";

  // Find the position of this brew in the brews with flavor data
  const brewIndex = brewsWithFlavor.findIndex((b) => b.id === currentBrew.id);
  if (brewIndex === -1) return "bg-slate-200";

  const colorClasses = [
    "bg-sky-400",
    "bg-pink-400",
    "bg-emerald-400",
    "bg-violet-400",
    "bg-amber-400",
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
    }
  },
);
</script>
