import { getApp, getApps, initializeApp } from "firebase/app";
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";
import {
  DAILY_WATER_GOAL,
  DEFAULT_PROFILE,
  INITIAL_ROUTINE,
  isActivityCategory,
  isActivityPeriod,
  isAvatarColor,
  isAvatarIcon,
  isMood,
  type Activity,
  type Completion,
  type DayWellness,
  type ProfileSettings,
  type RoutineData,
} from "@/lib/routine";

export const ROUTINE_STORAGE_KEY = "ritmo:lidia-gomes:v1";

export interface RoutineRepository {
  readonly mode: "local" | "firebase";
  load(): Promise<RoutineData>;
  save(data: RoutineData): Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isActivity(value: unknown): value is Activity {
  return isRecord(value) && typeof value.id === "string" && typeof value.name === "string" &&
    typeof value.category === "string" && isActivityCategory(value.category) &&
    typeof value.period === "string" && isActivityPeriod(value.period);
}

function isCompletion(value: unknown): value is Completion {
  return isRecord(value) && typeof value.activityId === "string" && typeof value.activityName === "string" &&
    typeof value.category === "string" && isActivityCategory(value.category);
}

function isDayWellness(value: unknown): value is DayWellness {
  return isRecord(value) && typeof value.waterGlasses === "number" && Number.isInteger(value.waterGlasses) &&
    value.waterGlasses >= 0 && value.waterGlasses <= DAILY_WATER_GOAL &&
    (value.mood === null || (typeof value.mood === "string" && isMood(value.mood))) && typeof value.note === "string";
}

function isProfileSettings(value: unknown): value is ProfileSettings {
  return isRecord(value) && (value.photoDataUrl === null || typeof value.photoDataUrl === "string") &&
    typeof value.avatarIcon === "string" && isAvatarIcon(value.avatarIcon) &&
    typeof value.avatarColor === "string" && isAvatarColor(value.avatarColor);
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

  return {
    activities: value.activities,
    completions,
    wellness,
    profile: isProfileSettings(value.profile) ? value.profile : DEFAULT_PROFILE,
  };
}

class LocalStorageRoutineRepository implements RoutineRepository {
  readonly mode = "local" as const;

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
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ROUTINE_STORAGE_KEY, JSON.stringify(data));
    }
  }
}

class FirebaseRoutineRepository implements RoutineRepository {
  readonly mode = "firebase" as const;
  private readonly local = new LocalStorageRoutineRepository();
  private readonly firestore = getFirestore(getApps().length ? getApp() : initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  }));

  async load(): Promise<RoutineData> {
    try {
      const routineDocument = doc(this.firestore, "routines", "lidia-gomes");
      const snapshot = await getDoc(routineDocument);
      const documentData: unknown = snapshot.data();
      const remoteRoutine = isRecord(documentData) ? normalizeRoutineData(documentData.routine) : null;
      if (remoteRoutine) {
        await this.local.save(remoteRoutine);
        return remoteRoutine;
      }
      if (!snapshot.exists()) {
        const localData = await this.local.load();
        await setDoc(routineDocument, { routine: localData });
        return localData;
      }
    } catch {
      // O cache local mantém o app disponível se o Firestore não puder ser acessado.
    }
    return this.local.load();
  }

  async save(data: RoutineData): Promise<void> {
    await this.local.save(data);
    try {
      await setDoc(doc(this.firestore, "routines", "lidia-gomes"), { routine: data });
    } catch {
      // A cópia local continua salva; a nuvem depende das regras configuradas no Firebase.
    }
  }
}

export function createRoutineRepository(): RoutineRepository {
  const firebaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  );
  return firebaseConfigured ? new FirebaseRoutineRepository() : new LocalStorageRoutineRepository();
}
