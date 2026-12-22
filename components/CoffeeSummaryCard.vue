<template>
  <MyCard>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
      <!-- Bean Stats -->
      <div>
        <p class="text-xs font-medium text-ink-subtle mb-0.5">Total Beans</p>
        <p class="text-base font-semibold text-ink tabular-nums">{{ props.totalBeans }}</p>
      </div>

      <!-- Brew Stats -->
      <div>
        <p class="text-xs font-medium text-ink-subtle mb-0.5">Total Brews</p>
        <p class="text-base font-semibold text-ink tabular-nums">{{ props.totalBrews }}</p>
      </div>

      <!-- Top Rated Bean -->
      <div>
        <p class="text-xs font-medium text-ink-subtle mb-0.5">Top Rated Bean</p>
        <p class="text-base font-semibold text-ink truncate" :title="props.topRatedBean">{{ props.topRatedBean }}</p>
      </div>

      <!-- Favorite Method -->
      <div>
        <p class="text-xs font-medium text-ink-subtle mb-0.5">Favorite Method</p>
        <p class="text-base font-semibold text-ink truncate" :title="props.favoriteMethod">{{ props.favoriteMethod }}</p>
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
