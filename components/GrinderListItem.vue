<template>
  <MyCard>
    <!-- Top Row: Name and Actions -->
    <div class="flex justify-between items-start">
      <div class="flex-grow">
        <div class="flex items-center gap-2">
          <h4 class="inline text-lg font-semibold text-surface-900 dark:text-surface-800">{{ props.grinder.name }}</h4>
          <p v-if="props.grinder.brand" class="inline text-xs text-surface-700 dark:text-surface-500">{{ props.grinder.brand }}</p>
        </div>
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

    <!-- Details Section -->
    <div class="space-y-1 text-xs text-surface-600 dark:text-surface-400">
      <p v-if="props.grinder.type"><span class="font-medium">Type:</span> {{ props.grinder.type }}</p>
      <p v-if="props.grinder.burr"><span class="font-medium">Burr:</span> {{ props.grinder.burr }}</p>
    </div>
  </MyCard>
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

<style scoped>
/* Add any specific styles if MyCard or btn classes are not sufficient */
</style>
