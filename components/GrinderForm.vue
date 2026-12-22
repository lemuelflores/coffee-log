<template>
  <div class="space-y-4">
    <FormField>
      <FloatLabel variant="on">
        <InputText
          id="name"
          v-model="grinder.name"
          class="w-full"
          :class="{ 'p-invalid': v$.name.$error }"
        />
        <label for="name">Grinder Name</label>
      </FloatLabel>
      <Message v-if="v$.name.$error" severity="error" size="small" variant="simple">
        {{ v$.name.$errors[0].$message }}
      </Message>
    </FormField>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField>
        <FloatLabel variant="on">
          <InputText
            id="brand"
            v-model="grinder.brand"
            class="w-full"
            :class="{ 'p-invalid': v$.brand.$error }"
          />
          <label for="brand">Brand</label>
        </FloatLabel>
        <Message v-if="v$.brand.$error" severity="error" size="small" variant="simple">
          {{ v$.brand.$errors[0].$message }}
        </Message>
      </FormField>

      <FormField>
        <FloatLabel variant="on">
          <Select
            id="type"
            v-model="grinder.type"
            :options="grinderTypes"
            optionLabel="name"
            optionValue="value"
            class="w-full"
            :class="{ 'p-invalid': v$.type.$error }"
          />
          <label for="type">Type</label>
        </FloatLabel>
        <Message v-if="v$.type.$error" severity="error" size="small" variant="simple">
          {{ v$.type.$errors[0].$message }}
        </Message>
      </FormField>
    </div>

    <FormField>
      <FloatLabel variant="on">
        <Select
          id="burr"
          v-model="grinder.burr"
          :options="burrTypes"
          optionLabel="name"
          optionValue="value"
          class="w-full"
          :class="{ 'p-invalid': v$.burr.$error }"
        />
        <label for="burr">Burr Type</label>
      </FloatLabel>
      <Message v-if="v$.burr.$error" severity="error" size="small" variant="simple">
        {{ v$.burr.$errors[0].$message }}
      </Message>
    </FormField>
  </div>
</template>

<script setup lang="ts">
import { useVuelidate } from "@vuelidate/core";
import { minLength, required } from "@vuelidate/validators";
import type { FormValues } from "~/types";
import type { Grinder } from "~/types/index";

type GrinderFields = Pick<
  FormValues<Grinder>,
  "id" | "name" | "brand" | "type" | "burr"
>;

interface Props {
  initialGrinder?: GrinderFields;
}

const props = withDefaults(defineProps<Props>(), {
  initialGrinder: () => ({
    id: null,
    name: "",
    brand: "",
    type: "",
    burr: null,
  }),
});

const emit = defineEmits(["submit", "cancel"]);

const grinder = reactive<GrinderFields>({
  id: props.initialGrinder?.id ?? null,
  name: props.initialGrinder?.name || "",
  brand: props.initialGrinder?.brand || "",
  type: props.initialGrinder?.type || "",
  burr: props.initialGrinder?.burr ?? null,
});

watch(
  () => props.initialGrinder,
  (newVal) => {
    if (newVal) {
      grinder.id = newVal.id;
      grinder.name = newVal.name || "";
      grinder.brand = newVal.brand || "";
      grinder.type = newVal.type || "";
      grinder.burr = newVal.burr ?? null;
      v$.value.$reset();
    }
  },
  { deep: true },
);

const rules = computed(() => {
  return {
    name: { required, minLength: minLength(2) },
    brand: {},
    type: { required },
    burr: { required },
  };
});

const v$ = useVuelidate(rules, grinder);

const grinderTypes = [
  { name: "Automatic", value: "automatic" },
  { name: "Hand Grinder", value: "hand grinder" },
];

const burrTypes = [
  { name: "Conical", value: "conical" },
  { name: "Flat", value: "flat" },
  { name: "Blade", value: "blade" },
  { name: "Other", value: "other" },
];

async function handleSubmit() {
  const isValid = await v$.value.$validate();

  if (isValid) {
    emit("submit", { ...grinder });
  }
}

defineExpose({
  handleSubmit,
});
</script>
