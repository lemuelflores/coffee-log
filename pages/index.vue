<template>
  <div class="min-h-full">
    <!-- Coffee Summary Section -->
    <div class="flex justify-between items-center mb-6">
      <h1>Coffee Summary</h1>
      <Button
        label="New Brew"
        icon="pi pi-plus"
        class="p-button-primary"
        @click="$router.push('/journal')"
      />
    </div>

    <MyCard class="mb-8">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <!-- Bean Stats -->
        <div>
          <p class="text-xs text-slate-700 mb-0.5">Total Beans</p>
          <p class="text-slate-900 font-semibold">{{ totalBeans }}</p>
        </div>

        <!-- Brew Stats -->
        <div>
          <p class="text-xs text-slate-700 mb-0.5">Total Brews</p>
          <p class="text-slate-900 font-semibold">{{ totalBrews }}</p>
        </div>

        <!-- Top Rated Bean -->
        <div>
          <p class="text-xs text-slate-700  mb-0.5">Top Rated Bean</p>
          <p class="text-slate-900 truncate font-semibold" :title="topRatedBean">{{ topRatedBean }}</p>
        </div>

        <!-- Favorite Method -->
        <div>
          <p class="text-xs text-slate-700  mb-0.5">Favorite Method</p>
          <p class="text-slate-900 truncate font-semibold" :title="favoriteMethod">{{ favoriteMethod }}</p>
        </div>
      </div>
    </MyCard>

    <!-- Recent Brews Section -->
    <div class="flex justify-between items-center mb-6">
      <h1>Recent Brews</h1>
      <Button
        label="See all brews"
        icon="pi pi-arrow-right"
        class="p-button-outlined"
        @click="$router.push('/journal')"
      />
    </div>

    <MyCard class="mb-8">
      <div v-if="recentBrews.length > 0" class="space-y-4 divide-y divide-slate-200">
        <RecentBrewCard v-for="brew in recentBrews" :key="brew.id" :brew="brew" />
      </div>
      <div v-else class="text-center py-8 text-slate-500">
        <i class="pi pi-filter-slash text-3xl mb-2"></i>
        <p>No brews recorded yet</p>
        <NuxtLink to="/journal" class="inline-block mt-2 text-coffee-600 hover:text-coffee-700">
          Add your first brew
        </NuxtLink>
      </div>
    </MyCard>

    <!-- Flavor Profile Distribution Section -->
    <div class="flex justify-between items-center mb-6">
      <h1>Flavor Profile Distribution</h1>
    </div>

    <MyCard class="mb-8">
      <div v-if="flavorData.labels.length" class="h-80 w-full flex justify-center items-center">
        <div class="w-full max-w-md">
          <Chart type="radar" :data="flavorData" :options="flavorOptions" class="w-full h-full" />
        </div>
      </div>
      <div v-else class="text-center py-8 text-slate-500">
        <p>Add more beans with flavor profiles to see your taste preferences</p>
      </div>
    </MyCard>

    <!-- Rating Trends Section -->
    <div class="flex justify-between items-center mb-6">
      <h1>Rating Trends</h1>
    </div>

    <MyCard class="mb-8">
      <div v-if="ratingData.labels.length" class="h-60 w-full">
        <Chart type="line" :data="ratingData" :options="ratingOptions" class="w-full h-full" />
      </div>
      <div v-else class="text-center py-8 text-slate-500">
        <p>Add more brews to see your rating trends over time</p>
      </div>
    </MyCard>

    <!-- Method Distribution Section -->
    <div class="flex justify-between items-center mb-6">
      <h1>Method Distribution</h1>
    </div>

    <MyCard>
      <div v-if="methodData.labels.length" class="h-60 w-full flex justify-center items-center">
        <Chart type="doughnut" :data="methodData" :options="methodOptions" class="w-full h-full" />
      </div>
      <div v-else class="text-center py-8 text-slate-500">
        <p>Add more brews to see your brewing method distribution</p>
      </div>
    </MyCard>
  </div>
</template>

<script lang="ts" setup>
import { $dt } from "@primeuix/themes";
import RecentBrewCard from "~/components/RecentBrewCard.vue";
import {
  useBeanStore,
  useBrewMethodStore,
  useBrewStore,
  useGrinderStore,
} from "~/composables/useStorage";

const beanStore = useBeanStore();
const grinderStore = useGrinderStore();
const brewMethodStore = useBrewMethodStore();
const brewStore = useBrewStore();

const totalBeans = computed(() => beanStore.beans.length);
const totalBrews = computed(() => brewStore.brews.length);

