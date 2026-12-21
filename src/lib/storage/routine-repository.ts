import { doc, getDoc, setDoc } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_PERIODS,
  DAILY_WATER_GOAL,
  DEFAULT_PROFILE,
  INITIAL_ROUTINE,
  isMood,
  isAvatarColor,
  isAvatarIcon,
  type Activity,
  type Completion,
  type DayWellness,
  type ProfileSettings,
  type RoutineData,
} from "@/lib/routine";
import { getFirebaseClient } from "@/lib/firebase/client";

export const ROUTINE_STORAGE_KEY = "ritmo:user:v1";
const PENDING_STORAGE_KEY = `${ROUTINE_STORAGE_KEY}:pending`;

export type SyncStatus = "local" | "syncing" | "synced" | "offline";

export interface RepositoryCallbacks {
  onData?: (data: RoutineData) => void;
  onStatus?: (status: SyncStatus) => void;
}

export interface RoutineRepository {
  load(): Promise<RoutineData>;
  save(data: RoutineData): Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isActivity(value: unknown): value is Activity {
  return isRecord(value) && typeof value.id === "string" && typeof value.name === "string" &&
    typeof value.category === "string" && ACTIVITY_CATEGORIES.some((category) => category === value.category) &&
    typeof value.period === "string" && ACTIVITY_PERIODS.some((period) => period === value.period);
}

function isCompletion(value: unknown): value is Completion {
  return isRecord(value) && typeof value.activityId === "string" && typeof value.activityName === "string" &&
    typeof value.category === "string" && ACTIVITY_CATEGORIES.some((category) => category === value.category);
}

function isDayWellness(value: unknown): value is DayWellness {
  return isRecord(value) && typeof value.waterGlasses === "number" && Number.isInteger(value.waterGlasses) &&
    value.waterGlasses >= 0 && value.waterGlasses <= DAILY_WATER_GOAL &&
    (value.mood === null || (typeof value.mood === "string" && isMood(value.mood))) && typeof value.note === "string";
}

function normalizeProfile(value: unknown): ProfileSettings {
  if (!isRecord(value)) return DEFAULT_PROFILE;
  const avatarIcon = typeof value.avatarIcon === "string" && isAvatarIcon(value.avatarIcon)
    ? value.avatarIcon
    : DEFAULT_PROFILE.avatarIcon;
  const avatarColor = typeof value.avatarColor === "string" && isAvatarColor(value.avatarColor)
    ? value.avatarColor
    : DEFAULT_PROFILE.avatarColor;
  return {
    displayName: typeof value.displayName === "string" && value.displayName.trim()
      ? value.displayName.trim().slice(0, 48)
      : DEFAULT_PROFILE.displayName,
    photoDataUrl: typeof value.photoDataUrl === "string" && value.photoDataUrl.startsWith("data:image/jpeg;base64,")
      ? value.photoDataUrl
      : null,
    avatarIcon,
    avatarColor,
  };
}

function normalizeRoutineData(value: unknown): RoutineData | null {
  if (!isRecord(value) || !Array.isArray(value.activities) || !value.activities.every(isActivity) || !isRecord(value.completions)) return null;

  const completions: Record<string, Completion[]> = {};
  for (const [date, day] of Object.entries(value.completions)) {
    if (!Array.isArray(day) || !day.every(isCompletion)) return null;
    completions[date] = day;
  }

  const wellness: Record<string, DayWellness> = {};
  if (value.wellness !== undefined) {
    if (!isRecord(value.wellness)) return null;
    for (const [date, day] of Object.entries(value.wellness)) {
      if (!isDayWellness(day)) return null;
      wellness[date] = day;
    }
  }

  return { activities: value.activities, completions, wellness, profile: normalizeProfile(value.profile) };
}

class LocalStorageRoutineRepository implements RoutineRepository {
  async load(): Promise<RoutineData> {
    if (typeof window === "undefined") return INITIAL_ROUTINE;
    try {
      const stored = window.localStorage.getItem(ROUTINE_STORAGE_KEY);
      if (!stored) return INITIAL_ROUTINE;
      return normalizeRoutineData(JSON.parse(stored)) ?? INITIAL_ROUTINE;
    } catch {
      return INITIAL_ROUTINE;
    }
  }

