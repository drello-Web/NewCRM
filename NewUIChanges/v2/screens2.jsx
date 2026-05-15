/* global React, Icon */
const { useState: useState2, useMemo: useMemo2 } = React;

// =============================================================
// DEALS — Kanban pipeline
// =============================================================
const PIPELINE_STAGES = [
  { id: "discovery",   label: "Discovery",   tone: "" },
  { id: "qualified",   label: "Qualified",   tone: "" },
  { id: "proposal",    label: "Proposal",    tone: "warn" },
  { id: "negotiation", label: "Negotiation", tone: "" },
  { id: "won",         label: "Won",         tone: "good" },
];

const SEED_PIPELINE = [
  { id: 1, name: "Acme Inc. · Renewal",     amount: 24000, contact: "Alex Chen",     owner: "JK", days: 3,  stage: "negotiation", tags: ["enterprise"] },
  { id: 2, name: "Northwind · Annual",      amount: 12500, contact: "Priya Shah",    owner: "ML", days: 1,  stage: "proposal",    tags: ["smb"] },
  { id: 3, name: "Globex · Expansion",      amount:  8800, contact: "Sam Reyes",     owner: "JK", days: 7,  stage: "qualified",   tags: ["growth"] },
  { id: 4, name: "Initech · New",           amount: 18200, contact: "Dana White",    owner: "AS", days: 0,  stage: "won",         tags: [] },
  { id: 5, name: "Hooli · Multi-year",      amount: 36000, contact: "Mei Tanaka",    owner: "ML", days: 5,  stage: "negotiation", tags: ["enterprise","priority"] },
  { id: 6, name: "Soylent · Pilot",         amount:  9400, contact: "Rafa Ortega",   owner: "JK", days: 2,  stage: "proposal",    tags: ["pilot"] },
  { id: 7, name: "Stark Co. · Demo",        amount: 14000, contact: "Tony Stark",    owner: "AS", days: 9,  stage: "discovery",   tags: [] },
  { id: 8, name: "Wonka · Retail",          amount:  6200, contact: "Willy Wonka",   owner: "ML", days: 4,  stage: "qualified",   tags: ["retail"] },
  { id: 9, name: "Pied Piper · Year 1",     amount: 22000, contact: "Richard H.",    owner: "JK", days: 6,  stage: "discovery",   tags: [] },
  { id:10, name: "Massive Dynamic · Pilot", amount: 15800, contact: "Olivia D.",     owner: "AS", days: 2,  stage: "won",         tags: ["renewal"] },
];

const fmt2$ = (n) => "$" + n.toLocaleString("en-US");

function DealCard({ d, onMove, stages }) {
  return (
    <div className="deal-card" draggable
      onDragStart={(e) => { e.dataTransfer.setData("text/plain", String(d.id)); e.dataTransfer.effectAllowed = "move"; }}
    >
      <div className="deal-name">{d.name}</div>
      <div className="deal-amount">{fmt2$(d.amount)}</div>
      <div className="deal-meta">
        <div className="contact-cell" style={{ gap: 8 }}>
          <div className="avatar" style={{ width: 20, height: 20, fontSize: 9 }}>{d.contact.split(" ").map(s => s[0]).join("")}</div>
          <span className="muted" style={{ fontSize: 12 }}>{d.contact}</span>
        </div>
        <div className="row" style={{ gap: 6 }}>
          {d.tags.map((t) => <span key={t} className="badge" style={{ padding: "1px 6px", fontSize: 10 }}>{t}</span>)}
        </div>
      </div>
      <div className="deal-foot">
        <div className="avatar" style={{ width: 20, height: 20, fontSize: 9, background: "var(--surface-2)", color: "var(--muted)" }}>{d.owner}</div>
        <span className="muted" style={{ fontSize: 11 }}>
          <Icon.Calendar size={11} /> {d.days === 0 ? "today" : d.days + "d"}
        </span>
      </div>
    </div>
  );
}

