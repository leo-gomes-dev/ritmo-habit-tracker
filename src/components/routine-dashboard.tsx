"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import InstallAppButton from "@/components/install-app-button";
import {
  Activity as ActivityIcon,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Cloud,
  CloudOff,
  Clock3,
  CloudMoon,
  Droplet,
  Dumbbell,
  Flower2,
  Footprints,
  GlassWater,
  Heart,
  ImagePlus,
  Leaf,
  Medal,
  Pencil,
  Plus,
  RefreshCw,
  Smile,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_PERIODS,
  ACTIVITY_XP,
  AVATAR_COLORS,
  AVATAR_OPTIONS,
  DAILY_WATER_GOAL,
  DEFAULT_DAY_WELLNESS,
  DEFAULT_PROFILE,
  createId,
  formatDate,
  getCurrentStreak,
  hasActiveWeek,
  getLevel,
  getLongestStreak,
  getTodayKey,
  getTotalXp,
  getWeekDates,
  isActivityCategory,
  isActivityPeriod,
  isAvatarColor,
  shiftDate,
  type Activity,
  type ActivityCategory,
  type ActivityPeriod,
  type AvatarIcon,
  type DateKey,
  type Mood,
  type RoutineData,
} from "@/lib/routine";
import {
  createRoutineRepository,
  type RoutineRepository,
  type SyncStatus,
} from "@/lib/storage/routine-repository";

const WEEKDAY_LABELS = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];
const MOODS: { value: Mood; label: string; icon: typeof Zap }[] = [
  { value: "energized", label: "Cheia de energia", icon: Zap },
  { value: "good", label: "Bem", icon: Smile },
  { value: "tired", label: "Cansada", icon: CloudMoon },
  { value: "proud", label: "Orgulhosa", icon: Heart },
];

function categoryIcon(category: ActivityCategory) {
  if (category === "Força") return Dumbbell;
  if (category === "Cardio") return Footprints;
  if (category === "Mobilidade") return ActivityIcon;
  return Heart;
}

function categoryTone(category: ActivityCategory) {
  if (category === "Força") return "purple";
  if (category === "Cardio") return "coral";
  if (category === "Mobilidade") return "mint";
  return "blue";
}

function AvatarIllustration({
  icon,
  size = 21,
}: {
  icon: AvatarIcon;
  size?: number;
}) {
  if (icon === "sun") return <Sun size={size} />;
  if (icon === "flower") return <Flower2 size={size} />;
  if (icon === "heart") return <Heart size={size} />;
  return <Sparkles size={size} />;
}

function emptyForm(): {
  name: string;
  category: ActivityCategory;
  period: ActivityPeriod;
} {
  return { name: "", category: "Força", period: "Manhã" };
}

function SyncIndicator({ status }: { status: SyncStatus }) {
  const Icon =
    status === "synced"
      ? Cloud
      : status === "offline"
        ? CloudOff
        : status === "syncing"
          ? RefreshCw
          : Circle;
  const label =
    status === "synced"
      ? "Sincronizado na nuvem"
      : status === "offline"
        ? "Modo offline"
        : status === "syncing"
          ? "Conectando…"
          : "Salvo neste dispositivo";
  return (
    <span className={`storage-status sync-${status}`} aria-live="polite">
      <Icon size={12} />
      {label}
    </span>
  );
}

