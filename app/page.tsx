"use client";

import { useEffect, useState } from "react";

type Habit = {
  id: string;
  name: string;
  icon: string;
  color: string;
  completed: string[];
};

const starterHabits: Habit[] = [
  { id: "water", name: "Drink water", icon: "💧", color: "blue", completed: [] },
  { id: "exercise", name: "Exercise", icon: "⚡", color: "orange", completed: [] },
  { id: "read", name: "Read 20 minutes", icon: "📖", color: "purple", completed: [] },
  { id: "meditate", name: "Meditate", icon: "🧘", color: "green", completed: [] },
];

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getStreak(habit: Habit) {
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 3650; i++) {
    const key = dateKey(cursor);
    if (habit.completed.includes(key)) streak++;
    else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    } else break;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>(starterHabits);
  const [loaded, setLoaded] = useState(false);
  const [newHabit, setNewHabit] = useState("");
  const today = dateKey(new Date());

  useEffect(() => {
    const saved = localStorage.getItem("ee-habits");
    if (saved) setHabits(JSON.parse(saved));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("ee-habits", JSON.stringify(habits));
  }, [habits, loaded]);

  function toggleHabit(id: string) {
    setHabits((items) => items.map((habit) => {
      if (habit.id !== id) return habit;
      const completed = habit.completed.includes(today)
        ? habit.completed.filter((day) => day !== today)
        : [...habit.completed, today];
      return { ...habit, completed };
    }));
  }

  function addHabit(event: React.FormEvent) {
    event.preventEvent();
  }

  function createHabit(event: React.FormEvent) {
    event.preventDefault();
    const name = newHabit.trim();
    if (!name) return;
    setHabits((items) => [...items, {
      id: crypto.randomUUID(),
      name,
      icon: "✨",
      color: "pink",
      completed: [],
    }]);
    setNewHabit("");
  }

  const done = habits.filter((habit) => habit.completed.includes(today)).length;
  const percent = habits.length ? Math.round((done / habits.length) * 100) : 0;

  return (
    <main>
      <header className="header">
        <a className="brand" href="#" aria-label="EE home"><span>ee</span></a>
        <button className="profile" aria-label="Profile">E</button>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">TODAY · {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase()}</p>
          <h1>Good afternoon.</h1>
        </div>
        <div className="progress-ring" style={{ "--progress": `${percent * 3.6}deg` } as React.CSSProperties}>
          <div><strong>{percent}%</strong><span>complete</span></div>
        </div>
      </section>

      <section className="habits">
        <div className="section-title">
          <h2>Your habits</h2>
          <span>{done} of {habits.length} done</span>
        </div>

        <div className="habit-list">
          {habits.map((habit) => {
            const complete = habit.completed.includes(today);
            const streak = getStreak(habit);
            return (
              <article className={`habit ${complete ? "is-complete" : ""}`} key={habit.id}>
                <button className="habit-main" onClick={() => toggleHabit(habit.id)}>
                  <span className={`habit-icon ${habit.color}`}>{habit.icon}</span>
                  <span className="habit-name">
                    <strong>{habit.name}</strong>
                    <small>{streak ? `${streak} day streak` : "Start your streak"}</small>
                  </span>
                </button>
                <button className="check" onClick={() => toggleHabit(habit.id)} aria-label={`Mark ${habit.name} complete`}>
                  {complete ? "✓" : ""}
                </button>
              </article>
            );
          })}
        </div>

        <form className="add-form" onSubmit={createHabit}>
          <input value={newHabit} onChange={(event) => setNewHabit(event.target.value)} placeholder="Add a new habit…" aria-label="New habit name" />
          <button type="submit">+</button>
        </form>
      </section>
    </main>
  );
}
