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
  stopped: Promise<void>;
  cancelWaits: () => void;
}

const SYNC_USER_KEY = "coffee-log:sync-user-id";
const SYNC_ACCOUNT_ERROR =
  "Local data belongs to another account. Clear local data or sign in with the original account.";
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

async function settleSync(run: ReplicationRun, sync: Ref<SyncState>) {
  await Promise.race([
    run.stopped,
    Promise.all(
      Object.values(replicationStates).map((state) => state.awaitInSync()),
    ),
  ]);
  if (currentRun === run) setLastSyncTime(sync);
}

/** Start replication with Supabase for all collections */
export function startReplication(
  user: User,
  { resync = false } = {},
): Promise<void> {
  const existingRun = currentRun;
  if (existingRun?.userId === user.id) {
    if (!resync) return existingRun.ready;
    return existingRun.ready.then(() => {
      if (currentRun !== existingRun) return;
      for (const state of Object.values(replicationStates)) state.reSync();
    });
  }

  const { $supabase } = useNuxtApp();
  const { supabaseUrl } = useRuntimeConfig().public;
  const sync = useSyncState();
  if (currentRun) {
    stopReplication();
  }
  sync.value.syncError = null;

  function bindLocalData() {
    if (currentRun !== run) return;
    const owner = localStorage.getItem(SYNC_USER_KEY);
    if (owner === null) {
      localStorage.setItem(SYNC_USER_KEY, user.id);
    } else if (owner !== user.id) {
      sync.value.syncError = SYNC_ACCOUNT_ERROR;
      stopRun(sync);
    }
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
    if (localStorage.getItem(SYNC_USER_KEY) !== user.id) {
      throw new Error(SYNC_ACCOUNT_ERROR);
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
      if (navigator.locks) {
        await navigator.locks.request(SYNC_USER_KEY, bindLocalData);
      } else {
        bindLocalData();
      }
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
      if (currentRun === run) {
        sync.value.syncError =
          error instanceof Error ? error.message : "Sync failed";
        stopRun(sync);
      }
      throw error;
    });
  const { promise: stopped, resolve: cancelWaits } =
    Promise.withResolvers<void>();
  const run: ReplicationRun = { userId: user.id, ready, stopped, cancelWaits };
  currentRun = run;

  void ready
    .then(() => {
      if (currentRun !== run) return;
      return settleSync(run, sync);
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
  currentRun?.cancelWaits();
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

  const ready = startReplication(user, { resync: true });
  const run = currentRun;
  if (!run) return;
  try {
    await Promise.race([ready, run.stopped]);
    if (currentRun !== run) return;

    if (
      !Object.values(replicationStates).some((state) =>
        state.collection.database.isLeader(),
      )
    ) {
      return;
    }
    await settleSync(run, sync);
  } catch (error) {
    if (currentRun === run) {
      sync.value.syncError =
        error instanceof Error ? error.message : "Sync failed";
    }
    throw error;
  }
}
