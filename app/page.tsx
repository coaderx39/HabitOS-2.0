"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BookOpen, CalendarDays, Check, CheckCircle2,
  ChevronRight, CircleHelp, Clock3, Command, Flame, Focus, GraduationCap, LayoutDashboard,
  ListTodo, Menu, Moon, MoreHorizontal, Plus, Search, Settings2, Sparkles, Sun, Target,
  Timer, Trash2, TrendingUp, X, Zap
} from "lucide-react";

type Habit = { id: string; title: string; frequency: string; done: boolean; color: string };
type Task = { id: string; title: string; due: string; priority: "High" | "Medium" | "Low"; done: boolean };
type Note = { id: string; title: string; subject: string; body: string; updated: string };
type Section = "Today" | "Habits" | "Planner" | "Focus" | "Knowledge" | "Progress";

const starterHabits: Habit[] = [
  { id: "h1", title: "Morning review", frequency: "Every day", done: false, color: "violet" },
  { id: "h2", title: "Read for 20 minutes", frequency: "Every day", done: true, color: "blue" },
  { id: "h3", title: "Revise yesterday's topic", frequency: "Weekdays", done: false, color: "mint" }
];
const starterTasks: Task[] = [
  { id: "t1", title: "Finish biology notes", due: "Today", priority: "High", done: false },
  { id: "t2", title: "Practice mathematics", due: "Today", priority: "Medium", done: false },
  { id: "t3", title: "Review chapter 4", due: "Tomorrow", priority: "Low", done: true }
];
const starterNotes: Note[] = [
  { id: "n1", title: "Cell structure — key ideas", subject: "Biology", body: "Organise the main concepts and add questions to revisit.", updated: "Today" },
  { id: "n2", title: "Calculus: limits", subject: "Mathematics", body: "Remember to practise interpreting limits graphically.", updated: "Yesterday" }
];
const nav: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: "Today", icon: LayoutDashboard }, { label: "Habits", icon: Activity },
  { label: "Planner", icon: CalendarDays }, { label: "Focus", icon: Focus },
  { label: "Knowledge", icon: BookOpen }, { label: "Progress", icon: TrendingUp }
];

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}

