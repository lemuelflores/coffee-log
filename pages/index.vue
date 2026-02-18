<template>
  <div class="min-h-full relative overflow-hidden">
    <!-- Hero Section: Header + Quick Stats -->
    <section class="relative mb-8 animate-slide-up">
      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl md:text-3xl font-display font-bold text-slate-900">
          Home
        </h1>
        <Button as-child class="p-button-primary shadow-glow text-sm" v-slot="slotProps">
          <NuxtLink to="/journal" :class="slotProps.class">
            <i class="pi pi-plus"></i>
            New Brew
          </NuxtLink>
        </Button>
      </div>

      <!-- Quick Stats - Favorites -->
      <div class="grid grid-cols-2 gap-3">
        <!-- Favorite Bean -->
        <div class="glass-card rounded-xl p-4">
          <div class="flex items-center gap-3">
            <div class="hidden md:flex w-10 h-10 rounded-lg items-center justify-center flex-shrink-0" style="background: rgba(251, 207, 232, 0.7)">
              <i class="pi pi-heart-fill" style="color: #f472b6"></i>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold truncate" style="color: #db2777">{{ favoriteBean || 'No data' }}</p>
              <p class="text-xs text-slate-600">Favorite Bean</p>
            </div>
          </div>
        </div>

        <!-- Favorite Method -->
        <div class="glass-card rounded-xl p-4">
          <div class="flex items-center gap-3">
            <div class="hidden md:flex w-10 h-10 rounded-lg items-center justify-center flex-shrink-0" style="background: rgba(186, 230, 253, 0.7)">
              <i class="pi pi-star-fill" style="color: #38bdf8"></i>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold truncate" style="color: #0284c7">{{ favoriteMethod || 'No data' }}</p>
              <p class="text-xs text-slate-600">Favorite Method</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Hero: Recent Brews Section -->
    <section class="relative mb-10 animate-slide-up">
      <div class="flex justify-between items-center mb-6">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg glass-icon flex items-center justify-center">
            <i class="pi pi-clock text-azure-600 text-sm"></i>
          </div>
          <h2 class="text-xl md:text-2xl font-display font-semibold text-slate-900">
            Recent Brews
          </h2>
        </div>
        <Button
          label="View all"
          icon="pi pi-arrow-right"
          class="p-button-text text-sm"
          @click="$router.push('/journal')"
        />
      </div>

      <!-- Loading State -->
      <div v-if="brewStore.loading" class="glass-card rounded-2xl p-12 text-center">
        <i class="pi pi-spin pi-spinner text-3xl text-azure-500 mb-4"></i>
        <p class="text-slate-600">Loading recent brews...</p>
      </div>

      <!-- Recent Brews Container -->
      <div v-else-if="recentBrews.length > 0" class="space-y-4">
        <RecentBrewCard
          v-for="(brew, index) in recentBrews"
          :key="brew.id"
          :brew="brew"
          :is-featured="index === 0"
        />
      </div>
      <div v-else class="glass-card rounded-2xl p-12 text-center">
        <div class="w-16 h-16 mx-auto mb-4 rounded-xl bg-azure-100 flex items-center justify-center">
          <i class="pi pi-star text-3xl text-azure-500"></i>
        </div>
        <p class="text-slate-600 mb-4">Start tracking your coffee journey</p>
        <Button as-child class="p-button-primary shadow-glow" v-slot="slotProps">
          <NuxtLink to="/journal" :class="slotProps.class">
            <i class="pi pi-plus"></i>
            Add your first brew
          </NuxtLink>
        </Button>
      </div>
    </section>

    <!-- Flavor Profile Distribution Section -->
    <section class="relative mb-8 animate-slide-up animate-delay-400">
      <div class="flex items-center gap-3 mb-6">
        <div class="w-8 h-8 rounded-lg glass-icon flex items-center justify-center">
          <i class="pi pi-chart-pie text-azure-600 text-sm"></i>
        </div>
        <div>
          <h2 class="text-xl md:text-2xl font-display font-semibold text-slate-900">
            Flavor Profile Distribution
          </h2>
          <p class="text-xs text-slate-500">Your taste preferences</p>
        </div>
      </div>

      <div class="glass-card rounded-2xl p-6 shadow-glow">
        <div v-if="flavorData.labels.length" class="h-80 w-full flex justify-center items-center">
          <div class="w-full max-w-md">
            <Chart type="radar" :data="flavorData" :options="flavorOptions" class="w-full h-full" />
          </div>
        </div>
        <div v-else class="text-center py-12">
          <div class="w-16 h-16 mx-auto mb-3 rounded-xl bg-azure-100 flex items-center justify-center">
            <i class="pi pi-chart-pie text-2xl text-azure-500"></i>
          </div>
          <p class="text-slate-600">Add more beans with flavor profiles to see your taste preferences</p>
        </div>
      </div>
    </section>

    <!-- Rating Trends Section -->
    <section class="relative mb-8 animate-slide-up animate-delay-500">
      <div class="flex items-center gap-3 mb-6">
        <div class="w-8 h-8 rounded-lg glass-icon flex items-center justify-center">
          <i class="pi pi-chart-line text-azure-600 text-sm"></i>
        </div>
        <div>
          <h2 class="text-xl md:text-2xl font-display font-semibold text-slate-900">
            Rating Trends
          </h2>
          <p class="text-xs text-slate-500">Your brew quality over time</p>
        </div>
      </div>

      <div class="glass-card rounded-2xl p-6 shadow-glow">
        <div v-if="ratingData.labels.length" class="h-60 w-full">
          <Chart type="line" :data="ratingData" :options="ratingOptions" class="w-full h-full" />
        </div>
        <div v-else class="text-center py-12">
          <div class="w-16 h-16 mx-auto mb-3 rounded-xl bg-azure-100 flex items-center justify-center">
            <i class="pi pi-chart-line text-2xl text-azure-500"></i>
          </div>
          <p class="text-slate-600">Add more brews to see your rating trends over time</p>
        </div>
      </div>
    </section>

    <!-- Method Distribution Section -->
    <section class="relative animate-slide-up animate-delay-500">
      <div class="flex items-center gap-3 mb-6">
        <div class="w-8 h-8 rounded-lg glass-icon flex items-center justify-center">
          <i class="pi pi-chart-bar text-azure-600 text-sm"></i>
        </div>
        <div>
          <h2 class="text-xl md:text-2xl font-display font-semibold text-slate-900">
            Method Distribution
          </h2>
          <p class="text-xs text-slate-500">Your brewing preferences</p>
        </div>
      </div>

      <div class="glass-card rounded-2xl p-6 shadow-glow">
        <div v-if="methodData.labels.length" class="h-60 w-full flex justify-center items-center">
          <Chart type="doughnut" :data="methodData" :options="methodOptions" class="w-full h-full" />
        </div>
        <div v-else class="text-center py-12">
          <div class="w-16 h-16 mx-auto mb-3 rounded-xl bg-azure-100 flex items-center justify-center">
            <i class="pi pi-chart-bar text-2xl text-azure-500"></i>
          </div>
          <p class="text-slate-600">Add more brews to see your brewing method distribution</p>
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

