<template>
  <MyCard>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
      <!-- Bean Stats -->
      <div>
        <p class="text-xs text-slate-700 mb-0.5">Total Beans</p>
        <p class="text-slate-900 font-semibold">{{ props.totalBeans }}</p>
      </div>

      <!-- Brew Stats -->
      <div>
        <p class="text-xs text-slate-700 mb-0.5">Total Brews</p>
        <p class="text-slate-900 font-semibold">{{ props.totalBrews }}</p>
      </div>

      <!-- Top Rated Bean -->
      <div>
        <p class="text-xs text-slate-700 mb-0.5">Top Rated Bean</p>
        <p class="text-slate-900 truncate font-semibold" :title="props.topRatedBean">{{ props.topRatedBean }}</p>
      </div>

      <!-- Favorite Method -->
      <div>
        <p class="text-xs text-slate-700 mb-0.5">Favorite Method</p>
        <p class="text-slate-900 truncate font-semibold" :title="props.favoriteMethod">{{ props.favoriteMethod }}</p>
      </div>
    </div>
  </MyCard>
</template>

<script lang="ts" setup>
interface Props {
  totalBeans: number;
  totalBrews: number;
  topRatedBean: string;
  favoriteMethod: string;
}

const props = defineProps<Props>();
</script>
