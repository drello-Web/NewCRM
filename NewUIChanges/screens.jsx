/* global React, Icon */
const { useState, useMemo } = React;

// ===== Helpers =====
const fmtINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const fmtINRk = (n) => {
  if (n >= 10000000) return "₹" + (n / 10000000).toFixed(1) + "Cr";
  if (n >= 100000)   return "₹" + (n / 100000).toFixed(1) + "L";
  if (n >= 1000)     return "₹" + (n / 1000).toFixed(0) + "k";
  return "₹" + n;
};
const initials = (s) => (s || "").split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
const avatarHue = (name) => {
  const hues = ["indigo", "purple", "sky", "teal", "rose", "emerald", "gold"];
  return hues[(name?.charCodeAt(0) || 0) % hues.length];
};

window.fmtINR = fmtINR;
window.fmtINRk = fmtINRk;
window.initials = initials;
window.avatarHue = avatarHue;

// ============================================================
// AUTH (LOGIN) — admin@crm.local
// ============================================================
function Auth({ onSignIn }) {
  const [email, setEmail] = useState("admin@crm.local");
  const [pw, setPw] = useState("Admin@1234");

  return (
    <div className="auth fade-in">
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={(e) => { e.preventDefault(); onSignIn(); }}>
          <div className="brand" style={{ padding: 0, borderRight: "none" }}>
            <div className="brand-mark"><Icon.Trending size={16} /></div>
            <div>
              <div className="brand-name" style={{ color: "var(--text)" }}>SalesCRM</div>
              <div className="brand-tag" style={{ color: "var(--primary-600)" }}>Enterprise</div>
            </div>
          </div>

          <div>
            <h1>Sign in to <em>SalesCRM</em></h1>
            <p className="sub">Lead · Opportunity · Case management for your team.</p>
          </div>

          <div className="cred-card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="muted" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Demo credentials</span>
              <span className="badge primary">Admin</span>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 6 }}>
              <code>admin@crm.local</code>
              <code>Admin@1234</code>
            </div>
          </div>

          <div className="field">
            <label className="label">Email</label>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <div className="row">
              <label className="label" style={{ margin: 0 }}>Password</label>
              <span className="spacer" />
              <a className="help" href="#" style={{ color: "var(--primary-600)", fontWeight: 600 }}>Forgot?</a>
            </div>
            <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} style={{ marginTop: 6 }} />
          </div>

          <button className="btn btn-primary" type="submit" style={{ padding: "11px 14px", fontSize: 13 }}>
            Sign in to dashboard
          </button>

          <p className="help" style={{ textAlign: "center" }}>
            JWT-based · 8-hour sessions · Secured by bcrypt
          </p>
        </form>
      </div>

      <aside className="auth-side">
        <div style={{ position: "relative", zIndex: 1 }}>
          <div className="brand-mark"><Icon.Trending size={16} /></div>
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <h2>Close more deals with a CRM your team <em>actually opens.</em></h2>
          <p>Track leads, manage opportunities, and resolve cases — all from one calm, fast workspace.</p>
        </div>

        <div className="auth-preview">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 11, opacity: 0.75, textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>Pipeline · this quarter</span>
            <span className="badge gold" style={{ background: "rgba(251,191,36,.22)", color: "var(--gold-400)" }}>+18.4%</span>
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 12 }}>
            ₹2,84,40,000
          </div>
          <svg width="100%" height="48" viewBox="0 0 200 48" preserveAspectRatio="none" style={{ display: "block" }}>
            <defs>
              <linearGradient id="sparkGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45"/>
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0"/>
              </linearGradient>
            </defs>
            <path d="M0 38 L20 32 L40 34 L60 26 L80 28 L100 20 L120 22 L140 14 L160 18 L180 10 L200 6 L200 48 L0 48 Z" fill="url(#sparkGrad)"/>
            <path d="M0 38 L20 32 L40 34 L60 26 L80 28 L100 20 L120 22 L140 14 L160 18 L180 10 L200 6" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div className="row" style={{ marginTop: 14, gap: 16 }}>
            <div>
              <div style={{ fontSize: 10, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>Won</div>
              <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "var(--font-display)" }}>28 deals</div>
            </div>
            <div>
              <div style={{ fontSize: 10, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>Win rate</div>
              <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "var(--font-display)" }}>42.1%</div>
            </div>
            <div>
              <div style={{ fontSize: 10, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>Cases SLA</div>
              <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "var(--font-display)" }}>96%</div>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 1, fontSize: 12, opacity: 0.65, display: "flex", gap: 16 }}>
          <span>· 10 sales reps</span>
          <span>· 1 admin</span>
          <span>· Self-hosted</span>
        </div>
      </aside>
    </div>
  );
}

