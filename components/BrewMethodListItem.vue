<template>
  <MyCard>
    <!-- Top Row: Name and Actions -->
    <div class="flex justify-between items-start mb-2">
      <div class="flex-grow">
        <h4 class="text-lg font-semibold text-surface-900 dark:text-surface-800">{{ props.method.name }}</h4>
        <p v-if="props.method.description" class="text-sm text-surface-600 dark:text-surface-400">{{ props.method.description }}</p>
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
  </MyCard>
</template>

<script setup lang="ts">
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
