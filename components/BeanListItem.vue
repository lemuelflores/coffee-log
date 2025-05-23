<template>
  <MyCard>
    <!-- Top Row: Name, Favorite, Actions -->
    <div class="flex justify-between items-start mb-4">
      <div>
        <h3 class="text-lg font-semibold text-gray-800" :title="props.bean.name">{{ props.bean.name }}</h3>
        <p v-if="props.bean.roaster" class="text-sm text-slate-600 truncate" :title="props.bean.roaster">by {{ props.bean.roaster }}</p>
      </div>
      <div class="flex items-center flex-shrink-0">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-slate-500 hover:text-slate-700 hover:bg-slate-200 h-9 w-9"
          @click="toggleItemMenu"
        />
      </div>
    </div>

    <!-- Middle Section: Details Grid -->
    <div class="grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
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
      <div>
        <p class="text-xs text-slate-700 font-semibold mb-1">Flavor Notes</p>
        <p class="text-sm text-slate-600 font-normal">{{ props.bean.flavor || '-' }}</p>
      </div>
      <div>
        <p class="text-xs text-slate-700 font-semibold mb-1">Rating</p>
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

<script setup>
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
]);

const itemMenu = ref(null);

const menuItems = computed(() => [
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
  if (!roastLevel) return "#D1D5DB"; // slate-300 (default/-)
  const level = roastLevel.toLowerCase();
  if (level.includes("cinnamon")) return "#FCD34D"; // amber-300
  if (level.includes("light")) return "#FDBA74"; // orange-300
  if (level.includes("city")) return "#FB923C"; // orange-400
  if (level.includes("medium")) return "#F97316"; // orange-500
  if (level.includes("full city")) return "#EA580C"; // orange-600
  if (level.includes("dark")) return "#A16207"; // yellow-700 (darker, brownish)
  if (level.includes("vienna")) return "#78350F"; // yellow-800
  if (level.includes("french")) return "#451A03"; // yellow-950 (very dark brown)
  if (level.includes("italian")) return "#301d11"; // custom very dark
  if (level.includes("espresso")) return "#573A28"; // custom dark brown
  return "#9CA3AF"; // slate-400 (fallback for unknown)
};
</script>
