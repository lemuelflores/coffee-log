<template>
  <div data-card class="bg-white/90 rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm card-vibrant-hover">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0 flex-1">
        <h3 class="text-base sm:text-lg font-semibold text-ink truncate" :title="props.grinder.name">{{ props.grinder.name }}</h3>
        <p v-if="props.grinder.brand" class="text-xs text-ink-muted truncate mt-0.5">{{ props.grinder.brand }}</p>
      </div>
      <div class="shrink-0 flex items-center">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          aria-label="Grinder actions"
          class="p-button-text p-button-rounded p-button-sm text-ink-subtle hover:text-sky-700 hover:bg-sky-50 h-8 w-8"
          @click="toggleItemMenu"
        />
      </div>
    </div>
    <div class="mt-3 pt-3 border-t border-sky-100/90 grid grid-cols-2 gap-4 text-xs">
      <div>
        <p class="text-[11px] font-medium text-ink-subtle mb-0.5">Type</p>
        <p class="text-xs font-medium text-ink capitalize">{{ props.grinder.type || '-' }}</p>
      </div>
      <div>
        <p class="text-[11px] font-medium text-ink-subtle mb-0.5">Burr Type</p>
        <p class="text-xs font-medium text-ink capitalize">{{ props.grinder.burr || '-' }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Grinder } from "~/types/index";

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

