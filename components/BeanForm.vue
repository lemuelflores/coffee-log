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
          id="roastDate"
          v-model="bean.roastDate"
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
    name: "",
    roaster: "",
    origin: "",
    process: "",
    roastDate: null,
    roastLevel: "",
    flavor: "",
    notes: "",
    rating: null,
  }),
});

const emit = defineEmits(["submit", "cancel"]);

const bean = reactive<FormValues<Bean>>({
  ...props.initialBean,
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
    // Clear all existing properties first to prevent RxDB internal properties from persisting
    for (const key of Object.keys(bean)) {
      delete bean[key];
    }

    if (newVal) {
      // Then assign new values
      Object.assign(bean, newVal);
    } else {
      // Reset to defaults if no initialBean is provided (Add mode)
      Object.assign(bean, {
        name: "",
        roaster: "",
        origin: "",
        process: "",
        roastDate: null,
        roastLevel: "",
        flavor: "",
        notes: "",
        rating: null,
      });
    }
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
    // Use JSON serialization to create a completely plain object
    // This thoroughly removes all Vue reactivity that could conflict with RxDB
    const plainBean = JSON.parse(JSON.stringify(bean));
    emit("submit", plainBean);
  }
}

defineExpose({ handleSubmit });
</script>
