"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronRight, Circle, Clock3, Compass, Download, Flame, Focus,
  Home, Lightbulb, ListTodo, Menu, Moon, MoreHorizontal, NotebookPen,
  Pause, Play, Plus, Search, Settings, Sparkles, Sun, Target, Timer, Trash2,
  TrendingUp, Upload, X
} from "lucide-react";

type Page = "home" | "plan" | "focus" | "knowledge" | "insights" | "companion" | "settings";
type Task = { id: string; title: string; date: string; priority: "High" | "Medium" | "Low"; done: boolean };
type Habit = { id: string; name: string; note: string; logs: string[] };
type Note = { id: string; title: string; body: string; tag: string; updated: string };
type Session = { id: string; date: string; minutes: number };
type Data = { tasks: Task[]; habits: Habit[]; notes: Note[]; sessions: Session[] };
type Message = { role: "user" | "assistant"; content: string };

const KEY = "habitos-2-workspace-v1";
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); };
const uid = () => Math.random().toString(36).slice(2, 10);
const emptyData: Data = { tasks: [], habits: [], notes: [], sessions: [] };
const dateText = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
const nav: { id: Page; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Overview", icon: Home },
  { id: "plan", label: "Plan", icon: ListTodo },
  { id: "focus", label: "Focus", icon: Focus },
  { id: "knowledge", label: "Knowledge", icon: BookOpen },
  { id: "insights", label: "Insights", icon: TrendingUp },
  { id: "companion", label: "AI Companion", icon: Sparkles }
];
const fmt = (n: number) => String(n).padStart(2, "0");
const clock = (n: number) => fmt(Math.floor(n / 60)) + ":" + fmt(n % 60);

