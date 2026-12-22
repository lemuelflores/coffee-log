<template>
  <MyCard class="card-vibrant-hover flex flex-col justify-between">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0 flex-1">
        <h3 class="text-base font-semibold text-ink truncate">{{ props.method.name }}</h3>
        <p v-if="props.method.description" class="text-xs text-ink-muted mt-1 leading-relaxed">{{ props.method.description }}</p>
      </div>
      <div class="shrink-0 flex items-center">
        <Menu ref="itemMenu" :model="menuItems" :popup="true" />
        <Button
          icon="pi pi-ellipsis-v"
          aria-label="Method actions"
          class="p-button-text p-button-rounded p-button-sm text-ink-subtle hover:text-sky-700 hover:bg-sky-50 h-8 w-8"
          @click="toggleItemMenu"
        />
      </div>
    </div>
  </MyCard>
</template>

<script setup lang="ts">
import type { BrewMethod } from "~/types/index";

const props = defineProps<{
  method: BrewMethod;
}>();

const emit = defineEmits(["edit", "delete"]);

const itemMenu = ref<{ toggle: (event: Event) => void } | null>(null);

const menuItems = computed(() => [
  {
    label: "Edit",
    icon: "pi pi-pencil",
    command: () => emit("edit", props.method),
  },
  {
    label: "Delete",
    icon: "pi pi-trash",
    command: () => emit("delete", props.method),
  },
]);

function toggleItemMenu(event: Event) {
  if (itemMenu.value) {
    itemMenu.value.toggle(event);
  }
}
</script>
