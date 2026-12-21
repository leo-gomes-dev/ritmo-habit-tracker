export const ACTIVITY_CATEGORIES = ["Força", "Cardio", "Mobilidade", "Bem-estar"] as const;
export const ACTIVITY_PERIODS = ["Manhã", "Tarde", "Noite", "Qualquer horário"] as const;
export const MOOD_OPTIONS = ["energized", "good", "tired", "proud"] as const;
export const AVATAR_OPTIONS = ["sun", "sparkles", "flower", "heart"] as const;
export const AVATAR_COLORS = ["#7C5DFA", "#10B981", "#FF7A6B", "#FBBF24", "#38A3D1"] as const;
export const DAILY_WATER_GOAL = 8;
export const ACTIVITY_XP = 10;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];
export type ActivityPeriod = (typeof ACTIVITY_PERIODS)[number];
export type Mood = (typeof MOOD_OPTIONS)[number];
export type AvatarIcon = (typeof AVATAR_OPTIONS)[number];
export type AvatarColor = (typeof AVATAR_COLORS)[number];
export type DateKey = string;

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

export interface DayWellness {
  waterGlasses: number;
  mood: Mood | null;
  note: string;
}

export interface ProfileSettings {
  displayName: string;
  photoDataUrl: string | null;
  avatarIcon: AvatarIcon;
  avatarColor: AvatarColor;
}

export interface RoutineData {
  activities: Activity[];
  completions: Record<string, Completion[]>;
  wellness: Record<string, DayWellness>;
  profile: ProfileSettings;
}

export const DEFAULT_PROFILE: ProfileSettings = {
  displayName: "Visitante",
  photoDataUrl: null,
  avatarIcon: "sparkles",
  avatarColor: "#7C5DFA",
};

export const DEFAULT_DAY_WELLNESS: DayWellness = {
  waterGlasses: 0,
  mood: null,
  note: "",
};

export const INITIAL_ROUTINE: RoutineData = {
  activities: [
    { id: "strength", name: "Treino de força", category: "Força", period: "Manhã" },
    { id: "walk", name: "Cardio / caminhada", category: "Cardio", period: "Tarde" },
    { id: "stretch", name: "Alongamento", category: "Mobilidade", period: "Qualquer horário" },
    { id: "water", name: "Hidratação", category: "Bem-estar", period: "Qualquer horário" },
  ],
  completions: {},
  wellness: {},
  profile: DEFAULT_PROFILE,
};

export function isActivityCategory(value: string): value is ActivityCategory {
  return ACTIVITY_CATEGORIES.some((category) => category === value);
}

export function isActivityPeriod(value: string): value is ActivityPeriod {
  return ACTIVITY_PERIODS.some((period) => period === value);
}

export function isMood(value: string): value is Mood {
  return MOOD_OPTIONS.some((mood) => mood === value);
}

export function isAvatarIcon(value: string): value is AvatarIcon {
  return AVATAR_OPTIONS.some((icon) => icon === value);
}

export function isAvatarColor(value: string): value is AvatarColor {
  return AVATAR_COLORS.some((color) => color === value);
}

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
  if ((data.completions[todayKey]?.length ?? 0) === 0) cursor = shiftDate(cursor, -1);
  let streak = 0;
  while ((data.completions[cursor]?.length ?? 0) > 0) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function getLongestStreak(data: RoutineData): number {
  const dates = Object.keys(data.completions).filter((date) => (data.completions[date]?.length ?? 0) > 0).sort();
  let longest = 0;
  let current = 0;
  let previous: string | null = null;
  for (const date of dates) {
    current = previous && shiftDate(previous, 1) === date ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = date;
  }
  return longest;
}

export function hasActiveWeek(data: RoutineData): boolean {
  const activeDaysByWeek: Record<string, Set<string>> = {};
  for (const date of Object.keys(data.completions)) {
    if ((data.completions[date]?.length ?? 0) === 0) continue;
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    const monday = shiftDate(date, -((weekday + 6) % 7));
    activeDaysByWeek[monday] ??= new Set<string>();
    activeDaysByWeek[monday].add(date);
  }
  return Object.values(activeDaysByWeek).some((days) => days.size >= 5);
}

export function getTotalXp(data: RoutineData): number {
  const completedActivities = Object.values(data.completions).reduce((total, day) => total + day.length, 0);
  return completedActivities * ACTIVITY_XP;
}

export function getLevel(totalXp: number): { level: number; title: string; currentXp: number; nextLevelXp: number } {
  const level = Math.floor(totalXp / 100) + 1;
  const titles = ["Começando a se mexer", "Cheia de energia", "Movimento com brilho", "Superconstante"];
  return {
    level,
    title: titles[Math.min(level - 1, titles.length - 1)],
    currentXp: totalXp % 100,
    nextLevelXp: 100,
  };
}

export function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
