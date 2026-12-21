'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity as ActivityIcon,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock3,
  Dumbbell,
  Footprints,
  Heart,
  Leaf,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ACTIVITY_CATEGORIES,
  createId,
  formatDate,
  getCurrentStreak,
  getTodayKey,
  getWeekDates,
  isActivityCategory,
  isActivityPeriod,
  shiftDate,
  type Activity,
  type ActivityCategory,
  type ActivityPeriod,
  type DateKey,
  type RoutineData,
} from '@/lib/routine';
import { createRoutineRepository, type RoutineRepository } from '@/lib/storage/routine-repository';

const PERIODS: ActivityPeriod[] = ['Manhã', 'Tarde', 'Noite', 'Qualquer horário'];
const WEEKDAY_LABELS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

function categoryIcon(category: ActivityCategory) {
  if (category === 'Força') return Dumbbell;
  if (category === 'Cardio') return Footprints;
  if (category === 'Mobilidade') return ActivityIcon;
  return Heart;
}

function categoryTone(category: ActivityCategory) {
  if (category === 'Força') return 'sage';
  if (category === 'Cardio') return 'peach';
  if (category === 'Mobilidade') return 'lilac';
  return 'blue';
}

function emptyForm(): { name: string; category: ActivityCategory; period: ActivityPeriod } {
  return { name: '', category: 'Força', period: 'Manhã' };
}

