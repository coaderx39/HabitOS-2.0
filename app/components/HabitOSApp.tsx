"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, ArrowRight, BarChart3, Bell, BookOpen, CalendarDays,
  Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Clock3, Command, Flame, Focus, GraduationCap, History, Home, Layers3,
  ListChecks, Menu, MoreHorizontal, NotebookPen, Pause, Play, Plus, Search,
  Settings, ShieldCheck, Sparkles, Star, Target, Timer, Trash2, TrendingUp,
  Trophy, X, Zap
} from "lucide-react";

type Workspace = "habit" | "brain";
type Screen = "home" | "tracker" | "calendar" | "focus" | "progress" | "schedule" | "brain-home" | "queue" | "history" | "wisdom" | "vault" | "settings";
type Habit = { id: string; name: string; detail: string; color: string; days: number[]; logs: string[] };
type Task = { id: string; title: string; date: string; priority: "High" | "Medium" | "Low"; done: boolean; category: string };
type Topic = { id: string; subject: string; chapter: string; due: string; status: "Due" | "Learning" | "Done"; confidence: number };
type Note = { id: string; title: string; body: string; tag: string; updated: string };
type Session = { id: string; date: string; minutes: number; label: string };
type Store = { habits: Habit[]; tasks: Task[]; topics: Topic[]; notes: Note[]; sessions: Session[] };

const today = () => new Date().toISOString().slice(0, 10);
const id = () => Math.random().toString(36).slice(2, 10);
const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
const starter: Store = {
  habits: [
    { id: "h1", name: "Plan the day", detail: "Take 5 minutes to set priorities", color: "gold", days: [1,2,3,4,5,6,0], logs: [] },
    { id: "h2", name: "Focused study", detail: "One distraction-free study block", color: "violet", days: [1,2,3,4,5,6], logs: [] },
    { id: "h3", name: "Move your body", detail: "A little movement counts", color: "mint", days: [1,2,3,4,5,6,0], logs: [] },
    { id: "h4", name: "Review what you learned", detail: "Recall before you reread", color: "blue", days: [1,2,3,4,5], logs: [] }
  ],
  tasks: [
    { id: "t1", title: "Finish the next study chapter", date: today(), priority: "High", done: false, category: "Study" },
    { id: "t2", title: "Revise yesterday's notes", date: today(), priority: "Medium", done: false, category: "Revision" },
    { id: "t3", title: "Prepare for the upcoming class", date: today(), priority: "Low", done: false, category: "Class" }
  ],
  topics: [
    { id: "q1", subject: "Biology", chapter: "Cell structure and function", due: "Today", status: "Due", confidence: 2 },
    { id: "q2", subject: "Mathematics", chapter: "Limits and continuity", due: "Tomorrow", status: "Learning", confidence: 3 },
    { id: "q3", subject: "Physics", chapter: "Motion in a straight line", due: "Friday", status: "Learning", confidence: 2 }
  ],
  notes: [
    { id: "n1", title: "Active recall", body: "Close the book and explain the idea in your own words. Then check what you missed.", tag: "Study method", updated: "Today" },
    { id: "n2", title: "A useful reminder", body: "A realistic plan that gets done is better than a perfect plan that stays on paper.", tag: "Reflection", updated: "Yesterday" }
  ],
  sessions: []
};

const habitNav = [
  { id: "home" as Screen, label: "Hub", short: "HOME", icon: Home },
  { id: "tracker" as Screen, label: "Habit Tracker", short: "TRACK", icon: CheckCircle2 },
  { id: "calendar" as Screen, label: "Progress Calendar", short: "CALENDAR", icon: CalendarDays },
  { id: "focus" as Screen, label: "Focus Chamber", short: "FOCUS", icon: Focus },
  { id: "progress" as Screen, label: "Analytics", short: "STATS", icon: BarChart3 }
];
const brainNav = [
  { id: "brain-home" as Screen, label: "Second Brain", short: "HOME", icon: Layers3 },
  { id: "queue" as Screen, label: "Study Queue", short: "QUEUE", icon: ListChecks },
  { id: "history" as Screen, label: "Study History", short: "HISTORY", icon: History },
  { id: "wisdom" as Screen, label: "Wisdom", short: "WISDOM", icon: Sparkles },
  { id: "vault" as Screen, label: "Knowledge Vault", short: "VAULT", icon: BookOpen }
];

