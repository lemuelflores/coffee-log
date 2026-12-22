<script lang="ts" setup>
import { useAuth } from "~/composables/useAuth";
import { useSyncState } from "~/composables/useReplication";

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleAccountsId {
  initialize(config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select: boolean;
    cancel_on_tap_outside: boolean;
    use_fedcm_for_prompt: boolean;
  }): void;
  prompt(): void;
  cancel(): void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }
}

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
    loadGoogleScript()
      .then(() => {
        const googleAccountsId = window.google?.accounts?.id;
        const clientId = useRuntimeConfig().public.googleClientId;
        if (!googleAccountsId || !clientId) return;

        googleAccountsId.initialize({
          client_id: clientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
          use_fedcm_for_prompt: true,
        });
        googleAccountsId.prompt();
      })
      .catch((err) => {
        console.error("Failed to load Google One Tap:", err);
      });
  }
};

// Handle Google One Tap credential response
const handleGoogleCredentialResponse = async (
  response: GoogleCredentialResponse,
) => {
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
  window.google?.accounts?.id?.cancel();
};

// Watch for auth state changes to initialize Google One Tap
watch(
  [initialized, user],
  ([isInitialized, currentUser]) => {
    if (isInitialized && !currentUser) {
      // Only initialize if auth is ready and user is not signed in
      initializeGoogleOneTap();
    } else if (currentUser) {
      // Cancel Google One Tap prompt if user signs in
      cancelGoogleOneTap();
    }
  },
  { immediate: true },
);

// Clean up on unmount
onUnmounted(() => {
  cancelGoogleOneTap();
});

const beanStore = useBeanStore();
const grinderStore = useGrinderStore();
const brewMethodStore = useBrewMethodStore();
const brewStore = useBrewStore();

const stats = computed(() => ({
  totalBrews: brewStore.brews.length,
  totalBeans: beanStore.beans.length,
  totalGrinders: grinderStore.grinders.length,
  totalMethods: brewMethodStore.brewMethods.length,
}));

const exportLoading = ref(false);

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
    a.download = `coffee-log-backup-${new Date().toISOString().split("T")[0]}.json`;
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
	<div class="min-h-full">
		<!-- Header -->
		<div class="mb-6">
			<h1 class="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-ink leading-tight">
				Settings
			</h1>
			<p class="text-sm text-ink-subtle mt-0.5">Sync backups, inspect log totals, and export your data.</p>
		</div>

		<!-- Cloud Sync Section -->
		<MyCard class="mb-4">
			<div class="flex items-center gap-3 mb-4">
				<div class="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800 shrink-0">
					<i class="pi pi-cloud text-sm"></i>
				</div>
				<h2 class="text-base sm:text-lg font-bold text-ink">
					Cloud Sync
				</h2>
			</div>

			<div v-if="!initialized || loading" class="py-6 text-center">
				<i class="pi pi-spin pi-spinner text-xl text-sky-600 mb-2"></i>
				<p class="text-sm text-ink-muted">Loading...</p>
			</div>

			<div v-else-if="user" class="space-y-4">
				<!-- Signed In State -->
				<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-surface-subtle border border-sky-100 p-3.5">
					<div class="text-sm">
						<p class="text-xs font-medium text-ink-subtle">Signed in as</p>
						<p class="text-sm font-medium text-ink break-all">
							{{ user.email }}
						</p>
					</div>
					<Button
						label="Sign Out"
						icon="pi pi-sign-out"
						severity="danger"
						outlined
						size="small"
						@click="handleSignOut"
					/>
				</div>

				<div class="border-t border-slate-100 pt-4">
					<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
						<div class="text-sm">
							<p class="text-sm font-medium text-ink">Sync Status</p>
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
								class="text-sm text-red-600"
							>
								<i class="pi pi-exclamation-triangle mr-1"></i>
								{{ syncState.syncError }}
							</div>
						</div>
					</div>
				</div>

				<div
					class="border-t border-slate-100 pt-4"
				>
					<Button
						label="Sync Now"
						icon="pi pi-refresh"
						@click="handleSyncNow"
						:loading="syncState.syncInProgress"
						class="w-full p-button-primary"
					/>
				</div>
			</div>

			<div v-else class="space-y-4">
				<!-- Signed Out State -->
				<p class="text-sm text-ink-muted">
					Enable cloud sync to backup your coffee log and access it across devices.
				</p>

				<div
					class="rounded-xl bg-sky-50/75 border border-sky-200/80 p-4"
				>
					<h3 class="text-sm font-semibold text-sky-950 mb-2">
						<i class="pi pi-info-circle mr-1"></i>
						How it works
					</h3>
					<ul
						class="text-sm text-sky-900/90 space-y-1 list-disc list-inside"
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
					class="w-full p-button-primary"
				/>
			</div>
		</MyCard>

		<!-- Data Management Section -->
		<MyCard>
			<div class="flex items-center gap-3 mb-4">
				<div class="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-200/80 to-pink-100/80 border border-sky-200 flex items-center justify-center text-sky-800 shrink-0">
					<i class="pi pi-database text-sm"></i>
				</div>
				<h2 class="text-base sm:text-lg font-bold text-ink">
					Data Management
				</h2>
			</div>

			<div class="space-y-4">
				<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
					<div class="rounded-xl bg-surface-subtle border border-sky-100 p-3 text-center">
						<p class="text-xs font-medium text-ink-subtle mb-1">
							Total Brews
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
							{{ stats.totalBrews }}
						</p>
					</div>
					<div class="rounded-xl bg-surface-subtle border border-sky-100 p-3 text-center">
						<p class="text-xs font-medium text-ink-subtle mb-1">
							Total Beans
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
							{{ stats.totalBeans }}
						</p>
					</div>
					<div class="rounded-xl bg-surface-subtle border border-sky-100 p-3 text-center">
						<p class="text-xs font-medium text-ink-subtle mb-1">
							Grinders
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
							{{ stats.totalGrinders }}
						</p>
					</div>
					<div class="rounded-xl bg-surface-subtle border border-sky-100 p-3 text-center">
						<p class="text-xs font-medium text-ink-subtle mb-1">
							Brew Methods
						</p>
						<p class="text-2xl sm:text-3xl font-bold text-ink tabular-nums">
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
