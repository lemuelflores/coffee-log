<template>
  <div class="min-h-full">
    <!-- Opener + Quick Favorites -->
    <section class="mb-6">
      <div class="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div class="min-w-0 flex-1 basis-48">
          <h1 class="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-ink leading-tight">
            Your Brews
          </h1>
          <p class="text-sm text-ink-subtle mt-0.5 tabular-nums">
            <template v-if="brewStore.brews.length > 0">
              {{ brewStore.brews.length }}
              {{ brewStore.brews.length === 1 ? "brew" : "brews" }} logged
              <template v-if="averageRating !== null">
                · Avg {{ averageRating.toFixed(1) }} / 5
              </template>
            </template>
            <template v-else>
              Your coffee recipes, ratings, and tasting notes.
            </template>
          </p>
        </div>

        <Button as-child class="shrink-0 whitespace-nowrap" v-slot="slotProps">
          <NuxtLink to="/journal" :class="[slotProps.class, 'p-button-primary']">
            <i class="pi pi-plus text-xs" aria-hidden="true"></i>
            New Brew
          </NuxtLink>
        </Button>
      </div>

      <!-- Pastel Favorites Strip -->
      <div class="grid grid-cols-1 min-[340px]:grid-cols-2 gap-3">
        <div class="rounded-2xl border border-pink-200/80 bg-gradient-to-br from-pink-50/90 to-white/90 px-3.5 py-3 shadow-sm">
          <div class="flex items-center gap-2">
            <span
              aria-hidden="true"
              class="w-6 h-6 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center shrink-0"
            >
              <i class="pi pi-heart-fill text-[11px]"></i>
            </span>
            <span class="text-xs font-medium text-pink-800/80">Favorite Bean</span>
          </div>
          <p
            class="mt-2 text-sm sm:text-base font-semibold truncate"
            :class="favoriteBean ? 'text-ink' : 'text-pink-900/40'"
          >
            {{ favoriteBean ? favoriteBean.name : "None yet" }}
          </p>
          <p class="text-xs text-pink-700/75 tabular-nums mt-0.5">
            <template v-if="favoriteBean">
              {{ favoriteBean.count }} {{ favoriteBean.count === 1 ? "brew" : "brews" }}
            </template>
            <template v-else>Log a brew to pick one</template>
          </p>
        </div>

        <div class="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-100/90 to-white/95 px-3.5 py-3 shadow-sm">
          <div class="flex items-center gap-2">
            <span
              aria-hidden="true"
              class="w-6 h-6 rounded-lg bg-sky-200/80 text-sky-700 flex items-center justify-center shrink-0"
            >
              <i class="pi pi-star-fill text-[11px]"></i>
            </span>
            <span class="text-xs font-medium text-sky-900/80">Favorite Method</span>
          </div>
          <p
            class="mt-2 text-sm sm:text-base font-semibold truncate"
            :class="favoriteMethod ? 'text-ink' : 'text-sky-900/40'"
          >
            {{ favoriteMethod ? favoriteMethod.name : "None yet" }}
          </p>
          <p class="text-xs text-sky-800/80 tabular-nums mt-0.5">
            <template v-if="favoriteMethod">
              {{ favoriteMethod.count }} {{ favoriteMethod.count === 1 ? "brew" : "brews" }}
            </template>
            <template v-else>Log a brew to pick one</template>
          </p>
        </div>
      </div>
    </section>

    <!-- Recent Brews -->
    <section class="mb-6">
      <div class="flex items-center justify-between gap-3 mb-3">
        <h2 class="text-base sm:text-lg font-bold text-ink">
          Recent Brews
        </h2>
        <NuxtLink
          to="/journal"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-900 rounded-lg px-2 py-1 -mr-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <span>View all</span>
          <i class="pi pi-arrow-right text-xs" aria-hidden="true"></i>
        </NuxtLink>
      </div>

      <!-- Loading -->
      <div
        v-if="brewStore.loading"
        class="bg-white/90 rounded-2xl border border-slate-200/80 p-8 text-center shadow-sm"
      >
        <i class="pi pi-spin pi-spinner text-xl text-sky-600 mb-2" aria-hidden="true"></i>
        <p class="text-sm text-ink-muted">Loading recent brews…</p>
      </div>

      <!-- Brew List -->
      <div v-else-if="recentBrews.length > 0" class="space-y-3">
        <RecentBrewCard :brew="recentBrews[0]" :is-featured="true" />

        <div
          v-if="recentBrews.length > 1"
          class="bg-white/90 rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden"
        >
          <RecentBrewCard
            v-for="brew in recentBrews.slice(1)"
            :key="brew.id"
            :brew="brew"
          />
        </div>
      </div>

      <!-- Empty -->
      <div
        v-else
        class="bg-white/90 rounded-2xl border border-slate-200/80 px-6 py-6 text-center shadow-sm"
      >
        <div
          class="w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800"
          aria-hidden="true"
        >
          <i class="pi pi-book text-base"></i>
        </div>
        <h3 class="text-sm font-semibold text-ink">No brews logged yet</h3>
        <p class="text-sm text-ink-subtle mt-1 mb-4 max-w-xs mx-auto">
          Record a brew to track your recipes, ratings, and flavor trends.
        </p>
        <Button as-child class="max-w-full" v-slot="slotProps">
          <NuxtLink to="/journal" :class="[slotProps.class, 'p-button-primary']">
            <i class="pi pi-plus text-xs shrink-0" aria-hidden="true"></i>
            <span>Add your first brew</span>
          </NuxtLink>
        </Button>
      </div>
    </section>

    <!-- Brew Insights -->
    <section>
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-3">
        <h2 class="text-base sm:text-lg font-bold text-ink">
          Brew Insights
        </h2>

        <div
          role="tablist"
          aria-label="Brew insight views"
          class="inline-flex flex-wrap max-w-full self-start rounded-xl bg-sky-100/70 border border-sky-200/85 p-0.5"
        >
          <button
            v-for="(tab, index) in insightTabs"
            :key="tab.id"
            :id="`insight-tab-${tab.id}`"
            type="button"
            role="tab"
            :aria-selected="activeInsight === tab.id"
            :aria-controls="`insight-panel-${tab.id}`"
            :tabindex="activeInsight === tab.id ? 0 : -1"
            class="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-500 cursor-pointer"
            :class="[
              activeInsight === tab.id
                ? 'bg-white text-sky-900 font-semibold shadow-xs'
                : 'text-ink-muted hover:text-ink'
            ]"
            @click="activeInsight = tab.id"
            @keydown="handleTabKeydown($event, index)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="bg-white/90 rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm">
        <!-- Ratings Panel -->
        <div
          v-if="activeInsight === 'ratings'"
          id="insight-panel-ratings"
          role="tabpanel"
          aria-labelledby="insight-tab-ratings"
        >
          <template v-if="ratingData.labels.length > 0">
            <div class="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <div>
                <p class="text-xs font-medium text-ink-subtle">Average rating</p>
                <p class="text-xl font-bold text-ink tabular-nums">
                  {{ averageRating !== null ? averageRating.toFixed(1) : "—" }}
                  <span class="text-sm font-normal text-ink-subtle">/ 5</span>
                </p>
              </div>
              <p class="text-xs text-ink-subtle tabular-nums">
                Last {{ ratingData.labels.length }}
                {{ ratingData.labels.length === 1 ? "month" : "months" }}
              </p>
            </div>
            <div class="h-56 w-full">
              <Chart type="line" :data="ratingData" :options="ratingOptions" class="w-full h-full" />
            </div>
          </template>
          <div v-else class="py-8 text-center">
            <p class="text-sm font-semibold text-ink">No rating history yet</p>
            <p class="text-xs text-ink-subtle mt-1">
              Rate your brews to follow quality over time.
            </p>
          </div>
        </div>

        <!-- Flavors Panel -->
        <div
          v-else-if="activeInsight === 'flavors'"
          id="insight-panel-flavors"
          role="tabpanel"
          aria-labelledby="insight-tab-flavors"
        >
          <template v-if="flavorData.labels.length > 0">
            <div class="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <div>
                <p class="text-xs font-medium text-ink-subtle">Top tasting notes</p>
                <p class="text-sm font-semibold text-ink mt-0.5">
                  {{ flavorData.labels.slice(0, 3).join(" · ") }}
                </p>
              </div>
              <p class="text-xs text-ink-subtle tabular-nums">
                {{ flavorData.labels.length }} notes tracked
              </p>
            </div>
            <div class="h-64 w-full flex justify-center items-center">
              <div class="w-full max-w-sm h-full">
                <Chart type="radar" :data="flavorData" :options="flavorOptions" class="w-full h-full" />
              </div>
            </div>
          </template>
          <div v-else class="py-8 text-center">
            <p class="text-sm font-semibold text-ink">No flavor notes yet</p>
            <p class="text-xs text-ink-subtle mt-1">
              Add flavor descriptors to your beans to map your taste profile.
            </p>
          </div>
        </div>

        <!-- Methods Panel -->
        <div
          v-else
          id="insight-panel-methods"
          role="tabpanel"
          aria-labelledby="insight-tab-methods"
        >
          <template v-if="methodData.labels.length > 0">
            <div class="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <div>
                <p class="text-xs font-medium text-ink-subtle">Most brewed</p>
                <p class="text-sm font-semibold text-ink mt-0.5 tabular-nums">
                  {{ topMethodSummary }}
                </p>
              </div>
              <p class="text-xs text-ink-subtle tabular-nums">
                {{ methodData.labels.length }}
                {{ methodData.labels.length === 1 ? "method" : "methods" }}
              </p>
            </div>
            <div class="h-60 w-full flex justify-center items-center">
              <Chart type="doughnut" :data="methodData" :options="methodOptions" class="w-full h-full" />
            </div>
          </template>
          <div v-else class="py-8 text-center">
            <p class="text-sm font-semibold text-ink">No brew methods yet</p>
            <p class="text-xs text-ink-subtle mt-1">
              Log a few brews to see which drippers and brewers you reach for most.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import RecentBrewCard from "~/components/RecentBrewCard.vue";
