'use client';
import { useState } from 'react';

type Habit = {
  name: string;
  icon: string;
  time: string;
  done: boolean;
  tint: string;
};

const initial: Habit[] = [
  {
    name: 'Beber água',
    icon: '💧',
    time: 'Manhã',
    done: true,
    tint: '#dff1e8',
  },
  {
    name: 'Ler 10 páginas',
    icon: '📖',
    time: 'Qualquer hora',
    done: false,
    tint: '#eee8fa',
  },
  { name: 'Alongar', icon: '🧘', time: 'Tarde', done: false, tint: '#fff0d9' },
  {
    name: 'Caminhar',
    icon: '👟',
    time: 'Fim do dia',
    done: false,
    tint: '#e2edfa',
  },
];

export default function Home() {
  const [habits, setHabits] = useState(initial);
  const [name, setName] = useState('');
  const completed = habits.filter((h) => h.done).length;

  function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setHabits([
      ...habits,
      {
        name: name.trim(),
        icon: '✨',
        time: 'Hoje',
        done: false,
        tint: '#fbe5e2',
      },
    ]);
    setName('');
  }

  return (
    <main className="shell">
      <header className="top">
        <a className="brand" href="#">
          <span className="brand-mark">r</span> ritmo
        </a>
        <span className="today">QUARTA-FEIRA, 21 DE JUNHO</span>
        <button className="avatar" aria-label="Perfil">
          L
        </button>
      </header>
      <section className="hero">
        <div>
          <div className="eyebrow">
            <span className="spark">✦</span> UM DIA DE CADA VEZ
          </div>
          <h1>
            Pequenos passos.
            <br />
            <em>Grandes mudanças.</em>
          </h1>
          <p>Um pouco melhor que ontem já é progresso.</p>
        </div>
        <div className="streak">
          <span className="flame">🔥</span>
          <strong>7</strong>
          <span>dias de ritmo</span>
          <div className="week">
            {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => (
              <span key={i} className={i < 4 ? 'active' : ''}>
                {i < 4 ? '✓' : d}
              </span>
            ))}
          </div>
        </div>
      </section>
      <section className="section-head">
        <div>
          <h2>Sua rotina</h2>
          <p>
            {completed} de {habits.length} hábitos concluídos hoje
          </p>
        </div>
        <span className="date-pill">📅 &nbsp;Hoje</span>
      </section>
      <div className="progress">
        <div
          style={{
            width: `${habits.length ? (completed / habits.length) * 100 : 0}%`,
          }}
        />
      </div>
      <section className="habit-list">
        {habits.map((h, i) => (
          <button
            key={i}
            className={`habit ${h.done ? 'is-done' : ''}`}
            onClick={() =>
              setHabits(
                habits.map((x, j) => (j === i ? { ...x, done: !x.done } : x)),
              )
            }
          >
            <span className="habit-icon" style={{ background: h.tint }}>
              {h.icon}
            </span>
            <span className="habit-copy">
              <strong>{h.name}</strong>
              <small>{h.time}</small>
            </span>
            <span className="check">{h.done ? '✓' : ''}</span>
          </button>
        ))}
      </section>
      <form className="add" onSubmit={addHabit}>
        <span>+</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Adicionar um hábito..."
          aria-label="Nome do novo hábito"
        />
        <button type="submit">Adicionar</button>
      </form>
      <footer>
        FEITO COM CALMA <span>•</span> UM DIA DE CADA VEZ
      </footer>
    </main>
  );
}