function Deals() {
  const [items, setItems] = useState2(SEED_PIPELINE);
  const [over, setOver] = useState2(null);
  const grouped = useMemo2(() => {
    const g = {}; PIPELINE_STAGES.forEach((s) => g[s.id] = []);
    items.forEach((d) => { (g[d.stage] = g[d.stage] || []).push(d); });
    return g;
  }, [items]);

  const move = (id, stage) => setItems((arr) => arr.map((d) => d.id === id ? { ...d, stage } : d));

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Deals</h1>
          <p className="page-sub">{items.length} open · {fmt2$(items.reduce((a, b) => a + b.amount, 0))} total pipeline</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Filter size={14}/> Filter</button>
          <button className="btn"><Icon.Sort size={14}/> Sort</button>
          <button className="btn btn-primary"><Icon.Plus size={16}/> New deal</button>
        </div>
      </div>

      <div className="kanban">
        {PIPELINE_STAGES.map((s) => {
          const list = grouped[s.id] || [];
          const sum = list.reduce((a, b) => a + b.amount, 0);
          return (
            <div
              key={s.id}
              className={"kanban-col " + (over === s.id ? "drag-over" : "")}
              onDragOver={(e) => { e.preventDefault(); setOver(s.id); }}
              onDragLeave={() => setOver((o) => o === s.id ? null : o)}
              onDrop={(e) => { setOver(null); move(Number(e.dataTransfer.getData("text/plain")), s.id); }}
            >
              <div className="kanban-head">
                <div className="row">
                  <span className={"badge " + s.tone}><span className="dot" />{s.label}</span>
                  <span className="muted" style={{ fontSize: 12, marginLeft: 6 }}>{list.length}</span>
                </div>
                <span className="muted" style={{ fontSize: 12, fontVariantNumeric: "tabular-nums" }}>{fmt2$(sum)}</span>
              </div>
              <div className="kanban-body">
                {list.map((d) => <DealCard key={d.id} d={d} />)}
                <button className="kanban-add"><Icon.Plus size={14}/> Add deal</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =============================================================
// CONTACTS — table + detail pane
// =============================================================
const SEED_CONTACTS = [
  { id: 1,  name: "Alex Chen",     company: "Acme Inc.",        title: "VP Ops",         email: "alex@acme.io",      phone: "+1 415 555 0188", deals: 3, status: "Customer",     last: "2h ago" },
  { id: 2,  name: "Priya Shah",    company: "Northwind Co.",    title: "Director",       email: "priya@northwind.io",phone: "+1 212 555 0144", deals: 1, status: "Lead",         last: "1d ago" },
  { id: 3,  name: "Sam Reyes",     company: "Globex",           title: "Founder",        email: "sam@globex.com",    phone: "+1 408 555 0177", deals: 1, status: "Lead",         last: "3h ago" },
  { id: 4,  name: "Dana White",    company: "Initech",          title: "Head of Eng",    email: "dana@initech.co",   phone: "+1 503 555 0123", deals: 2, status: "Customer",     last: "Yesterday" },
  { id: 5,  name: "Mei Tanaka",    company: "Hooli",            title: "CFO",            email: "mei@hooli.com",     phone: "+1 650 555 0119", deals: 4, status: "Customer",     last: "Just now" },
  { id: 6,  name: "Rafa Ortega",   company: "Soylent Corp.",    title: "PM",             email: "rafa@soylent.co",   phone: "+1 305 555 0166", deals: 1, status: "Qualified",    last: "4d ago" },
  { id: 7,  name: "Tony Stark",    company: "Stark Co.",        title: "CEO",            email: "tony@stark.com",    phone: "+1 212 555 1010", deals: 1, status: "Prospect",     last: "2d ago" },
  { id: 8,  name: "Willy Wonka",   company: "Wonka",            title: "Owner",          email: "willy@wonka.co",    phone: "+1 312 555 0033", deals: 1, status: "Lead",         last: "1w ago" },
  { id: 9,  name: "Richard H.",    company: "Pied Piper",       title: "CTO",            email: "richard@pp.io",     phone: "+1 415 555 0099", deals: 1, status: "Prospect",     last: "5h ago" },
  { id:10,  name: "Olivia D.",     company: "Massive Dynamic",  title: "VP Product",     email: "olivia@md.co",      phone: "+1 617 555 0202", deals: 2, status: "Customer",     last: "30m ago" },
];

const CONTACT_STATUS_TONE = { Customer: "good", Qualified: "good", Lead: "warn", Prospect: "" };

function Contacts() {
  const [q, setQ] = useState2("");
  const [sel, setSel] = useState2(SEED_CONTACTS[0].id);
  const [filter, setFilter] = useState2("All");
  const filters = ["All", "Customer", "Qualified", "Lead", "Prospect"];

  const list = SEED_CONTACTS.filter((c) =>
    (filter === "All" || c.status === filter) &&
    (q === "" || (c.name + c.company + c.email).toLowerCase().includes(q.toLowerCase()))
  );
  const active = SEED_CONTACTS.find((c) => c.id === sel) || list[0];

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="page-sub">{SEED_CONTACTS.length} people · {SEED_CONTACTS.filter(c => c.status === "Customer").length} customers</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Arrow size={14}/> Import</button>
          <button className="btn btn-primary"><Icon.Plus size={16}/> New contact</button>
        </div>
      </div>

      <div className="contacts-layout">
        <div className="card" style={{ padding: 0, overflow: "hidden", minWidth: 0 }}>
          <div style={{ padding: "calc(var(--u) * 2) calc(var(--u) * 3)", borderBottom: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: "calc(var(--u) * 1.5)" }}>
            <div className="search" style={{ maxWidth: "none", flex: "none" }}>
              <Icon.Search size={14} />
              <input
                value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, company, email…"
                style={{ flex: 1, border: "none", outline: "none", background: "transparent", color: "var(--text)", font: "inherit", fontSize: 13 }}
              />
            </div>
            <div className="row" style={{ flexWrap: "wrap", gap: 6 }}>
              {filters.map((f) => (
                <button key={f}
                  onClick={() => setFilter(f)}
                  className={"chip " + (filter === f ? "chip-on" : "")}
                >{f}</button>
              ))}
            </div>
          </div>
          <div className="contact-table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th className="hide-md">Company</th>
                  <th className="hide-lg">Status</th>
                  <th className="hide-lg" style={{ textAlign: "right" }}>Deals</th>
                  <th className="hide-md">Last activity</th>
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id} onClick={() => setSel(c.id)} style={{ cursor: "pointer", background: c.id === sel ? "var(--surface-2)" : undefined }}>
                    <td>
                      <div className="contact-cell">
                        <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{c.name.split(" ").map(s => s[0]).join("")}</div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 500 }}>{c.name}</div>
                          <div className="muted" style={{ fontSize: 11 }}>{c.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hide-md">{c.company}</td>
                    <td className="hide-lg"><span className={"badge " + (CONTACT_STATUS_TONE[c.status] || "")}><span className="dot" />{c.status}</span></td>
                    <td className="hide-lg" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{c.deals}</td>
                    <td className="muted hide-md" style={{ fontSize: 12 }}>{c.last}</td>
                  </tr>
                ))}
                {list.length === 0 && (
                  <tr><td colSpan="5" style={{ padding: "calc(var(--u) * 4)", textAlign: "center", color: "var(--muted)" }}>No contacts match "{q}"</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <ContactDetail c={active} />
      </div>
    </div>
  );
}

function ContactDetail({ c }) {
  if (!c) return null;
  return (
    <aside className="card contact-detail">
      <div className="row" style={{ alignItems: "flex-start", gap: "calc(var(--u) * 2)" }}>
        <div className="avatar" style={{ width: 48, height: 48, fontSize: 16 }}>{c.name.split(" ").map(s => s[0]).join("")}</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{c.name}</div>
          <div className="muted" style={{ fontSize: 13 }}>{c.title} · {c.company}</div>
          <div style={{ marginTop: 6 }}>
            <span className={"badge " + (CONTACT_STATUS_TONE[c.status] || "")}><span className="dot" />{c.status}</span>
          </div>
        </div>
        <button className="btn btn-ghost btn-icon"><Icon.Star size={16}/></button>
      </div>

      <div className="divider" />

      <div className="detail-row"><Icon.Mail size={14}/><span>{c.email}</span></div>
      <div className="detail-row"><Icon.Phone size={14}/><span>{c.phone}</span></div>
      <div className="detail-row"><Icon.Pipeline size={14}/><span>{c.deals} open deals</span></div>
      <div className="detail-row"><Icon.Calendar size={14}/><span>Last active {c.last}</span></div>

      <div className="divider" />

      <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
        <button className="btn"><Icon.Mail size={14}/> Email</button>
        <button className="btn"><Icon.Phone size={14}/> Call</button>
        <button className="btn"><Icon.Calendar size={14}/> Meeting</button>
      </div>

      <div className="divider" />

      <h4 className="card-title" style={{ marginBottom: "calc(var(--u) * 2)" }}>Recent activity</h4>
      <div className="activity">
        <div className="activity-item good">
          <div className="activity-dot"><Icon.Check size={14} stroke={2.2}/></div>
          <div>
            <div className="activity-text">Deal moved to <b>Negotiation</b></div>
            <div className="activity-meta">2h ago</div>
          </div>
        </div>
        <div className="activity-item">
          <div className="activity-dot"><Icon.Mail size={14}/></div>
          <div>
            <div className="activity-text">Replied to <b>Q2 proposal</b> thread</div>
            <div className="activity-meta">Yesterday</div>
          </div>
        </div>
        <div className="activity-item">
          <div className="activity-dot"><Icon.Phone size={14}/></div>
          <div>
            <div className="activity-text">15-min discovery call logged</div>
            <div className="activity-meta">3d ago</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

// =============================================================
// INBOX
// =============================================================
const SEED_THREADS = [
  { id: 1, from: "Alex Chen",   subj: "Re: Q2 proposal — a few questions", preview: "Thanks for sending this over. Two quick things on the pricing tier…", time: "12m", unread: true,  starred: true,  labels: ["Acme"] },
  { id: 2, from: "Priya Shah",  subj: "Demo recap + next steps",            preview: "Loved the walkthrough. Sharing this internally and will circle back…", time: "1h",  unread: true,  starred: false, labels: ["Northwind"] },
  { id: 3, from: "Sam Reyes",   subj: "Intro from Lisa",                    preview: "Lisa suggested I reach out — we're looking at switching from…",           time: "2h",  unread: true,  starred: false, labels: ["Globex","Intro"] },
  { id: 4, from: "Dana White",  subj: "Contract countersigned 🎉",          preview: "All signed and uploaded to the shared drive. Excited to get started…",   time: "4h",  unread: false, starred: true,  labels: ["Initech"] },
  { id: 5, from: "Mei Tanaka",  subj: "Re: multi-year discount",            preview: "Our finance team approved the 18% on a 3-year commit. Want to draft…",   time: "Yest",unread: false, starred: false, labels: ["Hooli"] },
  { id: 6, from: "Rafa Ortega", subj: "Pilot kickoff Friday?",              preview: "Wanted to confirm Friday 10 AM PT works for the kickoff call…",          time: "Mon", unread: false, starred: false, labels: ["Soylent","Pilot"] },
  { id: 7, from: "Tony Stark",  subj: "Looping in my CTO",                  preview: "Adding Pepper to this thread — she'll lead the eval on our side.",       time: "Mon", unread: false, starred: false, labels: ["Stark"] },
];

function Inbox() {
  const [sel, setSel] = useState2(1);
  const [folder, setFolder] = useState2("Inbox");
  const folders = [
    { id: "Inbox",     icon: Icon.Inbox,   count: SEED_THREADS.filter(t => t.unread).length },
    { id: "Starred",   icon: Icon.Star,    count: SEED_THREADS.filter(t => t.starred).length },
    { id: "Sent",      icon: Icon.Mail,    count: 48 },
    { id: "Drafts",    icon: Icon.Mail,    count: 2 },
  ];
  const active = SEED_THREADS.find((t) => t.id === sel) || SEED_THREADS[0];

  return (
    <div className="page fade-in inbox-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inbox</h1>
          <p className="page-sub">All your customer email in one place.</p>
        </div>
        <div className="row">
          <button className="btn btn-primary"><Icon.Plus size={16}/> Compose</button>
        </div>
      </div>

      <div className="inbox-layout card" style={{ padding: 0, overflow: "hidden" }}>
        <nav className="inbox-folders">
          {folders.map((f) => {
            const I = f.icon;
            return (
              <button
                key={f.id}
                className="nav-item"
                aria-current={folder === f.id ? "page" : undefined}
                onClick={() => setFolder(f.id)}
                style={{ borderRadius: 0 }}
              >
                <I size={16} />
                <span>{f.id}</span>
                {f.count !== undefined && <span className="count">{f.count}</span>}
              </button>
            );
          })}
          <div style={{ flex: 1 }} />
          <div className="nav-section-label" style={{ padding: "calc(var(--u) * 1.5) calc(var(--u) * 2) 4px" }}>Labels</div>
          {["Acme", "Northwind", "Hooli", "Pilot"].map((l) => (
            <button key={l} className="nav-item" style={{ borderRadius: 0 }}>
              <Icon.Dot size={14} /><span>{l}</span>
            </button>
          ))}
        </nav>

        <div className="inbox-threads">
          {SEED_THREADS.map((t) => (
            <button
              key={t.id}
              className={"thread " + (t.id === sel ? "thread-on" : "") + (t.unread ? " thread-unread" : "")}
              onClick={() => setSel(t.id)}
            >
              <div className="thread-row">
                <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{t.from.split(" ").map(s => s[0]).join("")}</div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="thread-from">{t.from}</div>
                  <div className="thread-subj">{t.subj}</div>
                  <div className="thread-prev">{t.preview}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <span className="muted" style={{ fontSize: 11 }}>{t.time}</span>
                  {t.starred && <Icon.Star size={12} />}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="inbox-reader">
          <div className="reader-head">
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{active.subj}</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                {active.from} &lt;{active.from.toLowerCase().replace(/[^a-z]/g, "")}@email.com&gt; · {active.time} ago
              </div>
            </div>
            <div className="row">
              <button className="btn btn-ghost btn-icon" title="Star"><Icon.Star size={16}/></button>
              <button className="btn btn-ghost btn-icon" title="Calendar"><Icon.Calendar size={16}/></button>
              <button className="btn btn-ghost btn-icon" title="More"><Icon.More size={16}/></button>
            </div>
          </div>
          <div className="reader-body">
            <p>Hi Jordan,</p>
            <p>{active.preview} Could we set up 20 minutes this week to walk through the remaining questions? Tuesday or Wednesday afternoon would work best on our side.</p>
            <p>Also — I shared the latest deck with our exec team and the feedback was really positive. They're aligned on moving forward, pending the points above.</p>
            <p>Best,<br/>{active.from.split(" ")[0]}</p>
          </div>
          <div className="reader-actions">
            <button className="btn">Reply</button>
            <button className="btn">Reply all</button>
            <button className="btn">Forward</button>
            <span className="spacer" />
            <button className="btn"><Icon.Pipeline size={14}/> Log to deal</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================================
// TASKS
// =============================================================
const SEED_ALL_TASKS = [
  { id: 1, title: "Follow up with Acme on revised quote",      due: "Today",    when: "today",    deal: "Acme Inc.",   prio: "high",   done: false },
  { id: 2, title: "Send onboarding deck to Northwind",          due: "Today",    when: "today",    deal: "Northwind",   prio: "med",    done: false },
  { id: 3, title: "Prep agenda for Hooli call",                 due: "Tomorrow", when: "upcoming", deal: "Hooli",       prio: "high",   done: false },
  { id: 4, title: "Update Q2 forecast",                         due: "Fri",      when: "upcoming", deal: null,          prio: "med",    done: false },
  { id: 5, title: "Renewal check-in with Initech",              due: "Next wk",  when: "upcoming", deal: "Initech",     prio: "low",    done: false },
  { id: 6, title: "Reply to Sam at Globex",                     due: "Today",    when: "today",    deal: "Globex",      prio: "high",   done: false },
  { id: 7, title: "Schedule pilot kickoff with Soylent",        due: "Tomorrow", when: "upcoming", deal: "Soylent",     prio: "med",    done: false },
  { id: 8, title: "Q1 win/loss review",                         due: "Done",     when: "done",     deal: null,          prio: "low",    done: true  },
  { id: 9, title: "Add Pied Piper to weekly forecast",          due: "Done",     when: "done",     deal: "Pied Piper",  prio: "low",    done: true  },
];

const PRIO_TONE = { high: "danger", med: "warn", low: "" };

function Tasks() {
  const [tasks, setTasks] = useState2(SEED_ALL_TASKS);
  const [view, setView] = useState2("today");
  const tabs = [
    { id: "today",    label: "Today" },
    { id: "upcoming", label: "Upcoming" },
    { id: "done",     label: "Completed" },
    { id: "all",      label: "All" },
  ];
  const list = tasks.filter((t) => view === "all" ? true : view === "done" ? t.done : (t.when === view && !t.done));

  const toggle = (id) => setTasks((arr) => arr.map((t) => t.id === id ? { ...t, done: !t.done, when: !t.done ? "done" : "today", due: !t.done ? "Done" : "Today" } : t));

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-sub">
            {tasks.filter((t) => t.when === "today" && !t.done).length} due today · {tasks.filter((t) => !t.done).length} open
          </p>
        </div>
        <div className="row">
          <button className="btn btn-primary"><Icon.Plus size={16}/> New task</button>
        </div>
      </div>

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.id} className="tab" aria-selected={view === t.id} onClick={() => setView(t.id)}>
            {t.label}
            <span className="muted" style={{ marginLeft: 6, fontSize: 11, fontWeight: 400 }}>
              {tasks.filter((x) => t.id === "all" ? true : t.id === "done" ? x.done : (x.when === t.id && !x.done)).length}
            </span>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="task-list">
          {list.map((t) => (
            <div key={t.id} className={"task " + (t.done ? "done" : "")} style={{ padding: "calc(var(--u) * 2) 0" }}>
              <button
                className={"task-check " + (t.done ? "done" : "")}
                aria-label="toggle"
                onClick={() => toggle(t.id)}
              >
                {t.done && <Icon.Check size={12} stroke={2.4} />}
              </button>
              <div className="task-title" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>{t.title}</span>
                {t.deal && (
                  <span className="muted" style={{ fontSize: 11 }}>
                    <Icon.Pipeline size={11} /> {t.deal}
                  </span>
                )}
              </div>
              <span className={"badge " + (PRIO_TONE[t.prio] || "")} style={{ marginRight: "calc(var(--u) * 2)" }}>
                <span className="dot" />{t.prio}
              </span>
              <div className="task-due">{t.due}</div>
            </div>
          ))}
          {list.length === 0 && (
            <div style={{ padding: "calc(var(--u) * 6)", textAlign: "center", color: "var(--muted)" }}>
              <Icon.Check size={28} /> <div style={{ marginTop: 8 }}>You're all caught up.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

window.Screens2 = { Deals, Contacts, Inbox, Tasks };
