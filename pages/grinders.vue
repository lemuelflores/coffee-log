<template>
  <div class="min-h-full">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl md:text-3xl font-display font-bold text-slate-900">
        Grinders
      </h1>
      <Button
        label="Add Grinder"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow text-sm"
        @click="openDialog()"
      />
    </div>

    <!-- Loading State -->
    <div v-if="store.loading" class="flex justify-center items-center py-12">
      <i class="pi pi-spin pi-spinner text-2xl text-azure-500 mr-2"></i>
      <span class="text-slate-600">Loading grinders...</span>
    </div>

    <!-- Empty State -->
    <div v-else-if="store.grinders.length === 0" class="glass-card rounded-2xl p-12 text-center">
      <div class="w-16 h-16 mx-auto mb-4 rounded-xl bg-azure-100 flex items-center justify-center">
        <i class="pi pi-cog text-3xl text-azure-500"></i>
      </div>
      <h2 class="text-xl font-semibold text-slate-900 mb-2">No Grinders Yet</h2>
      <p class="text-slate-600 mb-6">Add your coffee grinders to track your equipment.</p>
      <Button
        label="Add Your First Grinder"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow"
        @click="openDialog()"
      />
    </div>

    <!-- Grinder List -->
    <div v-else class="max-w-5xl mx-auto space-y-3">
      <GrinderListItem
        v-for="grinder in store.grinders"
        :key="grinder.id"
        :grinder="grinder"
        @edit="openDialog"
        @delete="confirmDelete"
      />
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

onMounted(async () => {
  await store.fetchAll();
});

function openDialog(grinder: Grinder | null = null) {
  editingGrinder.value = grinder ? { ...grinder } : null;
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
