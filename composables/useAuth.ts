import { oneTapClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/vue";
import type { AuthUser } from "~/types";
import { startReplication, stopReplication } from "./useReplication";

let client: ReturnType<typeof createClient> | undefined;

function createClient(googleClientId: string) {
  return createAuthClient({
    baseURL: window.location.origin,
    plugins: googleClientId ? [oneTapClient({ clientId: googleClientId })] : [],
  });
}

function formatAuthError(
  err: { message?: string; status?: number; statusText?: string },
  fallback: string,
): string {
  if (err.message) return err.message;
  if (err.status) {
    return err.statusText
      ? `${err.status} ${err.statusText}`
      : `HTTP ${err.status}`;
  }
  return fallback;
}

export const useAuth = () => {
  const nuxtApp = useNuxtApp();
  const user = useState<AuthUser | null>("auth-user", () => null);
  const loading = useState<boolean>("auth-loading", () => false);
  const initialized = useState<boolean>("auth-initialized", () => false);
  const error = useState<string | null>("auth-error", () => null);

  function authClient() {
    client ??= createClient(useRuntimeConfig().public.googleClientId);
    return client;
  }

  function startSessionReplication(sessionUser: AuthUser, resync = false) {
    void nuxtApp
      .runWithContext(() => startReplication(sessionUser, { resync }))
      .catch((err: unknown) => {
        error.value =
          err instanceof Error ? err.message : "Sync startup failed";
      });
  }

  const initAuth = async () => {
    loading.value = true;
    error.value = null;
    try {
      const result = await authClient().getSession();
      if (result.error)
        throw new Error(
          formatAuthError(result.error, "Auth initialization failed"),
        );
      user.value = result.data?.user ?? null;
      if (user.value) startSessionReplication(user.value);
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Auth initialization failed";
    } finally {
      loading.value = false;
      initialized.value = true;
    }
  };

  const signInWithGoogle = async () => {
    loading.value = true;
    error.value = null;
    try {
      const result = await authClient().signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/auth/callback`,
      });
      if (result.error)
        throw new Error(formatAuthError(result.error, "Sign in failed"));
      return result.data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Sign in failed";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const signInWithGoogleIdToken = async (idToken: string) => {
    const response = await fetch("/api/auth/one-tap/callback", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    if (!response.ok) throw new Error("Google One Tap sign in failed");
    await initAuth();
  };

  const signOut = async () => {
    loading.value = true;
    error.value = null;
    try {
      const result = await authClient().signOut();
      if (result.error)
        throw new Error(formatAuthError(result.error, "Sign out failed"));
      nuxtApp.runWithContext(stopReplication);
      user.value = null;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Sign out failed";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    user,
    loading,
    error,
    initialized,
    isAuthenticated: computed(() => user.value !== null),
    initAuth,
    signInWithGoogle,
    signInWithGoogleIdToken,
    signOut,
  };
};
