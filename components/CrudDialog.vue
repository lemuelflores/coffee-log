<template>
  <Dialog
    v-model:visible="visible"
    :style="{ width: '28rem', maxWidth: '90vw' }"
    :header="dialogTitle"
    modal
    dismissableMask
    class="p-fluid"
    @hide="$emit('close')"
  >
    <slot :item="editingItem" :loading="loading" />

    <template #footer>
      <div class="flex justify-end gap-2">
        <Button
          type="button"
          label="Cancel"
          severity="secondary"
          @click="$emit('close')"
        />
        <Button
          type="button"
          label="Save"
          class="p-button-primary"
          :loading="loading"
          @click="$emit('save', editingItem)"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts" generic="T extends { id?: number }">
interface Props {
  title: string;
  editingItem: T | null;
  loading?: boolean;
}

interface Emits {
  (e: "save", item: T | null): void;
  (e: "close"): void;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});

defineEmits<Emits>();

const visible = defineModel<boolean>("visible", { required: true });

const dialogTitle = computed(() => {
  const isEditing = props.editingItem?.id != null;
  return isEditing ? `Edit ${props.title}` : `Add New ${props.title}`;
});
</script>
