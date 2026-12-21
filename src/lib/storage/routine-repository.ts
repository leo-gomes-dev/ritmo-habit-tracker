import { getApp, getApps, initializeApp } from "firebase/app";
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore";
import { ACTIVITY_CATEGORIES, INITIAL_ROUTINE, type ActivityCategory, type ActivityPeriod, type RoutineData } from "@/lib/routine";

export const ROUTINE_STORAGE_KEY = "ritmo:lidia-gomes:v1";

export interface RoutineRepository {
  readonly mode: "local" | "firebase";
  load(): Promise<RoutineData>;
  save(data: RoutineData): Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isActivityCategory(value: unknown): value is ActivityCategory {
  return ACTIVITY_CATEGORIES.some((category) => category === value);
}

function isActivityPeriod(value: unknown): value is ActivityPeriod {
  return ["Manhã", "Tarde", "Noite", "Qualquer horário"].some((period) => period === value);
}

function isRoutineData(value: unknown): value is RoutineData {
  if (!isRecord(value) || !Array.isArray(value.activities) || !isRecord(value.completions)) return false;
  const activitiesValid = value.activities.every((activity) => isRecord(activity) &&
    typeof activity.id === "string" && typeof activity.name === "string" &&
    isActivityCategory(activity.category) && isActivityPeriod(activity.period));
  const completionsValid = Object.values(value.completions).every((day) => Array.isArray(day) && day.every((completion) =>
    isRecord(completion) && typeof completion.activityId === "string" &&
    typeof completion.activityName === "string" && isActivityCategory(completion.category)));
  return activitiesValid && completionsValid;
}

class LocalStorageRoutineRepository implements RoutineRepository {
  readonly mode = "local" as const;

  async load(): Promise<RoutineData> {
    if (typeof window === "undefined") return INITIAL_ROUTINE;
    try {
      const stored = window.localStorage.getItem(ROUTINE_STORAGE_KEY);
      if (!stored) return INITIAL_ROUTINE;
      const parsed: unknown = JSON.parse(stored);
      return isRoutineData(parsed) ? parsed : INITIAL_ROUTINE;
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
      const snapshot = await getDoc(doc(this.firestore, "routines", "lidia-gomes"));
      const documentData: unknown = snapshot.data();
      const remoteRoutine = isRecord(documentData) ? documentData.routine : undefined;
      if (snapshot.exists() && isRoutineData(remoteRoutine)) {
        await this.local.save(remoteRoutine);
        return remoteRoutine;
      }
      if (!snapshot.exists()) {
        const localData = await this.local.load();
        await setDoc(doc(this.firestore, "routines", "lidia-gomes"), { routine: localData });
        return localData;
      }
    } catch {
      // O cache local mantém o app utilizável quando Firestore não está acessível.
    }
    return this.local.load();
  }

  async save(data: RoutineData): Promise<void> {
    await this.local.save(data);
    try {
      await setDoc(doc(this.firestore, "routines", "lidia-gomes"), { routine: data });
    } catch {
      // A cópia local continua salva; o acesso remoto pode depender das regras do Firestore.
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
