<template>
  <div class="min-h-full">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl md:text-3xl font-display font-bold text-slate-900">
        Brew Methods
      </h1>
      <Button
        label="Add Method"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow text-sm"
        @click="openDialog()"
      />
    </div>

    <!-- Loading State -->
    <div v-if="store.loading" class="flex justify-center items-center py-12">
      <i class="pi pi-spin pi-spinner text-2xl text-azure-500 mr-2"></i>
      <span class="text-slate-600">Loading methods...</span>
    </div>

    <!-- Empty State -->
    <div v-else-if="store.brewMethods.length === 0" class="glass-card rounded-2xl p-12 text-center">
      <div class="w-16 h-16 mx-auto mb-4 rounded-xl bg-azure-100 flex items-center justify-center">
        <i class="pi pi-filter text-3xl text-azure-500"></i>
      </div>
      <h2 class="text-xl font-semibold text-slate-900 mb-2">No Brew Methods Yet</h2>
      <p class="text-slate-600 mb-6">Add your brewing methods to track different techniques.</p>
      <Button
        label="Add Your First Method"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow"
        @click="openDialog()"
      />
    </div>

    <!-- Method List -->
    <div v-else class="space-y-4">
      <BrewMethodListItem
        v-for="method in store.brewMethods"
        :key="method.id"
        :method="method"
        @edit="openDialog"
        @delete="confirmDelete"
      />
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

onMounted(async () => {
  await store.fetchAll();
});

function openDialog(method: BrewMethod | null = null) {
  editingMethod.value = method ? { ...method } : null;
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
