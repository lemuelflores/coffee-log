<template>
  <div class="space-y-4">
    <FormField>
      <FloatLabel variant="on">
        <DatePicker
          id="date"
          v-model="dateValue"
          dateFormat="dd/mm/yy"
          class="w-full"
          :maxDate="new Date()"
          showIcon
          showTime
          hourFormat="12"
          :class="{ 'p-invalid': v$.date.$error }"
        />
        <label for="date">Date & Time</label>
      </FloatLabel>
      <Message v-if="v$.date.$error" severity="error" size="small" variant="simple">
        {{ v$.date.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <Select
          id="beanId"
          v-model="brew.beanId"
          :options="beans"
          optionLabel="name"
          optionValue="id"
          class="w-full"
          :class="{ 'p-invalid': v$.beanId.$error }"
        />
        <label for="beanId">Coffee Bean</label>
      </FloatLabel>
      <Message v-if="v$.beanId.$error" severity="error" size="small" variant="simple">
        {{ v$.beanId.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <Select
          id="methodId"
          v-model="brew.methodId"
          :options="brewMethods"
          optionLabel="name"
          optionValue="id"
          class="w-full"
          :class="{ 'p-invalid': v$.methodId.$error }"
        >
          <template #option="slotProps">
            <div class="flex items-center">
              <!-- Assuming brew methods might have an icon property -->
              <i v-if="slotProps.option.icon" :class="slotProps.option.icon" class="mr-2"></i>
              <span>{{ slotProps.option.name }}</span>
            </div>
          </template>
        </Select>
        <label for="methodId">Brew Method</label>
      </FloatLabel>
      <Message v-if="v$.methodId.$error" severity="error" size="small" variant="simple">
        {{ v$.methodId.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <InputNumber
          input-id="dose"
          v-model="brew.dose"
          class="w-full"
          :min="1"
          :step="0.1"
          :min-fraction-digits="1"
          :max-fraction-digits="1"
          :class="{ 'p-invalid': v$.dose.$error }"
        />
        <label for="dose">Dose (g)</label>
      </FloatLabel>
      <Message v-if="v$.dose.$error" severity="error" size="small" variant="simple">
        {{ v$.dose.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <InputNumber
          input-id="yield"
          v-model="brew.yield"
          class="w-full"
          :min="1"
          :step="0.1"
          :min-fraction-digits="1"
          :max-fraction-digits="1"
          :class="{ 'p-invalid': v$.yield.$error }"
        />
        <label for="yield">Yield (g/ml)</label>
      </FloatLabel>
      <Message v-if="v$.yield.$error" severity="error" size="small" variant="simple">
        {{ v$.yield.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <label class="block text-xs font-medium text-ink-muted mb-1.5">Brew Time (mm:ss)</label>
      <div class="grid grid-cols-2 gap-4">
        <InputNumber
          id="time-minutes"
          v-model="timeMinutes"
          :min="0"
          :max="59"
          :step="1"
          :class="{ 'p-invalid': v$.time.$error }"
          pt:pcInputText:root="w-full"
          showButtons
          fluid
        />
        <InputNumber
          id="time-seconds"
          v-model="timeSeconds"
          :min="0"
          :max="59"
          :step="1"
          :class="{ 'p-invalid': v$.time.$error }"
          pt:pcInputText:root="w-full"
          showButtons
          fluid
        />
      </div>
      <Message v-if="v$.time.$error" severity="error" size="small" variant="simple" class="mt-2">
        {{ v$.time.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <Select
          id="grinderId"
          v-model="brew.grinderId"
          :options="grinders"
          optionLabel="name"
          optionValue="id"
          class="w-full"
          showClear
          :class="{ 'p-invalid': v$.grinderId && v$.grinderId.$error }"
        />
        <label for="grinderId">Grinder (Optional)</label>
      </FloatLabel>
      <Message v-if="v$.grinderId && v$.grinderId.$error" severity="error" size="small" variant="simple">
        {{ v$.grinderId.$errors[0].$message }}
      </Message>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <InputText
          id="grindSetting"
          v-model="brew.grindSetting"
          class="w-full"
        />
        <label for="grindSetting">Grind Setting (Optional)</label>
      </FloatLabel>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <InputNumber
          input-id="temperature"
          v-model="brew.temperature"
          class="w-full"
          :min="60"
          :max="100"
          :step="1"
          showClear
        />
        <label for="temperature">Water Temp (°C) (Optional)</label>
      </FloatLabel>
    </FormField>

     <FormField>
      <label class="block text-xs font-medium text-ink-muted mb-1.5">Bloom Time (mm:ss) (Optional)</label>
      <div class="grid grid-cols-2 gap-4">
        <InputNumber
          id="bloom-time-minutes"
          v-model="bloomTimeMinutes"
          :min="0"
          :max="59"
          :step="1"
          pt:pcInputText:root="w-full"
          showButtons
          fluid
        />
        <InputNumber
          id="bloom-time-seconds"
          v-model="bloomTimeSeconds"
          :min="0"
          :max="59"
          :step="1"
          pt:pcInputText:root="w-full"
          showButtons
          fluid
        />
      </div>
    </FormField>

    <FormField>
      <FloatLabel variant="on">
        <Textarea
          id="notes"
          v-model="brew.notes"
          rows="4"
          class="w-full"
          autoResize
        />
        <label for="notes">Tasting Notes & Observations (Optional)</label>
      </FloatLabel>
    </FormField>

    <FormField>
      <label class="block text-xs font-medium text-ink-muted mb-1.5">Rating (Optional)</label>
      <Rating v-model="ratingValue" />
    </FormField>

    <!-- Flavor Profile Section -->
    <div class="space-y-4">
      <h3 class="text-sm font-semibold text-ink border-b border-slate-200/80 pb-2">
        Flavor Profile (Optional)
      </h3>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField>
          <label class="block text-xs font-medium text-ink-muted mb-1.5">Sweetness</label>
          <Rating v-model="sweetnessValue" />
        </FormField>

        <FormField>
          <label class="block text-xs font-medium text-ink-muted mb-1.5">Bitterness</label>
          <Rating v-model="bitternessValue" />
        </FormField>

        <FormField>
          <label class="block text-xs font-medium text-ink-muted mb-1.5">Acidity</label>
          <Rating v-model="acidityValue" />
        </FormField>

        <FormField>
          <label class="block text-xs font-medium text-ink-muted mb-1.5">Body</label>
          <Rating v-model="bodyValue" />
        </FormField>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useVuelidate } from "@vuelidate/core";
import { required } from "@vuelidate/validators";
import type { FormValues } from "~/types";
import type { Brew } from "~/types/index";

interface Props {
  initialBrew?: FormValues<Brew>;
}

const props = withDefaults(defineProps<Props>(), {
  initialBrew: () => ({
    id: null,
    date: new Date().toISOString(),
    beanId: null,
    methodId: null,
    dose: null,
    yield: null,
    time: null,
    grinderId: null,
    grindSetting: "",
    temperature: null,
    bloomTime: null,
    notes: "",
    rating: null,
    sweetness: null,
    bitterness: null,
    acidity: null,
    body: null,
    updatedAt: null,
    _deleted: null,
  }),
});

const emit = defineEmits(["submit", "cancel", "show-timer"]);

const brew = reactive<FormValues<Brew>>({
  ...props.initialBrew,
  date: normalizeDate(props.initialBrew.date),
});

function normalizeDate(value: string | Date | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

const dateValue = computed({
  get: () => {
    if (!brew.date) return null;
    const date = new Date(brew.date);
    return Number.isNaN(date.getTime()) ? null : date;
  },
  set: (value: Date | null) => {
    brew.date =
      value instanceof Date && !Number.isNaN(value.getTime())
        ? value.toISOString()
        : null;
  },
});

// Handle rating separately since PrimeVue Rating doesn't accept null
const ratingValue = computed({
  get: () => brew.rating || undefined,
  set: (value) => {
    brew.rating = value || null;
  },
});

// Handle flavor profile ratings
const sweetnessValue = computed({
  get: () => brew.sweetness || undefined,
  set: (value) => {
    brew.sweetness = value || null;
  },
});

const bitternessValue = computed({
  get: () => brew.bitterness || undefined,
  set: (value) => {
    brew.bitterness = value || null;
  },
});

const acidityValue = computed({
  get: () => brew.acidity || undefined,
  set: (value) => {
    brew.acidity = value || null;
  },
});

const bodyValue = computed({
  get: () => brew.body || undefined,
  set: (value) => {
    brew.body = value || null;
  },
});

// Computed properties for time input (minutes/seconds)
const timeMinutes = computed({
  get: () => {
    if (brew.time === null || brew.time === undefined) return null;
    return Math.floor(brew.time / 60);
  },
  set: (value) => {
    const seconds = timeSeconds.value || 0;
    const newTime = (value || 0) * 60 + seconds;
    brew.time = newTime === 0 ? null : newTime;
  },
});

const timeSeconds = computed({
  get: () => {
    if (brew.time === null || brew.time === undefined) return null;
    return brew.time % 60;
  },
  set: (value) => {
    const minutes = timeMinutes.value || 0;
    const seconds = value || 0;
    const newTime = minutes * 60 + seconds;
    brew.time = newTime === 0 ? null : newTime;
  },
});

// Computed properties for bloom time input (minutes/seconds)
const bloomTimeMinutes = computed({
  get: () => {
    if (brew.bloomTime === null || brew.bloomTime === undefined) return null;
    return Math.floor(brew.bloomTime / 60);
  },
  set: (value) => {
    const seconds = bloomTimeSeconds.value || 0;
    const newTime = (value || 0) * 60 + seconds;
    brew.bloomTime = newTime === 0 ? null : newTime;
  },
});

const bloomTimeSeconds = computed({
  get: () => {
    if (brew.bloomTime === null || brew.bloomTime === undefined) return null;
    return brew.bloomTime % 60;
  },
  set: (value) => {
    const minutes = bloomTimeMinutes.value || 0;
    const seconds = value || 0;
    const newTime = minutes * 60 + seconds;
    brew.bloomTime = newTime === 0 ? null : newTime;
  },
});

// Watch for changes in initialBrew to update the form
watch(
  () => props.initialBrew,
  (newVal) => {
    if (!newVal) return;
    Object.assign(brew, { ...newVal, date: normalizeDate(newVal.date) });
    v$.value.$reset();
  },
  { deep: true },
);

const rules = computed(() => {
  return {
    date: { required },
    beanId: { required },
    methodId: { required },
    dose: { required },
    yield: { required },
    time: { required },
  };
});

const v$ = useVuelidate(rules, brew);
const beanStore = useBeanStore();
const grinderStore = useGrinderStore();
const brewMethodStore = useBrewMethodStore();

const beans = computed(() => beanStore.beans);
const grinders = computed(() => grinderStore.grinders);
const brewMethods = computed(() => brewMethodStore.brewMethods);

async function handleSubmit() {
  const isValid = await v$.value.$validate();
  const date = dateValue.value;
  if (!isValid || !date) return;

  emit(
    "submit",
    JSON.parse(JSON.stringify({ ...brew, date: date.toISOString() })),
  );
}

defineExpose({
  handleSubmit,
});
</script>
