<template>
  <div class="space-y-4">
    <FormField>
      <FloatLabel variant="on">
        <InputText
          id="name"
          v-model="bean.name"
          class="w-full"
          :class="{ 'p-invalid': v$.name.$error }"
          aria-describedby="name-help"
        />
        <label for="name">Bean Name</label>
      </FloatLabel>
      <Message v-if="v$.name.$error" severity="error" size="small" variant="simple">
        {{ v$.name.$errors[0].$message }}
      </Message>
    </FormField>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField>
        <FloatLabel variant="on">
          <InputText
            id="roaster"
            v-model="bean.roaster"
            class="w-full"
          />
          <label for="roaster">Roaster (optional)</label>
        </FloatLabel>
      </FormField>

      <FormField>
        <FloatLabel variant="on">
          <InputText
            id="origin"
            v-model="bean.origin"
            class="w-full"
          />
          <label for="origin">Origin (optional)</label>
        </FloatLabel>
      </FormField>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField>
        <FloatLabel variant="on">
          <Select
            id="process"
            v-model="bean.process"
            :options="processOptions"
            optionLabel="name"
            optionValue="value"
            class="w-full"
          />
          <label for="process">Process (optional)</label>
        </FloatLabel>
      </FormField>

      <FormField>
        <FloatLabel variant="on">
          <Select
            id="roastLevel"
            v-model="bean.roastLevel"
            :options="roastLevelOptions"
            optionLabel="name"
            optionValue="value"
            class="w-full"
          />
          <label for="roastLevel">Roast Level (optional)</label>
        </FloatLabel>
      </FormField>
    </div>

    <FormField>
      <FloatLabel variant="on">
        <DatePicker
          input-id="roastDate"
          v-model="roastDateValue"
          dateFormat="dd/mm/yy"
          class="w-full"
          :maxDate="new Date()"
          showIcon
        />
        <label for="roastDate">Roast Date (optional)</label>
      </FloatLabel>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <InputText
          id="flavor"
          v-model="bean.flavor"
          class="w-full"
        />
        <label for="flavor">Flavor Notes (optional)</label>
      </FloatLabel>
    </FormField>

    <FormField>
      <label class="block text-xs font-medium text-ink-muted mb-1.5">Rating (optional)</label>
      <Rating v-model="ratingValue" />
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <Textarea
          id="notes"
          v-model="bean.notes"
          rows="4"
          class="w-full"
          autoResize
        />
        <label for="notes">Additional Notes (optional)</label>
      </FloatLabel>
    </FormField>
  </div>
</template>

<script setup lang="ts">
import { useVuelidate } from "@vuelidate/core";
import { minLength, required } from "@vuelidate/validators";
import type { FormValues } from "~/types";
import type { Bean } from "~/types/index";

interface Props {
  initialBean?: FormValues<Bean>;
}

const props = withDefaults(defineProps<Props>(), {
  initialBean: () => ({
    id: null,
    name: "",
    roaster: "",
    origin: "",
    process: "",
    roastDate: null,
    roastLevel: "",
    flavor: "",
    notes: "",
    rating: null,
    updatedAt: null,
    _deleted: null,
  }),
});

const emit = defineEmits(["submit", "cancel"]);

const bean = reactive(beanFields(props.initialBean));

function beanFields(newVal: FormValues<Bean>): FormValues<Bean> {
  return {
    id: newVal.id,
    name: newVal.name,
    roaster: newVal.roaster,
    origin: newVal.origin,
    process: newVal.process,
    roastDate: newVal.roastDate,
    roastLevel: newVal.roastLevel,
    flavor: newVal.flavor,
    notes: newVal.notes,
    rating: newVal.rating,
    updatedAt: newVal.updatedAt,
    _deleted: newVal._deleted,
  };
}

function assignBean(newVal: FormValues<Bean>) {
  Object.assign(bean, beanFields(newVal));
}

const roastDateValue = computed({
  get: () => {
    if (!bean.roastDate) return null;
    const date = new Date(bean.roastDate);
    return Number.isNaN(date.getTime()) ? null : date;
  },
  set: (value: Date | null) => {
    bean.roastDate =
      value instanceof Date && !Number.isNaN(value.getTime())
        ? value.toISOString()
        : null;
  },
});

// Handle rating separately since PrimeVue Rating doesn't accept null
const ratingValue = computed({
  get: () => bean.rating || undefined,
  set: (value) => {
    bean.rating = value || null;
  },
});

watch(
  () => props.initialBean,
  (newVal) => {
    assignBean(newVal);
    v$.value.$reset();
  },
  { deep: true },
);

const rules = computed(() => {
  return {
    name: { required, minLength: minLength(2) },
  };
});

const v$ = useVuelidate(rules, bean);

const processOptions = [
  { name: "Washed", value: "Washed" },
  { name: "Natural", value: "Natural" },
  { name: "Honey", value: "Honey" },
  { name: "Anaerobic", value: "Anaerobic" },
  { name: "Wet Hulled", value: "Wet Hulled" },
];

const roastLevelOptions = [
  { name: "Light", value: "Light" },
  { name: "Medium-Light", value: "Medium-Light" },
  { name: "Medium", value: "Medium" },
  { name: "Medium-Dark", value: "Medium-Dark" },
  { name: "Dark", value: "Dark" },
];

async function handleSubmit() {
  const isValid = await v$.value.$validate();

  if (isValid) {
    emit("submit", { ...bean });
  }
}

defineExpose({ handleSubmit });
</script>
