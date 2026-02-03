<template>
  <div class="glass-card rounded-xl">
    <!-- Mobile: Stacked Layout -->
    <div class="flex flex-col gap-2 p-4 md:p-6 md:hidden">
      <div class="flex items-center justify-between">
        <div class="flex-1 min-w-0">
          <p v-if="props.grinder.brand" class="text-xs text-slate-500 truncate">{{ props.grinder.brand }}</p>
          <h4 class="text-sm font-semibold text-slate-900 truncate" :title="props.grinder.name">{{ props.grinder.name }}</h4>
        </div>
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-slate-500 hover:text-azure-600 hover:bg-surface-100 h-8 w-8"
          @click="toggleItemMenu"
        />
      </div>
      <div class="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p class="text-xs text-slate-500">Type</p>
          <p class="text-slate-700 truncate">{{ props.grinder.type || '-' }}</p>
        </div>
        <div>
          <p class="text-xs text-slate-500">Burr Type</p>
          <p class="text-slate-700 truncate">{{ props.grinder.burr || '-' }}</p>
        </div>
      </div>
    </div>

    <!-- Desktop: Table Row Layout -->
    <div class="hidden md:flex items-center gap-4 p-4 md:p-6">
      <!-- Name -->
      <div class="flex-1 min-w-0">
        <p class="text-xs text-slate-500">Name</p>
        <h4 class="text-sm font-semibold text-slate-900 truncate" :title="props.grinder.name">{{ props.grinder.name }}</h4>
      </div>

      <!-- Brand -->
      <div class="w-32 min-w-0">
        <p class="text-xs text-slate-500">Brand</p>
        <p class="text-sm text-slate-700 truncate" :title="props.grinder.brand">{{ props.grinder.brand || '-' }}</p>
      </div>

      <!-- Details -->
      <div class="hidden md:flex items-center gap-6 text-sm">
        <div class="w-32">
          <p class="text-xs text-slate-500">Type</p>
          <p class="text-slate-700 truncate">{{ props.grinder.type || '-' }}</p>
        </div>
        <div class="w-32">
          <p class="text-xs text-slate-500">Burr Type</p>
          <p class="text-slate-700 truncate">{{ props.grinder.burr || '-' }}</p>
        </div>
      </div>

      <!-- Right: Actions -->
      <div class="flex items-center flex-shrink-0">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          class="p-button-text p-button-rounded p-button-sm text-slate-500 hover:text-azure-600 hover:bg-surface-100 h-8 w-8"
          @click="toggleItemMenu"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  grinder: Grinder;
}>();

const emit = defineEmits(["edit", "delete"]);

const itemMenu = ref<{ toggle: (event: Event) => void } | null>(null);

const menuItems = computed(() => [
  {
    label: "Edit",
    icon: "pi pi-pencil",
    command: () => emit("edit", props.grinder),
  },
  {
    label: "Delete",
    icon: "pi pi-trash",
    command: () => emit("delete", props.grinder),
  },
]);

function toggleItemMenu(event: Event) {
  if (itemMenu.value) {
    itemMenu.value.toggle(event);
  }
}
</script>