export default function RoutineDashboard() {
  const repositoryRef = useRef<RoutineRepository | null>(null);
  const [data, setData] = useState<RoutineData | null>(null);
  const [selectedDate, setSelectedDate] = useState<DateKey | ''>('');
  const [storageMode, setStorageMode] = useState<'local' | 'firebase'>('local');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());

  useEffect(() => {
    const repository = createRoutineRepository();
    repositoryRef.current = repository;
    setStorageMode(repository.mode);
    setSelectedDate(getTodayKey());
    void repository.load().then(setData);
  }, []);

  const todayKey = getTodayKey();
  const weekDates = useMemo(() => getWeekDates(todayKey), [todayKey]);
  const selectedCompletions = selectedDate && data ? data.completions[selectedDate] ?? [] : [];
  const selectedCompletedIds = new Set(selectedCompletions.map((completion) => completion.activityId));
  const completedCount = selectedCompletions.length;
  const activeIds = new Set(data?.activities.map((activity) => activity.id) ?? []);
  const activityCount = (data?.activities.length ?? 0) + selectedCompletions.filter((completion) => !activeIds.has(completion.activityId)).length;
  const dailyProgress = activityCount ? Math.round((completedCount / activityCount) * 100) : 0;
  const completedWeekDays = data ? weekDates.filter((date) => (data.completions[date]?.length ?? 0) > 0).length : 0;
  const streak = data ? getCurrentStreak(data, todayKey) : 0;
  const historyDates = data
    ? Object.keys(data.completions).filter((date) => data.completions[date]?.length).sort().reverse().slice(0, 14)
    : [];

  function updateData(updater: (current: RoutineData) => RoutineData) {
    setData((current) => {
      if (!current) return current;
      const next = updater(current);
      void repositoryRef.current?.save(next);
      return next;
    });
  }

  function toggleActivity(activity: Activity) {
    if (!selectedDate) return;
    updateData((current) => {
      const day = current.completions[selectedDate] ?? [];
      const alreadyComplete = day.some((completion) => completion.activityId === activity.id);
      const nextDay = alreadyComplete
        ? day.filter((completion) => completion.activityId !== activity.id)
        : [...day, { activityId: activity.id, activityName: activity.name, category: activity.category }];
      return { ...current, completions: { ...current.completions, [selectedDate]: nextDay } };
    });
  }

  function openNewActivity() {
    setEditingId(null);
    setForm(emptyForm());
    setFormOpen(true);
  }

  function openEditActivity(activity: Activity) {
    setEditingId(activity.id);
    setForm({ name: activity.name, category: activity.category, period: activity.period });
    setFormOpen(true);
  }

  function saveActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    updateData((current) => ({
      ...current,
      activities: editingId
        ? current.activities.map((activity) => activity.id === editingId ? { ...activity, ...form, name } : activity)
        : [...current.activities, { id: createId(), ...form, name }],
    }));
    setFormOpen(false);
  }

  function deleteActivity(activity: Activity) {
    if (!window.confirm(`Excluir “${activity.name}” da sua rotina? O histórico concluído será preservado.`)) return;
    updateData((current) => ({ ...current, activities: current.activities.filter((item) => item.id !== activity.id) }));
  }

  function selectHistoryDate(date: DateKey) {
    setSelectedDate(date);
    document.getElementById('rotina-do-dia')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const greetingDate = selectedDate
    ? formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' })
    : 'Carregando data';
  const displayedDate = greetingDate.charAt(0).toLocaleUpperCase('pt-BR') + greetingDate.slice(1);

  return (
    <main className="dashboard-shell">
      <header className="app-header">
        <a className="brand" href="#inicio" aria-label="Ritmo, início">
          <span className="brand-symbol"><ActivityIcon size={20} strokeWidth={2.2} /></span>
          <span>ritmo<span className="brand-period">.</span></span>
        </a>
        <div className="header-date"><CalendarDays size={15} /><span>{selectedDate === todayKey ? 'HOJE' : 'VISUALIZANDO'}</span><strong>{displayedDate}</strong></div>
        <div className="profile-chip"><span className="profile-avatar">LG</span><span className="profile-name">Lidia Gomes</span></div>
      </header>

      <section className="welcome-grid" id="inicio">
        <div className="welcome-copy">
          <p className="overline"><Sparkles size={14} /> UM PASSO DE CADA VEZ</p>
          <h1>Seu ritmo,<br /><em>sua conquista.</em></h1>
          <p className="welcome-subtitle">Consistência é cuidar de você um dia de cada vez.</p>
        </div>
        <aside className="streak-card" aria-label={`Sequência atual: ${streak} ${streak === 1 ? 'dia' : 'dias'}`}>
          <span className="streak-icon"><Heart size={17} /></span>
          <span className="streak-number">{streak}</span>
          <span className="streak-caption">{streak === 1 ? 'dia em movimento' : 'dias em movimento'}</span>
          <span className="streak-note">sequência atual</span>
        </aside>
      </section>

      <section className="week-card" aria-label="Progresso da semana atual">
        <div className="week-heading"><div><span className="eyebrow">SUA SEMANA</span><h2>Movimento que soma</h2></div><span className="week-total">{completedWeekDays}<small>/ 7 dias</small></span></div>
        <div className="week-days">
          {weekDates.map((date, index) => {
            const isComplete = Boolean(data?.completions[date]?.length);
            const isToday = date === todayKey;
            return <button type="button" key={date} className={`week-day ${isComplete ? 'week-day-complete' : ''} ${isToday ? 'week-day-today' : ''}`} onClick={() => setSelectedDate(date)} aria-label={`${WEEKDAY_LABELS[index]}, ${formatDate(date, { day: 'numeric', month: 'long' })}${isComplete ? ', com treino concluído' : ''}`} aria-pressed={selectedDate === date}>
              <span>{WEEKDAY_LABELS[index]}</span><i>{isComplete ? <Check size={15} /> : <span>{formatDate(date, { day: 'numeric' })}</span>}</i>
            </button>;
          })}
        </div>
        <div className="week-progress-track"><span style={{ width: `${(completedWeekDays / 7) * 100}%` }} /></div>
      </section>

      <section className="routine-section" id="rotina-do-dia">
        <div className="section-heading">
          <div><p className="eyebrow">PLANO DE CUIDADO</p><h2>Rotina do dia</h2><p className="section-subtitle">{completedCount} de {activityCount} atividades concluídas <span>·</span> {dailyProgress}%</p></div>
          <div className="date-controls">
            <button type="button" className="icon-button" onClick={() => selectedDate && setSelectedDate(shiftDate(selectedDate, -1))} aria-label="Dia anterior"><ArrowLeft size={17} /></button>
            <label className="date-picker"><CalendarDays size={16} /><span>{selectedDate ? formatDate(selectedDate, { day: 'numeric', month: 'short' }) : 'Data'}</span><ChevronDown size={14} /><input aria-label="Escolher data da rotina" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label>
            <button type="button" className="icon-button" onClick={() => selectedDate && setSelectedDate(shiftDate(selectedDate, 1))} aria-label="Próximo dia"><ArrowRight size={17} /></button>
          </div>
        </div>
        <div className="daily-progress"><span style={{ width: `${dailyProgress}%` }} /></div>

        {!data ? <div className="loading-card">Preparando sua rotina…</div> : data.activities.length === 0 ? <div className="empty-card"><span className="empty-icon"><Leaf size={22} /></span><strong>Seu dia começa com um plano leve</strong><p>Adicione uma atividade que faça bem para você.</p></div> : <div className="activity-list">
          {data.activities.map((activity) => {
            const isComplete = selectedCompletedIds.has(activity.id);
            const Icon = categoryIcon(activity.category);
            return <article className={`activity-card ${isComplete ? 'activity-complete' : ''}`} key={activity.id}>
              <button type="button" className={`activity-toggle ${isComplete ? 'activity-toggle-complete' : ''}`} onClick={() => toggleActivity(activity)} aria-label={`${isComplete ? 'Desmarcar' : 'Concluir'} ${activity.name}`} aria-pressed={isComplete}>{isComplete ? <Check size={18} /> : <Circle size={19} />}</button>
              <span className={`activity-icon tone-${categoryTone(activity.category)}`}><Icon size={19} strokeWidth={1.9} /></span>
              <div className="activity-info"><strong>{activity.name}</strong><span><span className="category-label">{activity.category}</span><i>·</i><Clock3 size={12} />{activity.period}</span></div>
              <div className="activity-actions"><button type="button" onClick={() => openEditActivity(activity)} aria-label={`Editar ${activity.name}`}><Pencil size={15} /></button><button type="button" onClick={() => deleteActivity(activity)} aria-label={`Excluir ${activity.name}`}><Trash2 size={15} /></button></div>
            </article>;
          })}
        </div>}

        <button type="button" className="add-activity-button" onClick={openNewActivity} disabled={!data}><span><Plus size={17} /></span> Adicionar atividade</button>
      </section>

      <section className="history-section" aria-labelledby="history-title">
        <div className="section-heading history-heading"><div><p className="eyebrow">OLHANDO PARA TRÁS</p><h2 id="history-title">Seu caminho até aqui</h2><p className="section-subtitle">Dias em que você cuidou de si.</p></div><span className="history-icon"><CalendarDays size={20} /></span></div>
        {historyDates.length === 0 ? <div className="history-empty"><CheckCircle2 size={17} /> Seu primeiro dia de movimento aparecerá aqui.</div> : <div className="history-list">
          {historyDates.map((date) => {
            const completions = data?.completions[date] ?? [];
            const isSelected = date === selectedDate;
            return <button type="button" className={`history-row ${isSelected ? 'history-row-selected' : ''}`} key={date} onClick={() => selectHistoryDate(date)}>
              <span className="history-check"><Check size={14} /></span><span className="history-date"><strong>{formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}</strong><small>{completions.map((completion) => completion.activityName).join(' · ')}</small></span><span className="history-count">{completions.length}<small>{completions.length === 1 ? 'atividade' : 'atividades'}</small></span><ArrowRight size={16} className="history-arrow" />
            </button>;
          })}
        </div>}
      </section>

      <footer className="app-footer"><span className="footer-mark"><Heart size={13} /></span><span>FEITO COM CARINHO, NO SEU RITMO</span><span className="storage-status"><i className={storageMode === 'firebase' ? 'status-cloud' : ''} />{storageMode === 'firebase' ? 'Firestore configurado' : 'salvo neste dispositivo'}</span></footer>

      {formOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}><section className="activity-modal" role="dialog" aria-modal="true" aria-labelledby="activity-modal-title">
        <div className="modal-heading"><div><p className="eyebrow">SUA ROTINA</p><h2 id="activity-modal-title">{editingId ? 'Editar atividade' : 'Nova atividade'}</h2></div><button className="icon-button" type="button" onClick={() => setFormOpen(false)} aria-label="Fechar"><X size={18} /></button></div>
        <form onSubmit={saveActivity} className="activity-form"><label>Nome da atividade<input autoFocus required maxLength={60} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ex.: Pilates, corrida leve…" /></label><div className="form-row"><label>Categoria<select value={form.category} onChange={(event) => { const category = event.target.value; if (isActivityCategory(category)) setForm({ ...form, category }); }}>{ACTIVITY_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></label><label>Turno<select value={form.period} onChange={(event) => { const period = event.target.value; if (isActivityPeriod(period)) setForm({ ...form, period }); }}>{PERIODS.map((period) => <option key={period} value={period}>{period}</option>)}</select></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setFormOpen(false)}>Cancelar</button><button className="primary-button" type="submit">{editingId ? 'Salvar alterações' : 'Adicionar à rotina'}</button></div></form>
      </section></div>}
    </main>
  );
}