export default function Home() {
  const [section, setSection] = useState<Section>("Today");
  const [habits, setHabits] = useState<Habit[]>(starterHabits);
  const [tasks, setTasks] = useState<Task[]>(starterTasks);
  const [notes, setNotes] = useState<Note[]>(starterNotes);
  const [loaded, setLoaded] = useState(false);
  const [newText, setNewText] = useState("");
  const [newNote, setNewNote] = useState("");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setHabits(readStore("hos-habits", starterHabits));
    setTasks(readStore("hos-tasks", starterTasks));
    setNotes(readStore("hos-notes", starterNotes));
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem("hos-habits", JSON.stringify(habits)); }, [habits, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("hos-tasks", JSON.stringify(tasks)); }, [tasks, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("hos-notes", JSON.stringify(notes)); }, [notes, loaded]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  useEffect(() => { if (seconds === 0) setRunning(false); }, [seconds]);

  const doneHabits = habits.filter(h => h.done).length;
  const doneTasks = tasks.filter(t => t.done).length;
  const progress = habits.length ? Math.round(doneHabits / habits.length * 100) : 0;
  const todayTasks = tasks.filter(t => !t.done && t.due === "Today");
  const filteredNotes = useMemo(() => notes.filter(n => (n.title + n.subject + n.body).toLowerCase().includes(query.toLowerCase())), [notes, query]);
  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  function addHabit() {
    const title = newText.trim(); if (!title) return;
    setHabits(items => [...items, { id: crypto.randomUUID(), title, frequency: "Every day", done: false, color: "violet" }]); setNewText("");
  }
  function addTask() {
    const title = newText.trim(); if (!title) return;
    setTasks(items => [...items, { id: crypto.randomUUID(), title, due: "Today", priority: "Medium", done: false }]); setNewText("");
  }
  function addNote() {
    const title = newNote.trim(); if (!title) return;
    setNotes(items => [{ id: crypto.randomUUID(), title, subject: "Personal", body: "", updated: "Just now" }, ...items]); setNewNote("");
  }
  const time = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Command size={19} /></div><div><strong>habit<span>os</span></strong><small>STUDENT EDITION</small></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          {nav.map(item => { const Icon = item.icon; return <button key={item.label} className={section === item.label ? "nav-item active" : "nav-item"} onClick={() => { setSection(item.label); setMobileNav(false); }}><Icon size={18}/><span>{item.label}</span>{item.label === "Planner" && <span className="nav-count">{todayTasks.length}</span>}</button>; })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><Sparkles size={17}/><strong>Small steps add up.</strong><p>Your progress is built one focused day at a time.</p></div>
          <button className="nav-item" onClick={() => setSection("Progress")}><Settings2 size={18}/><span>Preferences & progress</span></button>
          <div className="profile"><div className="avatar">S</div><div><strong>Student space</strong><small>Your personal workspace</small></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>
      {mobileNav && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <section className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{section}</strong></div>
          <div className="top-actions"><span className="date-chip"><Sun size={15}/>{dateLabel}</span><button className="icon-button" aria-label="Help"><CircleHelp size={19}/></button><div className="avatar small-avatar">S</div></div>
        </header>
        <div className="content">
          {section === "Today" && <><div className="welcome-row"><div><div className="eyebrow">YOUR DAILY OVERVIEW</div><h1>Make today <em>count.</em></h1><p className="subheading">A clear plan beats a perfect plan. Let's make this day meaningful.</p></div><div className="date-card"><span>{new Date().toLocaleDateString("en", { month: "short" }).toUpperCase()}</span><strong>{new Date().getDate()}</strong><small>{new Date().toLocaleDateString("en", { weekday: "long" })}</small></div></div>
            <div className="hero-card"><div className="hero-copy"><span className="hero-tag"><Sparkles size={14}/> A LITTLE MOMENTUM</span><h2>Progress, not pressure.</h2><p>You don't need to do everything today. Start with what matters most.</p><button className="primary-button" onClick={() => setSection("Planner")}>Review my plan <ChevronRight size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-core"><GraduationCap size={43}/></div><div className="float-dot dot-one"/><div className="float-dot dot-two"/></div></div>
            <div className="stats-grid"><Stat icon={<CheckCircle2/>} label="Habits completed" value={`${doneHabits}/${habits.length}`} note="Today's consistency" tone="purple"/><Stat icon={<ListTodo/>} label="Tasks remaining" value={String(todayTasks.length)} note="Keep it manageable" tone="blue"/><Stat icon={<Timer/>} label="Focus time" value="0 min" note="A fresh opportunity" tone="green"/><Stat icon={<Target/>} label="Daily progress" value={`${progress}%`} note="Based on habits" tone="orange"/></div>
            <div className="dashboard-grid"><div className="panel"><div className="panel-heading"><div><h3>Today's habits</h3><p>Build consistency, one action at a time.</p></div><button className="text-button" onClick={() => setSection("Habits")}>See all <ChevronRight size={15}/></button></div><div className="habit-list">{habits.slice(0,4).map(h => <button key={h.id} className="habit-row" onClick={() => setHabits(items => items.map(x => x.id === h.id ? {...x, done: !x.done} : x))}><span className={`habit-check ${h.done ? "checked" : ""}`}>{h.done && <Check size={14}/>}</span><span className="habit-name">{h.title}<small>{h.frequency}</small></span><span className={`habit-dot ${h.color}`}/></button>)}{habits.length === 0 && <Empty text="Add a habit to start building your routine."/>}</div></div>
              <div className="panel"><div className="panel-heading"><div><h3>Next up</h3><p>Your most important open tasks.</p></div><button className="text-button" onClick={() => setSection("Planner")}>Planner <ChevronRight size={15}/></button></div><div className="task-list">{todayTasks.slice(0,4).map(t => <div className="task-row" key={t.id}><button className="task-check" aria-label={`Complete ${t.title}`} onClick={() => setTasks(items => items.map(x => x.id === t.id ? {...x, done: true} : x))}/><span>{t.title}<small>{t.due}</small></span><Priority value={t.priority}/></div>)}{todayTasks.length === 0 && <Empty text="You're clear for now. Add a task when something comes up."/>}</div></div></div>
          </>}
          {section === "Habits" && <><PageHeading eyebrow="YOUR ROUTINES" title="Habits" description="Build routines that support the life you're working towards."/><div className="panel"><div className="add-row"><input value={newText} onChange={e=>setNewText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addHabit()} placeholder="Add a habit you want to build…"/><button className="primary-button" onClick={addHabit}><Plus size={16}/> Add habit</button></div><div className="habit-list spacious">{habits.map(h=><div className="manage-row" key={h.id}><button className={`habit-check ${h.done?"checked":""}`} onClick={()=>setHabits(items=>items.map(x=>x.id===h.id?{...x,done:!x.done}:x))}>{h.done&&<Check size={14}/>}</button><span className="habit-name">{h.title}<small>{h.frequency}</small></span><span className="status-label">{h.done?"Completed today":"In progress"}</span><button className="icon-button danger" aria-label="Delete habit" onClick={()=>setHabits(items=>items.filter(x=>x.id!==h.id))}><Trash2 size={16}/></button></div>)}{habits.length===0&&<Empty text="No habits yet. Add one small routine to begin."/ >}</div></div></>}
          {section === "Planner" && <><PageHeading eyebrow="MAKE SPACE FOR WHAT MATTERS" title="Planner" description="Keep your commitments visible and your daily plan realistic."/><div className="panel"><div className="add-row"><input value={newText} onChange={e=>setNewText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder="What needs to get done?"/><button className="primary-button" onClick={addTask}><Plus size={16}/> Add task</button></div><div className="task-list spacious">{tasks.map(t=><div className="manage-row" key={t.id}><button className={`task-check ${t.done?"task-done":""}`} onClick={()=>setTasks(items=>items.map(x=>x.id===t.id?{...x,done:!x.done}:x))}>{t.done&&<Check size={13}/>}</button><span className={t.done?"task-completed":""}>{t.title}<small>{t.due}</small></span><Priority value={t.priority}/><button className="icon-button danger" aria-label="Delete task" onClick={()=>setTasks(items=>items.filter(x=>x.id!==t.id))}><Trash2 size={16}/></button></div>)}{tasks.length===0&&<Empty text="Your planner is clear. Add a task, deadline or assignment."/ >}</div></div></>}
          {section === "Focus" && <><PageHeading eyebrow="PROTECT YOUR ATTENTION" title="Focus" description="Give one meaningful task your full attention."/><div className="focus-panel"><div className="focus-label"><span className="live-dot"/>{running?"SESSION IN PROGRESS":"READY WHEN YOU ARE"}</div><div className="timer-ring"><div><strong>{time(seconds)}</strong><span>FOCUS SESSION</span></div></div><p className="focus-hint">A short, intentional session is a good place to begin.</p><div className="focus-controls"><button className="primary-button" onClick={()=>setRunning(v=>!v)}>{running?"Pause session":seconds===0?"Resume":"Start focus"} <ChevronRight size={16}/></button><button className="secondary-button" onClick={()=>{setRunning(false);setSeconds(25*60)}}>Reset</button></div><div className="timer-presets">{[15,25,45,60].map(m=><button key={m} onClick={()=>{setRunning(false);setSeconds(m*60)}}>{m} min</button>)}</div></div></>}
          {section === "Knowledge" && <><PageHeading eyebrow="CAPTURE WHAT YOU LEARN" title="Knowledge" description="Keep useful notes close and make revision easier."/><div className="panel"><div className="add-row"><input value={newNote} onChange={e=>setNewNote(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addNote()} placeholder="Give your note a title…"/><button className="primary-button" onClick={addNote}><Plus size={16}/> New note</button></div><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your notes and subjects…"/></div><div className="notes-grid">{filteredNotes.map(n=><article className="note-card" key={n.id}><div className="note-icon"><BookOpen size={18}/></div><span className="note-subject">{n.subject}</span><h3>{n.title}</h3><p>{n.body||"A new note, ready for your ideas."}</p><small>Updated {n.updated}</small><button className="icon-button danger" aria-label="Delete note" onClick={()=>setNotes(items=>items.filter(x=>x.id!==n.id))}><Trash2 size={15}/></button></article>)}{filteredNotes.length===0&&<Empty text="No matching notes. Try another search or create a new note."/ >}</div></div></>}
          {section === "Progress" && <><PageHeading eyebrow="NOTICE YOUR MOMENTUM" title="Progress" description="Look for patterns, celebrate effort and adjust without judgement."/><div className="stats-grid"><Stat icon={<CheckCircle2/>} label="Habits completed" value={`${doneHabits}/${habits.length}`} note="Today" tone="purple"/><Stat icon={<ListTodo/>} label="Tasks completed" value={`${doneTasks}/${tasks.length}`} note="All tracked tasks" tone="blue"/><Stat icon={<TrendingUp/>} label="Habit completion" value={`${progress}%`} note="Today's completion" tone="green"/><Stat icon={<Flame/>} label="Current approach" value="Steady" note="Progress over pressure" tone="orange"/></div><div className="panel reflection"><div className="note-icon"><Sparkles size={19}/></div><h3>A gentle weekly check-in</h3><p>What felt manageable this week? What created friction? Choose one small adjustment for the days ahead.</p><textarea placeholder="Write a quick reflection…" rows={4}/><span className="muted-small">Reflection stays in this browser in this first build.</span></div></>}
        </div>
        <footer className="footer"><span>Habit OS 2.0</span><span>Designed for steady progress <span className="footer-dot">•</span> Your data stays on this device in this preview</span></footer>
      </section>
    </main>
  );
}

function Stat({icon,label,value,note,tone}:{icon:React.ReactNode;label:string;value:string;note:string;tone:string}){return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>}
function PageHeading({eyebrow,title,description}:{eyebrow:string;title:string;description:string}){return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="subheading">{description}</p></div>}
function Empty({text}:{text:string}){return <div className="empty-state"><div className="empty-icon"><Sparkles size={19}/></div><p>{text}</p></div>}
function Priority({value}:{value:"High"|"Medium"|"Low"}){return <span className={`priority priority-${value.toLowerCase()}`}>{value}</span>}