export default function RoutineDashboard() {
  const repositoryRef = useRef<RoutineRepository | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [data, setData] = useState<RoutineData | null>(null);
  const [selectedDate, setSelectedDate] = useState<DateKey | "">("");
  const [todayKey, setTodayKey] = useState<DateKey>("");
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("syncing");
  const [formOpen, setFormOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [noteDraft, setNoteDraft] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [profileNameDraft, setProfileNameDraft] = useState("Visitante");

  useEffect(() => {
    const repository = createRoutineRepository({
      onData: setData,
      onStatus: setSyncStatus,
    });
    repositoryRef.current = repository;
    const today = getTodayKey();
    setTodayKey(today);
    setSelectedDate(today);
    void repository.load().then(setData);
  }, []);

  const weekDates = useMemo(
    () => (todayKey ? getWeekDates(todayKey) : []),
    [todayKey],
  );
  const selectedWellness =
    selectedDate && data
      ? (data.wellness[selectedDate] ?? DEFAULT_DAY_WELLNESS)
      : DEFAULT_DAY_WELLNESS;
  useEffect(
    () => setNoteDraft(selectedWellness.note),
    [selectedDate, selectedWellness.note],
  );

  const selectedCompletions =
    selectedDate && data ? (data.completions[selectedDate] ?? []) : [];
  const selectedCompletedIds = new Set(
    selectedCompletions.map((completion) => completion.activityId),
  );
  const activeIds = new Set(
    data?.activities.map((activity) => activity.id) ?? [],
  );
  const completedCount = selectedCompletions.length;
  const activityCount =
    (data?.activities.length ?? 0) +
    selectedCompletions.filter(
      (completion) => !activeIds.has(completion.activityId),
    ).length;
  const dailyProgress = activityCount
    ? Math.round((completedCount / activityCount) * 100)
    : 0;
  const completedWeekDays = data
    ? weekDates.filter((date) => (data.completions[date]?.length ?? 0) > 0)
        .length
    : 0;
  const streak = data ? getCurrentStreak(data, todayKey) : 0;
  const totalXp = data ? getTotalXp(data) : 0;
  const level = getLevel(totalXp);
  const historyDates = data
    ? [
        ...new Set([
          ...Object.keys(data.completions),
          ...Object.keys(data.wellness),
        ]),
      ]
        .filter(
          (date) =>
            (data.completions[date]?.length ?? 0) > 0 ||
            Boolean(data.wellness[date]?.mood) ||
            (data.wellness[date]?.waterGlasses ?? 0) > 0,
        )
        .sort()
        .reverse()
        .slice(0, 14)
    : [];

  function updateData(updater: (current: RoutineData) => RoutineData) {
    setData((current) => {
      if (!current) return current;
      const next = updater(current);
      void repositoryRef.current?.save(next);
      return next;
    });
  }

  function showCelebration(message: string) {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(""), 2600);
  }

  function updateWellness(changes: Partial<typeof DEFAULT_DAY_WELLNESS>) {
    if (!selectedDate) return;
    updateData((current) => ({
      ...current,
      wellness: {
        ...current.wellness,
        [selectedDate]: {
          ...DEFAULT_DAY_WELLNESS,
          ...current.wellness[selectedDate],
          ...changes,
        },
      },
    }));
  }

  function setWaterGlasses(count: number) {
    const nextCount = Math.max(0, Math.min(DAILY_WATER_GOAL, count));
    updateWellness({ waterGlasses: nextCount });
    if (
      selectedWellness.waterGlasses < DAILY_WATER_GOAL &&
      nextCount === DAILY_WATER_GOAL
    ) {
      showCelebration("Meta de água alcançada. Arrasou!");
    }
  }

  function toggleActivity(activity: Activity) {
    if (!selectedDate) return;
    const completing = !selectedCompletedIds.has(activity.id);
    const becomesComplete = completing && completedCount + 1 >= activityCount;
    updateData((current) => {
      const day = current.completions[selectedDate] ?? [];
      const nextDay = completing
        ? [
            ...day,
            {
              activityId: activity.id,
              activityName: activity.name,
              category: activity.category,
            },
          ]
        : day.filter((completion) => completion.activityId !== activity.id);
      return {
        ...current,
        completions: { ...current.completions, [selectedDate]: nextDay },
      };
    });
    if (completing)
      showCelebration(
        becomesComplete
          ? "Você fechou sua rotina de hoje. Mandou bem!"
          : `Mais um passo no seu ritmo. +${ACTIVITY_XP} XP!`,
      );
  }

  function openNewActivity() {
    setEditingId(null);
    setForm(emptyForm());
    setFormOpen(true);
  }

  function openEditActivity(activity: Activity) {
    setEditingId(activity.id);
    setForm({
      name: activity.name,
      category: activity.category,
      period: activity.period,
    });
    setFormOpen(true);
  }

  function deleteActivity(activity: Activity) {
    if (
      !window.confirm(
        `Tirar “${activity.name}” da sua rotina? O histórico vai continuar guardado.`,
      )
    )
      return;
    updateData((current) => ({
      ...current,
      activities: current.activities.filter((item) => item.id !== activity.id),
    }));
  }

  async function saveProfilePhoto(file: File | undefined) {
    if (!file || !data) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("Escolha uma imagem para o seu perfil.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError("A imagem precisa ter menos de 10 MB.");
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 360 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Não foi possível preparar a imagem.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const photoDataUrl = canvas.toDataURL("image/jpeg", 0.76);
      updateData((current) => ({
        ...current,
        profile: { ...current.profile, photoDataUrl },
      }));
      showCelebration("Foto nova, que legal!");
    } catch {
      setPhotoError("Não consegui abrir essa imagem. Tente outra foto.");
    }
  }

  function selectHistoryDate(date: DateKey) {
    setSelectedDate(date);
    document
      .getElementById("rotina-do-dia")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const greetingDate = selectedDate
    ? formatDate(selectedDate, {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "Carregando data";
  const displayedDate =
    greetingDate.charAt(0).toLocaleUpperCase("pt-BR") + greetingDate.slice(1);
  const allCompletions = data ? Object.values(data.completions).flat() : [];
  const hasFirstStep = allCompletions.length > 0;
  const hasThreeDays = data ? getLongestStreak(data) >= 3 : false;
  const hasEarnedActiveWeek = data ? hasActiveWeek(data) : false;
  const hasHydrationMedal = data
    ? Object.values(data.wellness).some(
        (day) => day.waterGlasses >= DAILY_WATER_GOAL,
      )
    : false;
  const earnedMedals = [
    hasFirstStep,
    hasThreeDays,
    hasEarnedActiveWeek,
    hasHydrationMedal,
  ].filter(Boolean).length;

  return (
    <main className="dashboard-shell">
      {toastMessage && (
        <div className="celebration-toast" role="status" aria-live="polite">
          <span className="toast-confetti" aria-hidden="true">
            {Array.from({ length: 9 }, (_, index) => (
              <i key={index} />
            ))}
          </span>
          <span className="toast-icon">
            <Sparkles size={18} />
          </span>
          <strong>{toastMessage}</strong>
        </div>
      )}

      <header className="app-header" id="inicio">
        <a className="brand" href="#inicio" aria-label="Ritmo, início">
          <span className="brand-symbol">
            <ActivityIcon size={20} strokeWidth={2.3} />
          </span>
          <span>
            ritmo<span className="brand-period">.</span>
          </span>
        </a>
        <div className="header-date">
          <CalendarDays size={15} />
          <span>{selectedDate === todayKey ? "HOJE" : "DIA ESCOLHIDO"}</span>
          <strong>{displayedDate}</strong>
        </div>
        <InstallAppButton />
        <button
          type="button"
          className="profile-chip"
          disabled={!data}
          onClick={() => {
            setPhotoError("");
            setProfileNameDraft(data?.profile.displayName ?? "Visitante");
            setProfileOpen(true);
          }}
          aria-label={`Personalizar o perfil de ${data?.profile.displayName ?? "Visitante"}`}
        >
          <span
            className="profile-avatar"
            style={{
              backgroundColor:
                data?.profile.avatarColor ?? DEFAULT_PROFILE.avatarColor,
            }}
          >
            {data?.profile.photoDataUrl ? (
              <Image
                src={data.profile.photoDataUrl}
                alt=""
                width={38}
                height={38}
                unoptimized
              />
            ) : (
              <AvatarIllustration
                icon={data?.profile.avatarIcon ?? DEFAULT_PROFILE.avatarIcon}
                size={19}
              />
            )}
          </span>
          <span className="profile-meta">
            <span className="profile-name">
              {data?.profile.displayName ?? "Visitante"}
            </span>
            <SyncIndicator status={syncStatus} />
          </span>
          <Pencil size={13} className="profile-edit-icon" />
        </button>
      </header>

      <section className="welcome-grid">
        <div className="welcome-copy">
          <p className="overline">
            <Sparkles size={14} /> UM PASSO DE CADA VEZ
          </p>
          <h1>
            Oi, {data?.profile.displayName ?? "Visitante"}!
            <br />
            <em>Bora se movimentar?</em>
          </h1>
          <p className="welcome-subtitle">
            Seu corpo merece carinho, pausa e movimento do seu jeito.
          </p>
        </div>
        <aside className="streak-card">
          <span className="streak-icon">
            <Zap size={18} fill="currentColor" />
          </span>
          <span className="streak-number">{streak}</span>
          <span className="streak-caption">
            {streak === 1 ? "dia no seu ritmo" : "dias no seu ritmo"}
          </span>
          <span className="streak-note">constância, sem pressa</span>
        </aside>
      </section>

      <section
        className="level-card"
        aria-label={`Nível ${level.level}: ${level.title}. ${totalXp} pontos de energia.`}
      >
        <div className="level-badge">
          <Star size={20} fill="currentColor" />
        </div>
        <div className="level-info">
          <div className="level-title-line">
            <div>
              <span className="eyebrow">SEU NÍVEL</span>
              <h2>
                Nível {level.level} <span>·</span> {level.title}
              </h2>
            </div>
            <span className="xp-total">
              <Zap size={14} fill="currentColor" /> {totalXp} XP
            </span>
          </div>
          <div className="xp-track">
            <span style={{ width: `${level.currentXp}%` }} />
          </div>
          <p>
            {level.currentXp} de {level.nextLevelXp} XP para o próximo nível
          </p>
        </div>
        <div className="level-sparkles" aria-hidden="true">
          <Sparkles size={24} />
        </div>
      </section>

      <section className="week-card" aria-label="Progresso da semana atual">
        <div className="week-heading">
          <div>
            <span className="eyebrow">SUA SEMANA</span>
            <h2>Olha quanta coisa você já fez!</h2>
          </div>
          <span className="week-total">
            {completedWeekDays}
            <small>/ 7 dias</small>
          </span>
        </div>
        <div className="week-days">
          {weekDates.map((date, index) => {
            const isComplete = Boolean(data?.completions[date]?.length);
            const isToday = date === todayKey;
            return (
              <button
                type="button"
                key={date}
                className={`week-day ${isComplete ? "week-day-complete" : ""} ${isToday ? "week-day-today" : ""}`}
                onClick={() => setSelectedDate(date)}
                aria-label={`${WEEKDAY_LABELS[index]}, ${formatDate(date, { day: "numeric", month: "long" })}${isComplete ? ", com atividade concluída" : ""}`}
                aria-pressed={selectedDate === date}
              >
                <span>{WEEKDAY_LABELS[index]}</span>
                <i>
                  {isComplete ? (
                    <Check size={15} />
                  ) : (
                    <span>{formatDate(date, { day: "numeric" })}</span>
                  )}
                </i>
              </button>
            );
          })}
        </div>
        <div className="week-progress-track">
          <span style={{ width: `${(completedWeekDays / 7) * 100}%` }} />
        </div>
      </section>

      <section className="routine-section" id="rotina-do-dia">
        <div className="section-heading">
          <div>
            <p className="eyebrow">UM DIA DE CADA VEZ</p>
            <h2>Minha rotina de hoje</h2>
            <p className="section-subtitle">
              {completedCount} de {activityCount} atividades feitas{" "}
              <span>·</span> {dailyProgress}% no seu ritmo
            </p>
          </div>
          <div className="date-controls">
            <button
              type="button"
              className="icon-button"
              onClick={() =>
                selectedDate && setSelectedDate(shiftDate(selectedDate, -1))
              }
              aria-label="Dia anterior"
            >
              <ArrowLeft size={17} />
            </button>
            <label className="date-picker">
              <CalendarDays size={16} />
              <span>
                {selectedDate
                  ? formatDate(selectedDate, { day: "numeric", month: "short" })
                  : "Data"}
              </span>
              <ChevronDown size={14} />
              <input
                aria-label="Escolher data da rotina"
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
              />
            </label>
            <button
              type="button"
              className="icon-button"
              onClick={() =>
                selectedDate && setSelectedDate(shiftDate(selectedDate, 1))
              }
              aria-label="Próximo dia"
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <div className="daily-progress">
          <span style={{ width: `${dailyProgress}%` }} />
        </div>
        {!data ? (
          <div className="loading-card">Preparando sua rotina…</div>
        ) : data.activities.length === 0 ? (
          <div className="empty-card">
            <span className="empty-icon">
              <Leaf size={22} />
            </span>
            <strong>Seu dia começa com um plano leve</strong>
            <p>Adicione algo que seja gostoso para você.</p>
          </div>
        ) : (
          <div className="activity-list">
            {data.activities.map((activity) => {
              const isComplete = selectedCompletedIds.has(activity.id);
              const Icon = categoryIcon(activity.category);
              return (
                <article
                  className={`activity-card ${isComplete ? "activity-complete" : ""}`}
                  key={activity.id}
                >
                  <button
                    type="button"
                    className={`activity-toggle ${isComplete ? "activity-toggle-complete" : ""}`}
                    onClick={() => toggleActivity(activity)}
                    aria-label={`${isComplete ? "Desmarcar" : "Concluir"} ${activity.name}`}
                    aria-pressed={isComplete}
                  >
                    {isComplete ? <Check size={18} /> : <Circle size={19} />}
                  </button>
                  <span
                    className={`activity-icon tone-${categoryTone(activity.category)}`}
                  >
                    <Icon size={19} strokeWidth={1.9} />
                  </span>
                  <div className="activity-info">
                    <strong>{activity.name}</strong>
                    <span>
                      <span className="category-label">
                        {activity.category}
                      </span>
                      <i>·</i>
                      <Clock3 size={12} />
                      {activity.period}
                    </span>
                  </div>
                  <div className="activity-actions">
                    <button
                      type="button"
                      onClick={() => openEditActivity(activity)}
                      aria-label={`Editar ${activity.name}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteActivity(activity)}
                      aria-label={`Excluir ${activity.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <button
          type="button"
          className="add-activity-button"
          onClick={openNewActivity}
          disabled={!data}
        >
          <span>
            <Plus size={17} />
          </span>{" "}
          Adicionar atividade
        </button>
      </section>

      <section className="wellness-grid" aria-label="Bem-estar do dia">
        <article className="wellness-card water-card">
          <div className="mini-card-heading">
            <span className="mini-card-icon water-icon">
              <GlassWater size={18} />
            </span>
            <div>
              <p className="eyebrow">UM GOLE DE CADA VEZ</p>
              <h2>Água do dia</h2>
            </div>
            <span className="water-count">
              {selectedWellness.waterGlasses}
              <small>/{DAILY_WATER_GOAL}</small>
            </span>
          </div>
          <p className="water-help">
            Cada copo conta. Você não precisa acertar tudo.
          </p>
          <div className="water-cups">
            {Array.from({ length: DAILY_WATER_GOAL }, (_, index) => (
              <button
                type="button"
                key={index}
                className={`water-cup ${selectedWellness.waterGlasses > index ? "water-cup-filled" : ""}`}
                onClick={() =>
                  setWaterGlasses(
                    selectedWellness.waterGlasses === index + 1
                      ? index
                      : index + 1,
                  )
                }
                aria-label={`${selectedWellness.waterGlasses > index ? "Desmarcar" : "Registrar"} copo ${index + 1}`}
                aria-pressed={selectedWellness.waterGlasses > index}
              >
                <GlassWater size={20} strokeWidth={1.8} />
              </button>
            ))}
          </div>
          <div className="water-bottom">
            <span>
              {selectedWellness.waterGlasses >= DAILY_WATER_GOAL
                ? "Meta alcançada!"
                : `${DAILY_WATER_GOAL - selectedWellness.waterGlasses} copos para sua meta`}
            </span>
            <button
              type="button"
              onClick={() => setWaterGlasses(selectedWellness.waterGlasses + 1)}
              aria-label="Adicionar um copo de água"
            >
              <Plus size={15} /> adicionar
            </button>
          </div>
        </article>

        <article className="wellness-card mood-card">
          <div className="mini-card-heading">
            <span className="mini-card-icon mood-icon">
              <Heart size={18} />
            </span>
            <div>
              <p className="eyebrow">COMO FOI PRA VOCÊ?</p>
              <h2>Meu humor e energia</h2>
            </div>
          </div>
          <div className="mood-options">
            {MOODS.map(({ value, label, icon: Icon }) => (
              <button
                type="button"
                key={value}
                className={`mood-option ${selectedWellness.mood === value ? "mood-selected" : ""}`}
                onClick={() =>
                  updateWellness({
                    mood: selectedWellness.mood === value ? null : value,
                  })
                }
                aria-pressed={selectedWellness.mood === value}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <label className="note-label">
            Uma notinha sobre hoje{" "}
            <textarea
              maxLength={240}
              rows={2}
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              onBlur={() => {
                if (selectedDate && noteDraft !== selectedWellness.note)
                  updateWellness({ note: noteDraft });
              }}
              placeholder="Vale uma palavra ou uma frase…"
            />
          </label>
          <span className="note-counter">{noteDraft.length}/240</span>
        </article>
      </section>

      <section className="medals-section">
        <div className="section-heading medals-heading">
          <div>
            <p className="eyebrow">CADA PASSO TEM SEU BRILHO</p>
            <h2>Conquistas</h2>
            <p className="section-subtitle">
              Medalhas para celebrar o que você já fez.
            </p>
          </div>
          <span className="medal-total">
            <Medal size={16} /> {earnedMedals}/4
          </span>
        </div>
        <div className="medal-grid">
          <article
            className={`medal-card ${hasFirstStep ? "medal-earned" : ""}`}
          >
            <span className="medal-art">
              <Footprints size={20} />
            </span>
            <strong>Primeiro passo</strong>
            <small>
              {hasFirstStep ? "Você começou!" : "Ao concluir uma atividade"}
            </small>
          </article>
          <article
            className={`medal-card ${hasThreeDays ? "medal-earned" : ""}`}
          >
            <span className="medal-art">
              <Zap size={20} />
            </span>
            <strong>Três dias no ritmo</strong>
            <small>
              {hasThreeDays
                ? "Constância linda!"
                : "3 dias seguidos com movimento"}
            </small>
          </article>
          <article
            className={`medal-card ${hasEarnedActiveWeek ? "medal-earned" : ""}`}
          >
            <span className="medal-art">
              <Trophy size={20} />
            </span>
            <strong>Semana ativa</strong>
            <small>
              {hasEarnedActiveWeek
                ? "Olha só você!"
                : "Movimento em 5 dias da semana"}
            </small>
          </article>
          <article
            className={`medal-card ${hasHydrationMedal ? "medal-earned" : ""}`}
          >
            <span className="medal-art">
              <Droplet size={20} />
            </span>
            <strong>Hidratação em dia</strong>
            <small>
              {hasHydrationMedal
                ? "Brilhou na hidratação!"
                : "Meta de água alcançada em um dia"}
            </small>
          </article>
        </div>
      </section>

      <section className="history-section" aria-labelledby="history-title">
        <div className="section-heading history-heading">
          <div>
            <p className="eyebrow">CADA DIA CONTA</p>
            <h2 id="history-title">Sua evolução</h2>
            <p className="section-subtitle">
              Dias e momentos que você guardou.
            </p>
          </div>
          <span className="history-icon">
            <CalendarDays size={20} />
          </span>
        </div>
        {historyDates.length === 0 ? (
          <div className="history-empty">
            <CheckCircle2 size={17} /> Seu primeiro dia vai aparecer aqui. Sem
            pressa.
          </div>
        ) : (
          <div className="history-list">
            {historyDates.map((date) => {
              const completions = data?.completions[date] ?? [];
              const wellness = data?.wellness[date] ?? DEFAULT_DAY_WELLNESS;
              const isSelected = date === selectedDate;
              const detail = [
                completions
                  .map((completion) => completion.activityName)
                  .join(" · "),
                wellness.mood
                  ? MOODS.find((mood) => mood.value === wellness.mood)?.label
                  : "",
                wellness.waterGlasses
                  ? `${wellness.waterGlasses} copos de água`
                  : "",
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <button
                  type="button"
                  className={`history-row ${isSelected ? "history-row-selected" : ""}`}
                  key={date}
                  onClick={() => selectHistoryDate(date)}
                >
                  <span className="history-check">
                    <Check size={14} />
                  </span>
                  <span className="history-date">
                    <strong>
                      {formatDate(date, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </strong>
                    <small>{detail || "Um dia no seu ritmo"}</small>
                  </span>
                  <span className="history-count">
                    {completions.length}
                    <small>
                      {completions.length === 1 ? "atividade" : "atividades"}
                    </small>
                  </span>
                  <ArrowRight size={16} className="history-arrow" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      <footer className="app-footer">
        <span className="footer-mark">
          <Heart size={13} />
        </span>
        <span>FEITO COM CARINHO, NO SEU RITMO</span>
        <SyncIndicator status={syncStatus} />
      </footer>

      {formOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setFormOpen(false);
          }}
        >
          <section
            className="activity-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-modal-title"
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">SUA ROTINA</p>
                <h2 id="activity-modal-title">
                  {editingId ? "Editar atividade" : "Nova atividade"}
                </h2>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const name = form.name.trim();
                if (!name) return;
                updateData((current) => ({
                  ...current,
                  activities: editingId
                    ? current.activities.map((activity) =>
                        activity.id === editingId
                          ? { ...activity, ...form, name }
                          : activity,
                      )
                    : [
                        ...current.activities,
                        { id: createId(), ...form, name },
                      ],
                }));
                setFormOpen(false);
              }}
              className="activity-form"
            >
              <label>
                Nome da atividade
                <input
                  autoFocus
                  required
                  maxLength={60}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Ex.: dança, corrida leve…"
                />
              </label>
              <div className="form-row">
                <label>
                  Categoria
                  <select
                    value={form.category}
                    onChange={(event) => {
                      const category = event.target.value;
                      if (isActivityCategory(category))
                        setForm({ ...form, category });
                    }}
                  >
                    {ACTIVITY_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Turno
                  <select
                    value={form.period}
                    onChange={(event) => {
                      const period = event.target.value;
                      if (isActivityPeriod(period))
                        setForm({ ...form, period });
                    }}
                  >
                    {ACTIVITY_PERIODS.map((period) => (
                      <option key={period} value={period}>
                        {period}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setFormOpen(false)}
                >
                  Cancelar
                </button>
                <button className="primary-button" type="submit">
                  {editingId ? "Salvar mudanças" : "Adicionar à rotina"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {profileOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setProfileOpen(false);
          }}
        >
          <section
            className="activity-modal profile-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">UM TOQUE SEU</p>
                <h2 id="profile-modal-title">Seu avatar</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>
            <form
              className="profile-name-form"
              onSubmit={(event) => {
                event.preventDefault();
                const displayName = profileNameDraft.trim().slice(0, 48);
                if (!displayName) return;
                updateData((current) => ({
                  ...current,
                  profile: { ...current.profile, displayName },
                }));
                setProfileNameDraft(displayName);
                showCelebration("Seu nome foi salvo!");
              }}
            >
              <label htmlFor="profile-display-name">Como podemos te chamar?</label>
              <div>
                <input
                  id="profile-display-name"
                  value={profileNameDraft}
                  onChange={(event) => setProfileNameDraft(event.target.value)}
                  maxLength={48}
                  required
                />
                <button type="submit" className="secondary-button">
                  Salvar nome
                </button>
              </div>
            </form>
            <div
              className="avatar-preview"
              style={{
                backgroundColor:
                  data?.profile.avatarColor ?? DEFAULT_PROFILE.avatarColor,
              }}
            >
              {data?.profile.photoDataUrl ? (
                <Image
                  src={data.profile.photoDataUrl}
                  alt="Sua foto de perfil"
                  width={80}
                  height={80}
                  unoptimized
                />
              ) : (
                <AvatarIllustration
                  icon={data?.profile.avatarIcon ?? DEFAULT_PROFILE.avatarIcon}
                  size={35}
                />
              )}
            </div>
            <label className="upload-button">
              <ImagePlus size={17} /> Escolher uma foto
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  void saveProfilePhoto(event.target.files?.[0])
                }
              />
            </label>
            {photoError && (
              <p className="photo-error" role="alert">
                {photoError}
              </p>
            )}
            <div className="avatar-choice-block">
              <span className="avatar-choice-label">Ou escolha um desenho</span>
              <div className="avatar-icon-choices">
                {AVATAR_OPTIONS.map((icon) => (
                  <button
                    type="button"
                    key={icon}
                    className={`avatar-icon-choice ${(data?.profile.avatarIcon ?? DEFAULT_PROFILE.avatarIcon) === icon && !data?.profile.photoDataUrl ? "avatar-choice-selected" : ""}`}
                    onClick={() =>
                      updateData((current) => ({
                        ...current,
                        profile: {
                          ...current.profile,
                          photoDataUrl: null,
                          avatarIcon: icon,
                        },
                      }))
                    }
                    aria-label={`Escolher avatar ${icon}`}
                    aria-pressed={
                      (data?.profile.avatarIcon ??
                        DEFAULT_PROFILE.avatarIcon) === icon &&
                      !data?.profile.photoDataUrl
                    }
                  >
                    <AvatarIllustration icon={icon} size={20} />
                  </button>
                ))}
              </div>
            </div>
            <div className="avatar-choice-block">
              <span className="avatar-choice-label">Sua cor favorita</span>
              <div className="avatar-color-choices">
                {AVATAR_COLORS.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={`avatar-color-choice ${data?.profile.avatarColor === color ? "avatar-color-selected" : ""}`}
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      if (isAvatarColor(color))
                        updateData((current) => ({
                          ...current,
                          profile: { ...current.profile, avatarColor: color },
                        }));
                    }}
                    aria-label={`Usar cor ${color}`}
                    aria-pressed={data?.profile.avatarColor === color}
                  >
                    {data?.profile.avatarColor === color && <Check size={15} />}
                  </button>
                ))}
              </div>
            </div>
            <div className="profile-modal-actions">
              <button
                type="button"
                className="text-button"
                disabled={!data?.profile.photoDataUrl}
                onClick={() =>
                  updateData((current) => ({
                    ...current,
                    profile: { ...current.profile, photoDataUrl: null },
                  }))
                }
              >
                Remover foto
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={() => setProfileOpen(false)}
              >
                Prontinho
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
