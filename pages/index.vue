<template>
  <div class="min-h-full">
    <!-- Coffee Summary Section -->
    <section class="mb-8">
      <header class="flex justify-between items-center mb-6">
        <h1>Coffee Summary</h1>
        <Button
          label="New Brew"
          icon="pi pi-plus"
          class="p-button-primary"
          @click="$router.push('/journal')"
        />
      </header>

      <CoffeeSummaryCard
        :totalBeans="totalBeans"
        :totalBrews="totalBrews"
        :topRatedBean="topRatedBean"
        :favoriteMethod="favoriteMethod"
      />
    </section>

    <!-- Recent Brews Section -->
    <section class="mb-8">
      <header class="flex justify-between items-center mb-6">
        <h2>Recent Brews</h2>
        <Button
          label="See all brews"
          icon="pi pi-arrow-right"
          class="p-button-outlined"
          @click="$router.push('/journal')"
        />
      </header>

      <MyCard>
        <div v-if="recentBrews.length > 0" class="divide-y -my-6">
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
    </section>

    <!-- Flavor Profile Distribution Section -->
    <section class="mb-8">
      <header class="flex justify-between items-center mb-6">
        <h2>Flavor Profile Distribution</h2>
      </header>

      <MyCard>
        <div v-if="flavorData.labels.length" class="h-80 w-full flex justify-center items-center">
          <div class="w-full max-w-md">
            <Chart type="radar" :data="flavorData" :options="flavorOptions" class="w-full h-full" />
          </div>
        </div>
        <div v-else class="text-center py-8 text-slate-500">
          <p>Add more beans with flavor profiles to see your taste preferences</p>
        </div>
      </MyCard>
    </section>

    <!-- Rating Trends Section -->
    <section class="mb-8">
      <header class="flex justify-between items-center mb-6">
        <h2>Rating Trends</h2>
      </header>

      <MyCard>
        <div v-if="ratingData.labels.length" class="h-60 w-full">
          <Chart type="line" :data="ratingData" :options="ratingOptions" class="w-full h-full" />
        </div>
        <div v-else class="text-center py-8 text-slate-500">
          <p>Add more brews to see your rating trends over time</p>
        </div>
      </MyCard>
    </section>

    <!-- Method Distribution Section -->
    <section>
      <header class="flex justify-between items-center mb-6">
        <h2>Method Distribution</h2>
      </header>

      <MyCard>
        <div v-if="methodData.labels.length" class="h-60 w-full flex justify-center items-center">
          <Chart type="doughnut" :data="methodData" :options="methodOptions" class="w-full h-full" />
        </div>
        <div v-else class="text-center py-8 text-slate-500">
          <p>Add more brews to see your brewing method distribution</p>
        </div>
      </MyCard>
    </section>
  </div>
</template>

<script lang="ts" setup>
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
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime() || 0;
      const dateB = new Date(b.date).getTime() || 0;
      return dateB - dateA;
    })
    .slice(0, 5);
});

// Chart data
const flavorData = ref<{
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
  }>;
}>({
  labels: [],
  datasets: [
    {
      label: "Flavor Profile",
      data: [],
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
  }>;
}>({
  labels: [],
  datasets: [
    {
      label: "Average Rating",
      data: [],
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
  }>;
}>({
  labels: [],
  datasets: [
    {
      data: [],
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
