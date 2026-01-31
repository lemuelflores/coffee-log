<script lang="ts" setup>
import { useSyncState } from "~/composables/useReplication";
import { useAuth } from "~/composables/useAuth";

const auth = useAuth();
const { initialized, loading, user } = auth;
const { $supabase } = useNuxtApp();
const syncState = useSyncState();

// Load Google Identity Services script
const loadGoogleScript = (): Promise<void> => {
	return new Promise((resolve, reject) => {
		if (document.getElementById("google-identity-script")) {
			resolve();
			return;
		}

		const script = document.createElement("script");
		script.id = "google-identity-script";
		script.src = "https://accounts.google.com/gsi/client";
		script.async = true;
		script.defer = true;
		script.onload = () => resolve();
		script.onerror = () => reject(new Error("Failed to load Google script"));
		document.head.appendChild(script);
	});
};

// Initialize Google One Tap
const initializeGoogleOneTap = () => {
	if (!user.value) {
		loadGoogleScript().then(() => {
			const config = useRuntimeConfig();

			if ((window as any).google) {
				(window as any).google.accounts.id.initialize({
					client_id: config.public.googleClientId as string,
					callback: handleGoogleCredentialResponse,
					auto_select: false,
					cancel_on_tap_outside: true,
					use_fedcm_for_prompt: true,
				});

				// Show the prompt (returns void, not a Promise)
				(window as any).google.accounts.id.prompt();
			}
		}).catch((err) => {
			console.error("Failed to load Google One Tap:", err);
		});
	}
};

// Handle Google One Tap credential response
const handleGoogleCredentialResponse = async (response: any) => {
	try {
		const { data, error } = await $supabase.auth.signInWithIdToken({
			provider: "google",
			token: response.credential,
		});

		if (error) throw error;
		console.log("Signed in with Google One Tap");
	} catch (error) {
		console.error("Google One Tap sign in failed:", error);
	}
};

// Cancel Google One Tap prompt
const cancelGoogleOneTap = () => {
	if ((window as any).google?.accounts?.id) {
		(window as any).google.accounts.id.cancel();
	}
};

// Watch for auth state changes to initialize Google One Tap
watch([initialized, user], ([isInitialized, currentUser]) => {
	if (isInitialized && !currentUser) {
		// Only initialize if auth is ready and user is not signed in
		initializeGoogleOneTap();
	} else if (currentUser) {
		// Cancel Google One Tap prompt if user signs in
		cancelGoogleOneTap();
	}
}, { immediate: true });

// Clean up on unmount
onUnmounted(() => {
	cancelGoogleOneTap();
});

const beanStore = useBeanStore();
const grinderStore = useGrinderStore();
const brewMethodStore = useBrewMethodStore();
const brewStore = useBrewStore();

const stats = useState("data-stats", () => ({
	totalBrews: 0,
	totalBeans: 0,
	totalGrinders: 0,
	totalMethods: 0,
}));

const exportLoading = ref(false);

// Load stats on mount
onMounted(async () => {
	await Promise.all([
		beanStore.fetchAll(),
		grinderStore.fetchAll(),
		brewMethodStore.fetchAll(),
		brewStore.fetchAll(),
	]);

	stats.value.totalBeans = beanStore.beans.length;
	stats.value.totalGrinders = grinderStore.grinders.length;
	stats.value.totalMethods = brewMethodStore.brewMethods.length;
	stats.value.totalBrews = brewStore.brews.length;
});

const handleSignIn = async () => {
	try {
		await auth.signInWithGoogle();
	} catch (error) {
		console.error("Sign in failed:", error);
	}
};

const handleSignOut = async () => {
	try {
		await auth.signOut();
	} catch (error) {
		console.error("Sign out failed:", error);
	}
};

const handleSyncNow = async () => {
	try {
		const { manualSync } = await import("~/composables/useReplication");
		if (!user.value) {
			console.error("No user authenticated");
			return;
		}
		await manualSync(user.value);
	} catch (error) {
		console.error("Sync failed:", error);
	}
};

const formatSyncTime = (timestamp: number | null) => {
	if (!timestamp) return "Never";
	const date = new Date(timestamp);
	return date.toLocaleString();
};

