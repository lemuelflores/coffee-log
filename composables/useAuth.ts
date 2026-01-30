import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Authentication composable for Supabase
 * Handles Google OAuth sign-in, sign-out, and auth state management
 */
export const useAuth = () => {
  const { $supabase } = useNuxtApp();
  const user = useState<User | null>("auth-user", () => null);
  const loading = useState<boolean>("auth-loading", () => false);
  const initialized = useState<boolean>("auth-initialized", () => false);
  const error = useState<string | null>("auth-error", () => null);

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
      user.value = session?.user || null;

      // Start replication if user is already authenticated
      if (user.value) {
        const { startReplication } = await import("./useReplication");
        await startReplication(user.value);
      }

      // Listen for auth state changes
      const {
        data: { subscription },
      } = $supabase.auth.onAuthStateChange(async (event, session) => {
        user.value = session?.user || null;

        // Start/stop replication based on auth state
        if (
          (event === "SIGNED_IN" || event === "INITIAL_SESSION") &&
          session?.user
        ) {
          // Dynamically import to avoid circular dependencies
          const { startReplication } = await import("./useReplication");
          await startReplication(session.user);
        } else if (event === "SIGNED_OUT") {
          const { stopReplication } = await import("./useReplication");
          stopReplication();
        }
      });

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
