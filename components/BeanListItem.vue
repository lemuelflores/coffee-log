<template>
  <MyCard>
    <!-- Top Row: Name, Roaster, Actions -->
    <div class="flex justify-between items-start mb-4">
      <div class="flex-1 min-w-0 pr-4">
        <h3 class="text-lg font-semibold text-slate-900 mb-1" :title="props.bean.name">{{ props.bean.name }}</h3>
        <p v-if="props.bean.roaster" class="text-sm text-slate-600 truncate" :title="props.bean.roaster">by {{ props.bean.roaster }}</p>
      </div>
      <div class="flex items-center flex-shrink-0">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-slate-500 hover:text-azure-600 hover:bg-slate-100 h-9 w-9"
          @click="toggleItemMenu"
        />
      </div>
    </div>

    <!-- Details Grid -->
    <div class="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
      <div>
        <p class="text-xs text-slate-700 font-semibold mb-0.5">Origin</p>
        <p class="text-sm text-slate-600 truncate" :title="props.bean.origin">{{ props.bean.origin || '-' }}</p>
      </div>
      <div>
        <p class="text-xs text-slate-700 font-semibold mb-0.5">Process</p>
        <p class="text-sm text-slate-600">{{ props.bean.process || '-' }}</p>
      </div>
      <div>
        <p class="text-xs text-slate-700 font-semibold mb-0.5">Roast Level</p>
        <div class="flex items-center mt-0.5">
          <span
            v-if="props.bean.roastLevel"
            class="w-2.5 h-2.5 rounded-full mr-1.5 flex-shrink-0"
            :style="{ backgroundColor: getRoastLevelColor(props.bean.roastLevel) }"
            :title="props.bean.roastLevel + ' roast'"
          ></span>
          <p class="text-sm text-slate-600">{{ props.bean.roastLevel || '-' }}</p>
        </div>
      </div>
      <div>
        <p class="text-xs text-slate-700 font-semibold mb-0.5">Roast Date</p>
        <p class="text-sm text-slate-600">{{ formatDate(props.bean.roastDate) }}</p>
      </div>
      <div class="col-span-2">
        <p class="text-xs text-slate-700 font-semibold mb-0.5">Flavor Notes</p>
        <p class="text-sm text-slate-600 truncate" :title="props.bean.flavor">{{ props.bean.flavor || '-' }}</p>
      </div>
      <div class="col-span-2 flex items-center justify-between">
        <p class="text-xs text-slate-700 font-semibold">Rating</p>
        <Rating
          :modelValue="props.bean.rating || 0"
          @update:modelValue="$emit('set-rating', { bean: props.bean, rating: $event })"
          :cancel="false"
          readonly
          class="text-azure-500"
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
      return "rgba(125, 211, 252, 1)";   // sky-300
    case "Medium-Light":
      return "rgba(56, 189, 248, 1)";     // cyan-400
    case "Medium":
      return "rgba(2, 132, 199, 1)";      // cyan-600
    case "Medium-Dark":
      return "rgba(3, 105, 161, 1)";      // cyan-700
    case "Dark":
      return "rgba(12, 74, 110, 1)";      // cyan-900
    default:
      return "rgba(148, 163, 184, 1)";    // slate-400
  }
};
</script>