import {
  useBeanStore,
  useBrewMethodStore,
  useBrewStore,
} from "~/composables/useStorage";

type InsightTab = "ratings" | "flavors" | "methods";

const insightTabs: Array<{ id: InsightTab; label: string }> = [
  { id: "ratings", label: "Ratings" },
  { id: "flavors", label: "Flavors" },
  { id: "methods", label: "Methods" },
];

const activeInsight = ref<InsightTab>("ratings");

function handleTabKeydown(event: KeyboardEvent, index: number) {
  let nextIndex: number;
  switch (event.key) {
    case "ArrowLeft":
      nextIndex = (index - 1 + insightTabs.length) % insightTabs.length;
      break;
    case "ArrowRight":
      nextIndex = (index + 1) % insightTabs.length;
      break;
    case "Home":
      nextIndex = 0;
      break;
    case "End":
      nextIndex = insightTabs.length - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  const nextTab = insightTabs[nextIndex];
  activeInsight.value = nextTab.id;
  nextTick(() => {
    document.getElementById(`insight-tab-${nextTab.id}`)?.focus();
  });
}

const beanStore = useBeanStore();
const brewMethodStore = useBrewMethodStore();
const brewStore = useBrewStore();

const averageRating = computed(() => {
  const rated = brewStore.brews.filter(
    (b) => b.rating !== null && b.rating !== undefined,
  );
  if (rated.length === 0) return null;
  const total = rated.reduce((sum, b) => sum + Number(b.rating), 0);
  return total / rated.length;
});

const favoriteBean = computed(() => {
  if (brewStore.brews.length === 0) return null;

  const beanCounts: Record<string, number> = {};
  for (const brew of brewStore.brews) {
    beanCounts[brew.beanId] = (beanCounts[brew.beanId] || 0) + 1;
  }

  const topEntry = Object.entries(beanCounts).sort((a, b) => b[1] - a[1])[0];
  if (!topEntry) return null;

  const bean = beanStore.beans.find((b) => b.id === topEntry[0]);
  if (!bean?.name) return null;
  return { name: bean.name, count: topEntry[1] };
});

const favoriteMethod = computed(() => {
  if (brewStore.brews.length === 0) return null;

  const methodCounts: Record<string, number> = {};
  for (const brew of brewStore.brews) {
    methodCounts[brew.methodId] = (methodCounts[brew.methodId] || 0) + 1;
  }

  const topEntry = Object.entries(methodCounts).sort((a, b) => b[1] - a[1])[0];
  if (!topEntry) return null;

  const method = brewMethodStore.brewMethods.find((m) => m.id === topEntry[0]);
  if (!method?.name) return null;
  return { name: method.name, count: topEntry[1] };
});

const recentBrews = computed(() => {
  return [...brewStore.brews]
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime() || 0;
      const dateB = new Date(b.date).getTime() || 0;
      return dateB - dateA;
    })
    .slice(0, 5);
});

