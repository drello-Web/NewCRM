/* global React, Icon */
const { useState, useEffect, useMemo } = React;

// =============================================================
// Shared utilities & seed data — kept terse to stay token-light
// =============================================================
const fmt$ = (n) => "$" + n.toLocaleString("en-US");
const fmtK = (n) => n >= 1000 ? (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + "k" : String(n);

const SEED_KPIS = [
  { label: "New revenue",  value: 48230, prefix: "$", delta: +12.4, spark: [12,14,13,18,17,22,21,24,28,27,32,31,36] },
  { label: "Deals won",    value: 28,    delta: +8.1,  spark: [4,6,5,8,7,9,8,10,11,10,12,11,14] },
  { label: "Pipeline",     value: 312400,prefix: "$", delta: -2.3,  spark: [40,42,41,39,42,44,43,41,40,42,40,39,38] },
  { label: "Win rate",     value: 42.1,  suffix: "%", delta: +3.4,  spark: [30,32,33,34,33,35,36,38,37,39,40,41,42] },
];

const SEED_DEALS = [
  { name: "Acme Inc.",        contact: "Alex Chen",      stage: "Negotiation", amount: 24000, close: "May 22", owner: "JK" },
  { name: "Northwind Co.",    contact: "Priya Shah",     stage: "Proposal",    amount: 12500, close: "May 28", owner: "ML" },
  { name: "Globex",           contact: "Sam Reyes",      stage: "Discovery",   amount:  8800, close: "Jun 03", owner: "JK" },
  { name: "Initech",          contact: "Dana White",     stage: "Won",         amount: 18200, close: "May 14", owner: "AS" },
  { name: "Hooli",            contact: "Mei Tanaka",     stage: "Negotiation", amount: 36000, close: "Jun 11", owner: "ML" },
  { name: "Soylent Corp.",    contact: "Rafa Ortega",    stage: "Proposal",    amount:  9400, close: "Jun 07", owner: "JK" },
];

const STAGE_BADGE = {
  Discovery:   "",
  Proposal:    "warn",
  Negotiation: "",
  Won:         "good",
  Lost:        "danger",
};

const SEED_ACTIVITY = [
  { who: "Alex Chen",   what: "replied to your proposal",    when: "12m ago", good: true },
  { who: "You",         what: "logged a call with Northwind",when: "1h ago" },
  { who: "Priya Shah",  what: "opened the pricing PDF",      when: "2h ago" },
  { who: "Hooli",       what: "deal moved to Negotiation",   when: "5h ago", good: true },
  { who: "Dana White",  what: "signed the contract",         when: "Yesterday", good: true },
];

const SEED_TASKS = [
  { id: 1, title: "Follow up with Acme on revised quote", due: "Today",   done: false },
  { id: 2, title: "Send onboarding deck to Northwind",    due: "Today",   done: false },
  { id: 3, title: "Prep agenda for Hooli call",           due: "Tomorrow",done: false },
  { id: 4, title: "Update Q2 forecast",                   due: "Fri",     done: true  },
  { id: 5, title: "Renewal check-in with Initech",        due: "Next wk", done: false },
];

// =============================================================
// Sparkline (tiny inline SVG)
// =============================================================
function Spark({ data, color = "var(--accent)", h = 36, w = 120 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return [x, y];
  });
  const path = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = path + ` L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <path d={area} fill={color} opacity="0.12" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// =============================================================
// AUTH SCREEN
// =============================================================
function Auth({ onSignIn }) {
  const [email, setEmail] = useState("you@yourcrm.com");
  const [pw, setPw] = useState("••••••••");
  return (
    <div className="auth fade-in">
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={(e) => { e.preventDefault(); onSignIn(); }}>
          <div className="brand" style={{ padding: 0, marginBottom: "calc(var(--u) * 2)" }}>
            <div className="brand-mark">L</div>
            <div className="brand-name">Loop CRM</div>
          </div>
          <div>
            <h1>Welcome <em>back</em></h1>
            <p className="sub">Sign in to pick up where you left off.</p>
          </div>

          <div className="oauth-row">
            <button type="button" className="btn">
              <Icon.Google size={16} /> Google
            </button>
            <button type="button" className="btn">
              <svg width="16" height="16" viewBox="0 0 24 24" className="icon" aria-hidden="true">
                <path fill="currentColor" d="M16.4 12.5c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.9-1.4-.1-2.8.8-3.6.8-.7 0-1.9-.8-3.2-.8-1.6 0-3.2 1-4 2.5-1.7 3-.4 7.4 1.3 9.8.8 1.2 1.8 2.5 3.1 2.4 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1-.1-2.5-1-2.5-3.9zM14 4.5c.7-.8 1.1-2 1-3.2-1 .1-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.9-1.4z"/>
              </svg>
              Apple
            </button>
          </div>

          <div className="auth-divider">or continue with email</div>

          <div className="field">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <div className="row">
              <label className="label" htmlFor="pw">Password</label>
              <span className="spacer" />
              <a className="help" href="#" style={{ color: "var(--accent)", textDecoration: "none" }}>Forgot?</a>
            </div>
            <input id="pw" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} />
          </div>

          <button className="btn btn-primary" type="submit" style={{ padding: "calc(var(--u) * 1.75)" }}>
            Sign in <Icon.Arrow size={16} />
          </button>

          <p className="help" style={{ textAlign: "center" }}>
            New to Loop? <a href="#" style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 500 }}>Create an account</a>
          </p>
        </form>
      </div>

      <aside className="auth-side">
        <div style={{ position: "relative", zIndex: 1 }}>
          <div className="brand-mark" style={{ background: "rgba(255,255,255,.16)", color: "var(--accent-fg)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.2)" }}>L</div>
        </div>
        <div style={{ position: "relative", zIndex: 1 }}>
          <h2>The CRM your team actually <em>wants</em> to open.</h2>
          <p>Pipelines that update themselves, follow-ups that don't slip, and reports you can read in a glance.</p>
        </div>
        <div className="auth-preview">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: "calc(var(--u) * 2)" }}>
            <span style={{ fontSize: 11, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.1em" }}>Pipeline · this week</span>
            <span style={{ fontSize: 11, opacity: 0.7 }}>+12.4%</span>
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", marginBottom: "calc(var(--u) * 2)" }}>
            $312,400
          </div>
          <svg width="100%" height="48" viewBox="0 0 200 48" preserveAspectRatio="none" style={{ display: "block" }}>
            <path
              d="M0 38 L20 32 L40 34 L60 26 L80 28 L100 20 L120 22 L140 14 L160 18 L180 10 L200 6"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              style={{ color: "color-mix(in oklab, white 88%, transparent)" }}
            />
            <path
              d="M0 38 L20 32 L40 34 L60 26 L80 28 L100 20 L120 22 L140 14 L160 18 L180 10 L200 6 L200 48 L0 48 Z"
              fill="currentColor" opacity="0.15"
              style={{ color: "white" }}
            />
          </svg>
        </div>
        <div className="testimonial" style={{ position: "relative", zIndex: 1 }}>
          "We replaced two tools and one spreadsheet with Loop. Closing time dropped 22%."
          <span className="who">— Jordan K., Head of Sales at Northwind</span>
        </div>
      </aside>
    </div>
  );
}

// =============================================================
// DASHBOARD
// =============================================================
function KpiCard({ k }) {
  const up = k.delta >= 0;
  return (
    <div className="card">
      <div className="kpi-label">{k.label}</div>
      <div className="kpi-value">
        {k.prefix || ""}{typeof k.value === "number" && k.value >= 10000 ? k.value.toLocaleString("en-US") : k.value}{k.suffix || ""}
      </div>
      <div className={"kpi-delta " + (up ? "up" : "down")}>
        {up ? <Icon.Up size={12} /> : <Icon.Down size={12} />}
        {Math.abs(k.delta).toFixed(1)}% vs last month
      </div>
      <div className="kpi-spark">
        <Spark data={k.spark} color={up ? "var(--good)" : "var(--danger)"} />
      </div>
    </div>
  );
}

function RevenueChart() {
  // 12-week revenue bars + target line
  const data = [22, 28, 24, 31, 27, 34, 30, 38, 36, 41, 39, 48];
  const target = 36;
  const max = 52;
  const W = 600, H = 220, pad = 28;
  const bw = (W - pad * 2) / data.length;
  const targetY = H - pad - (target / max) * (H - pad * 2);
  return (
    <div className="chart-wrap">
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
          const y = H - pad - p * (H - pad * 2);
          return (
            <g key={i}>
              <line x1={pad} x2={W - pad} y1={y} y2={y} stroke="var(--border)" strokeWidth="1" />
              <text x={pad - 6} y={y + 3} textAnchor="end" fontSize="10" fill="var(--muted)">
                {fmtK(Math.round(p * max * 1000))}
              </text>
            </g>
          );
        })}
        {data.map((v, i) => {
          const h = (v / max) * (H - pad * 2);
          const x = pad + i * bw + bw * 0.18;
          const w = bw * 0.64;
          const y = H - pad - h;
          return <rect key={i} x={x} y={y} width={w} height={h} rx="3" fill="var(--accent)" opacity={i === data.length - 1 ? 1 : 0.85} />;
        })}
        <line x1={pad} x2={W - pad} y1={targetY} y2={targetY} stroke="var(--accent)" strokeDasharray="4 4" strokeWidth="1.2" opacity="0.6" />
        <text x={W - pad} y={targetY - 6} textAnchor="end" fontSize="10" fill="var(--muted)">Target {fmtK(target * 1000)}</text>
        {["W1","W2","W3","W4","W5","W6","W7","W8","W9","W10","W11","W12"].map((t, i) => (
          <text key={t} x={pad + i * bw + bw / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--muted)">{t}</text>
        ))}
      </svg>
    </div>
  );
}

function Dashboard() {
  const [tasks, setTasks] = useState(SEED_TASKS);
  const toggle = (id) => setTasks((t) => t.map((x) => x.id === id ? { ...x, done: !x.done } : x));

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good morning, <em>Jordan</em></h1>
          <p className="page-sub">Here's what's moving in your pipeline today.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Calendar size={16}/> This month</button>
          <button className="btn btn-primary"><Icon.Plus size={16}/> New deal</button>
        </div>
      </div>

      <div className="kpi-grid">
        {SEED_KPIS.map((k) => <KpiCard key={k.label} k={k} />)}
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Revenue · last 12 weeks</h3>
            <div className="row">
              <span className="chart-legend"><span className="dot" style={{ background: "var(--accent)" }} />Closed-won</span>
              <button className="btn btn-ghost btn-icon"><Icon.More size={16}/></button>
            </div>
          </div>
          <RevenueChart />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Today's tasks</h3>
            <button className="btn btn-ghost btn-icon"><Icon.Plus size={16}/></button>
          </div>
          <div className="task-list">
            {tasks.map((t) => (
              <div key={t.id} className={"task " + (t.done ? "done" : "")}>
                <button
                  className={"task-check " + (t.done ? "done" : "")}
                  aria-label="toggle"
                  onClick={() => toggle(t.id)}
                >
                  {t.done && <Icon.Check size={12} stroke={2.4} />}
                </button>
                <div className="task-title">{t.title}</div>
                <div className="task-due">{t.due}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ height: "calc(var(--u) * 3)" }} />

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent deals</h3>
            <div className="row">
              <button className="btn btn-ghost"><Icon.Filter size={14}/> Filter</button>
              <button className="btn btn-ghost"><Icon.Sort size={14}/> Sort</button>
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Deal</th>
                <th>Contact</th>
                <th>Stage</th>
                <th style={{ textAlign: "right" }}>Amount</th>
                <th>Close</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {SEED_DEALS.map((d) => (
                <tr key={d.name}>
                  <td style={{ fontWeight: 500 }}>{d.name}</td>
                  <td>
                    <div className="contact-cell">
                      <div className="avatar" style={{ width: 24, height: 24, fontSize: 10 }}>
                        {d.contact.split(" ").map(s => s[0]).join("")}
                      </div>
                      {d.contact}
                    </div>
                  </td>
                  <td><span className={"badge " + (STAGE_BADGE[d.stage] || "")}><span className="dot" />{d.stage}</span></td>
                  <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{fmt$(d.amount)}</td>
                  <td className="muted">{d.close}</td>
                  <td><button className="btn btn-ghost btn-icon"><Icon.More size={16}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Activity</h3>
            <button className="btn btn-ghost" style={{ fontSize: 12, color: "var(--muted)" }}>View all</button>
          </div>
          <div className="activity">
            {SEED_ACTIVITY.map((a, i) => (
              <div key={i} className={"activity-item " + (a.good ? "good" : "")}>
                <div className="activity-dot">
                  {a.good ? <Icon.Check size={14} stroke={2.2} /> : <Icon.Dot size={14} />}
                </div>
                <div>
                  <div className="activity-text"><b>{a.who}</b> {a.what}</div>
                  <div className="activity-meta">{a.when}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================================
// REPORTS
// =============================================================
function Reports() {
  const [range, setRange] = useState("month");
  const funnel = [
    { stage: "Leads",        value: 1240 },
    { stage: "Qualified",    value:  720 },
    { stage: "Discovery",    value:  410 },
    { stage: "Proposal",     value:  236 },
    { stage: "Negotiation",  value:  138 },
    { stage: "Won",          value:   58 },
  ];
  const top = funnel[0].value;
  const owners = [
    { name: "Jordan K.", won: 12, rev: 84200 },
    { name: "Mei L.",    won: 9,  rev: 61400 },
    { name: "Ana S.",    won: 7,  rev: 39800 },
    { name: "Theo R.",   won: 4,  rev: 22600 },
  ];
  const sources = [
    { s: "Inbound",   v: 38, c: "var(--accent)" },
    { s: "Outbound",  v: 28, c: "color-mix(in oklab, var(--accent) 60%, var(--muted))" },
    { s: "Referral",  v: 22, c: "var(--warn)" },
    { s: "Partner",   v: 12, c: "var(--muted)" },
  ];
  const totalSrc = sources.reduce((a, b) => a + b.v, 0);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-sub">Pipeline health, conversion, and team performance.</p>
        </div>
        <div className="row">
          <div className="tabs" style={{ border: "1px solid var(--border)", borderRadius: 8, padding: 2, marginBottom: 0 }}>
            {["week","month","quarter"].map((r) => (
              <button
                key={r}
                className="tab"
                aria-selected={range === r}
                onClick={() => setRange(r)}
                style={{ border: "none", borderRadius: 6, marginBottom: 0,
                  background: range === r ? "var(--surface-2)" : "transparent",
                  color: range === r ? "var(--text)" : "var(--muted)" }}
              >
                {r[0].toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn"><Icon.Arrow size={14}/> Export</button>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard k={{ label: "Conversion rate", value: 4.7, suffix: "%", delta: +0.6, spark: [3,3.2,3.5,3.8,3.7,4.0,4.2,4.3,4.5,4.4,4.6,4.7,4.7] }} />
        <KpiCard k={{ label: "Avg deal size",   value: 14200, prefix: "$", delta: +4.2, spark: [10,11,12,12,13,13,12,13,14,14,14,14,14] }} />
        <KpiCard k={{ label: "Sales cycle",     value: 24, suffix: " days", delta: -6.1, spark: [30,29,29,28,28,27,27,26,26,25,25,24,24] }} />
        <KpiCard k={{ label: "Forecast",        value: 412000, prefix: "$", delta: +9.7, spark: [200,220,250,260,280,300,320,340,360,380,390,400,412] }} />
      </div>

      <div className="report-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Pipeline funnel</h3>
            <span className="muted" style={{ fontSize: 12 }}>conversion {((funnel[5].value / funnel[0].value) * 100).toFixed(1)}%</span>
          </div>
          {funnel.map((f, i) => {
            const pct = (f.value / top) * 100;
            const conv = i === 0 ? null : ((f.value / funnel[i - 1].value) * 100).toFixed(0);
            return (
              <div key={f.stage} className="funnel-row">
                <div className="funnel-label">{f.stage}</div>
                <div className="funnel-bar">
                  <div className="funnel-fill" style={{ width: pct + "%", opacity: 0.4 + (1 - i / funnel.length) * 0.6 }} />
                </div>
                <div className="funnel-val">
                  {f.value.toLocaleString("en-US")}
                  {conv && <span style={{ marginLeft: 6, fontSize: 11 }}>· {conv}%</span>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Lead sources</h3>
            <span className="muted" style={{ fontSize: 12 }}>last {range}</span>
          </div>
          <div style={{ display: "flex", gap: "calc(var(--u) * 4)", alignItems: "center", paddingTop: "calc(var(--u) * 2)" }}>
            <Donut data={sources} total={totalSrc} />
            <div style={{ display: "flex", flexDirection: "column", gap: "calc(var(--u) * 1.5)", flex: 1 }}>
              {sources.map((s) => (
                <div key={s.s} className="row" style={{ fontSize: 13 }}>
                  <span className="dot" style={{ width: 8, height: 8, borderRadius: 999, background: s.c, display: "inline-block" }} />
                  <span>{s.s}</span>
                  <span className="spacer" />
                  <span className="muted" style={{ fontVariantNumeric: "tabular-nums" }}>{((s.v / totalSrc) * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ height: "calc(var(--u) * 3)" }} />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Team performance</h3>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Rep</th>
              <th style={{ textAlign: "right" }}>Deals won</th>
              <th style={{ textAlign: "right" }}>Revenue</th>
              <th>Quota attainment</th>
            </tr>
          </thead>
          <tbody>
            {owners.map((o) => {
              const pct = Math.min(100, (o.rev / 80000) * 100);
              return (
                <tr key={o.name}>
                  <td>
                    <div className="contact-cell">
                      <div className="avatar" style={{ width: 26, height: 26, fontSize: 11 }}>
                        {o.name.split(" ").map((s) => s[0]).join("")}
                      </div>
                      <span style={{ fontWeight: 500 }}>{o.name}</span>
                    </div>
                  </td>
                  <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{o.won}</td>
                  <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{fmt$(o.rev)}</td>
                  <td>
                    <div className="row" style={{ gap: "calc(var(--u) * 1.5)" }}>
                      <div className="funnel-bar" style={{ flex: 1, maxWidth: 240 }}>
                        <div className="funnel-fill" style={{ width: pct + "%" }} />
                      </div>
                      <span className="muted" style={{ fontSize: 12, fontVariantNumeric: "tabular-nums", width: 38 }}>{pct.toFixed(0)}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Donut({ data, total, size = 140 }) {
  const r = size / 2 - 12;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flex: "0 0 " + size + "px" }}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="var(--border)" strokeWidth="18" />
      {data.map((d, i) => {
        const len = (d.v / total) * circ;
        const seg = (
          <circle
            key={i} cx={c} cy={c} r={r} fill="none"
            stroke={d.c} strokeWidth="18"
            strokeDasharray={`${len} ${circ - len}`}
            strokeDashoffset={-offset}
            transform={`rotate(-90 ${c} ${c})`}
          />
        );
        offset += len;
        return seg;
      })}
      <text x={c} y={c - 2} textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--text)" style={{ letterSpacing: "-0.02em" }}>
        {total}%
      </text>
      <text x={c} y={c + 16} textAnchor="middle" fontSize="11" fill="var(--muted)">total</text>
    </svg>
  );
}

// =============================================================
// SETTINGS
// =============================================================
const SETTINGS_TABS = ["Profile", "Workspace", "Notifications", "Integrations", "Billing", "Security"];

function Settings() {
  const [tab, setTab] = useState("Profile");
  const [name, setName] = useState("Jordan Kim");
  const [email, setEmail] = useState("jordan@loopcrm.com");
  const [title, setTitle] = useState("Head of Sales");
  const [tz, setTz] = useState("America/Los_Angeles");
  const [notifs, setNotifs] = useState({
    email_digest: true, deal_updates: true, mentions: true, marketing: false,
  });

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Manage your account, workspace, and integrations.</p>
        </div>
      </div>

      <div className="settings">
        <nav className="settings-nav" aria-label="Settings">
          {SETTINGS_TABS.map((t) => (
            <button
              key={t}
              className="settings-nav-item"
              aria-current={tab === t ? "page" : undefined}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </nav>

        <div className="settings-section">
          {tab === "Profile" && (
            <>
              <div className="card">
                <h3 className="section-title">Profile</h3>
                <p className="section-sub">This is how others will see you.</p>
                <div className="divider" />
                <div className="row" style={{ alignItems: "center", gap: "calc(var(--u) * 3)" }}>
                  <div className="avatar" style={{ width: 56, height: 56, fontSize: 18 }}>JK</div>
                  <div>
                    <button className="btn">Upload photo</button>
                    <div className="help" style={{ marginTop: 6 }}>PNG or JPG, up to 2MB.</div>
                  </div>
                </div>
                <div className="divider" />
                <div className="settings-row">
                  <div className="field">
                    <label className="label">Full name</label>
                    <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Job title</label>
                    <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Email</label>
                    <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Time zone</label>
                    <select className="select" value={tz} onChange={(e) => setTz(e.target.value)}>
                      <option>America/Los_Angeles</option>
                      <option>America/New_York</option>
                      <option>Europe/London</option>
                      <option>Asia/Tokyo</option>
                    </select>
                  </div>
                </div>
                <div className="divider" />
                <div className="row">
                  <span className="spacer" />
                  <button className="btn">Cancel</button>
                  <button className="btn btn-primary">Save changes</button>
                </div>
              </div>
            </>
          )}

          {tab === "Notifications" && (
            <div className="card">
              <h3 className="section-title">Notifications</h3>
              <p className="section-sub">Decide what we ping you about.</p>
              <div className="divider" />
              {[
                ["email_digest", "Daily email digest", "A morning summary of your pipeline and tasks."],
                ["deal_updates", "Deal updates", "When a deal you own changes stage or owner."],
                ["mentions",     "Mentions & comments", "When a teammate @mentions you in a note."],
                ["marketing",    "Product updates", "New features, tips, and occasional surveys."],
              ].map(([k, t, d]) => (
                <ToggleRow
                  key={k} title={t} desc={d}
                  checked={notifs[k]}
                  onChange={(v) => setNotifs((n) => ({ ...n, [k]: v }))}
                />
              ))}
            </div>
          )}

          {tab === "Integrations" && (
            <div className="card">
              <h3 className="section-title">Integrations</h3>
              <p className="section-sub">Connect Loop to the tools your team already uses.</p>
              <div className="divider" />
              {[
                { n: "Gmail",     d: "Sync emails and log replies to deals.", on: true },
                { n: "Slack",     d: "Get deal alerts in your channels.",     on: true },
                { n: "Calendar",  d: "Two-way sync with Google Calendar.",    on: false },
                { n: "HubSpot",   d: "Import contacts and historical deals.", on: false },
                { n: "Zapier",    d: "Connect 5,000+ apps via Zaps.",         on: false },
              ].map((x) => (
                <div key={x.n} className="toggle-row">
                  <div className="row" style={{ gap: "calc(var(--u) * 2)" }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 8, background: "var(--surface-2)",
                      display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13, color: "var(--muted)"
                    }}>{x.n[0]}</div>
                    <div className="meta">
                      <div className="t">{x.n}</div>
                      <div className="d">{x.d}</div>
                    </div>
                  </div>
                  <button className={"btn " + (x.on ? "" : "btn-primary")}>
                    {x.on ? "Connected" : "Connect"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "Workspace" && (
            <div className="card">
              <h3 className="section-title">Workspace</h3>
              <p className="section-sub">Settings for everyone on your team.</p>
              <div className="divider" />
              <div className="settings-row">
                <div className="field">
                  <label className="label">Workspace name</label>
                  <input className="input" defaultValue="Loop · Sales" />
                </div>
                <div className="field">
                  <label className="label">Default currency</label>
                  <select className="select" defaultValue="USD"><option>USD</option><option>EUR</option><option>GBP</option><option>JPY</option></select>
                </div>
                <div className="field">
                  <label className="label">Fiscal year start</label>
                  <select className="select" defaultValue="January"><option>January</option><option>April</option><option>July</option></select>
                </div>
                <div className="field">
                  <label className="label">Working hours</label>
                  <input className="input" defaultValue="9:00 AM – 6:00 PM" />
                </div>
              </div>
            </div>
          )}

          {tab === "Billing" && (
            <div className="card">
              <h3 className="section-title">Billing</h3>
              <p className="section-sub">Plan, seats, and invoices.</p>
              <div className="divider" />
              <div className="settings-row">
                <div className="card" style={{ background: "var(--surface-2)" }}>
                  <div className="kpi-label">Current plan</div>
                  <div className="kpi-value" style={{ fontSize: 22 }}>Growth · $39/seat</div>
                  <div className="help">Renews Jun 12 · 12 of 15 seats used</div>
                </div>
                <div className="card" style={{ background: "var(--surface-2)" }}>
                  <div className="kpi-label">Next invoice</div>
                  <div className="kpi-value" style={{ fontSize: 22 }}>$468.00</div>
                  <div className="help">Charged to Visa ···· 4242</div>
                </div>
              </div>
              <div className="divider" />
              <div className="row">
                <button className="btn">Update payment method</button>
                <button className="btn">View invoices</button>
                <span className="spacer" />
                <button className="btn btn-primary">Upgrade to Scale</button>
              </div>
            </div>
          )}

          {tab === "Security" && (
            <div className="card">
              <h3 className="section-title">Security</h3>
              <p className="section-sub">Protect your account and your team's data.</p>
              <div className="divider" />
              <ToggleRow title="Two-factor authentication" desc="Require a 6-digit code on every sign-in." checked={true} />
              <ToggleRow title="Single sign-on (SSO)" desc="Use Google or Okta for everyone on your workspace." checked={false} />
              <ToggleRow title="Session timeout" desc="Auto sign-out after 30 minutes of inactivity." checked={true} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ title, desc, checked: cProp, onChange }) {
  const [internal, setInternal] = useState(!!cProp);
  const checked = onChange ? cProp : internal;
  const set = (v) => onChange ? onChange(v) : setInternal(v);
  return (
    <div className="toggle-row">
      <div className="meta">
        <div className="t">{title}</div>
        <div className="d">{desc}</div>
      </div>
      <button className="switch" aria-checked={checked} role="switch" onClick={() => set(!checked)} />
    </div>
  );
}

window.Screens = { Auth, Dashboard, Reports, Settings };
