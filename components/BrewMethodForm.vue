<template>
  <div class="space-y-4">
    <FormField>
      <FloatLabel variant="on">
        <InputText
          id="name"
          v-model="method.name"
          class="w-full"
          :class="{ 'p-invalid': v$.name.$error }"
        />
        <label for="name">Method Name</label>
      </FloatLabel>
      <Message v-if="v$.name.$error" severity="error" size="small" variant="simple">
        {{ v$.name.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <Textarea
          id="description"
          v-model="method.description"
          rows="4"
          class="w-full"
          autoResize
        />
        <label for="description">Description</label>
      </FloatLabel>
    </FormField>
  </div>
</template>

<script setup lang="ts">
import { useVuelidate } from "@vuelidate/core";
import { required } from "@vuelidate/validators";
import type { FormValues } from "~/types";
import type { BrewMethod } from "~/types/index";

type BrewMethodFields = Pick<
  FormValues<BrewMethod>,
  "id" | "name" | "description"
>;

interface Props {
  methodToEdit?: BrewMethodFields | null;
}

const props = withDefaults(defineProps<Props>(), {
  methodToEdit: null,
});

const emit = defineEmits(["saved", "closed"]);

const method = reactive<BrewMethodFields>({
  id: null,
  name: "",
  description: null,
});

const rules = {
  name: { required },
};

const v$ = useVuelidate(rules, method);

const setupForm = (data: BrewMethodFields | null) => {
  if (data) {
    method.id = data.id;
    method.name = data.name || "";
    method.description = data.description;
  } else {
    method.id = null;
    method.name = "";
    method.description = null;
  }
};

watch(
  () => props.methodToEdit,
  (newVal) => {
    setupForm(newVal);
    v$.value.$reset();
  },
  { immediate: true, deep: true },
);

onMounted(() => {
  setupForm(props.methodToEdit);
});

async function handleSubmit() {
  const isValid = await v$.value.$validate();
  if (isValid) {
    emit("saved", { ...method });
  }
}

defineExpose({ handleSubmit });
</script>