// ============================================================
// DASHBOARD
// ============================================================
const DASH_KPIS = [
  { label: "Pipeline value", value: "₹2,84,40,000", delta: "+18.4%", up: true,  tone: "primary", icon: "Briefcase" },
  { label: "Open leads",     value: "412",           delta: "+24 wk", up: true,  tone: "info",    icon: "Filter" },
  { label: "Open cases",     value: "8",             delta: "-2 wk",  up: true,  tone: "warn",    icon: "LifeBuoy" },
  { label: "Win rate",       value: "42.1%",         delta: "+3.4%",  up: true,  tone: "gold",    icon: "Trending" },
];

const RECENT_LEADS = [
  { name: "Arjun Mehra",   company: "Mehra Logistics",  status: "Qualified",   rating: "Hot",  time: "12m ago" },
  { name: "Sneha Kapoor",  company: "Bluepeak Foods",   status: "Contacted",   rating: "Warm", time: "1h ago" },
  { name: "Ravi Iyer",     company: "Iyer Textiles",    status: "New",         rating: "Hot",  time: "3h ago" },
  { name: "Priya Nair",    company: "Nair & Co.",       status: "Qualified",   rating: "Warm", time: "5h ago" },
  { name: "Tarun Shetty",  company: "Shetty Imports",   status: "New",         rating: "Cold", time: "Yest." },
];

const ACTIVITY = [
  { who: "Priya Nair",   what: <>moved <b>Bluepeak deal</b> to Proposal</>, when: "12m ago", tone: "primary", icon: "Pipeline" },
  { who: "You",          what: <>closed case <b>CS-1041</b> · resolution logged</>, when: "1h ago", tone: "good", icon: "Check" },
  { who: "Arjun Mehra",  what: <>signed up via <b>Web</b> — auto-assigned to Sales</>, when: "3h ago", tone: "primary", icon: "Plus" },
  { who: "Mei Rao",      what: <>won <b>Acme renewal</b> · ₹12,40,000</>, when: "Yest.", tone: "gold", icon: "Sparkle" },
];

function KpiCard({ k }) {
  const Ico = Icon[k.icon] || Icon.Sparkle;
  return (
    <div className={"kpi-card kpi-" + k.tone}>
      <div className="kpi-label">
        <div className="kpi-icon"><Ico size={12} /></div>
        {k.label}
      </div>
      <div className="kpi-value">{k.value}</div>
      <div className={"kpi-delta " + (k.up ? "up" : "down")}>
        {k.up ? <Icon.Up size={10}/> : <Icon.Down size={10}/>} {k.delta}
      </div>
    </div>
  );
}

