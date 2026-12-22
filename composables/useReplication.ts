import type { User } from "@supabase/supabase-js";
import type { RxCollection } from "rxdb";
import {
  type RxReplicationState,
  replicateRxCollection,
} from "rxdb/plugins/replication";
import type { Ref } from "vue";
import { getRxDB } from "./useRxDB";

interface PullCheckpoint {
  updatedAt: string;
  id: string;
}

interface ReplicationDocument extends PullCheckpoint {
  _deleted: boolean;
}

interface SyncState {
  syncInProgress: boolean;
  lastSyncTime: number | null;
  hasPendingSync: boolean;
  syncError: string | null;
}

interface ReplicationRun {
  userId: string;
  ready: Promise<void>;
}

const collectionNames = ["beans", "grinders", "brew_methods", "brews"];
const replicationStates: Record<
  string,
  RxReplicationState<ReplicationDocument, PullCheckpoint | null>
> = {};
const activeCollections: Record<string, boolean> = {};
let currentRun: ReplicationRun | null = null;
let stopping = Promise.resolve();

/** Reactive sync state for UI components */
export const useSyncState = () => {
  const state = useState<SyncState>("sync-state", () => ({
    syncInProgress: false,
    lastSyncTime: null,
    hasPendingSync: false,
    syncError: null,
  }));

  if (import.meta.client && state.value.lastSyncTime === null) {
    const stored = localStorage.getItem("lastSyncTime");
    if (stored) {
      state.value.lastSyncTime = Number.parseInt(stored, 10);
    }
  }

  return state;
};

function isReplicationDocument(value: unknown): value is ReplicationDocument {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string" &&
    "_deleted" in value &&
    typeof value._deleted === "boolean"
  );
}

function setLastSyncTime(state: Ref<SyncState>) {
  const now = Date.now();
  state.value.lastSyncTime = now;
  if (import.meta.client) {
    localStorage.setItem("lastSyncTime", String(now));
  }
}

/** Start replication with Supabase for all collections */
export function startReplication(user: User): Promise<void> {
  if (currentRun?.userId === user.id) {
    return currentRun.ready;
  }

  const { $supabase } = useNuxtApp();
  const { supabaseUrl } = useRuntimeConfig().public;
  const sync = useSyncState();
  if (currentRun) {
    stopReplication();
  }

  async function requestDocuments(
    operation: "pull" | "push",
    payload: object,
  ): Promise<ReplicationDocument[]> {
    const { data, error } = await $supabase.auth.getSession();
    if (error) throw error;
    if (currentRun !== run || data.session?.user.id !== user.id) {
      throw new Error("No session available for this replication");
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/${operation}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(
        `Replication ${operation} failed: ${response.status} - ${await response.text()}`,
      );
    }

    const documents: unknown = await response.json();
    if (!Array.isArray(documents) || !documents.every(isReplicationDocument)) {
      throw new Error(`Invalid replication ${operation} response`);
    }
    return documents;
  }

  function createReplication(
    table: string,
    collection: RxCollection<ReplicationDocument>,
  ) {
    const state = replicateRxCollection<
      ReplicationDocument,
      PullCheckpoint | null
    >({
      collection,
      // The old identifier stored synthetic checkpoints, not server cursors.
      replicationIdentifier: `supabase-v2-${user.id}-${table}`,
      live: true,
      pull: {
        async handler(lastPulledCheckpoint, batchSize) {
          const documents = await requestDocuments("pull", {
            table,
            checkpoint: lastPulledCheckpoint ?? null,
            batchSize,
          });
          const lastDoc = documents.at(-1);
          return {
            documents,
            checkpoint: lastDoc
              ? { updatedAt: lastDoc.updatedAt, id: lastDoc.id }
              : (lastPulledCheckpoint ?? null),
          };
        },
        batchSize: 100,
      },
      push: {
        handler(docs) {
          return requestDocuments("push", {
            table,
            documents: docs.map((doc) => doc.newDocumentState),
          });
        },
        batchSize: 10,
      },
    });

    state.active$.subscribe((active) => {
      if (currentRun !== run) return;
      activeCollections[table] = active;
      sync.value.syncInProgress =
        Object.values(activeCollections).some(Boolean);
    });
    state.error$.subscribe((error) => {
      if (currentRun === run) sync.value.syncError = error.message;
    });

    return state;
  }

  const ready = stopping
    .then(async () => {
      if (currentRun !== run) return;
      const db = await getRxDB();
      if (currentRun !== run) return;
      for (const name of collectionNames) {
        const collection = db.collections[name];
        if (!collection) throw new Error(`${name} collection not found`);
        replicationStates[name] = createReplication(name, collection);
      }
    })
    .catch((error: unknown) => {
      if (currentRun === run) stopRun(sync);
      throw error;
    });
  const run: ReplicationRun = { userId: user.id, ready };
  currentRun = run;

  void ready
    .then(async () => {
      if (currentRun !== run) return;
      await Promise.all(
        Object.values(replicationStates).map((state) => state.awaitInSync()),
      );
      if (currentRun === run) setLastSyncTime(sync);
    })
    .catch((error: unknown) => {
      if (currentRun !== run) return;
      sync.value.syncError =
        error instanceof Error ? error.message : "Sync failed";
    });
  return ready;
}

/** Stop all replication (live queries persist in the background) */
export function stopReplication() {
  stopRun(useSyncState());
}

function stopRun(sync: Ref<SyncState>) {
  const states = Object.values(replicationStates);
  currentRun = null;
  for (const name of collectionNames) {
    delete replicationStates[name];
    delete activeCollections[name];
  }
  sync.value.syncInProgress = false;
  stopping = stopping
    .then(() => Promise.all(states.map((state) => state.cancel())))
    .then(() => undefined)
    .catch((error: unknown) => {
      sync.value.syncError =
        error instanceof Error ? error.message : "Failed to stop sync";
    });
}

/** Get replication states for monitoring */
export function getReplicationStates() {
  return replicationStates;
}

/** Check if any replication is currently active */
export function isReplicationActive() {
  return Object.values(replicationStates).some((state) => !state.isStopped());
}

/** Manually trigger sync (e.g., for "Sync Now" button) */
export async function manualSync(user: User) {
  const sync = useSyncState();
  sync.value.syncError = null;

  try {
    const resync = currentRun?.userId === user.id;
    const ready = startReplication(user);
    const run = currentRun;
    await ready;
    if (currentRun !== run) return;

    const states = Object.values(replicationStates);
    if (resync) {
      for (const state of states) state.reSync();
    }
    await Promise.all(states.map((state) => state.awaitInSync()));
    if (currentRun === run) setLastSyncTime(sync);
  } catch (error) {
    sync.value.syncError =
      error instanceof Error ? error.message : "Sync failed";
    throw error;
  }
}
