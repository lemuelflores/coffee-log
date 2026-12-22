<template>
  <div class="min-h-full">
    <div class="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div class="min-w-0 flex-1 basis-48">
        <h1 class="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-ink leading-tight">Beans</h1>
        <p class="text-sm text-ink-subtle mt-0.5 tabular-nums">
          <template v-if="beans.length">{{ beans.length }} {{ beans.length === 1 ? "bean" : "beans" }} tracked</template>
          <template v-else>Origins, roasters, and tasting notes.</template>
        </p>
      </div>
      <Button label="Add Bean" icon="pi pi-plus" class="p-button-primary shrink-0 whitespace-nowrap" @click="openDialog()" />
    </div>

    <div v-if="loading" class="bg-white/90 rounded-2xl border border-slate-200/80 p-8 text-center shadow-sm">
      <i class="pi pi-spin pi-spinner text-xl text-sky-600 mb-2" aria-hidden="true"></i>
      <p class="text-sm text-ink-muted">Loading beans...</p>
    </div>

    <div v-else-if="beans.length === 0" class="bg-white/90 rounded-2xl border border-slate-200/80 px-6 py-8 text-center shadow-sm">
      <div class="w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800" aria-hidden="true">
        <i class="pi pi-box text-base"></i>
      </div>
      <h2 class="text-sm font-semibold text-ink">No Coffee Beans Yet</h2>
      <p class="text-sm text-ink-subtle mt-1 mb-4 max-w-xs mx-auto">Start tracking your coffee beans to build your collection.</p>
      <Button label="Add Your First Bean" icon="pi pi-plus" class="p-button-primary" @click="openDialog()" />
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
import type { Bean } from "~/types/index";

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
      rating: bean.rating ?? null,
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
        rating: bean.rating ?? null,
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
  const id = bean.id;
  if (!id) return;

  confirm.require({
    message: `Are you sure you want to delete "${bean.name}"? This action cannot be undone.`,
    header: "Confirm Delete",
    icon: "pi pi-exclamation-triangle",
    acceptClass: "p-button-danger",
    accept: async () => {
      try {
        await beanStore.deleteBean(id);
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