  async save(data: RoutineData): Promise<void> {
    if (typeof window !== "undefined") window.localStorage.setItem(ROUTINE_STORAGE_KEY, JSON.stringify(data));
  }
}

class FirebaseRoutineRepository implements RoutineRepository {
  private readonly local = new LocalStorageRoutineRepository();
  private readonly callbacks: RepositoryCallbacks;
  private userId: string | null = null;
  private latestData: RoutineData | null = null;
  private revision = 0;
  private connection: Promise<void> | null = null;
  private uploadQueue: Promise<void> = Promise.resolve();

  constructor(callbacks: RepositoryCallbacks) {
    this.callbacks = callbacks;
    if (typeof window !== "undefined") window.addEventListener("online", this.handleOnline);
  }

  async load(): Promise<RoutineData> {
    const localData = await this.local.load();
    this.latestData = localData;
    this.callbacks.onStatus?.("syncing");
    void this.connect();
    return localData;
  }

  async save(data: RoutineData): Promise<void> {
    this.setLocalChangesPending(true);
    await this.local.save(data);
    this.latestData = data;
    this.revision += 1;
    if (this.userId) this.enqueueUpload(data, this.revision);
    else void this.connect();
  }

  private readonly handleOnline = () => {
    if (this.userId && this.latestData) this.enqueueUpload(this.latestData, this.revision);
    else void this.connect();
  };

  private hasLocalChangesPending(): boolean {
    return typeof window !== "undefined" && window.localStorage.getItem(PENDING_STORAGE_KEY) === "true";
  }

  private setLocalChangesPending(pending: boolean): void {
    if (typeof window === "undefined") return;
    try {
      if (pending) window.localStorage.setItem(PENDING_STORAGE_KEY, "true");
      else window.localStorage.removeItem(PENDING_STORAGE_KEY);
    } catch {
      // A restrição de armazenamento não deve bloquear as interações na tela.
    }
  }

  private connect(): Promise<void> {
    if (this.connection) return this.connection;
    this.connection = this.synchronize().finally(() => { this.connection = null; });
    return this.connection;
  }

  private async synchronize(): Promise<void> {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      this.callbacks.onStatus?.("offline");
      return;
    }
    this.callbacks.onStatus?.("syncing");
    const startingRevision = this.revision;
    try {
      const { auth, firestore } = getFirebaseClient();
      const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
      this.userId = user.uid;
      const userDocument = doc(firestore, "users", user.uid);
      const snapshot = await getDoc(userDocument);
      const remoteData = snapshot.exists() ? normalizeRoutineData(snapshot.data()) : null;
      const hasPendingLocalChanges = this.hasLocalChangesPending();

      if (remoteData && this.revision === startingRevision && !hasPendingLocalChanges) {
        this.latestData = remoteData;
        await this.local.save(remoteData);
        this.callbacks.onData?.(remoteData);
        this.callbacks.onStatus?.("synced");
        return;
      }

      const dataToUpload = this.latestData ?? INITIAL_ROUTINE;
      const uploadRevision = this.revision;
      await setDoc(userDocument, dataToUpload);
      if (uploadRevision === this.revision) {
        this.setLocalChangesPending(false);
        this.callbacks.onStatus?.("synced");
      }
    } catch {
      this.callbacks.onStatus?.("offline");
    }
  }

  private enqueueUpload(data: RoutineData, revision: number): void {
    if (!this.userId) return;
    const uid = this.userId;
    this.callbacks.onStatus?.("syncing");
    this.uploadQueue = this.uploadQueue.catch(() => undefined).then(async () => {
      try {
        const { firestore } = getFirebaseClient();
        await setDoc(doc(firestore, "users", uid), data);
        if (revision === this.revision) {
          this.setLocalChangesPending(false);
          this.callbacks.onStatus?.("synced");
        }
      } catch {
        this.callbacks.onStatus?.("offline");
      }
    });
  }
}

export function createRoutineRepository(callbacks: RepositoryCallbacks = {}): RoutineRepository {
  if (typeof window === "undefined") return new LocalStorageRoutineRepository();
  try {
    return new FirebaseRoutineRepository(callbacks);
  } catch {
    callbacks.onStatus?.("local");
    return new LocalStorageRoutineRepository();
  }
}