const handleExport = async () => {
	exportLoading.value = true;
	try {
		const data = {
			beans: beanStore.beans,
			grinders: grinderStore.grinders,
			brewMethods: brewMethodStore.brewMethods,
			brews: brewStore.brews,
			exportedAt: new Date().toISOString(),
		};

		const blob = new Blob([JSON.stringify(data, null, 2)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `coffee-journal-backup-${new Date().toISOString().split("T")[0]}.json`;
		a.click();
		URL.revokeObjectURL(url);
	} catch (error) {
		console.error("Export failed:", error);
	} finally {
		exportLoading.value = false;
	}
};
</script>

<template>
	<div class="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
		<h1 class="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Settings</h1>

		<!-- Cloud Sync Section -->
		<MyCard class="mb-4 sm:mb-6">
			<h2 class="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Cloud Sync</h2>

			<div v-if="!initialized || loading" class="flex items-center justify-center py-8">
				<i class="pi pi-spin pi-spinner text-2xl mr-2"></i>
				<span>Loading...</span>
			</div>

			<div v-else-if="user" class="space-y-4">
				<!-- Signed In State -->
				<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
					<div class="text-sm">
						<p class="font-medium">Signed in as</p>
						<p class="text-surface-500 dark:text-surface-400 break-all">
							{{ user.email }}
						</p>
					</div>
					<Button
						label="Sign Out"
						icon="pi pi-sign-out"
						severity="danger"
						outlined
						@click="handleSignOut"
					/>
				</div>

				<div class="border-t border-surface-200 dark:border-surface-700 pt-4">
					<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
						<div class="text-sm">
							<p class="font-medium">Sync Status</p>
						</div>
						<div class="flex flex-col gap-2">
							<Tag
								v-if="syncState.syncInProgress"
								severity="info"
								value="Syncing..."
							/>
							<Tag
								v-else-if="syncState.lastSyncTime"
								severity="success"
								:value="`Last sync: ${formatSyncTime(syncState.lastSyncTime)}`"
								class="break-words"
							/>
							<Tag v-else severity="warn" value="Not synced" />

							<div
								v-if="syncState.syncError"
								class="text-sm text-red-600 dark:text-red-400"
							>
								<i class="pi pi-exclamation-triangle mr-1"></i>
								{{ syncState.syncError }}
							</div>
						</div>
					</div>
				</div>

				<div
					class="border-t border-surface-200 dark:border-surface-700 pt-4"
				>
					<Button
						label="Sync Now"
						icon="pi pi-refresh"
						@click="handleSyncNow"
						:loading="syncState.syncInProgress"
						class="w-full"
					/>
				</div>
			</div>

			<div v-else class="space-y-4">
				<!-- Signed Out State -->
				<p class="text-surface-600 dark:text-surface-400">
					Enable cloud sync to backup your coffee journal and access it across
					devices.
				</p>

				<div
					class="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3 sm:p-4"
				>
					<h3 class="font-medium text-blue-900 dark:text-blue-100 mb-2 text-sm sm:text-base">
						<i class="pi pi-info-circle mr-1"></i>
						How it works
					</h3>
					<ul
						class="text-xs sm:text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside"
					>
						<li>Your data stays on your device by default</li>
						<li>Sign in to enable optional cloud backup</li>
						<li>Works offline, syncs when online</li>
						<li>Existing data will be merged when you sign in</li>
					</ul>
				</div>

				<Button
					label="Sign in with Google"
					icon="pi pi-google"
					@click="handleSignIn"
					class="w-full"
				/>
			</div>
		</MyCard>

		<!-- Data Management Section -->
		<MyCard>
			<h2 class="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Data Management</h2>

			<div class="space-y-4">
				<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
					<div class="text-center p-3 bg-surface-50 dark:bg-surface-900 rounded-lg">
						<p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mb-1">
							Total Brews
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-sky-600 dark:text-sky-400">
							{{ stats.totalBrews }}
						</p>
					</div>
					<div class="text-center p-3 bg-surface-50 dark:bg-surface-900 rounded-lg">
						<p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mb-1">
							Total Beans
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400">
							{{ stats.totalBeans }}
						</p>
					</div>
					<div class="text-center p-3 bg-surface-50 dark:bg-surface-900 rounded-lg">
						<p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mb-1">
							Grinders
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
							{{ stats.totalGrinders }}
						</p>
					</div>
					<div class="text-center p-3 bg-surface-50 dark:bg-surface-900 rounded-lg">
						<p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mb-1">
							Brew Methods
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-purple-600 dark:text-purple-400">
							{{ stats.totalMethods }}
						</p>
					</div>
				</div>

				<Button
					label="Export Data"
					icon="pi pi-download"
					outlined
					@click="handleExport"
					:loading="exportLoading"
					class="w-full"
				/>
			</div>
		</MyCard>
	</div>
</template>
