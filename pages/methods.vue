<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1>Brewing Methods</h1>
      <Button
        label="Add Method"
        icon="pi pi-plus"
        class="p-button-primary"
        @click="openDialog()"
      />
    </div>

    <div v-if="store.loading" class="text-center">
      <p>Loading methods...</p>
    </div>

    <div v-else-if="store.brewMethods.length > 0" class="space-y-4">
      <BrewMethodListItem
        v-for="method in store.brewMethods"
        :key="method.id"
        :method="method"
        @edit="openDialog"
        @delete="confirmDelete"
      />
    </div>
    <div v-else class="text-center py-8">
      <p class="text-gray-500">No brewing methods saved yet.</p>
      <p class="text-sm text-gray-400 mt-1">Click "Add New Method" to get started!</p>
    </div>

    <CrudDialog
      v-model:visible="showDialog"
      title="Brewing Method"
      :editing-item="editingMethod"
      :loading="formLoading"
      @save="handleSave"
      @close="closeDialog"
    >
      <template #default="{ item, loading }">
        <BrewMethodForm
          ref="formRef"
          :methodToEdit="item || undefined"
          @saved="handleFormSubmit"
          @closed="closeDialog"
          :loading="loading"
        />
      </template>
    </CrudDialog>
  </div>
</template>

<script setup lang="ts">
import type { BrewMethod } from "~/composables/useStorage";

const store = useBrewMethodStore();
const confirm = useConfirm();

const showDialog = ref(false);
const editingMethod = ref<BrewMethod | null>(null);
const formRef = ref<{ handleSubmit: () => Promise<void> } | null>(null);
const formLoading = ref(false);

// Default brew method factory function
const createDefaultBrewMethod = (): Omit<BrewMethod, "id"> => ({
  name: "",
  description: null,
});

onMounted(async () => {
  await store.fetchAll();
});

function openDialog(method: BrewMethod | null = null) {
  editingMethod.value = method ? { ...method } : createDefaultBrewMethod();
  showDialog.value = true;
}

function closeDialog() {
  showDialog.value = false;
  editingMethod.value = null;
}

async function handleSave() {
  if (formRef.value) {
    await formRef.value.handleSubmit();
  }
}

async function handleFormSubmit(methodData: BrewMethod) {
  formLoading.value = true;
  try {
    if (methodData.id) {
      await store.updateBrewMethod(methodData);
    } else {
      const { id, ...newMethodData } = methodData;
      await store.addBrewMethod(newMethodData as Omit<BrewMethod, "id">);
    }
    closeDialog();
  } catch (error) {
    console.error("Failed to save method:", error);
  } finally {
    formLoading.value = false;
  }
}

function confirmDelete(method: BrewMethod) {
  if (typeof method.id !== "number") return;

  confirm.require({
    message: `Are you sure you want to delete "${method.name}"? This action cannot be undone.`,
    header: "Confirm Delete",
    icon: "pi pi-exclamation-triangle",
    acceptClass: "p-button-danger",
    accept: async () => {
      try {
        await store.deleteBrewMethod(method.id as number);
      } catch (error) {
        console.error("Failed to delete method:", error);
      }
    },
    reject: () => {},
  });
}
</script>

<style scoped>
.page-content {
  max-width: 800px;
  margin: 0 auto;
}
</style>