export default function HabitOSApp() {
  const [page, setPage] = useState<Page>("home");
  const [data, setData] = useState<Data>(emptyData);
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(true);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDate, setTaskDate] = useState(today());
  const [priority, setPriority] = useState<Task["priority"]>("Medium");
  const [habitTitle, setHabitTitle] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteSearch, setNoteSearch] = useState("");
  const [timerLength, setTimerLength] = useState(25);
  const [seconds, setSeconds] = useState(1500);
  const [running, setRunning] = useState(false);
  const [toast, setToast] = useState("");
  const [chat, setChat] = useState<Message[]>([{ role: "assistant", content: "Hi! I can help you plan a realistic day, break a task into steps, or reflect on your progress. What would you like to work through?" }]);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const chatEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Data> & { dark?: boolean };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData({ ...emptyData, ...parsed });
        if (typeof parsed.dark === "boolean") setDark(parsed.dark);
      }
    } catch { /* A damaged local cache should never prevent the app opening. */ }
    setReady(true);
    const hash = window.location.hash.replace("#", "") as Page;
    if (nav.some(x => x.id === hash) || hash === "settings") setPage(hash);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ ...data, dark })); }
    catch { /* Keep the active session usable if browser storage is full. */ }
  }, [data, dark, ready]);

  useEffect(() => {
    if (!running) return;
    const timeout = window.setTimeout(() => {
      if (seconds <= 1) {
        setSeconds(0);
        setRunning(false);
        setData(old => ({ ...old, sessions: [{ id: uid(), date: today(), minutes: timerLength }, ...old.sessions] }));
        setToast("Focus session complete. Take a short reset.");
      } else {
        setSeconds(seconds - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timeout);
  }, [running, seconds, timerLength]);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [chat]);

  const go = useCallback((next: Page) => {
    setPage(next);
    window.history.pushState({ page: next }, "", "#" + next);
    setMobileMenu(false);
  }, []);

  useEffect(() => {
    const back = (event: PopStateEvent) => {
      const next = (event.state?.page as Page) || "home";
      setPage(next);
      setMobileMenu(false);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const todaysTasks = useMemo(() => data.tasks.filter(t => t.date === today()), [data.tasks]);
  const doneTasks = todaysTasks.filter(t => t.done).length;
  const completedHabits = data.habits.filter(h => h.logs.includes(today())).length;
  const dailyPercent = todaysTasks.length + data.habits.length === 0 ? 0 : Math.round((doneTasks + completedHabits) / (todaysTasks.length + data.habits.length) * 100);
  const filteredNotes = data.notes.filter(n => (n.title + " " + n.body + " " + n.tag).toLowerCase().includes(noteSearch.toLowerCase()));
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 6);
  const weekStartKey = [weekStart.getFullYear(), String(weekStart.getMonth()+1).padStart(2,"0"), String(weekStart.getDate()).padStart(2,"0")].join("-");
  const weekSessions = data.sessions.filter(s => s.date >= weekStartKey);
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.minutes, 0);

  const addTask = () => {
    if (!taskTitle.trim()) return;
    setData(d => ({ ...d, tasks: [{ id: uid(), title: taskTitle.trim(), date: taskDate, priority, done: false }, ...d.tasks] }));
    setTaskTitle("");
    setToast("Task added to your plan.");
  };
  const addHabit = () => {
    if (!habitTitle.trim()) return;
    setData(d => ({ ...d, habits: [...d.habits, { id: uid(), name: habitTitle.trim(), note: "A small action, repeated consistently", logs: [] }] }));
    setHabitTitle("");
    setToast("Habit added.");
  };
  const addNote = () => {
    if (!noteTitle.trim()) return;
    setData(d => ({ ...d, notes: [{ id: uid(), title: noteTitle.trim(), body: noteBody.trim(), tag: "Personal", updated: today() }, ...d.notes] }));
    setNoteTitle("");
    setNoteBody("");
    setToast("Note saved on this device.");
  };
  const toggleTask = (id: string) => setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) }));
  const toggleHabit = (id: string) => setData(d => ({ ...d, habits: d.habits.map(h => h.id === id ? { ...h, logs: h.logs.includes(today()) ? h.logs.filter(x => x !== today()) : [...h.logs, today()] } : h) }));
  const resetTimer = (minutes: number) => { setTimerLength(minutes); setSeconds(minutes * 60); setRunning(false); };
  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text || chatBusy) return;
    const next = [...chat, { role: "user" as const, content: text }];
    setChat(next);
    setChatInput("");
    setChatBusy(true);
    try {
      const response = await fetch("/api/companion", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12), context: { tasks: todaysTasks, habits: data.habits, completedHabits, focusMinutesThisWeek: weekMinutes } })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "AI connection is not configured yet.");
      setChat(old => [...old, { role: "assistant", content: result.reply }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "The assistant is unavailable right now.";
      setChat(old => [...old, { role: "assistant", content: message + " Your workspace still works offline. Connect an AI provider on the server to enable live AI replies." }]);
    } finally { setChatBusy(false); }
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ version: 1, data, dark }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "habit-os-2-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };
  const importData = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = parsed.data || parsed;
      if (!Array.isArray(incoming.tasks) || !Array.isArray(incoming.habits) || !Array.isArray(incoming.notes) || !Array.isArray(incoming.sessions)) throw new Error("Invalid backup");
      setData(incoming); setToast("Backup restored successfully.");
    } catch { setToast("That backup file could not be read."); }
  };

  if (!ready) return <main className="boot-screen"><div className="brand-mark">H</div><span>Preparing your workspace</span></main>;

  return (
    <main className={dark ? "app-shell dark" : "app-shell light"}>
      <aside className={"sidebar" + (mobileMenu ? " open" : "")}>
        <div className="brand"><div className="brand-mark">H</div><div><b>habit os</b><small>PERSONAL WORKSPACE</small></div><button className="mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={page === item.id ? "nav-item active" : "nav-item"} onClick={() => go(item.id)}><Icon size={18}/><span>{item.label}</span>{page === item.id && <span className="nav-indicator"/>}</button>; })}</nav>
        <div className="sidebar-bottom"><div className="offline-pill"><span/> Offline-ready workspace</div><button className={page === "settings" ? "nav-item active" : "nav-item"} onClick={() => go("settings")}><Settings size={18}/><span>Settings</span></button><div className="profile-mini"><div className="avatar">Y</div><div><b>Your workspace</b><small>Personal edition</small></div><MoreHorizontal size={17}/></div></div>
      </aside>
      {mobileMenu && <button className="mobile-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation"/>}
      <section className="main-column">
        <header className="topbar"><button className="mobile-menu-button" onClick={() => setMobileMenu(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="breadcrumb">WORKSPACE <ChevronRight size={13}/> <b>{nav.find(x => x.id === page)?.label || "Settings"}</b></div><div className="top-actions"><span className="today-label"><CalendarDays size={15}/>{dateText}</span><button className="theme-button" onClick={() => setDark(v => !v)} aria-label="Toggle theme">{dark ? <Sun size={17}/> : <Moon size={17}/>}</button><div className="avatar top-avatar">Y</div></div></header>
        <div className="content">
          {page === "home" && <div className="page-enter">
            <div className="welcome-row"><div><div className="eyebrow">YOUR DAY, WITH INTENTION</div><h1>Make today <em>count.</em></h1><p>{dateText}. A clear next step is better than a perfect plan.</p></div><div className="date-stamp"><span>{fmt(new Date().getDate())}</span><small>{new Intl.DateTimeFormat("en",{month:"short"}).format(new Date()).toUpperCase()}</small></div></div>
            <section className="hero-card"><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/><div className="hero-content"><span className="hero-kicker"><Sparkles size={14}/> YOUR DAILY RESET</span><h2>Progress starts with<br/>one thoughtful action.</h2><p>Choose what matters today. Leave room for life to happen.</p><button className="hero-button" onClick={() => go("plan")}>Shape your day <ArrowRight size={16}/></button></div><div className="hero-progress"><div className="progress-ring" style={{ "--progress": dailyPercent + "%" } as React.CSSProperties}><div><strong>{dailyPercent}%</strong><small>COMPLETED</small></div></div><span>Today&apos;s progress</span></div></section>
            <div className="stat-grid"><Stat icon={<CheckCircle2/>} label="Tasks completed" value={doneTasks + "/" + todaysTasks.length} hint="For today"/><Stat icon={<Target/>} label="Habits completed" value={completedHabits + "/" + data.habits.length} hint="Today&apos;s check-ins"/><Stat icon={<Clock3/>} label="Focus this week" value={weekMinutes + " min"} hint="Recorded sessions"/><Stat icon={<Flame/>} label="Notes captured" value={String(data.notes.length)} hint="In your knowledge space"/></div>
            <div className="home-grid"><section className="panel"><PanelHead title="Today&apos;s plan" subtitle="A short list you can actually finish" action="Open plan" onAction={() => go("plan")}/>{todaysTasks.length ? <div className="task-list">{todaysTasks.slice(0,5).map(t => <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)}/>)}</div> : <Empty icon={<ListTodo/>} title="Your day is open" text="Add one meaningful task to get started." action="Create a plan" onAction={() => go("plan")}/>}</section>
              <section className="panel"><PanelHead title="Daily habits" subtitle="Small actions, repeated often" action="Manage" onAction={() => go("plan")}/>{data.habits.length ? <div className="habit-list">{data.habits.slice(0,5).map(h => <HabitRow key={h.id} habit={h} done={h.logs.includes(today())} onToggle={() => toggleHabit(h.id)}/>)}</div> : <Empty icon={<Activity/>} title="Start with one habit" text="Choose something small enough to repeat." action="Add a habit" onAction={() => go("plan")}/>}</section></div>
            <section className="quote-strip"><div className="quote-icon"><Lightbulb size={18}/></div><div><b>A useful reminder</b><p>You don&apos;t need to fix everything today. Just make the next useful choice.</p></div><span>01 / 01</span></section>
          </div>}

          {page === "plan" && <div className="page-enter"><PageTitle eyebrow="INTENTION INTO ACTION" title="Your plan" subtitle="Make space for the important things. Keep the list realistic."/><div className="plan-layout"><section className="panel"><PanelHead title="Add a task" subtitle="Give your next action a clear shape."/><div className="form-stack"><label>Task name<input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()} placeholder="e.g. Review algebra notes"/></label><div className="form-row"><label>Due date<input type="date" value={taskDate} onChange={e => setTaskDate(e.target.value)}/></label><label>Priority<select value={priority} onChange={e => setPriority(e.target.value as Task["priority"])}><option>Low</option><option>Medium</option><option>High</option></select></label></div><button className="primary-button" onClick={addTask}><Plus size={16}/> Add to plan</button></div></section><section className="panel"><PanelHead title="Build a habit" subtitle="Start small. Make it repeatable."/><div className="form-stack"><label>Habit name<input value={habitTitle} onChange={e => setHabitTitle(e.target.value)} onKeyDown={e => e.key === "Enter" && addHabit()} placeholder="e.g. Read for ten minutes"/></label><button className="secondary-button" onClick={addHabit}><Plus size={16}/> Add habit</button></div><div className="habit-list plan-habits">{data.habits.map(h => <HabitRow key={h.id} habit={h} done={h.logs.includes(today())} onToggle={() => toggleHabit(h.id)} onDelete={() => setData(d => ({ ...d, habits: d.habits.filter(x => x.id !== h.id) }))}/>)}</div></section></div>
            <section className="panel"><PanelHead title="Your tasks" subtitle={data.tasks.length + " tasks across your schedule"}/>{data.tasks.length ? <div className="task-list">{[...data.tasks].sort((a,b) => a.date.localeCompare(b.date)).map(t => <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)} onDelete={() => setData(d => ({ ...d, tasks: d.tasks.filter(x => x.id !== t.id) }))}/>)}</div> : <Empty icon={<Target/>} title="No tasks yet" text="Your plan will appear here once you add a task."/>}</section>
          </div>}

          {page === "focus" && <div className="page-enter"><PageTitle eyebrow="PROTECT YOUR ATTENTION" title="Focus space" subtitle="One session. One priority. A little less noise."/><div className="focus-layout"><section className="focus-card"><div className="focus-topline"><span><span className="live-dot"/> FOCUS SESSION</span><span>OFFLINE READY</span></div><div className="timer-wrap"><div className="timer-ring" style={{ "--timer-progress": ((timerLength * 60 - seconds) / (timerLength * 60) * 100) + "%" } as React.CSSProperties}><div><strong>{clock(seconds)}</strong><small>{running ? "STAY WITH IT" : seconds === 0 ? "SESSION DONE" : "READY WHEN YOU ARE"}</small></div></div></div><div className="timer-presets">{[15,25,50].map(m => <button key={m} className={timerLength === m ? "preset active" : "preset"} onClick={() => resetTimer(m)}>{m} min</button>)}</div><div className="timer-actions"><button className="primary-button" onClick={() => { if (seconds === 0) resetTimer(timerLength); setRunning(v => !v); }}>{running ? <><Pause size={17}/> Pause</> : <><Play size={17}/> {seconds === 0 ? "Start again" : "Start focus"}</>}</button><button className="icon-button" onClick={() => resetTimer(timerLength)} aria-label="Reset timer"><X size={18}/></button></div><p className="focus-footnote">You can pause or stop whenever you need to. A completed session is recorded automatically.</p></section><section className="panel focus-side"><PanelHead title="A gentle focus guide" subtitle="Keep the session simple."/><div className="focus-steps"><Step n="01" title="Choose one outcome" text="Decide what finished looks like before you begin."/><Step n="02" title="Make distractions harder" text="Silence non-essential notifications and close extra tabs."/><Step n="03" title="Take a real break" text="When the timer ends, stand up and reset before the next block."/></div><div className="session-summary"><span>THIS WEEK</span><strong>{weekMinutes} <small>minutes</small></strong><p>{weekSessions.length} focus sessions recorded</p></div></section></div></div>}

          {page === "knowledge" && <div className="page-enter"><PageTitle eyebrow="KEEP WHAT MATTERS" title="Knowledge space" subtitle="Capture useful ideas so you can find and use them later."/><section className="panel note-composer"><PanelHead title="Capture a thought" subtitle="A note can be short. Start with the idea."/><div className="form-stack"><label>Title<input value={noteTitle} onChange={e => setNoteTitle(e.target.value)} placeholder="What do you want to remember?"/></label><label>Note<textarea rows={3} value={noteBody} onChange={e => setNoteBody(e.target.value)} placeholder="Write the idea in your own words..."/></label><div className="composer-actions"><span>Saved on this device</span><button className="primary-button" onClick={addNote}><Plus size={16}/> Save note</button></div></div></section><div className="knowledge-heading"><div><h2>Your notes</h2><p>{data.notes.length} saved ideas</p></div><div className="search-box"><Search size={16}/><input value={noteSearch} onChange={e => setNoteSearch(e.target.value)} placeholder="Search notes"/></div></div><div className="notes-grid">{filteredNotes.map(n => <article className="note-card" key={n.id}><div className="note-card-top"><span>{n.tag}</span><button className="icon-button small" onClick={() => setData(d => ({ ...d, notes: d.notes.filter(x => x.id !== n.id) }))} aria-label="Delete note"><Trash2 size={15}/></button></div><h3>{n.title}</h3><p>{n.body || "A thought worth keeping."}</p><small>{n.updated}</small></article>)}{filteredNotes.length === 0 && <div className="empty-panel"><NotebookPen size={22}/><b>{noteSearch ? "No matching notes" : "Your knowledge space is ready"}</b><p>{noteSearch ? "Try another search term." : "Capture your first useful idea above."}</p></div>}</div></div>}

          {page === "insights" && <div className="page-enter"><PageTitle eyebrow="NOTICE YOUR PROGRESS" title="Your insights" subtitle="A clear picture of what you've done — without pressure or noisy scores."/><div className="insight-grid"><InsightCard icon={<ListTodo/>} label="Tasks completed today" value={doneTasks + "/" + todaysTasks.length} note="Based on tasks dated today"/><InsightCard icon={<Activity/>} label="Habit check-ins today" value={completedHabits + "/" + data.habits.length} note="Habits marked complete today"/><InsightCard icon={<Timer/>} label="Focus time this week" value={weekMinutes + " min"} note={weekSessions.length + " sessions recorded"}/><InsightCard icon={<BookOpen/>} label="Knowledge captured" value={String(data.notes.length)} note="Notes in your workspace"/></div><section className="panel"><PanelHead title="Last seven days" subtitle="Focus time by day"/><div className="week-chart">{Array.from({length:7},(_,i)=>{const date=new Date();date.setDate(date.getDate()-(6-i));const key=[date.getFullYear(),fmt(date.getMonth()+1),fmt(date.getDate())].join("-");const mins=data.sessions.filter(s=>s.date===key).reduce((sum,s)=>sum+s.minutes,0);const max=Math.max(60,...data.sessions.map(s=>s.minutes));return <div className="chart-day" key={key}><div className="bar-track"><div className="bar-fill" style={{height:Math.max(mins?8:2,mins/max*100)+"%"}}/></div><b>{mins}</b><small>{new Intl.DateTimeFormat("en",{weekday:"short"}).format(date)}</small></div>;})}</div></section><section className="reflection-card"><div className="reflection-icon"><Compass size={20}/></div><div><b>Make your next week easier</b><p>Look at your real schedule before setting new goals. Leave some open space for rest, surprises and unfinished work.</p><button className="text-button" onClick={() => go("companion")}>Reflect with your companion <ArrowRight size={15}/></button></div></section></div>}

          {page === "companion" && <div className="page-enter"><PageTitle eyebrow="THINK IT THROUGH" title="AI companion" subtitle="A thoughtful assistant for planning, learning and getting unstuck."/><section className="chat-panel"><div className="chat-header"><div className="companion-avatar"><Sparkles size={19}/></div><div><b>Your companion</b><small><span className="live-dot"/> Ready to help</small></div><span className="chat-context">WORKSPACE CONTEXT ON</span></div><div className="chat-messages">{chat.map((m,i)=><div className={"message-row " + m.role} key={i}><div className="message-avatar">{m.role === "assistant" ? <Sparkles size={15}/> : "Y"}</div><div className="message-bubble">{m.content}</div></div>)}{chatBusy && <div className="typing">Thinking through your question…</div>}<div ref={chatEnd}/></div><form className="chat-form" onSubmit={e => {e.preventDefault();void sendChat();}}><input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask for help with your next step..." disabled={chatBusy}/><button className="primary-button" disabled={chatBusy || !chatInput.trim()} aria-label="Send message"><ArrowUpRight size={18}/></button></form><p className="chat-disclaimer">AI replies require a server-side provider connection. Your tasks and notes remain available without it.</p></section><div className="suggestion-row">{["Help me plan a realistic day","Break a big task into steps","Help me reflect on this week"].map(s=><button key={s} onClick={() => setChatInput(s)}>{s}<ArrowUpRight size={13}/></button>)}</div></div>}

          {page === "settings" && <div className="page-enter"><PageTitle eyebrow="YOUR SPACE, YOUR CHOICES" title="Settings" subtitle="Manage your workspace, appearance and personal data."/><div className="settings-grid"><section className="panel"><PanelHead title="Appearance" subtitle="Choose a comfortable workspace theme."/><div className="setting-row"><div><b>Dark appearance</b><small>Use a calm, low-glare dark theme.</small></div><button className={dark ? "switch on" : "switch"} onClick={() => setDark(v => !v)} aria-label="Toggle dark theme"><span/></button></div></section><section className="panel"><PanelHead title="Your data" subtitle="Your workspace is stored locally on this device."/><p className="settings-copy">Cloud sync is not connected yet. Export regular backups until an account and secure sync provider are configured.</p><div className="settings-actions"><button className="secondary-button" onClick={exportData}><Download size={16}/> Export backup</button><label className="secondary-button file-button"><Upload size={16}/> Restore backup<input type="file" accept="application/json" onChange={e => void importData(e.target.files?.[0])}/></label></div></section><section className="panel"><PanelHead title="Workspace status" subtitle="What is currently available."/><div className="setting-status"><span><i/> Offline storage</span><b>Active</b></div><div className="setting-status"><span><i/> Cloud sync</span><b className="muted">Not connected</b></div><div className="setting-status"><span><i/> AI provider</span><b className="muted">Not configured</b></div></section><section className="panel danger-panel"><PanelHead title="Start fresh" subtitle="Remove all habits, tasks, notes and focus history from this device."/><button className="danger-button" onClick={() => {if(window.confirm("Delete all Habit OS data stored on this device? This cannot be undone unless you have a backup.")){setData(emptyData);localStorage.removeItem(KEY);setToast("Workspace cleared.");}}}><Trash2 size={16}/> Clear workspace data</button></section></div></div>}
        </div>
        <footer className="app-footer"><span>HABIT OS 2.0</span><span>Built for progress, not pressure.</span><span>LOCAL-FIRST WORKSPACE</span></footer>
      </section>
      <nav className="mobile-nav">{nav.slice(0,5).map(item => {const Icon=item.icon;return <button key={item.id} className={page===item.id?"mobile-nav-item active":"mobile-nav-item"} onClick={() => go(item.id)}><Icon size={18}/><span>{item.label}</span></button>;})}<button className={page==="settings"?"mobile-nav-item active":"mobile-nav-item"} onClick={() => go("settings")}><Settings size={18}/><span>Settings</span></button></nav>
      {toast && <div className="toast"><CheckCircle2 size={16}/>{toast}</div>}
    </main>
  );
}