const beanStore = useBeanStore();
const brewMethodStore = useBrewMethodStore();
const brewStore = useBrewStore();

const favoriteBean = computed(() => {
  if (brewStore.brews.length === 0) return null;

  const beanCounts: Record<string, number> = {};
  for (const brew of brewStore.brews) {
    beanCounts[brew.beanId] = (beanCounts[brew.beanId] || 0) + 1;
  }

  const topBeanId = Object.entries(beanCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0];

  if (!topBeanId) return null;

  const bean = beanStore.beans.find((b) => b.id === topBeanId);
  return bean?.name || null;
});

const favoriteMethod = computed(() => {
  if (brewStore.brews.length === 0) return null;

  const methodCounts: Record<string, number> = {};
  for (const brew of brewStore.brews) {
    methodCounts[brew.methodId] = (methodCounts[brew.methodId] || 0) + 1;
  }

  const topMethodId = Object.entries(methodCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0];

  if (!topMethodId) return null;

  const method = brewMethodStore.brewMethods.find((m) => m.id === topMethodId);
  return method?.name || null;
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

// Chart data with enhanced colors
const flavorData = ref<{
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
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
      backgroundColor: [
        'rgba(186, 230, 253, 0.6)',  // cyan
        'rgba(125, 211, 252, 0.6)',  // sky
        'rgba(224, 242, 254, 0.6)',  // azure lighter
        'rgba(186, 230, 253, 0.4)',  // cyan lighter
        'rgba(125, 211, 252, 0.4)',  // sky lighter
        'rgba(224, 242, 254, 0.4)',  // azure lighter
      ],
      borderColor: [
        'rgba(56, 189, 248, 1)',     // cyan
        'rgba(14, 165, 233, 1)',     // sky
        'rgba(56, 189, 248, 0.8)',   // azure
        'rgba(56, 189, 248, 0.8)',   // cyan lighter
        'rgba(14, 165, 233, 0.8)',   // sky lighter
        'rgba(56, 189, 248, 0.6)',   // azure lighter
      ],
      borderWidth: 2,
      pointBackgroundColor: 'rgba(56, 189, 248, 1)',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
    },
  ],
});

const flavorOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    r: {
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
      tension: 0.4,
      fill: true,
      backgroundColor: 'rgba(186, 230, 253, 0.3)',
      borderColor: '#38bdf8',
      borderWidth: 3,
      pointBackgroundColor: '#38bdf8',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 7,
    },
  ],
});

const ratingOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      min: 0,
      max: 5,
      ticks: {
        stepSize: 1,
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
        'rgba(251, 207, 232, 0.8)',  // pink
        'rgba(186, 230, 253, 0.8)',  // cyan
        'rgba(220, 252, 231, 0.8)',  // mint
        'rgba(196, 181, 253, 0.8)',  // lavender
        'rgba(254, 202, 202, 0.8)',  // rose
        'rgba(125, 211, 252, 0.8)',  // sky
      ],
      borderColor: [
        'rgba(244, 114, 182, 1)',    // pink
        'rgba(56, 189, 248, 1)',     // cyan
        'rgba(74, 222, 128, 1)',     // mint
        'rgba(167, 139, 250, 1)',    // lavender
        'rgba(248, 113, 113, 1)',    // rose
        'rgba(14, 165, 233, 1)',     // sky
      ],
      borderWidth: 2,
    },
  ],
});

const methodOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "60%",
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        padding: 20,
        usePointStyle: true,
      },
    },
  },
};

// Re-process charts when relevant data changes
watch(
  () => [beanStore.beans, beanStore.loading],
  () => {
    if (!beanStore.loading) processFlavorData();
  },
  { deep: true },
);

watch(
  () => [brewStore.brews, brewStore.loading],
  () => {
    if (!brewStore.loading) {
      processRatingData();
    }
  },
  { deep: true },
);

watch(
  () => [brewStore.brews, brewMethodStore.brewMethods, brewStore.loading, brewMethodStore.loading],
  () => {
    if (!brewStore.loading && !brewMethodStore.loading) {
      processMethodData();
    }
  },
  { deep: true },
);

function processFlavorData() {
  // Extract flavor profiles from beans
  const allFlavors = new Set<string>();
  const flavorCounts: Record<string, number> = {};

  for (const bean of beanStore.beans) {
    if (bean.flavor) {
      const flavors = bean.flavor.split(",").map((f) => f.trim());
      for (const flavor of flavors) {
        allFlavors.add(flavor);
        flavorCounts[flavor] = (flavorCounts[flavor] || 0) + 1;
      }
    }
  }

  // Take top 6 flavors
  const topFlavors = Object.entries(flavorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  flavorData.value.labels = topFlavors.map(([flavor]) => flavor);
  flavorData.value.datasets[0].data = topFlavors.map(([, count]) => count);
}

function processRatingData() {
  if (brewStore.brews.length === 0) return;

  // Group brews by month
  const brewsByMonth: Record<string, { total: number; count: number }> = {};

  for (const brew of brewStore.brews) {
    const date = new Date(brew.date);
    const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;

    if (!brewsByMonth[monthYear]) {
      brewsByMonth[monthYear] = { total: 0, count: 0 };
    }

    if (brew.rating !== undefined) {
      brewsByMonth[monthYear].total += brew.rating;
      brewsByMonth[monthYear].count += 1;
    }
  }

  // Calculate averages and sort by date
  const sortedMonths = Object.entries(brewsByMonth)
    .map(([monthYear, data]) => {
      const [month, year] = monthYear.split("/");
      return {
        monthYear,
        date: new Date(Number.parseInt(year), Number.parseInt(month) - 1, 1),
        avgRating: data.total / data.count,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(-6); // Last 6 months

  ratingData.value.labels = sortedMonths.map((item) => {
    const date = item.date;
    return `${date.toLocaleString("default", { month: "short" })} ${date.getFullYear()}`;
  });

  ratingData.value.datasets[0].data = sortedMonths.map(
    (item) => item.avgRating,
  );
}

function processMethodData() {
  if (brewStore.brews.length === 0 || brewMethodStore.brewMethods.length === 0)
    return;

  // Count brews by method
  const methodCounts: Record<string, number> = {};

  for (const brew of brewStore.brews) {
    methodCounts[brew.methodId] = (methodCounts[brew.methodId] || 0) + 1;
  }

  // Map to method names, filtering out unknown methods
  const methodDataArray = Object.entries(methodCounts)
    .map(([methodId, count]) => {
      const method = brewMethodStore.brewMethods.find(
        (m) => m.id === methodId,
      );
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
