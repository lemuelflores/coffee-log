<template>
  <MyCard>
    <!-- Top Row: Name, Favorite, Actions -->
    <div class="flex justify-between items-start mb-4">
      <div>
        <h3 class="text-lg font-semibold text-surface-900 dark:text-surface-800" :title="props.bean.name">{{ props.bean.name }}</h3>
        <p v-if="props.bean.roaster" class="text-sm text-surface-600 dark:text-surface-400 truncate" :title="props.bean.roaster">by {{ props.bean.roaster }}</p>
      </div>
      <div class="flex items-center flex-shrink-0">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200 hover:bg-surface-200 dark:hover:bg-surface-700 h-9 w-9"
          @click="toggleItemMenu"
        />
      </div>
    </div>

    <!-- Middle Section: Details Grid -->
    <div class="grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
      <div>
        <p class="text-xs text-surface-700 dark:text-surface-500 font-semibold mb-0.5">Origin</p>
        <p class="text-sm text-surface-600 dark:text-surface-400 truncate" :title="props.bean.origin">{{ props.bean.origin || '-' }}</p>
      </div>
      <div>
        <p class="text-xs text-surface-700 dark:text-surface-500 font-semibold mb-0.5">Process</p>
        <p class="text-sm text-surface-600 dark:text-surface-400">{{ props.bean.process || '-' }}</p>
      </div>
      <div>
        <p class="text-xs text-surface-700 dark:text-surface-500 font-semibold mb-0.5">Roast Level</p>
        <div class="flex items-center mt-0.5">
          <span
            v-if="props.bean.roastLevel"
            class="w-2.5 h-2.5 rounded-full mr-1.5 flex-shrink-0"
            :style="{ backgroundColor: getRoastLevelColor(props.bean.roastLevel) }"
            :title="props.bean.roastLevel + ' roast'"
          ></span>
          <p class="text-sm text-surface-600 dark:text-surface-400">{{ props.bean.roastLevel || '-' }}</p>
        </div>
      </div>
      <div>
        <p class="text-xs text-surface-700 dark:text-surface-500 font-semibold mb-0.5">Roast Date</p>
        <p class="text-sm text-surface-600 dark:text-surface-400">{{ formatDate(props.bean.roastDate) }}</p>
      </div>
      <div>
        <p class="text-xs text-surface-700 dark:text-surface-500 font-semibold mb-1">Flavor Notes</p>
        <p class="text-sm text-surface-600 dark:text-surface-400 font-normal">{{ props.bean.flavor || '-' }}</p>
      </div>
      <div>
        <p class="text-xs text-surface-700 dark:text-surface-500 font-semibold mb-1">Rating</p>
        <Rating
          :modelValue="props.bean.rating || 0"
          @update:modelValue="$emit('set-rating', { bean: props.bean, rating: $event })"
          :cancel="false"
          readonly
          class="text-amber-400"
        />
      </div>
    </div>
  </MyCard>
</template>

<script lang="ts" setup>
import { $dt } from "@primeuix/themes";

const props = defineProps({
  bean: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits([
  "edit-bean",
  "delete-bean",
  "toggle-favorite",
  "set-rating",
  "view-brews",
]);

const itemMenu = ref(null);

const menuItems = computed(() => [
  {
    label: "View Brews",
    icon: "pi pi-list",
    command: () => emit("view-brews", props.bean),
  },
  {
    label: "Edit",
    icon: "pi pi-pencil",
    command: () => emit("edit-bean", props.bean),
  },
  {
    label: "Delete",
    icon: "pi pi-trash",
    command: () => emit("delete-bean", props.bean),
  },
]);

function toggleItemMenu(event) {
  if (itemMenu.value) {
    itemMenu.value.toggle(event);
  }
}

function formatDate(date) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const getRoastLevelColor = (roastLevel) => {
  switch (roastLevel) {
    case "Light":
      return $dt("amber.300").value;
    case "Medium-Light":
      return $dt("amber.400").value;
    case "Medium":
      return $dt("amber.500").value;
    case "Medium-Dark":
      return $dt("amber.700").value;
    case "Dark":
      return $dt("amber.900").value;
    default:
      return $dt("charcoal.400").value;
  }
};
</script>
