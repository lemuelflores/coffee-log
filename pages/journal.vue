<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1>Brew Journal</h1>
      <Button
        label="New Brew"
        icon="pi pi-plus"
        class="p-button-primary"
        @click="openDialog()"
      />
    </div>

    <div v-if="loading" class="flex justify-center items-center py-8">
      <i class="pi pi-spin pi-spinner text-2xl text-coffee-600 mr-2"></i>
      <span>Loading brews...</span>
    </div>

    <EmptyState
      v-else-if="brews.length === 0"
      icon="☕"
      title="No Brews Recorded Yet"
      description="Start recording your coffee brewing experiences."
      :action="{
        label: 'Record Your First Brew',
        icon: 'pi pi-plus',
        onClick: () => openDialog()
      }"
    />

    <div v-else class="space-y-4">
      <div v-for="brew in brews" :key="`journal-${brew.id}`" class="journal-entry-item">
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

// Default brew factory function
const createDefaultBrew = (): Omit<Brew, "id"> => ({
  date: new Date(),
  beanId: 0, // Will be set by user
  methodId: 0, // Will be set by user
  dose: 0, // Will be set by user
  yield: 0, // Will be set by user
  time: 0, // Will be set by user
  grinderId: undefined,
  grindSetting: "",
  temperature: undefined,
  bloomTime: undefined,
  notes: "",
  rating: undefined,
});

const brews = computed(() => {
  return [...brewStore.brews].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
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
      editingBrew.value.date = new Date(editingBrew.value.date);
    }
  } else {
    editingBrew.value = createDefaultBrew();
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