const topMethodSummary = computed(() => {
  const labels = methodData.value.labels;
  const counts = methodData.value.datasets[0].data;
  if (labels.length === 0 || counts.length === 0) return "—";
  const total = counts.reduce((sum, n) => sum + n, 0);
  let maxIndex = 0;
  for (let i = 1; i < counts.length; i++) {
    if (counts[i] > counts[maxIndex]) maxIndex = i;
  }
  const share = total > 0 ? Math.round((counts[maxIndex] / total) * 100) : 0;
  return `${labels[maxIndex]} · ${share}% of brews`;
});

const flavorData = ref<{
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    pointBackgroundColor: string;
    pointBorderColor: string;
    pointBorderWidth: number;
    pointRadius: number;
    pointHoverRadius: number;
  }>;
}>({
  labels: [],
  datasets: [
    {
      label: "Flavor Profile",
      data: [],
      backgroundColor: "rgba(251, 207, 232, 0.42)",
      borderColor: "#f472b6",
      borderWidth: 2,
      pointBackgroundColor: "#ec4899",
      pointBorderColor: "#ffffff",
      pointBorderWidth: 2,
      pointRadius: 3.5,
      pointHoverRadius: 5,
    },
  ],
});

const flavorOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    r: {
      beginAtZero: true,
      grid: {
        color: "rgba(219, 39, 119, 0.1)",
      },
      angleLines: {
        color: "rgba(219, 39, 119, 0.1)",
      },
      pointLabels: {
        color: "#5b4e63",
        font: {
          size: 11,
          family: "Figtree, sans-serif",
        },
      },
      ticks: {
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

const ratingData = ref<{
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    tension: number;
    fill: boolean;
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    pointBackgroundColor: string;
    pointBorderColor: string;
    pointBorderWidth: number;
    pointRadius: number;
    pointHoverRadius: number;
  }>;
}>({
  labels: [],
  datasets: [
    {
      label: "Average Rating",
      data: [],
      tension: 0.35,
      fill: true,
      backgroundColor: "rgba(56, 189, 248, 0.25)",
      borderColor: "#0ea5e9",
      borderWidth: 2.5,
      pointBackgroundColor: "#0284c7",
      pointBorderColor: "#ffffff",
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
    },
  ],
});

const ratingOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: "#786b82",
        font: {
          size: 11,
          family: "Figtree, sans-serif",
        },
      },
    },
    y: {
      min: 0,
      max: 5,
      grid: {
        color: "rgba(14, 165, 233, 0.1)",
      },
      ticks: {
        stepSize: 1,
        color: "#786b82",
        font: {
          size: 11,
          family: "Figtree, sans-serif",
        },
      },
    },
  },
  plugins: {
    legend: {
      display: false,
    },
  },
};

