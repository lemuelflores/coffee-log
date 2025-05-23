<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1>Coffee Grinders</h1>
      <Button
        label="Add Grinder"
        icon="pi pi-plus"
        class="p-button-primary"
        @click="openDialog()"
      />
    </div>

    <div v-if="store.loading" class="text-center">
      <p>Loading grinders...</p>
    </div>

    <div v-else-if="store.grinders.length > 0" class="space-y-4">
      <GrinderListItem
        v-for="grinder in store.grinders"
        :key="grinder.id"
        :grinder="grinder"
        @edit="openDialog"
        @delete="confirmDelete"
      />
    </div>
    <div v-else class="text-center py-8">
      <p class="text-gray-500">No grinders saved yet.</p>
      <p class="text-sm text-gray-400 mt-1">Click "Add Grinder" to get started!</p>
    </div>

    <CrudDialog
      v-model:visible="showDialog"
      title="Grinder"
      :editing-item="editingGrinder"
      :loading="formLoading"
      @save="handleSave"
      @close="closeDialog"
    >
      <template #default="{ item, loading }">
        <GrinderForm
          ref="formRef"
          :initialGrinder="item || undefined"
          @submit="handleFormSubmit"
          @cancel="closeDialog"
          :loading="loading"
        />
      </template>
    </CrudDialog>
  </div>
</template>

<script setup lang="ts">
import type { Grinder } from "~/composables/useStorage";

const store = useGrinderStore();
const confirm = useConfirm();

const showDialog = ref(false);
const editingGrinder = ref<Grinder | null>(null);
const formRef = ref<{ handleSubmit: () => Promise<void> } | null>(null);
const formLoading = ref(false);

// Default grinder factory function
const createDefaultGrinder = (): Omit<Grinder, "id"> => ({
  name: "",
  brand: null,
  type: "",
  burr: "",
});

onMounted(async () => {
  await store.fetchAll();
});

function openDialog(grinder: Grinder | null = null) {
  editingGrinder.value = grinder ? { ...grinder } : createDefaultGrinder();
  showDialog.value = true;
}

function closeDialog() {
  showDialog.value = false;
  editingGrinder.value = null;
}

async function handleSave() {
  if (formRef.value) {
    await formRef.value.handleSubmit();
  }
}

async function handleFormSubmit(grinderData: Grinder) {
  formLoading.value = true;
  try {
    if (grinderData.id) {
      await store.updateGrinder(grinderData);
    } else {
      const { id, ...newGrinderData } = grinderData;
      await store.addGrinder(newGrinderData as Omit<Grinder, "id">);
    }
    closeDialog();
  } catch (error) {
    console.error("Failed to save grinder:", error);
  } finally {
    formLoading.value = false;
  }
}

function confirmDelete(grinder: Grinder) {
  if (typeof grinder.id !== "number") return;

  confirm.require({
    message: `Are you sure you want to delete "${grinder.name}"? This action cannot be undone.`,
    header: "Confirm Delete",
    icon: "pi pi-exclamation-triangle",
    acceptClass: "p-button-danger",
    accept: async () => {
      try {
        await store.deleteGrinder(grinder.id as number);
      } catch (error) {
        console.error("Failed to delete grinder:", error);
      }
    },
    reject: () => {},
  });
}
</script>
