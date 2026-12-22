<script lang="ts" setup>
import { until } from "@vueuse/core";

const auth = useAuth();
const router = useRouter();

onMounted(async () => {
  const initialized = await until(auth.initialized).toBe(true, {
    timeout: 5000,
  });
  await router.replace(
    initialized && auth.isAuthenticated.value ? "/settings" : "/",
  );
});
</script>

<template>
	<div class="flex items-center justify-center min-h-screen">
		<div class="text-center">
			<i class="pi pi-spin pi-spinner text-4xl mb-4"></i>
			<p class="text-lg">Signing you in...</p>
		</div>
	</div>
</template>
