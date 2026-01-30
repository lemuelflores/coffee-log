import {
  replicateRxCollection,
  type RxReplicationState,
} from "rxdb/plugins/replication";
import { getRxDB } from "./useRxDB";
import type { User } from "@supabase/supabase-js";

/**
 * Replication states for all collections
 * Used to track sync status and manage replication lifecycle
 */
const replicationStates: Record<string, RxReplicationState<any, any> | null> = {
  beans: null,
  grinders: null,
  brew_methods: null,
  brews: null,
};

/**
 * Get sync state for UI display
 * This must be called from a Vue setup function or other Nuxt context
 */
export const useSyncState = () => {
  const state = useState("sync-state", () => ({
    syncInProgress: false,
    lastSyncTime: null as number | null,
    hasPendingSync: false,
    syncError: null as string | null,
  }));

  if (import.meta.client) {
    if (state.value.lastSyncTime === null) {
      const stored = localStorage.getItem("lastSyncTime");
      if (stored) {
        state.value.lastSyncTime = parseInt(stored, 10);
      }
    }
  }

  return state;
};

/**
 * Start replication with Supabase for all collections
 * Should be called when user signs in
 */
export async function startReplication(user: User) {
  if (!user) {
    return;
  }

  const { $supabase } = useNuxtApp();
  const db = await getRxDB();
  const userId = user.id;

  const config = useRuntimeConfig().public;

  /**
   * Create replication for a single collection
   */
  const createReplication = async (collectionName: string, collection: any) => {
    // Validate collection exists
    if (!collection) {
      console.error(`Collection ${collectionName} is undefined`);
      return;
    }

    // Cancel existing replication if any
    if (replicationStates[collectionName]) {
      replicationStates[collectionName]!.cancel();
    }

    const replicationState = replicateRxCollection({
      collection,
      replicationIdentifier: `supabase-${collectionName}`,
      deletedField: "_deleted",
      live: true,
      pull: {
        /**
         * Pull changes from Supabase Edge Function
         * Fetches all documents for the current user
         */
        async handler() {
          // Get fresh token for each request
          const session = (await $supabase.auth.getSession()).data.session;
          if (!session) {
            throw new Error("No session available");
          }
          const accessToken = session.access_token;

          const pullUrl = `${config.supabaseUrl}/functions/v1/pull`;

          const response = await fetch(pullUrl, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              table: collectionName,
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
              `Pull failed: ${response.statusText} - ${errorText}`,
            );
          }

          const data = await response.json();
          return {
            documents: data,
            checkpoint: {
              id: Date.now(),
              updatedAt: new Date().toISOString(),
            },
          };
        },
        batchSize: 100,
      },
      push: {
        /**
         * Push changes to Supabase Edge Function
         * Inserts or updates documents with user_id
         */
        async handler(docs) {
          // Get fresh token for each request
          const session = (await $supabase.auth.getSession()).data.session;
          if (!session) {
            throw new Error("No session available");
          }
          const accessToken = session.access_token;

          // Extract document states - user_id will be added by Edge Function after verifying JWT
          const documents = docs.map(
            (doc: { newDocumentState: any }) => doc.newDocumentState,
          );

          const pushUrl = `${config.supabaseUrl}/functions/v1/push`;

          const response = await fetch(pushUrl, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              table: collectionName,
              documents,
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
              `Push failed: ${response.statusText} - ${errorText}`,
            );
          }

          const results = await response.json();
          return results;
        },
        batchSize: 10,
      },
    });

    // Subscribe to replication events
    replicationState.active$.subscribe((active: boolean) => {
      useSyncState().value.syncInProgress = active;
    });

    replicationState.error$.subscribe((error: Error) => {
      useSyncState().value.syncError = error.message;
    });

    replicationStates[collectionName] = replicationState;
  };

  // Start replication for all collections
  if (!db.beans) {
    throw new Error("beans collection not found");
  }
  if (!db.grinders) {
    throw new Error("grinders collection not found");
  }
  if (!db.brew_methods) {
    throw new Error("brew_methods collection not found");
  }
  if (!db.brews) {
    throw new Error("brews collection not found");
  }

  await createReplication("beans", db.beans);
  await createReplication("grinders", db.grinders);
  await createReplication("brew_methods", db.brew_methods);
  await createReplication("brews", db.brews);

  const now = Date.now();
  useSyncState().value.lastSyncTime = now;
  if (import.meta.client) {
    localStorage.setItem("lastSyncTime", String(now));
  }

  return replicationStates;
}

/**
 * Stop all replication
 * Should be called when user signs out
 */
export function stopReplication() {
  Object.values(replicationStates).forEach((state) => {
    if (state) {
      state.cancel();
    }
  });

  // Clear all replication states
  Object.keys(replicationStates).forEach((key) => {
    replicationStates[key] = null;
  });

  useSyncState().value.syncInProgress = false;
}

/**
 * Get replication states for monitoring
 */
export function getReplicationStates() {
  return replicationStates;
}

/**
 * Check if any replication is currently active
 */
export function isReplicationActive() {
  return Object.values(replicationStates).some(
    (state) => state?.isStopped() === false,
  );
}

/**
 * Manually trigger sync
 * Useful for "Sync Now" button in settings
 */
export async function manualSync(user: User) {
  useSyncState().value.syncInProgress = true;
  useSyncState().value.syncError = null;

  try {
    await startReplication(user);

    // With live: true, replication runs continuously in background
    // Wait a moment for initial pull to complete
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const now = Date.now();
    useSyncState().value.lastSyncTime = now;
    if (import.meta.client) {
      localStorage.setItem("lastSyncTime", String(now));
    }
  } catch (error) {
    useSyncState().value.syncError =
      error instanceof Error ? error.message : "Sync failed";
    throw error;
  } finally {
    useSyncState().value.syncInProgress = false;
  }
}
