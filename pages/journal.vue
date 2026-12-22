<template>
  <div class="min-h-full">
    <!-- Header -->
    <div class="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div class="min-w-0 flex-1 basis-48">
        <h1 class="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#241b29] leading-tight">
          Journal
        </h1>
        <p class="text-sm text-[#6c5e75] mt-0.5 tabular-nums">
          <template v-if="brews.length > 0">
            {{ brews.length }} {{ brews.length === 1 ? "brew" : "brews" }} logged
          </template>
          <template v-else>Your coffee recipes, tasting notes, and brew specs.</template>
        </p>
      </div>
      <Button
        label="New Brew"
        icon="pi pi-plus"
        class="p-button-primary shrink-0 whitespace-nowrap"
        @click="openDialog()"
      />
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="bg-white/90 rounded-2xl border border-slate-200/80 p-8 text-center shadow-sm">
      <i class="pi pi-spin pi-spinner text-xl text-sky-600 mb-2" aria-hidden="true"></i>
      <p class="text-sm text-[#5b4e63]">Loading brews...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="brews.length === 0" class="bg-white/90 rounded-2xl border border-slate-200/80 px-6 py-8 text-center shadow-sm">
      <div class="w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800" aria-hidden="true">
        <i class="pi pi-book text-base"></i>
      </div>
      <h2 class="text-sm font-semibold text-[#241b29]">No Brews Recorded Yet</h2>
      <p class="text-sm text-[#6c5e75] mt-1 mb-4 max-w-xs mx-auto">Start recording your coffee brewing experiences.</p>
      <Button
        label="Record Your First Brew"
        icon="pi pi-plus"
        class="p-button-primary"
        @click="openDialog()"
      />
    </div>

    <!-- Brew List -->
    <div v-else class="space-y-3">
      <div v-for="brew in brews" :key="`journal-${brew.id}`">
        <JournalEntryCard
          :brew="brew"
          @edit="openDialog"
          @delete="confirmDelete"
        />
      </div>
    </div>

    <CrudDialog
      v-model:visible="showDialog"
      title="Brew"
      :editing-item="editingBrew"
      :loading="formLoading"
      @save="handleSave"
      @close="closeDialog"
    >
      <template #default="{ item, loading }">
        <BrewForm
          ref="formRef"
          :initial-brew="item || undefined"
          :loading="loading"
          @submit="handleFormSubmit"
          @cancel="closeDialog"
        />
      </template>
    </CrudDialog>
  </div>
</template>

<script lang="ts" setup>
import type { Brew } from "~/composables/useStorage";

const beanStore = useBeanStore();
const grinderStore = useGrinderStore();
const brewMethodStore = useBrewMethodStore();
const brewStore = useBrewStore();
const confirm = useConfirm();

const loading = ref(false);
const formLoading = ref(false);
const showDialog = ref(false);
const editingBrew = ref<Brew | null>(null);
const formRef = ref<{ handleSubmit: () => Promise<void> } | null>(null);

const brews = computed(() => {
  return [...brewStore.brews].sort((a, b) => {
    const dateA = new Date(a.date).getTime() || 0;
    const dateB = new Date(b.date).getTime() || 0;
    return dateB - dateA;
  });
});

function openDialog(brew: Brew | null = null) {
  if (brew?.id) {
    editingBrew.value = { ...brew };
    if (editingBrew.value) {
      const parsedDate = new Date(editingBrew.value.date);
      if (!isNaN(parsedDate.getTime())) {
        editingBrew.value.date = parsedDate;
      }
    }
  } else {
    editingBrew.value = null;
  }
  showDialog.value = true;
}

function closeDialog() {
  showDialog.value = false;
  editingBrew.value = null;
}

async function handleSave() {
  if (formRef.value) {
    await formRef.value.handleSubmit();
  }
}

async function handleFormSubmit(brew: Brew) {
  formLoading.value = true;
  try {
    if (brew.id) {
      await brewStore.updateBrew(brew);
    } else {
      await brewStore.addBrew(brew);
    }
    closeDialog();
  } catch (error) {
    console.error("Failed to save brew:", error);
  } finally {
    formLoading.value = false;
  }
}

function confirmDelete(brew: Brew) {
  if (typeof brew.id !== "number") return;

  confirm.require({
    message:
      "Are you sure you want to delete this brew record? This action cannot be undone.",
    header: "Confirm Delete",
    icon: "pi pi-exclamation-triangle",
    acceptClass: "p-button-danger",
    accept: async () => {
      try {
        await brewStore.deleteBrew(brew.id as number);
      } catch (error) {
        console.error("Failed to delete brew:", error);
      }
    },
    reject: () => {},
  });
}
</script>