const methodData = ref<{
  labels: string[];
  datasets: Array<{
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }>;
}>({
  labels: [],
  datasets: [
    {
      data: [],
      backgroundColor: [
        "#f9a8d4",
        "#7dd3fc",
        "#86efac",
        "#fde68a",
        "#ddd6fe",
        "#fda4af",
      ],
      borderColor: [
        "#ffffff",
        "#ffffff",
        "#ffffff",
        "#ffffff",
        "#ffffff",
        "#ffffff",
      ],
      borderWidth: 2,
    },
  ],
});

const methodOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "62%",
  plugins: {
    legend: {
      position: "bottom" as const,
      labels: {
        padding: 16,
        usePointStyle: true,
        color: "#5b4e63",
        font: {
          size: 12,
          family: "Figtree, sans-serif",
        },
      },
    },
  },
};

watch(
  () => [beanStore.beans, beanStore.loading],
  () => {
    if (!beanStore.loading) processFlavorData();
  },
  { deep: true, immediate: true },
);

watch(
  () => [brewStore.brews, brewStore.loading],
  () => {
    if (!brewStore.loading) {
      processRatingData();
    }
  },
  { deep: true, immediate: true },
);

watch(
  () => [
    brewStore.brews,
    brewMethodStore.brewMethods,
    brewStore.loading,
    brewMethodStore.loading,
  ],
  () => {
    if (!brewStore.loading && !brewMethodStore.loading) {
      processMethodData();
    }
  },
  { deep: true, immediate: true },
);