const topRatedBean = computed(() => {
  if (brewStore.brews.length === 0 || beanStore.beans.length === 0)
    return "None yet";

  const beanRatings: Record<number, { total: number; count: number }> = {};

  for (const brew of brewStore.brews) {
    if (!beanRatings[brew.beanId]) {
      beanRatings[brew.beanId] = { total: 0, count: 0 };
    }

    if (brew.rating !== undefined) {
      beanRatings[brew.beanId].total += brew.rating;
      beanRatings[brew.beanId].count += 1;
    }
  }

  let topBeanId: number | null = null;
  let topRating = 0;

  for (const [beanId, data] of Object.entries(beanRatings)) {
    const avgRating = data.total / data.count;
    if (avgRating > topRating) {
      topRating = avgRating;
      topBeanId = Number.parseInt(beanId);
    }
  }

  if (!topBeanId) return "None yet";

  const bean = beanStore.beans.find((b) => b.id === topBeanId);
  return bean ? bean.name : "None yet";
});

const favoriteMethod = computed(() => {
  if (brewStore.brews.length === 0 || brewMethodStore.brewMethods.length === 0)
    return "None yet";

  const methodCounts: Record<number, number> = {};

  for (const brew of brewStore.brews) {
    methodCounts[brew.methodId] = (methodCounts[brew.methodId] || 0) + 1;
  }

  let favoriteMethodId: number | null = null;
  let maxCount = 0;

  for (const [methodId, count] of Object.entries(methodCounts)) {
    if (count > maxCount) {
      maxCount = count;
      favoriteMethodId = Number.parseInt(methodId);
    }
  }

  if (!favoriteMethodId) return "None yet";

  const method = brewMethodStore.brewMethods.find(
    (m) => m.id === favoriteMethodId,
  );
  return method ? method.name : "None yet";
});

const recentBrews = computed(() => {
  return [...brewStore.brews]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
});

// Chart data
const flavorData = ref<{
  labels: string[];
  datasets: Array<{
    label: string;
    backgroundColor: string;
    borderColor: string;
    pointBackgroundColor: string;
    pointBorderColor: string;
    data: number[];
  }>;
}>({
  labels: [],
  datasets: [
    {
      label: "Flavor Profile",
      backgroundColor: "rgba(14, 165, 233, 0.2)",
      borderColor: "rgba(14, 165, 233, 1)",
      pointBackgroundColor: "rgba(14, 165, 233, 1)",
      pointBorderColor: $dt("pearl.50").value,
      data: [],
    },
  ],
});

const flavorOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    r: {
      angleLines: {
        color: "rgba(0, 0, 0, 0.1)",
      },
      grid: {
        color: "rgba(0, 0, 0, 0.1)",
      },
      pointLabels: {
        color: $dt("steel.500").value,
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
    borderColor: string;
    backgroundColor: string;
    tension: number;
    fill: boolean;
  }>;
}>({
  labels: [],
  datasets: [
    {
      label: "Average Rating",
      data: [],
      borderColor: "rgba(14, 165, 233, 1)",
      backgroundColor: "rgba(14, 165, 233, 0.1)",
      tension: 0.4,
      fill: true,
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
    hoverBackgroundColor: string[];
  }>;
}>({
  labels: [],
  datasets: [
    {
      data: [],
      backgroundColor: [
        $dt("azure.500").value,
        $dt("azure.400").value,
        $dt("azure.300").value,
        $dt("azure.200").value,
        $dt("azure.100").value,
      ],
      hoverBackgroundColor: [
        $dt("azure.600").value,
        $dt("azure.500").value,
        $dt("azure.400").value,
        $dt("azure.300").value,
        $dt("azure.200").value,
      ],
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

onMounted(async () => {
  await beanStore.fetchAll();
  await grinderStore.fetchAll();
  await brewMethodStore.fetchAll();
  await brewStore.fetchAll();

  // Process data for charts
  processFlavorData();
  processRatingData();
  processMethodData();
});

function getBeanName(beanId: number): string {
  const bean = beanStore.beans.find((b) => b.id === beanId);
  return bean ? bean.name : "Unknown Bean";
}

function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString();
}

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
  const methodCounts: Record<number, number> = {};

  for (const brew of brewStore.brews) {
    methodCounts[brew.methodId] = (methodCounts[brew.methodId] || 0) + 1;
  }

  // Map to method names
  const methodDataArray = Object.entries(methodCounts).map(
    ([methodId, count]) => {
      const method = brewMethodStore.brewMethods.find(
        (m) => m.id === Number.parseInt(methodId),
      );
      return {
        method: method ? method.name : "Unknown",
        count,
      };
    },
  );

  methodData.value.labels = methodDataArray.map((item) => item.method);
  methodData.value.datasets[0].data = methodDataArray.map((item) => item.count);
}
</script>

<style scoped>
.size-full {
  width: 100%;
  height: 100%;
}
</style>