function Stat({icon,label,value,hint}:{icon:React.ReactNode;label:string;value:string;hint:string}){return <div className="stat-card"><span className="stat-icon">{icon}</span><div><small>{label}</small><strong>{value}</strong><em>{hint}</em></div></div>}
function PanelHead({title,subtitle,action,onAction}:{title:string;subtitle:string;action?:string;onAction?:()=>void}){return <div className="panel-head"><div><h2>{title}</h2><p>{subtitle}</p></div>{action&&<button className="panel-link" onClick={onAction}>{action}<ArrowRight size={14}/></button>}</div>}
function PageTitle({eyebrow,title,subtitle}:{eyebrow:string;title:string;subtitle:string}){return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>}
function Empty({icon,title,text,action,onAction}:{icon:React.ReactNode;title:string;text:string;action?:string;onAction?:()=>void}){return <div className="empty-state"><span>{icon}</span><b>{title}</b><p>{text}</p>{action&&<button className="text-button" onClick={onAction}>{action}<ArrowRight size={14}/></button>}</div>}
function TaskRow({task,onToggle,onDelete}:{task:Task;onToggle:()=>void;onDelete?:()=>void}){return <div className={"task-row"+(task.done?" completed":"")}><button className="check-button" onClick={onToggle} aria-label={task.done?"Mark incomplete":"Complete task"}>{task.done?<Check size={15}/>:<Circle size={16}/>}</button><div className="task-copy"><b>{task.title}</b><small>{task.date===today()?"Today":task.date} · {task.priority} priority</small></div><span className={"priority "+task.priority.toLowerCase()}>{task.priority}</span>{onDelete&&<button className="icon-button small" onClick={onDelete} aria-label="Delete task"><Trash2 size={14}/></button>}</div>}
function HabitRow({habit,done,onToggle,onDelete}:{habit:Habit;done:boolean;onToggle:()=>void;onDelete?:()=>void}){return <div className="habit-row"><button className={done?"habit-check done":"habit-check"} onClick={onToggle} aria-label={done?"Undo habit":"Complete habit"}>{done&&<Check size={14}/>}</button><div><b>{habit.name}</b><small>{habit.note}</small></div>{onDelete&&<button className="icon-button small" onClick={onDelete} aria-label="Delete habit"><Trash2 size={14}/></button>}</div>}
function Step({n,title,text}:{n:string;title:string;text:string}){return <div className="focus-step"><span>{n}</span><div><b>{title}</b><p>{text}</p></div></div>}
function InsightCard({icon,label,value,note}:{icon:React.ReactNode;label:string;value:string;note:string}){return <div className="insight-card"><span>{icon}</span><small>{label}</small><strong>{value}</strong><p>{note}</p></div>}
