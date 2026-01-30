<script lang="ts" setup>
/**
 * OAuth Callback Page
 *
 * This page handles the redirect from Google OAuth after sign-in.
 * Supabase handles the OAuth flow automatically, so we just need to
 * wait for the session to be established and then redirect to settings.
 */

const auth = useAuth();
const router = useRouter();

onMounted(async () => {
	// Wait a moment for Supabase to process the OAuth callback
	await new Promise((resolve) => setTimeout(resolve, 500));

	// Check if user is authenticated
	if (auth.user.value) {
		// Redirect to settings page
		await router.push("/settings");
	} else {
		// If not authenticated, redirect to home
		await router.push("/");
	}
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
