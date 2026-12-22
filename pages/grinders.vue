<template>
  <div class="min-h-full">
    <!-- Header -->
    <div class="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div class="min-w-0 flex-1 basis-48">
        <h1 class="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#241b29] leading-tight">
          Grinders
        </h1>
        <p class="text-sm text-[#6c5e75] mt-0.5 tabular-nums">
          <template v-if="store.grinders.length">
            {{ store.grinders.length }} {{ store.grinders.length === 1 ? "grinder" : "grinders" }} configured
          </template>
          <template v-else>Track your grinders and burr setups.</template>
        </p>
      </div>
      <Button
        label="Add Grinder"
        icon="pi pi-plus"
        class="p-button-primary shrink-0 whitespace-nowrap"
        @click="openDialog()"
      />
    </div>

    <!-- Loading State -->
    <div v-if="store.loading" class="bg-white/90 rounded-2xl border border-slate-200/80 p-8 text-center shadow-sm">
      <i class="pi pi-spin pi-spinner text-xl text-sky-600 mb-2" aria-hidden="true"></i>
      <p class="text-sm text-[#5b4e63]">Loading grinders...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="store.grinders.length === 0" class="bg-white/90 rounded-2xl border border-slate-200/80 px-6 py-8 text-center shadow-sm">
      <div class="w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800" aria-hidden="true">
        <i class="pi pi-cog text-base"></i>
      </div>
      <h2 class="text-sm font-semibold text-[#241b29]">No Grinders Yet</h2>
      <p class="text-sm text-[#6c5e75] mt-1 mb-4 max-w-xs mx-auto">Add your coffee grinders to track your equipment.</p>
      <Button
        label="Add Your First Grinder"
        icon="pi pi-plus"
        class="p-button-primary"
        @click="openDialog()"
      />
    </div>

    <!-- Grinder List -->
    <div v-else class="space-y-3">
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