function RevenueChart() {
  // 8-week revenue with target line
  const data = [16, 22, 19, 28, 24, 32, 30, 38];
  const target = 30;
  const max = 44;
  const W = 600, H = 240, pad = 32;
  const bw = (W - pad * 2) / data.length;
  const targetY = H - pad - (target / max) * (H - pad * 2);
  return (
    <div className="chart-wrap">
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a78bfa"/>
            <stop offset="100%" stopColor="#7c3aed"/>
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
          const y = H - pad - p * (H - pad * 2);
          return (
            <g key={i}>
              <line x1={pad} x2={W - pad} y1={y} y2={y} stroke="var(--hairline)" strokeWidth="1" />
              <text x={pad - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--subtle)">
                ₹{(p * max).toFixed(0)}L
              </text>
            </g>
          );
        })}
        {data.map((v, i) => {
          const h = (v / max) * (H - pad * 2);
          const x = pad + i * bw + bw * 0.22;
          const w = bw * 0.56;
          const y = H - pad - h;
          return <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill="url(#barGrad)" />;
        })}
        <line x1={pad} x2={W - pad} y1={targetY} y2={targetY} stroke="var(--gold-500)" strokeDasharray="5 4" strokeWidth="1.5" />
        <text x={W - pad} y={targetY - 6} textAnchor="end" fontSize="10" fontWeight="600" fill="var(--gold-600)">Target ₹{target}L</text>
        {["W1","W2","W3","W4","W5","W6","W7","W8"].map((t, i) => (
          <text key={t} x={pad + i * bw + bw / 2} y={H - 10} textAnchor="middle" fontSize="10" fill="var(--subtle)">{t}</text>
        ))}
      </svg>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good morning, <em>Admin</em></h1>
          <p className="page-sub">Here's what's moving across leads, deals, and support today.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Calendar size={14}/> This month</button>
          <button className="btn btn-primary"><Icon.Plus size={14}/> Quick add</button>
        </div>
      </div>

      <div className="kpi-grid">
        {DASH_KPIS.map((k) => <KpiCard key={k.label} k={k} />)}
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Pipeline value · last 8 weeks</h3>
            <div className="row">
              <span className="chart-legend"><span className="dot" style={{ background: "var(--primary-600)" }}/>Closed-won</span>
              <span className="chart-legend"><span className="dot" style={{ background: "var(--gold-500)" }}/>Target</span>
            </div>
          </div>
          <RevenueChart />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent activity</h3>
            <button className="btn btn-ghost" style={{ fontSize: 11 }}>View all</button>
          </div>
          <div className="activity">
            {ACTIVITY.map((a, i) => {
              const Ico = Icon[a.icon] || Icon.Dot;
              return (
                <div key={i} className={"activity-item " + a.tone}>
                  <div className="activity-dot"><Ico size={13}/></div>
                  <div>
                    <div className="activity-text"><b>{a.who}</b> {a.what}</div>
                    <div className="activity-meta">{a.when}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ height: "calc(var(--u) * 2.5)" }} />

      <div className="dash-grid">
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div className="card-header" style={{ padding: "calc(var(--u) * 2.5) calc(var(--u) * 3)", margin: 0, borderBottom: "1px solid var(--hairline)" }}>
            <h3 className="card-title">Recent leads</h3>
            <button className="btn btn-ghost" style={{ fontSize: 11 }}>All leads →</button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Contact</th>
                <th>Company</th>
                <th>Status</th>
                <th>Rating</th>
                <th style={{ textAlign: "right" }}>When</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_LEADS.map((l) => (
                <tr key={l.name}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <div className={"avatar " + avatarHue(l.name)} style={{ width: 28, height: 28, fontSize: 10 }}>{initials(l.name)}</div>
                      <div style={{ fontWeight: 600 }}>{l.name}</div>
                    </div>
                  </td>
                  <td className="muted" style={{ fontSize: 12 }}>{l.company}</td>
                  <td><span className={"badge " + (l.status === "Qualified" ? "good" : l.status === "Contacted" ? "warn" : "info")}><span className="dot"/>{l.status}</span></td>
                  <td>
                    <span className={"badge " + (l.rating === "Hot" ? "danger" : l.rating === "Warm" ? "warn" : "info")}>
                      <span className="dot"/>{l.rating}
                    </span>
                  </td>
                  <td className="muted" style={{ fontSize: 12, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{l.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Today's tasks</h3>
            <button className="btn btn-ghost btn-icon"><Icon.Plus size={14}/></button>
          </div>
          <div className="activity">
            {[
              { t: "Call Arjun Mehra · qualification", b: "Today, 11:00" },
              { t: "Send pricing to Bluepeak Foods",   b: "Today, 14:00" },
              { t: "Prep agenda for Hooli renewal",    b: "Tomorrow"     },
              { t: "Update Q2 forecast spreadsheet",   b: "Fri"          },
            ].map((x) => (
              <div key={x.t} className="row" style={{ gap: 12, padding: "6px 0" }}>
                <div style={{ width: 18, height: 18, border: "1.5px solid var(--border)", borderRadius: 5, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13 }}>{x.t}</div>
                  <div className="muted" style={{ fontSize: 11 }}>{x.b}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// REPORTS
// ============================================================
function Reports() {
  const [range, setRange] = useState("month");
  const funnel = [
    { stage: "Prospecting",   value: 412 },
    { stage: "Qualification", value: 246 },
    { stage: "Proposal",      value: 138 },
    { stage: "Negotiation",   value:  72 },
    { stage: "Closed Won",    value:  28 },
  ];
  const top = funnel[0].value;
  const sources = [
    { s: "Web",          v: 38, c: "#7c3aed" },
    { s: "Referral",     v: 22, c: "#a78bfa" },
    { s: "Partner",      v: 18, c: "#fbbf24" },
    { s: "Trade Show",   v: 12, c: "#22d3ee" },
    { s: "Phone Inquiry",v: 10, c: "#94a3b8" },
  ];
  const totalSrc = sources.reduce((a, b) => a + b.v, 0);
  const reps = [
    { name: "Mei Rao",       won: 12, rev: 4820000 },
    { name: "Arjun Verma",   won: 9,  rev: 3540000 },
    { name: "Priya Nair",    won: 7,  rev: 2280000 },
    { name: "Tarun Shetty",  won: 4,  rev: 1290000 },
  ];

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-sub">Pipeline, conversion, and team performance.</p>
        </div>
        <div className="row">
          <div className="row" style={{ background: "var(--surface-2)", borderRadius: 9, padding: 3, gap: 0, border: "1px solid var(--border)" }}>
            {["week", "month", "quarter"].map((r) => (
              <button key={r}
                onClick={() => setRange(r)}
                className="btn btn-ghost" style={{
                  padding: "5px 12px", fontSize: 12,
                  background: range === r ? "var(--surface)" : "transparent",
                  color: range === r ? "var(--text)" : "var(--muted)",
                  boxShadow: range === r ? "var(--shadow-sm)" : "none",
                }}>
                {r[0].toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn"><Icon.Download size={14}/> Export</button>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard k={{ label: "Conversion", value: "6.8%",        delta: "+0.6%",  up: true,  tone: "primary", icon: "Trending" }} />
        <KpiCard k={{ label: "Avg deal",   value: "₹14,20,000", delta: "+₹1.4L", up: true,  tone: "info",    icon: "Briefcase" }} />
        <KpiCard k={{ label: "Sales cycle",value: "24 days",     delta: "-6.1%",  up: true,  tone: "good",    icon: "Clock" }} />
        <KpiCard k={{ label: "Forecast",   value: "₹4,12,00,000",delta: "+9.7%",  up: true,  tone: "gold",    icon: "Sparkle" }} />
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Pipeline funnel</h3>
            <span className="muted" style={{ fontSize: 11 }}>
              overall conversion {((funnel[4].value / funnel[0].value) * 100).toFixed(1)}%
            </span>
          </div>
          {funnel.map((f, i) => {
            const pct = (f.value / top) * 100;
            const conv = i === 0 ? null : ((f.value / funnel[i - 1].value) * 100).toFixed(0);
            return (
              <div key={f.stage} className="funnel-row">
                <div className="funnel-label">{f.stage}</div>
                <div className="funnel-bar">
                  <div className="funnel-fill" style={{ width: pct + "%", opacity: 0.5 + (1 - i / funnel.length) * 0.5 }} />
                </div>
                <div className="funnel-val">
                  {f.value.toLocaleString("en-IN")}
                  {conv && <span style={{ marginLeft: 6, fontSize: 11 }}>· {conv}%</span>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Lead sources</h3>
            <span className="muted" style={{ fontSize: 11 }}>last {range}</span>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "center", paddingTop: 8 }}>
            <Donut data={sources} total={totalSrc} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
              {sources.map((s) => (
                <div key={s.s} className="row" style={{ fontSize: 12.5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: s.c, display: "inline-block" }} />
                  <span style={{ fontWeight: 500 }}>{s.s}</span>
                  <span className="spacer" />
                  <span className="muted" style={{ fontVariantNumeric: "tabular-nums" }}>{((s.v / totalSrc) * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ height: "calc(var(--u) * 2.5)" }} />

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
            {reps.map((o) => {
              const pct = Math.min(100, (o.rev / 5000000) * 100);
              return (
                <tr key={o.name}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <div className={"avatar " + avatarHue(o.name)} style={{ width: 28, height: 28, fontSize: 10 }}>{initials(o.name)}</div>
                      <span style={{ fontWeight: 600 }}>{o.name}</span>
                    </div>
                  </td>
                  <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{o.won}</td>
                  <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{fmtINR(o.rev)}</td>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <div className="funnel-bar" style={{ flex: 1, maxWidth: 220, height: 16 }}>
                        <div className="funnel-fill" style={{ width: pct + "%" }} />
                      </div>
                      <span className="muted mono" style={{ fontSize: 11, width: 40 }}>{pct.toFixed(0)}%</span>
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
  const r = size / 2 - 14, c = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flex: "0 0 " + size + "px" }}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="var(--surface-3)" strokeWidth="20" />
      {data.map((d, i) => {
        const len = (d.v / total) * circ;
        const seg = <circle key={i} cx={c} cy={c} r={r} fill="none" stroke={d.c} strokeWidth="20"
                       strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-offset}
                       transform={`rotate(-90 ${c} ${c})`} strokeLinecap="butt" />;
        offset += len;
        return seg;
      })}
      <text x={c} y={c - 2} textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--text)" style={{ letterSpacing: "-0.02em" }} fontFamily="var(--font-display)">
        100%
      </text>
      <text x={c} y={c + 16} textAnchor="middle" fontSize="10" fill="var(--subtle)" letterSpacing="0.06em">SOURCES</text>
    </svg>
  );
}

// ============================================================
// SETTINGS
// ============================================================
const SETTINGS_TABS = ["Profile", "Workspace", "Status paths", "Notifications", "Security"];

function Settings() {
  const [tab, setTab] = useState("Profile");
  const [name, setName] = useState("Admin");
  const [email, setEmail] = useState("admin@crm.local");
  const [notifs, setNotifs] = useState({
    email_digest: true, lead_assign: true, case_priority: true, opp_stage: false,
  });

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Manage your account, workspace, and security.</p>
        </div>
      </div>

      <div className="settings">
        <nav className="settings-nav" aria-label="Settings">
          {SETTINGS_TABS.map((t) => (
            <button key={t} className="settings-nav-item" aria-current={tab === t ? "page" : undefined} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </nav>

        <div className="settings-section">
          {tab === "Profile" && (
            <div className="card">
              <h3 className="section-title">Profile</h3>
              <p className="section-sub">This is how others on your team see you.</p>
              <div className="divider" />
              <div className="row" style={{ gap: 20 }}>
                <div className="avatar gold" style={{ width: 56, height: 56, fontSize: 18 }}>{initials(name)}</div>
                <div>
                  <button className="btn">Upload photo</button>
                  <div className="help" style={{ marginTop: 6 }}>PNG / JPG up to 2 MB.</div>
                </div>
              </div>
              <div className="divider" />
              <div className="settings-row">
                <div className="field"><label className="label">Full name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div className="field"><label className="label">Email</label><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div className="field"><label className="label">Role</label><input className="input" value="Administrator" disabled /></div>
                <div className="field"><label className="label">User Type</label>
                  <select className="select" defaultValue="System Admin">
                    <option>System Admin</option><option>Sales</option><option>Service</option><option>Operations</option>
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
          )}

          {tab === "Workspace" && (
            <div className="card">
              <h3 className="section-title">Workspace</h3>
              <p className="section-sub">Defaults applied to everyone on your team.</p>
              <div className="divider" />
              <div className="settings-row">
                <div className="field"><label className="label">Workspace name</label><input className="input" defaultValue="SalesCRM · Acme" /></div>
                <div className="field"><label className="label">Default currency</label>
                  <select className="select" defaultValue="INR">
                    <option value="INR">INR · ₹</option><option value="USD">USD · $</option><option value="EUR">EUR · €</option>
                  </select>
                </div>
                <div className="field"><label className="label">Fiscal year start</label>
                  <select className="select" defaultValue="April"><option>January</option><option>April</option><option>July</option></select>
                </div>
                <div className="field"><label className="label">Time zone</label>
                  <select className="select" defaultValue="Asia/Kolkata"><option>Asia/Kolkata</option><option>America/Los_Angeles</option><option>Europe/London</option></select>
                </div>
              </div>
            </div>
          )}

          {tab === "Status paths" && (
            <div className="card">
              <h3 className="section-title">Status paths</h3>
              <p className="section-sub">Customize the pipeline visible on Lead, Opportunity, and Case records.</p>
              <div className="divider" />
              <div className="field" style={{ marginBottom: 12 }}>
                <label className="label">Leads</label>
                <div className="status-path">
                  {["New", "Contacted", "Qualified"].map((s, i) => <div key={s} className={"path-step " + (i === 0 ? "active" : "")}>{s}</div>)}
                  <div className="path-step terminal" style={{ marginLeft: "auto" }}>Unqualified</div>
                  <div className="path-step terminal">Converted</div>
                </div>
              </div>
              <div className="field" style={{ marginBottom: 12 }}>
                <label className="label">Opportunities</label>
                <div className="status-path">
                  {["Prospecting", "Qualification", "Proposal", "Negotiation"].map((s, i) => (
                    <div key={s} className={"path-step " + (i < 2 ? "passed" : i === 2 ? "active" : "")}>{s}</div>
                  ))}
                  <div className="path-step terminal active" style={{ marginLeft: "auto" }}>Closed Won</div>
                  <div className="path-step terminal lost">Closed Lost</div>
                </div>
              </div>
              <div className="field">
                <label className="label">Cases</label>
                <div className="status-path">
                  {["Open", "In Progress", "Resolved"].map((s, i) => <div key={s} className={"path-step " + (i === 1 ? "active" : i === 0 ? "passed" : "")}>{s}</div>)}
                  <div className="path-step terminal" style={{ marginLeft: "auto" }}>Closed</div>
                </div>
              </div>
            </div>
          )}

          {tab === "Notifications" && (
            <div className="card">
              <h3 className="section-title">Notifications</h3>
              <p className="section-sub">Decide what we ping you about.</p>
              <div className="divider" />
              {[
                ["email_digest",  "Daily email digest",        "A morning summary of your pipeline and tasks."],
                ["lead_assign",   "New lead assigned to you",  "When a lead is auto-routed or assigned manually."],
                ["case_priority", "High-priority cases",       "When a case is opened or escalated to High/Critical."],
                ["opp_stage",     "Opportunity stage changes", "When a deal moves stages in your pipeline."],
              ].map(([k, t, d]) => (
                <div key={k} className="toggle-row">
                  <div className="meta"><div className="t">{t}</div><div className="d">{d}</div></div>
                  <button className="switch" role="switch" aria-checked={notifs[k]} onClick={() => setNotifs((n) => ({ ...n, [k]: !n[k] }))} />
                </div>
              ))}
            </div>
          )}

          {tab === "Security" && (
            <div className="card">
              <h3 className="section-title">Security</h3>
              <p className="section-sub">Protect your account and your team's data.</p>
              <div className="divider" />
              <div className="toggle-row">
                <div className="meta"><div className="t">Two-factor authentication</div><div className="d">Require a 6-digit code on every sign-in.</div></div>
                <button className="switch" role="switch" aria-checked={true} />
              </div>
              <div className="toggle-row">
                <div className="meta"><div className="t">Session timeout</div><div className="d">JWT expires after 8 hours of inactivity.</div></div>
                <button className="switch" role="switch" aria-checked={true} />
              </div>
              <div className="toggle-row">
                <div className="meta"><div className="t">Rate limiting</div><div className="d">200 requests / 15 min per IP.</div></div>
                <button className="switch" role="switch" aria-checked={true} />
              </div>
              <div className="divider" />
              <div className="row">
                <button className="btn"><Icon.Key size={14}/> Change password</button>
                <button className="btn"><Icon.Shield size={14}/> Manage sessions</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

window.Screens = { Auth, Dashboard, Reports, Settings };
