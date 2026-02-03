<template>
  <div class="min-h-full">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl md:text-3xl font-display font-bold text-slate-900">
        Beans
      </h1>
      <Button
        label="Add Bean"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow text-sm"
        @click="openDialog()"
      />
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center py-12">
      <i class="pi pi-spin pi-spinner text-2xl text-azure-500 mr-2"></i>
      <span class="text-slate-600">Loading beans...</span>
    </div>

    <!-- Empty State -->
    <div v-else-if="beans.length === 0" class="glass-card rounded-2xl p-12 text-center">
      <div class="w-16 h-16 mx-auto mb-4 rounded-xl bg-azure-100 flex items-center justify-center">
        <i class="pi pi-box text-3xl text-azure-500"></i>
      </div>
      <h2 class="text-xl font-semibold text-slate-900 mb-2">No Coffee Beans Yet</h2>
      <p class="text-slate-600 mb-6">Start tracking your coffee beans to build your collection.</p>
      <Button
        label="Add Your First Bean"
        icon="pi pi-plus"
        class="p-button-primary shadow-glow"
        @click="openDialog()"
      />
    </div>

    <!-- Bean List -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <BeanListItem
        v-for="bean in beans"
        :key="bean.id"
        :bean="bean"
        @edit-bean="openDialog"
        @delete-bean="confirmDelete"
        @view-brews="openBrewsDialog"
      />
    </div>

    <CrudDialog
      v-model:visible="showDialog"
      title="Bean"
      :editing-item="editingBean"
      :loading="formLoading"
      @save="handleSave"
      @close="closeDialog"
    >
      <template #default="{ item, loading }">
        <BeanForm
          ref="formRef"
          :initial-bean="item || undefined"
          :loading="loading"
          @submit="handleFormSubmit"
          @cancel="closeDialog"
        />
      </template>
    </CrudDialog>

    <BeanBrewsDialog
      v-model:visible="showBrewsDialog"
      :bean="selectedBean"
    />
  </div>
</template>

<script lang="ts" setup>
import type { Bean } from "~/composables/useStorage";

const beanStore = useBeanStore();
const confirm = useConfirm();

const loading = ref(false);
const formLoading = ref(false);
const showDialog = ref(false);
const showBrewsDialog = ref(false);
const editingBean = ref<Bean | null>(null);
const selectedBean = ref<Bean | null>(null);
const formRef = ref<{ handleSubmit: () => Promise<void> } | null>(null);

const beans = computed(() => beanStore.beans);

onMounted(async () => {
  loading.value = true;
  await beanStore.fetchAll();
  loading.value = false;
});

function openDialog(bean: Bean | null = null) {
  if (bean?.id) {
    // Manually copy properties to avoid RxDB internal properties like deleted$
    editingBean.value = {
      id: bean.id,
      name: bean.name,
      roaster: bean.roaster,
      origin: bean.origin,
      process: bean.process,
      roastDate: bean.roastDate ? new Date(bean.roastDate) : null,
      roastLevel: bean.roastLevel,
      flavor: bean.flavor,
      notes: bean.notes,
      updatedAt: bean.updatedAt,
      _deleted: bean._deleted,
    };
  } else {
    editingBean.value = null;
  }
  showDialog.value = true;
}

function closeDialog() {
  showDialog.value = false;
  editingBean.value = null;
}

async function handleSave() {
  if (formRef.value) {
    await formRef.value.handleSubmit();
  }
}

async function handleFormSubmit(bean: Bean) {
  formLoading.value = true;
  try {
    if (bean.id) {
      await beanStore.updateBean(bean);
    } else {
      // Clean the object to ensure no RxDB internal properties or ID are passed
      const newBeanData = {
        name: bean.name,
        roaster: bean.roaster,
        origin: bean.origin,
        process: bean.process,
        roastDate: bean.roastDate,
        roastLevel: bean.roastLevel,
        flavor: bean.flavor,
        notes: bean.notes,
      };
      await beanStore.addBean(newBeanData);
    }
    closeDialog();
  } catch (error) {
    console.error("Failed to save bean:", error);
  } finally {
    formLoading.value = false;
  }
}

function confirmDelete(bean: Bean) {
  if (typeof bean.id !== "number") return;

  confirm.require({
    message: `Are you sure you want to delete "${bean.name}"? This action cannot be undone.`,
    header: "Confirm Delete",
    icon: "pi pi-exclamation-triangle",
    acceptClass: "p-button-danger",
    accept: async () => {
      try {
        await beanStore.deleteBean(bean.id as number);
      } catch (error) {
        console.error("Failed to delete bean:", error);
      }
    },
    reject: () => {},
  });
}

function openBrewsDialog(bean: Bean) {
  selectedBean.value = bean;
  showBrewsDialog.value = true;
}
</script>
