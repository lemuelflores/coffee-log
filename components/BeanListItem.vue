<template>
  <MyCard class="card-vibrant-hover">
    <!-- Top Row: Name, Roaster, Actions -->
    <div class="flex justify-between items-start gap-3">
      <div class="min-w-0 flex-1">
        <h3 class="text-base sm:text-lg font-semibold text-[#1e2430] truncate" :title="props.bean.name">{{ props.bean.name }}</h3>
        <p v-if="props.bean.roaster" class="text-xs text-[#5b6474] truncate mt-0.5" :title="props.bean.roaster">by {{ props.bean.roaster }}</p>
      </div>
      <div class="shrink-0 flex items-center">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          aria-label="Bean actions"
          class="p-button-text p-button-rounded p-button-sm text-[#64748b] hover:text-sky-700 hover:bg-sky-50 h-8 w-8"
          @click="toggleItemMenu"
        />
      </div>
    </div>

    <!-- Details Grid -->
    <div class="mt-3 pt-3 border-t border-sky-100/90 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
      <div>
        <p class="text-[11px] font-medium text-[#78869a] mb-0.5">Origin</p>
        <p class="text-xs font-medium text-[#1e2430] truncate" :title="props.bean.origin">{{ props.bean.origin || '-' }}</p>
      </div>
      <div>
        <p class="text-[11px] font-medium text-[#78869a] mb-0.5">Process</p>
        <p class="text-xs font-medium text-[#1e2430]">{{ props.bean.process || '-' }}</p>
      </div>
      <div>
        <p class="text-[11px] font-medium text-[#78869a] mb-0.5">Roast Level</p>
        <div class="flex items-center mt-0.5">
          <span
            v-if="props.bean.roastLevel"
            class="w-2.5 h-2.5 rounded-full mr-1.5 flex-shrink-0"
            :style="{ backgroundColor: getRoastLevelColor(props.bean.roastLevel) }"
            :title="props.bean.roastLevel + ' roast'"
          ></span>
          <p class="text-xs font-medium text-[#1e2430]">{{ props.bean.roastLevel || '-' }}</p>
        </div>
      </div>
      <div>
        <p class="text-[11px] font-medium text-[#78869a] mb-0.5">Roast Date</p>
        <p class="text-xs font-medium text-[#1e2430] tabular-nums">{{ formatDate(props.bean.roastDate) }}</p>
      </div>
      <div class="col-span-2">
        <p class="text-[11px] font-medium text-[#78869a] mb-0.5">Flavor Notes</p>
        <p class="text-xs font-medium text-[#1e2430] truncate" :title="props.bean.flavor">{{ props.bean.flavor || '-' }}</p>
      </div>
      <div class="col-span-2 flex items-center justify-between pt-1">
        <p class="text-[11px] font-medium text-[#78869a]">Rating</p>
        <Rating
          :modelValue="props.bean.rating || 0"
          @update:modelValue="$emit('set-rating', { bean: props.bean, rating: $event })"
          :cancel="false"
          readonly
          class="text-pink-400"
        />
      </div>
    </div>
  </MyCard>
</template>

<script lang="ts" setup>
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
      return "rgba(125, 211, 252, 1)"; // sky-300
    case "Medium-Light":
      return "rgba(56, 189, 248, 1)"; // cyan-400
    case "Medium":
      return "rgba(2, 132, 199, 1)"; // cyan-600
    case "Medium-Dark":
      return "rgba(3, 105, 161, 1)"; // cyan-700
    case "Dark":
      return "rgba(12, 74, 110, 1)"; // cyan-900
    default:
      return "rgba(148, 163, 184, 1)"; // slate-400
  }
};
</script>
