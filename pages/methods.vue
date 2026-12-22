<template>
  <div class="min-h-full">
    <!-- Header -->
    <div class="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div class="min-w-0 flex-1 basis-48">
        <h1 class="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#241b29] leading-tight">
          Brew Methods
        </h1>
        <p class="text-sm text-[#6c5e75] mt-0.5 tabular-nums">
          <template v-if="store.brewMethods.length">
            {{ store.brewMethods.length }} {{ store.brewMethods.length === 1 ? "method" : "methods" }} available
          </template>
          <template v-else>Add your brewing methods to track different techniques.</template>
        </p>
      </div>
      <Button
        label="Add Method"
        icon="pi pi-plus"
        class="p-button-primary shrink-0 whitespace-nowrap"
        @click="openDialog()"
      />
    </div>

    <!-- Loading State -->
    <div v-if="store.loading" class="bg-white/90 rounded-2xl border border-slate-200/80 p-8 text-center shadow-sm">
      <i class="pi pi-spin pi-spinner text-xl text-sky-600 mb-2" aria-hidden="true"></i>
      <p class="text-sm text-[#5b4e63]">Loading methods...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="store.brewMethods.length === 0" class="bg-white/90 rounded-2xl border border-slate-200/80 px-6 py-8 text-center shadow-sm">
      <div class="w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800" aria-hidden="true">
        <i class="pi pi-filter text-base"></i>
      </div>
      <h2 class="text-sm font-semibold text-[#241b29]">No Brew Methods Yet</h2>
      <p class="text-sm text-[#6c5e75] mt-1 mb-4 max-w-xs mx-auto">Add your brewing methods to track different techniques.</p>
      <Button
        label="Add Your First Method"
        icon="pi pi-plus"
        class="p-button-primary"
        @click="openDialog()"
      />
    </div>

    <!-- Method List -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