function processFlavorData() {
  const flavorCounts: Record<string, number> = {};

  for (const bean of beanStore.beans) {
    if (bean.flavor) {
      const flavors = bean.flavor
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean);
      for (const flavor of flavors) {
        flavorCounts[flavor] = (flavorCounts[flavor] || 0) + 1;
      }
    }
  }

  const topFlavors = Object.entries(flavorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  flavorData.value.labels = topFlavors.map(([flavor]) => flavor);
  flavorData.value.datasets[0].data = topFlavors.map(([, count]) => count);
}

function processRatingData() {
  if (brewStore.brews.length === 0) {
    ratingData.value.labels = [];
    ratingData.value.datasets[0].data = [];
    return;
  }

  const brewsByMonth: Record<string, { total: number; count: number }> = {};

  for (const brew of brewStore.brews) {
    if (brew.rating === null || brew.rating === undefined) continue;
    const date = new Date(brew.date);
    if (Number.isNaN(date.getTime())) continue;
    const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;

    if (!brewsByMonth[monthYear]) {
      brewsByMonth[monthYear] = { total: 0, count: 0 };
    }

    brewsByMonth[monthYear].total += brew.rating;
    brewsByMonth[monthYear].count += 1;
  }

  const sortedMonths = Object.entries(brewsByMonth)
    .map(([monthYear, data]) => {
      const [month, year] = monthYear.split("/");
      return {
        date: new Date(Number.parseInt(year), Number.parseInt(month) - 1, 1),
        avgRating: data.total / data.count,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(-6);

  ratingData.value.labels = sortedMonths.map(
    (item) =>
      `${item.date.toLocaleString("default", { month: "short" })} ${item.date.getFullYear()}`,
  );

  ratingData.value.datasets[0].data = sortedMonths.map(
    (item) => item.avgRating,
  );
}

function processMethodData() {
  if (
    brewStore.brews.length === 0 ||
    brewMethodStore.brewMethods.length === 0
  ) {
    methodData.value.labels = [];
    methodData.value.datasets[0].data = [];
    return;
  }

  const methodCounts: Record<string, number> = {};

  for (const brew of brewStore.brews) {
    methodCounts[brew.methodId] = (methodCounts[brew.methodId] || 0) + 1;
  }

  const methodDataArray = Object.entries(methodCounts)
    .map(([methodId, count]) => {
      const method = brewMethodStore.brewMethods.find((m) => m.id === methodId);
      return {
        method: method ? method.name : "Unknown",
        count,
      };
    })
    .filter((item) => item.method !== "Unknown");

  methodData.value.labels = methodDataArray.map((item) => item.method);
  methodData.value.datasets[0].data = methodDataArray.map((item) => item.count);
}
</script>