function readStore(): Store {
  try {
    const raw = localStorage.getItem("habit-os-2-store-v2");
    if (!raw) return starter;
    const parsed = JSON.parse(raw) as Partial<Store>;
    return { ...starter, ...parsed };
  } catch { return starter; }
}
function dayName() { return new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date()); }
function formatTime(seconds: number) { return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; }

export default function HabitOSApp() {
  const [workspace, setWorkspace] = useState<Workspace>("habit");
  const [screen, setScreen] = useState<Screen>("home");
  const [store, setStore] = useState<Store>(starter);
  const [hydrated, setHydrated] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [draftSubject, setDraftSubject] = useState("Personal");
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [toast, setToast] = useState("");
  const [selectedDate, setSelectedDate] = useState(today());

  useEffect(() => {
    setStore(readStore());
    setHydrated(true);
    const initial = (window.location.hash.replace("#", "") || "home") as Screen;
    const valid: Screen[] = ["home","tracker","calendar","focus","progress","schedule","brain-home","queue","history","wisdom","vault","settings"];
    if (valid.includes(initial)) {
      setScreen(initial);
      setWorkspace(["brain-home","queue","history","wisdom","vault"].includes(initial) ? "brain" : "habit");
    }
    window.history.replaceState({ screen: valid.includes(initial) ? initial : "home" }, "", window.location.pathname + (window.location.search || "") + (window.location.hash || "#home"));
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem("habit-os-2-store-v2", JSON.stringify(store)); }, [store, hydrated]);
  useEffect(() => {
    if (!timerRunning) return;
    const timer = window.setInterval(() => setTimerSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning]);
  useEffect(() => {
    if (timerSeconds === 0 && timerRunning) {
      setTimerRunning(false);
      setStore(s => ({ ...s, sessions: [{ id: id(), date: today(), minutes: timerMinutes, label: "Focus session" }, ...s.sessions] }));
      setToast("Focus session completed. Well done.");
    }
  }, [timerSeconds, timerRunning, timerMinutes]);

  useEffect(() => {
    const onBack = (event: PopStateEvent) => {
      const next = (event.state?.screen as Screen) || "home";
      setScreen(next);
      if (["brain-home","queue","history","wisdom","vault"].includes(next)) setWorkspace("brain");
      else setWorkspace("habit");
      if (next === "home" && workspace === "habit") {
        window.history.pushState({ screen: "home" }, "", "#home");
      }
      setMenuOpen(false);
    };
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [workspace]);

  const navigate = useCallback((next: Screen) => {
    setScreen(next);
    setWorkspace(["brain-home","queue","history","wisdom","vault"].includes(next) ? "brain" : "habit");
    window.history.pushState({ screen: next }, "", "#" + next);
    setMenuOpen(false);
    setDraft("");
  }, []);
  const goBack = () => {
    if (screen !== "home" && screen !== "brain-home") window.history.back();
    else if (screen === "brain-home") navigate("home");
    else setToast("You're at the main screen.");
  };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const completedHabits = store.habits.filter(h => h.logs.includes(today())).length;
  const todayTasks = store.tasks.filter(t => t.date === today());
  const openTasks = todayTasks.filter(t => !t.done);
  const dueTopics = store.topics.filter(t => t.status !== "Done").length;
  const progress = store.habits.length ? Math.round(completedHabits / store.habits.length * 100) : 0;
  const recentNotes = useMemo(() => store.notes.filter(n => (n.title + n.body + n.tag).toLowerCase().includes(search.toLowerCase())), [store.notes, search]);

  const toggleHabit = (habitId: string) => setStore(s => ({ ...s, habits: s.habits.map(h => h.id === habitId ? { ...h, logs: h.logs.includes(today()) ? h.logs.filter(d => d !== today()) : [...h.logs, today()] } : h) }));
  const toggleTask = (taskId: string) => setStore(s => ({ ...s, tasks: s.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t) }));
  const addHabit = () => {
    if (!draft.trim()) return;
    setStore(s => ({ ...s, habits: [...s.habits, { id: id(), name: draft.trim(), detail: "A routine you want to build", color: "violet", days: [0,1,2,3,4,5,6], logs: [] }] }));
    setDraft(""); notify("Habit added.");
  };
  const addTask = () => {
    if (!draft.trim()) return;
    setStore(s => ({ ...s, tasks: [...s.tasks, { id: id(), title: draft.trim(), date: selectedDate, priority: "Medium", done: false, category: "Personal" }] }));
    setDraft(""); notify("Added to your schedule.");
  };
  const addTopic = () => {
    if (!draft.trim()) return;
    setStore(s => ({ ...s, topics: [...s.topics, { id: id(), subject: draftSubject, chapter: draft.trim(), due: "Today", status: "Due", confidence: 1 }] }));
    setDraft(""); notify("Added to your study queue.");
  };
  const addNote = () => {
    if (!draft.trim()) return;
    setStore(s => ({ ...s, notes: [{ id: id(), title: draft.trim(), body: "", tag: draftSubject, updated: "Just now" }, ...s.notes] }));
    setDraft(""); notify("Saved to your vault.");
  };
  const completeTopic = (topicId: string) => setStore(s => ({ ...s, topics: s.topics.map(t => t.id === topicId ? { ...t, status: "Done" } : t) }));

  const activeNav = workspace === "habit" ? habitNav : brainNav;
  const pageTitle: Record<Screen,string> = {
    home: "Habit OS", tracker: "Habit Tracker", calendar: "Progress Calendar", focus: "Focus Chamber",
    progress: "Analytics", schedule: "My Schedule", "brain-home": "Second Brain", queue: "Study Queue",
    history: "Study History", wisdom: "Wisdom", vault: "Knowledge Vault", settings: "Settings"
  };
  const isRoot = screen === "home" || screen === "brain-home";
  const currentNav = activeNav.find(item => item.id === screen);

  const NavButton = ({ item, mobile = false }: { item: typeof habitNav[number] | typeof brainNav[number]; mobile?: boolean }) => {
    const Icon = item.icon;
    return <button key={item.id} className={`nav-link ${screen === item.id ? "active" : ""} ${mobile ? "mobile-nav-link" : ""}`} onClick={() => navigate(item.id)} aria-current={screen === item.id ? "page" : undefined}>
      <Icon size={mobile ? 19 : 18}/><span>{mobile ? item.short : item.label}</span>
      {!mobile && item.id === "queue" && dueTopics > 0 && <i>{dueTopics}</i>}
      {!mobile && item.id === "schedule" && openTasks.length > 0 && <i>{openTasks.length}</i>}
    </button>;
  };

  return (
    <main className="hos-app">
      <aside className={`hos-sidebar ${menuOpen ? "sidebar-visible" : ""}`}>
        <div className="hos-brand">
          <div className="brand-emblem"><img src="/apex-mascot.webp" alt="" /></div>
          <div><strong>HABIT <span>OS</span></strong><small>PERSONAL OPERATING SYSTEM</small></div>
        </div>
        <div className="workspace-switch">
          <span className="overline">YOUR WORKSPACE</span>
          <button onClick={() => { const next = workspace === "habit" ? "brain" : "habit"; setWorkspace(next); navigate(next === "habit" ? "home" : "brain-home"); }}>
            <span className="workspace-icon">{workspace === "habit" ? <Zap size={16}/> : <Layers3 size={16}/>}</span>
            <span><b>{workspace === "habit" ? "Habit OS" : "Second Brain"}</b><small>{workspace === "habit" ? "Daily discipline" : "Learning space"}</small></span><ChevronDown size={15}/>
          </button>
          <div className="workspace-options">
            <button className={workspace === "habit" ? "selected" : ""} onClick={() => navigate("home")}><Zap size={15}/> Habit OS</button>
            <button className={workspace === "brain" ? "selected" : ""} onClick={() => navigate("brain-home")}><Layers3 size={15}/> Second Brain</button>
          </div>
        </div>
        <div className="sidebar-section-label">{workspace === "habit" ? "DISCIPLINE" : "KNOWLEDGE"}</div>
        <nav className="sidebar-nav">{activeNav.map(item => <NavButton item={item} key={item.id}/>)}</nav>
        {workspace === "habit" && <div className="sidebar-extra">
          <button className="nav-link" onClick={() => navigate("schedule")}><CalendarDays size={18}/><span>My Schedule</span>{openTasks.length > 0 && <i>{openTasks.length}</i>}</button>
          <button className="nav-link" onClick={() => navigate("brain-home")}><BookOpen size={18}/><span>Second Brain</span></button>
        </div>}
        <div className="sidebar-bottom">
          <div className="sidebar-quote"><Sparkles size={16}/><b>Consistency over intensity.</b><p>Build a system that supports you on ordinary days.</p></div>
          <button className="nav-link" onClick={() => navigate("settings")}><Settings size={18}/><span>Settings</span></button>
          <div className="sidebar-profile"><div className="profile-avatar">S</div><div><b>Student workspace</b><small>Personal space</small></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>
      {menuOpen && <button className="sidebar-scrim" onClick={() => setMenuOpen(false)} aria-label="Close menu"/>}
      <section className="hos-main">
        <header className="hos-topbar">
          <div className="topbar-left">
            <button className="top-icon mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            {!isRoot && <button className="top-icon back-button" onClick={goBack} aria-label="Go back"><ArrowLeft size={19}/></button>}
            <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><b>{pageTitle[screen]}</b></div>
          </div>
          <div className="topbar-right"><div className="date-indicator"><CalendarDays size={15}/>{dateLabel}</div><button className="top-icon" onClick={() => notify("Your workspace is ready.")} aria-label="Help"><CircleHelp size={18}/></button><button className="top-avatar" onClick={() => navigate("settings")}>S</button></div>
        </header>

        <div className="hos-content">
          {screen === "home" && <>
            <div className="page-intro"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR DAILY OVERVIEW</div><h1>Make today <em>count.</em></h1><p>A clear plan beats a perfect plan. Let's make this day meaningful.</p></div><div className="date-tile"><small>{new Date().toLocaleDateString("en",{month:"short"}).toUpperCase()}</small><b>{new Date().getDate()}</b><span>{dayName()}</span></div></div>
            <section className="apex-hero">
              <div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-copy">
                <div className="hero-kicker"><Sparkles size={14}/> A LITTLE MOMENTUM</div><h2>Progress, not pressure.</h2><p>You don't need to do everything today. Start with what matters most.</p>
                <button className="btn-primary" onClick={() => navigate("schedule")}>Review my plan <ArrowRight size={16}/></button>
              </div><div className="hero-mascot"><img src="/apex-mascot.webp" alt="Apex mascot"/></div>
            </section>
            <div className="metric-grid">
              <Metric icon={<CheckCircle2/>} tone="gold" label="Habits completed" value={`${completedHabits}/${store.habits.length}`} foot="Today's consistency"/>
              <Metric icon={<ListChecks/>} tone="blue" label="Tasks remaining" value={String(openTasks.length)} foot="Keep it manageable"/>
              <Metric icon={<Clock3/>} tone="mint" label="Focus sessions" value={String(store.sessions.filter(s => s.date === today()).length)} foot="Today's sessions"/>
              <Metric icon={<Target/>} tone="violet" label="Daily progress" value={`${progress}%`} foot="Based on habits"/>
            </div>
            <div className="home-columns">
              <Panel title="Today's habits" subtitle="Small actions, repeated with intention." action="View tracker" onAction={() => navigate("tracker")}>
                <div className="habit-rows">{store.habits.slice(0,5).map(h => <button className="habit-row" key={h.id} onClick={() => toggleHabit(h.id)}><span className={`habit-tick ${h.logs.includes(today()) ? "checked" : ""}`}>{h.logs.includes(today()) && <Check size={13}/>}</span><span className="habit-row-copy"><b>{h.name}</b><small>{h.detail}</small></span><span className={`habit-color ${h.color}`}/></button>)}</div>
              </Panel>
              <Panel title="Next up" subtitle="Your most important open tasks." action="Open schedule" onAction={() => navigate("schedule")}>
                <div className="task-rows">{openTasks.slice(0,4).map(t => <div className="task-row" key={t.id}><button className="task-check" onClick={() => toggleTask(t.id)} aria-label={`Complete ${t.title}`}/><span><b>{t.title}</b><small>{t.category} · {t.date === today() ? "Today" : t.date}</small></span><em className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</em></div>)}{openTasks.length === 0 && <Empty icon={<CheckCircle2/>} text="Your schedule is clear. Add a task when something comes up."/>}</div>
              </Panel>
              <Panel title="Study queue" subtitle="Keep learning moving forward." action="Open Second Brain" onAction={() => navigate("queue")}>
                {store.topics.filter(t => t.status !== "Done").slice(0,3).map(t => <div className="queue-row" key={t.id}><div className="queue-icon"><BookOpen size={16}/></div><span><b>{t.chapter}</b><small>{t.subject} · {t.due}</small></span><ChevronRight size={16}/></div>)}
                {dueTopics === 0 && <Empty icon={<GraduationCap/>} text="Your study queue is clear."/>}
              </Panel>
              <Panel title="Focus Chamber" subtitle="Make room for uninterrupted work." action="Open focus" onAction={() => navigate("focus")}>
                <div className="focus-teaser"><div className="focus-teaser-icon"><Timer size={23}/></div><div><b>One session at a time.</b><small>Start with 25 minutes and build from there.</small></div><button className="round-play" onClick={() => navigate("focus")} aria-label="Start focus"><Play size={15} fill="currentColor"/></button></div>
              </Panel>
            </div>
          </>}

          {screen === "tracker" && <Page title="Habit Tracker" eyebrow="YOUR DAILY SYSTEM" subtitle="Track the actions that make your days feel more intentional." right={<span className="progress-pill">{completedHabits} of {store.habits.length} complete</span>}>
            <div className="tracker-summary"><div><span className="eyebrow">TODAY'S CONSISTENCY</span><strong>{progress}%</strong><small>{completedHabits} habits completed today</small></div><div className="progress-track"><span style={{width: progress + "%"}}/></div></div>
            <div className="add-inline"><input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && addHabit()} placeholder="Add a habit you want to build…"/><button className="btn-primary" onClick={addHabit}><Plus size={16}/> Add habit</button></div>
            <Panel title="Your habits" subtitle="Tap the circle to mark today's progress.">{store.habits.map(h => <div className="manage-row" key={h.id}><button className={`habit-tick large ${h.logs.includes(today()) ? "checked" : ""}`} onClick={() => toggleHabit(h.id)}>{h.logs.includes(today()) && <Check size={14}/>}</button><div className="manage-copy"><b>{h.name}</b><small>{h.detail}</small></div><span className="streak-label">{h.logs.length} check-ins</span><button className="subtle-icon" onClick={() => setStore(s => ({...s,habits:s.habits.filter(x=>x.id!==h.id)}))} aria-label={`Delete ${h.name}`}><Trash2 size={16}/></button></div>)}</Panel>
          </Page>}

          {screen === "calendar" && <Page title="Progress Calendar" eyebrow="YOUR CONSISTENCY AT A GLANCE" subtitle="Look back at the effort you've put in. Every check-in counts.">
            <Panel title="This week" subtitle="Your habit check-ins across the week."><div className="week-grid">{["MON","TUE","WED","THU","FRI","SAT","SUN"].map((d,i)=><div className="week-day" key={d}><small>{d}</small><b>{new Date(Date.now() - ((new Date().getDay()+6-i+7)%7)*86400000).getDate()}</b><span className={i < completedHabits ? "week-dot done" : "week-dot"}/></div>)}</div></Panel>
            <div className="two-panels"><Panel title="Habit momentum" subtitle="Your current check-ins.">{store.habits.map(h=><div className="momentum-row" key={h.id}><span>{h.name}</span><b>{h.logs.length} days</b></div>)}</Panel><Panel title="A gentle reminder" subtitle="No perfect streak required."><div className="reflection-card"><Sparkles size={22}/><b>Return to the next small step.</b><p>Missing a day doesn't erase the work you've already done. Pick up where you are.</p></div></Panel></div>
          </Page>}

          {screen === "schedule" && <Page title="My Schedule" eyebrow="PLAN WITH REALITY IN MIND" subtitle="Keep tasks, deadlines and the next useful action in one place." right={<span className="progress-pill">{openTasks.length} remaining</span>}>
            <div className="date-selector"><button className="subtle-icon" onClick={() => setSelectedDate(new Date(new Date(selectedDate).getTime()-86400000).toISOString().slice(0,10))}><ChevronLeft size={17}/></button><b>{selectedDate === today() ? "Today" : new Date(selectedDate+"T12:00:00").toLocaleDateString("en",{weekday:"long",month:"short",day:"numeric"})}</b><button className="subtle-icon" onClick={() => setSelectedDate(new Date(new Date(selectedDate).getTime()+86400000).toISOString().slice(0,10))}><ChevronRight size={17}/></button><button className="text-link" onClick={() => setSelectedDate(today())}>Go to today</button></div>
            <div className="add-inline"><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder="What do you need to do?"/><button className="btn-primary" onClick={addTask}><Plus size={16}/> Add task</button></div>
            <Panel title="Tasks" subtitle="Check things off as you go.">{store.tasks.filter(t=>t.date===selectedDate).map(t=><div className="manage-row" key={t.id}><button className={`habit-tick large ${t.done?"checked":""}`} onClick={()=>toggleTask(t.id)}>{t.done&&<Check size={14}/>}</button><div className="manage-copy"><b className={t.done?"muted-done":""}>{t.title}</b><small>{t.category} · {t.priority} priority</small></div><button className="subtle-icon" onClick={()=>setStore(s=>({...s,tasks:s.tasks.filter(x=>x.id!==t.id)}))} aria-label="Delete task"><Trash2 size={16}/></button></div>)}{store.tasks.filter(t=>t.date===selectedDate).length===0&&<Empty icon={<CalendarDays/>} text="Nothing planned here yet. Add a task when you're ready."/>}</Panel>
          </Page>}

          {screen === "focus" && <Page title="Focus Chamber" eyebrow="PROTECT YOUR ATTENTION" subtitle="A quiet space to work on one thing at a time.">
            <div className="focus-workspace"><div className="focus-topline"><span><span className={timerRunning?"live-indicator":""}/>{timerRunning?"SESSION IN PROGRESS":"READY WHEN YOU ARE"}</span><span>DEEP WORK</span></div><div className="timer-face"><div className="timer-progress"><div><strong>{formatTime(timerSeconds)}</strong><small>{timerRunning?"Stay with this moment":"Your next focused block"}</small></div></div></div><div className="timer-presets">{[15,25,45,60].map(m=><button className={timerMinutes===m?"selected":""} key={m} onClick={()=>{setTimerMinutes(m);setTimerSeconds(m*60);setTimerRunning(false)}}>{m} min</button>)}</div><div className="timer-actions"><button className="btn-primary timer-main" onClick={()=>setTimerRunning(v=>!v)}>{timerRunning?<><Pause size={18}/> Pause session</>:<><Play size={18} fill="currentColor"/> Start focus</>}</button><button className="btn-secondary" onClick={()=>{setTimerRunning(false);setTimerSeconds(timerMinutes*60)}}>Reset</button></div><p className="focus-note">You can pause whenever you need to. Your work matters more than the timer.</p></div>
            <div className="two-panels"><Panel title="Recent sessions" subtitle="Your completed focus blocks.">{store.sessions.slice(0,5).map(s=><div className="momentum-row" key={s.id}><span>{s.label}<small>{s.date}</small></span><b>{s.minutes} min</b></div>)}{store.sessions.length===0&&<Empty icon={<Clock3/>} text="Your completed sessions will appear here."/>}</Panel><Panel title="A small focus ritual" subtitle="Before you begin."><div className="ritual-list"><p><CheckCircle2 size={16}/> Choose one clear task.</p><p><CheckCircle2 size={16}/> Put distractions out of reach.</p><p><CheckCircle2 size={16}/> Start with the time you have.</p></div></Panel></div>
          </Page>}

          {screen === "progress" && <Page title="Analytics" eyebrow="NOTICE YOUR PROGRESS" subtitle="Use your patterns to learn what helps you show up.">
            <div className="metric-grid"><Metric icon={<CheckCircle2/>} tone="gold" label="Total habits" value={String(store.habits.length)} foot="Active routines"/><Metric icon={<Flame/>} tone="violet" label="Check-ins" value={String(store.habits.reduce((n,h)=>n+h.logs.length,0))} foot="Across all habits"/><Metric icon={<Clock3/>} tone="mint" label="Focus minutes" value={String(store.sessions.reduce((n,s)=>n+s.minutes,0))} foot="Completed sessions"/><Metric icon={<BookOpen/>} tone="blue" label="Topics completed" value={String(store.topics.filter(t=>t.status==="Done").length)} foot="Learning progress"/></div>
            <div className="two-panels"><Panel title="Your habit system" subtitle="Today's completion."><div className="big-progress"><strong>{progress}%</strong><div className="progress-track"><span style={{width:progress+"%"}}/></div><small>{completedHabits} out of {store.habits.length} habits completed today</small></div></Panel><Panel title="Weekly reflection" subtitle="A simple question to help you improve."><div className="reflection-card"><Sparkles size={22}/><b>What made it easier to focus this week?</b><textarea placeholder="Write a few thoughts. Your reflection stays on this device." onBlur={e=>localStorage.setItem("hos-weekly-reflection",e.target.value)}/></div></Panel></div>
          </Page>}

          {screen === "brain-home" && <><div className="page-intro"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR LEARNING SPACE</div><h1>Think. Learn. <em>Remember.</em></h1><p>Keep your study material organised and make revision easier to return to.</p></div><div className="date-tile"><small>IN QUEUE</small><b>{dueTopics}</b><span>Topics</span></div></div><div className="brain-hero"><div><span className="hero-kicker"><GraduationCap size={14}/> SECOND BRAIN</span><h2>Your knowledge, in one place.</h2><p>Capture what matters, revisit it, and build understanding over time.</p><button className="btn-primary" onClick={()=>navigate("queue")}>Open study queue <ArrowRight size={16}/></button></div><div className="brain-symbol"><Layers3 size={58}/></div></div><div className="brain-grid"><QuickCard icon={<ListChecks/>} title="Study Queue" value={String(dueTopics)} caption="Topics to revisit" onClick={()=>navigate("queue")}/><QuickCard icon={<History/>} title="Study History" value={String(store.topics.filter(t=>t.status==="Done").length)} caption="Completed topics" onClick={()=>navigate("history")}/><QuickCard icon={<Sparkles/>} title="Wisdom" value={String(store.notes.length)} caption="Saved insights" onClick={()=>navigate("wisdom")}/><QuickCard icon={<BookOpen/>} title="Knowledge Vault" value={String(store.notes.length)} caption="Your saved notes" onClick={()=>navigate("vault")}/></div></>}

          {screen === "queue" && <Page title="Study Queue" eyebrow="KEEP YOUR LEARNING MOVING" subtitle="A clear list of topics to study and revisit." right={<span className="progress-pill">{dueTopics} open topics</span>}>
            <div className="add-inline"><select value={draftSubject} onChange={e=>setDraftSubject(e.target.value)}><option>Personal</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option><option>Biology</option><option>History</option></select><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTopic()} placeholder="Add a chapter or topic…"/><button className="btn-primary" onClick={addTopic}><Plus size={16}/> Add</button></div>
            <Panel title="Topics to work on" subtitle="Move a topic to history when you're comfortable with it.">{store.topics.filter(t=>t.status!=="Done").map(t=><div className="manage-row topic-row" key={t.id}><div className="queue-icon"><BookOpen size={17}/></div><div className="manage-copy"><b>{t.chapter}</b><small>{t.subject} · {t.due}</small></div><span className={`topic-status ${t.status.toLowerCase()}`}>{t.status}</span><button className="subtle-icon" onClick={()=>completeTopic(t.id)} aria-label="Mark topic complete"><CheckCircle2 size={17}/></button></div>)}{dueTopics===0&&<Empty icon={<GraduationCap/>} text="Your queue is clear. Add a topic whenever you need to."/>}</Panel>
          </Page>}

          {screen === "history" && <Page title="Study History" eyebrow="LOOK HOW FAR YOU'VE COME" subtitle="Completed topics stay here so your learning journey remains visible."><Panel title="Completed chapters" subtitle="Topics you've marked as complete.">{store.topics.filter(t=>t.status==="Done").map(t=><div className="manage-row" key={t.id}><span className="history-check"><Check size={14}/></span><div className="manage-copy"><b>{t.chapter}</b><small>{t.subject}</small></div><span className="topic-status done">Completed</span></div>)}{store.topics.every(t=>t.status!=="Done")&&<Empty icon={<History/>} text="No completed chapters yet. When you finish a topic in your Study Queue, it will be saved here."/>}</Panel></Page>}

          {(screen === "wisdom" || screen === "vault") && <Page title={screen==="wisdom"?"Wisdom":"Knowledge Vault"} eyebrow={screen==="wisdom"?"SAVE WHAT YOU LEARN":"YOUR PERSONAL KNOWLEDGE"} subtitle={screen==="wisdom"?"Short insights, reflections and ideas worth returning to.":"Search and revisit the notes you've collected."}>
            <div className="search-add-row"><div className="search-field"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your saved notes…"/></div><div className="add-inline compact"><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addNote()} placeholder="New note title…"/><button className="btn-primary" onClick={addNote}><Plus size={16}/></button></div></div>
            <div className="notes-grid">{recentNotes.map(n=><article className="note-card" key={n.id}><div className="note-top"><span className="note-tag">{n.tag}</span><button className="subtle-icon" onClick={()=>setStore(s=>({...s,notes:s.notes.filter(x=>x.id!==n.id)}))} aria-label="Delete note"><Trash2 size={15}/></button></div><h3>{n.title}</h3><p>{n.body||"Add your thoughts to this note."}</p><small>Updated {n.updated}</small></article>)}{recentNotes.length===0&&<Empty icon={<NotebookPen/>} text="No matching notes. Try a different search or add a new note."/>}</div>
          </Page>}

          {screen === "settings" && <Page title="Settings" eyebrow="YOUR SPACE, YOUR RULES" subtitle="Keep your workspace comfortable and your data in your control."><div className="two-panels"><Panel title="Workspace" subtitle="Your current setup."><div className="setting-row"><span>Active workspace</span><b>{workspace==="habit"?"Habit OS":"Second Brain"}</b></div><div className="setting-row"><span>Storage</span><b>Saved on this device</b></div><div className="setting-row"><span>App version</span><b>Habit OS 2.0</b></div></Panel><Panel title="Your data" subtitle="Export a copy of your workspace."><p className="settings-copy">Your current entries are stored locally in this browser. Cloud sync and account backup will be added only with a clear, secure setup.</p><button className="btn-primary" onClick={()=>{const blob=new Blob([JSON.stringify(store,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="habit-os-backup.json";a.click();URL.revokeObjectURL(url)}}>Export my data <ArrowRight size={15}/></button></Panel></div></Page>}
        </div>
        <footer className="hos-footer"><span><span className="footer-mark">●</span> HABIT OS 2.0</span><span>Built for progress, not pressure.</span></footer>
        <nav className="mobile-bottom-nav">{activeNav.map(item=><NavButton item={item} mobile key={item.id}/>)}<button className="mobile-nav-link" onClick={()=>navigate(workspace==="habit"?"brain-home":"home")}><Layers3 size={19}/><span>{workspace==="habit"?"BRAIN":"HABIT OS"}</span></button></nav>
      </section>
      {toast && <div className="hos-toast"><CheckCircle2 size={17}/>{toast}</div>}
    </main>
  );
}

function Metric({icon,tone,label,value,foot}:{icon:React.ReactNode;tone:string;label:string;value:string;foot:string}){return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div><span>{label}</span><b>{value}</b><small>{foot}</small></div></div>}
function Panel({title,subtitle,action,onAction,children}:{title:string;subtitle:string;action?:string;onAction?:()=>void;children:React.ReactNode}){return <section className="hos-panel"><div className="panel-heading"><div><h3>{title}</h3><p>{subtitle}</p></div>{action&&<button className="panel-action" onClick={onAction}>{action}<ChevronRight size={14}/></button>}</div>{children}</section>}
function Empty({icon,text}:{icon:React.ReactNode;text:string}){return <div className="empty-state"><span>{icon}</span><p>{text}</p></div>}
function Page({title,eyebrow,subtitle,right,children}:{title:string;eyebrow:string;subtitle:string;right?:React.ReactNode;children:React.ReactNode}){return <><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/>{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{right}</div><div className="page-stack">{children}</div></>}
function QuickCard({icon,title,value,caption,onClick}:{icon:React.ReactNode;title:string;value:string;caption:string;onClick:()=>void}){return <button className="quick-card" onClick={onClick}><span>{icon}</span><div><small>{title}</small><b>{value}</b><em>{caption}</em></div><ChevronRight size={17}/></button>}
