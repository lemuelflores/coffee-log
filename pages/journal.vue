<template>
  <div class="min-h-full">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl md:text-3xl font-display font-bold text-slate-900">
        Journal
      </h1>
      <Button
        label="New Brew"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow text-sm"
        @click="openDialog()"
      />
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-12">
      <i class="pi pi-spin pi-spinner text-2xl text-azure-500 mr-2"></i>
      <span class="text-slate-600">Loading brews...</span>
    </div>

    <!-- Empty State -->
    <div v-else-if="brews.length === 0" class="glass-card rounded-2xl p-12 text-center">
      <div class="w-16 h-16 mx-auto mb-4 rounded-xl bg-azure-100 flex items-center justify-center">
        <i class="pi pi-star text-3xl text-azure-500"></i>
      </div>
      <h2 class="text-xl font-semibold text-slate-900 mb-2">No Brews Recorded Yet</h2>
      <p class="text-slate-600 mb-6">Start recording your coffee brewing experiences.</p>
      <Button
        label="Record Your First Brew"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow"
        @click="openDialog()"
      />
    </div>

    <!-- Brew List -->
    <div v-else class="space-y-4">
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

onMounted(async () => {
  loading.value = true;
  try {
    await Promise.all([
      beanStore.fetchAll(),
      grinderStore.fetchAll(),
      brewMethodStore.fetchAll(),
      brewStore.fetchAll(),
    ]);
  } finally {
    loading.value = false;
  }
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
