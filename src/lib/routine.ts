export const ACTIVITY_CATEGORIES = [
  "Força",
  "Cardio",
  "Mobilidade",
  "Bem-estar",
] as const;
export const ACTIVITY_PERIODS = ["Manhã", "Tarde", "Noite", "Qualquer horário"] as const;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];
export type ActivityPeriod = (typeof ACTIVITY_PERIODS)[number];
export type DateKey = string;

export function isActivityCategory(value: string): value is ActivityCategory {
  return ACTIVITY_CATEGORIES.some((category) => category === value);
}

export function isActivityPeriod(value: string): value is ActivityPeriod {
  return ACTIVITY_PERIODS.some((period) => period === value);
}

export interface Activity {
  id: string;
  name: string;
  category: ActivityCategory;
  period: ActivityPeriod;
}

export interface Completion {
  activityId: string;
  activityName: string;
  category: ActivityCategory;
}

export interface RoutineData {
  activities: Activity[];
  completions: Record<string, Completion[]>;
}

export const INITIAL_ROUTINE: RoutineData = {
  activities: [
    { id: "strength", name: "Treino de força", category: "Força", period: "Manhã" },
    { id: "walk", name: "Cardio / caminhada", category: "Cardio", period: "Tarde" },
    { id: "stretch", name: "Alongamento", category: "Mobilidade", period: "Qualquer horário" },
    { id: "water", name: "Hidratação", category: "Bem-estar", period: "Qualquer horário" },
  ],
  completions: {},
};

export function getTodayKey(): DateKey {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function shiftDate(dateKey: DateKey, amount: number): DateKey {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + amount));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function formatDate(dateKey: DateKey, options: Intl.DateTimeFormatOptions = {}): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    ...options,
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}

export function getWeekDates(todayKey: DateKey): DateKey[] {
  const weekday = new Date(`${todayKey}T12:00:00Z`).getUTCDay();
  const mondayOffset = (weekday + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => shiftDate(todayKey, index - mondayOffset));
}

export function getCurrentStreak(data: RoutineData, todayKey: DateKey): number {
  let cursor = todayKey;
  const todayComplete = (data.completions[todayKey]?.length ?? 0) > 0;
  if (!todayComplete) cursor = shiftDate(cursor, -1);

  let streak = 0;
  while ((data.completions[cursor]?.length ?? 0) > 0) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
