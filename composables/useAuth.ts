import type { User } from "@supabase/supabase-js";
import { startReplication, stopReplication } from "./useReplication";

/**
 * Authentication composable for Supabase
 * Handles Google OAuth sign-in, sign-out, and auth state management
 */
export const useAuth = () => {
  const nuxtApp = useNuxtApp();
  const { $supabase } = nuxtApp;
  const user = useState<User | null>("auth-user", () => null);
  const loading = useState<boolean>("auth-loading", () => false);
  const initialized = useState<boolean>("auth-initialized", () => false);
  const error = useState<string | null>("auth-error", () => null);

  function startSessionReplication(sessionUser: User) {
    void nuxtApp
      .runWithContext(() => startReplication(sessionUser))
      .catch((err: unknown) => {
        error.value =
          err instanceof Error ? err.message : "Sync startup failed";
      });
  }

  /**
   * Initialize authentication state
   * Should be called on app mount
   */
  const initAuth = async () => {
    loading.value = true;
    error.value = null;

    try {
      // Get current session
      const {
        data: { session },
        error: sessionError,
      } = await $supabase.auth.getSession();

      if (sessionError) throw sessionError;
      user.value = session?.user ?? null;

      const {
        data: { subscription },
      } = $supabase.auth.onAuthStateChange((event, session) => {
        // getSession owns startup for the initial session.
        if (event === "INITIAL_SESSION") return;
        user.value = session?.user ?? null;

        if (event === "SIGNED_IN" && session?.user) {
          startSessionReplication(session.user);
        } else if (event === "SIGNED_OUT") {
          nuxtApp.runWithContext(stopReplication);
        }
      });

      if (session?.user) {
        startSessionReplication(session.user);
      }

      // Return cleanup function
      return () => {
        subscription.unsubscribe();
      };
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Auth initialization failed";
      console.error("Auth initialization error:", err);
    } finally {
      loading.value = false;
      initialized.value = true;
    }
  };

  /**
   * Sign in with Google OAuth
   * Redirects to Google sign-in page, then to /auth/callback
   */
  const signInWithGoogle = async () => {
    loading.value = true;
    error.value = null;

    try {
      const { data, error: signInError } = await $supabase.auth.signInWithOAuth(
        {
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/auth/callback`,
            queryParams: {
              access_type: "offline",
              prompt: "consent",
            },
          },
        },
      );

      if (signInError) throw signInError;
      return data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Sign in failed";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Sign out the current user
   * Stops replication and clears local auth state
   */
  const signOut = async () => {
    loading.value = true;
    error.value = null;

    try {
      await $supabase.auth.signOut();
      user.value = null;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Sign out failed";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Get the current access token for API calls
   */
  const getAccessToken = async (): Promise<string | null> => {
    try {
      const { data } = await $supabase.auth.getSession();
      return data.session?.access_token || null;
    } catch {
      return null;
    }
  };

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = computed(() => user.value !== null);

  return {
    user,
    loading,
    error,
    isAuthenticated,
    initialized,
    initAuth,
    signInWithGoogle,
    signOut,
    getAccessToken,
  };
};
