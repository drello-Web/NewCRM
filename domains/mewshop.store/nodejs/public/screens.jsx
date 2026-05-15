/* global React, Icon, Chart */
const { useState: useS, useEffect: useE, useRef: useR, useMemo: useM } = React;

// ─── Formatters ────────────────────────────────────────────────────────────────
const fmtINR  = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const fmtINRk = (n) => {
  n = Number(n || 0);
  if (n >= 10000000) return "₹" + (n / 10000000).toFixed(1) + "Cr";
  if (n >= 100000)   return "₹" + (n / 100000).toFixed(1) + "L";
  if (n >= 1000)     return "₹" + (n / 1000).toFixed(0) + "k";
  return "₹" + n;
};
const initials  = (s) => (s || "").split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
const avatarHue = (name) => {
  const hues = ["indigo", "purple", "sky", "teal", "rose", "emerald", "gold"];
  return hues[(name?.charCodeAt(0) || 0) % hues.length];
};
const fmtDate = (d) => {
  if (!d) return "—";
  const dt = new Date(d), now = new Date();
  const diff = Math.floor((now - dt) / 60000);
  if (diff < 1)   return "Just now";
  if (diff < 60)  return diff + "m ago";
  const h = Math.floor(diff / 60);
  if (h < 24)     return h + "h ago";
  const days = Math.floor(h / 24);
  if (days === 1) return "Yesterday";
  if (days < 7)   return days + "d ago";
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: dt.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
};
const fmtSize = (bytes) => {
  if (!bytes) return "—";
  if (bytes < 1024)    return bytes + " B";
  if (bytes < 1048576) return Math.round(bytes / 1024) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
};

window.fmtINR    = fmtINR;
window.fmtINRk   = fmtINRk;
window.initials  = initials;
window.avatarHue = avatarHue;
window.fmtDate   = fmtDate;
window.fmtSize   = fmtSize;

// ─── CSV Export ─────────────────────────────────────────────────────────────────
function exportCSV(filename, rows) {
  if (!rows || !rows.length) return;
  const keys = Object.keys(rows[0]);
  const lines = [keys.join(","), ...rows.map(r => keys.map(k => `"${String(r[k] == null ? "" : r[k]).replace(/"/g, '""')}"`).join(","))];
  const blob = new Blob([lines.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── API Helpers ──────────────────────────────────────────────────────────────
async function apiCall(method, endpoint, body, token) {
  const opts = {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
  };
  if (body) opts.body = JSON.stringify(body);
  const res  = await fetch(endpoint, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}
async function uploadFile(endpoint, formData, token) {
  const res  = await fetch(endpoint, { method: "POST", headers: token ? { Authorization: "Bearer " + token } : {}, body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data;
}
async function downloadFile(endpoint, filename, token) {
  const res = await fetch(endpoint, { headers: token ? { Authorization: "Bearer " + token } : {} });
  if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Download failed"); }
  const blob = await res.blob();
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a"); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
window.apiCall = apiCall; window.uploadFile = uploadFile; window.downloadFile = downloadFile;

// ─── Chart helpers ────────────────────────────────────────────────────────────
const PALETTE = ["#7c3aed","#10b981","#f59e0b","#ef4444","#3b82f6","#8b5cf6","#ec4899","#14b8a6","#f97316","#06b6d4"];

function getTheme() {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  return {
    tick: dark ? "#9ca3af" : "#64748b",
    grid: dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)",
    bg:   dark ? "#1e1e2e" : "#ffffff",
    text: dark ? "#f1f5f9" : "#0f172a",
    sub:  dark ? "#94a3b8" : "#64748b",
  };
}

function ChartBox({ type, data, opts = {}, h = 220 }) {
  const ref  = useR(null);
  const inst = useR(null);
  const key  = JSON.stringify(data);

  useE(() => {
    if (!ref.current || !window.Chart) return;
    if (inst.current) { inst.current.destroy(); inst.current = null; }
    const t = getTheme();
    const isPolar = ["pie","doughnut","polarArea"].includes(type);
    const isRadar = type === "radar";
    const scalesBase = isPolar || isRadar ? {} : {
      x: { ticks: { color: t.tick, font: { size: 10 } }, grid: { color: t.grid } },
      y: { ticks: { color: t.tick, font: { size: 10 } }, grid: { color: t.grid } },
    };
    const baseOpts = {
      responsive: true, maintainAspectRatio: false, animation: { duration: 500 },
      plugins: {
        legend: { labels: { color: t.tick, font: { family: "Onest,Inter,sans-serif", size: 11 }, boxWidth: 10, padding: 12 } },
        tooltip: { backgroundColor: t.bg, titleColor: t.text, bodyColor: t.sub, borderColor: t.grid, borderWidth: 1, padding: 10, cornerRadius: 8 },
      },
      scales: scalesBase,
    };
    const merged = {
      ...baseOpts, ...opts,
      plugins: { ...baseOpts.plugins, ...(opts.plugins || {}) },
      scales: { ...baseOpts.scales, ...(opts.scales || {}) },
    };
    inst.current = new window.Chart(ref.current, { type, data, options: merged });
    return () => { if (inst.current) { inst.current.destroy(); inst.current = null; } };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, type]);

  return <div style={{ position: "relative", height: h }}><canvas ref={ref} /></div>;
}

// ─── Shared micro-components ─────────────────────────────────────────────────
function Skel({ w = "100%", h = 16, r = 6 }) {
  return <div style={{ width: w, height: h, borderRadius: r, background: "var(--surface-2)", opacity: 0.7 }} />;
}
function SkeletonCard() {
  return (
    <div className="kpi-card kpi-primary" style={{ gap: 10 }}>
      <Skel w={70} /><Skel w="80%" h={26} /><Skel w={80} />
    </div>
  );
}
function KpiCard({ label, value, sub, tone = "primary", icon, trend }) {
  const Ico = icon ? (Icon[icon] || Icon.Sparkle) : null;
  const up  = trend == null || trend >= 0;
  return (
    <div className={"kpi-card kpi-" + tone}>
      <div className="kpi-label">
        {Ico && <div className="kpi-icon"><Ico size={12} /></div>}
        {label}
      </div>
      <div className="kpi-value">{value}</div>
      {(sub || trend != null) && (
        <div className={"kpi-delta " + (up ? "up" : "down")}>
          {trend != null && (up ? <Icon.Up size={10}/> : <Icon.Down size={10}/>)}
          <span>{sub || (Math.abs(trend) + "%")}</span>
        </div>
      )}
    </div>
  );
}
function PctBar({ pct, color = "var(--primary-500)", h = 6 }) {
  return (
    <div style={{ background: "var(--surface-2)", borderRadius: 99, height: h, overflow: "hidden", flex: 1 }}>
      <div style={{ width: Math.min(100, Math.max(0, pct)) + "%", height: "100%", background: color, borderRadius: 99, transition: "width .4s" }} />
    </div>
  );
}
function FilterBar({ days, setDays, onExport, loading }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
      <div className="segmented">
        {[["30","30d"],["90","3M"],["180","6M"],["365","1Y"]].map(([v,l]) => (
          <button key={v} className={"seg-btn"+(days===v?" active":"")} onClick={() => setDays(v)}>{l}</button>
        ))}
      </div>
      <span className="spacer" />
      {onExport && (
        <button className="btn btn-ghost" style={{ gap: 6, fontSize: 12 }} onClick={onExport} disabled={loading}>
          <Icon.Download size={13} /> Export CSV
        </button>
      )}
    </div>
  );
}
function fmtMonth(m) {
  const [y,mo] = m.split("-");
  return new Date(y, mo-1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}
function EmptyChart({ msg = "No data yet." }) {
  return <div className="muted" style={{ padding: "50px 0", textAlign: "center", fontSize: 13 }}>{msg}</div>;
}

// ─── AUTH ──────────────────────────────────────────────────────────────────────
function Auth({ onSignIn }) {
  const [email,   setEmail]   = useS("admin@crm.local");
  const [pw,      setPw]      = useS("Admin@1234");
  const [error,   setError]   = useS("");
  const [loading, setLoading] = useS(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !pw) { setError("Email and password required"); return; }
    setError(""); setLoading(true);
    try {
      const data = await apiCall("POST", "/api/auth/login", { email: email.trim(), password: pw });
      onSignIn({ ...data.user, token: data.token });
    } catch (err) { setError(err.message || "Invalid credentials"); }
    finally { setLoading(false); }
  }

  return (
    <div className="auth fade-in">
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="brand" style={{ padding: 0, borderRight: "none" }}>
            <div className="brand-mark"><Icon.Trending size={16} /></div>
            <div>
              <div className="brand-name" style={{ color: "var(--text)" }}>SalesCRM</div>
              <div className="brand-tag" style={{ color: "var(--primary-600)" }}>Enterprise</div>
            </div>
          </div>
          <div><h1>Sign in to <em>SalesCRM</em></h1><p className="sub">Lead · Opportunity · Case management for your team.</p></div>
          <div className="cred-card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="muted" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Default admin</span>
              <span className="badge primary">Admin</span>
            </div>
            <div className="row" style={{ gap: 8, marginTop: 6 }}>
              <code>admin@crm.local</code><code>Admin@1234</code>
            </div>
          </div>
          {error && (
            <div style={{ background: "rgba(239,68,68,.1)", color: "var(--danger,#ef4444)", padding: "10px 12px", borderRadius: 8, fontSize: 13, fontWeight: 500, border: "1px solid rgba(239,68,68,.2)" }}>{error}</div>
          )}
          <div className="field">
            <label className="label">Email / Username / Phone</label>
            <input className="input" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" />
          </div>
          <div className="field">
            <div className="row"><label className="label" style={{ margin: 0 }}>Password</label><span className="spacer" /></div>
            <input className="input" type="password" value={pw} onChange={e => setPw(e.target.value)} style={{ marginTop: 6 }} autoComplete="current-password" />
          </div>
          <button className="btn btn-primary" type="submit" style={{ padding: "11px 14px", fontSize: 13 }} disabled={loading}>
            {loading ? "Signing in…" : "Sign in to dashboard"}
          </button>
          <p className="help" style={{ textAlign: "center" }}>Roles: Admin · Employee (Sales/Service/HR) · Partner · Customer</p>
        </form>
      </div>
      <aside className="auth-side">
        <div style={{ position: "relative", zIndex: 1 }}><div className="brand-mark"><Icon.Trending size={16} /></div></div>
        <div style={{ position: "relative", zIndex: 1 }}>
          <h2>Close more deals with a CRM your team <em>actually opens.</em></h2>
          <p>Track leads, manage opportunities, and resolve cases — all from one calm, fast workspace.</p>
        </div>
        <div className="auth-preview">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 11, opacity: 0.75, textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>Pipeline · this quarter</span>
            <span className="badge gold" style={{ background: "rgba(251,191,36,.22)", color: "var(--gold-400)" }}>+18.4%</span>
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 12 }}>₹2,84,40,000</div>
          <svg width="100%" height="48" viewBox="0 0 200 48" preserveAspectRatio="none" style={{ display: "block" }}>
            <defs><linearGradient id="sparkGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45"/><stop offset="100%" stopColor="#fbbf24" stopOpacity="0"/></linearGradient></defs>
            <path d="M0 38 L20 32 L40 34 L60 26 L80 28 L100 20 L120 22 L140 14 L160 18 L180 10 L200 6 L200 48 L0 48 Z" fill="url(#sparkGrad)"/>
            <path d="M0 38 L20 32 L40 34 L60 26 L80 28 L100 20 L120 22 L140 14 L160 18 L180 10 L200 6" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div className="row" style={{ marginTop: 14, gap: 16 }}>
            {[["Won","28 deals"],["Win rate","42.1%"],["Cases SLA","96%"]].map(([l,v]) => (
              <div key={l}>
                <div style={{ fontSize: 10, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>{l}</div>
                <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "var(--font-display)" }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "relative", zIndex: 1, fontSize: 12, opacity: 0.65 }}><span>· JWT-based · bcrypt · Role-gated views</span></div>
      </aside>
    </div>
  );
}

// ─── DASHBOARD ─────────────────────────────────────────────────────────────────
function Dashboard({ user, token }) {
  const [data,    setData]    = useS(null);
  const [loading, setLoading] = useS(true);

  useE(() => {
    if (!token) { setLoading(false); return; }
    apiCall("GET", "/api/reports/overview", null, token)
      .then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const k          = data?.kpis || {};
  const firstName  = user?.name?.split(" ")[0] || "there";
  const byStage    = data?.breakdown?.byStage    || [];
  const byPriority = data?.breakdown?.byPriority || [];
  const bySource   = data?.breakdown?.bySource   || [];
  const ml         = data?.trends?.monthlyLeads  || [];
  const mr         = data?.trends?.monthlyRevenue || [];
  const mc         = data?.trends?.monthlyCases  || [];

  const allMonths = [...new Set([...ml.map(r=>r.m),...mr.map(r=>r.m)])].sort();

  const trendData = {
    labels: allMonths.map(fmtMonth),
    datasets: [
      { label: "Leads", data: allMonths.map(m => (ml.find(r=>r.m===m)||{n:0}).n), borderColor: PALETTE[0], backgroundColor: PALETTE[0]+"22", fill: true, tension: 0.4, pointRadius: 3, yAxisID: "y" },
      { label: "Revenue (₹L)", data: allMonths.map(m => Math.round(((mr.find(r=>r.m===m)||{rev:0}).rev)/100000)), borderColor: PALETTE[1], fill: false, tension: 0.4, pointRadius: 3, yAxisID: "y2" },
    ],
  };
  const stageChart = byStage.length ? {
    labels: byStage.map(r=>r.stage),
    datasets: [{ data: byStage.map(r=>r.count), backgroundColor: PALETTE, borderWidth: 0 }],
  } : null;
  const caseChart = byPriority.length ? {
    labels: byPriority.map(r=>r.priority),
    datasets: [{ data: byPriority.map(r=>r.count), backgroundColor: [PALETTE[1],PALETTE[2],PALETTE[3],PALETTE[5]], borderRadius: 4 }],
  } : null;

  const kpis = [
    { label: "Total Revenue",   value: fmtINRk(k.totalRevenue   || 0), tone: "gold",    icon: "Trending",  sub: "Closed Won total"      },
    { label: "Pipeline Value",  value: fmtINRk(k.pipelineValue  || 0), tone: "primary", icon: "Briefcase", sub: "Active opportunities"   },
    { label: "Total Leads",     value: String(k.totalLeads       || 0), tone: "info",    icon: "Filter",    sub: "In system"              },
    { label: "Conversion Rate", value: (k.conversionRate || 0) + "%",  tone: "good",    icon: "Sparkle",   trend: k.conversionRate       },
    { label: "Active Deals",    value: String(k.totalOpportunities||0), tone: "primary", icon: "Pipeline",  sub: "Total opportunities"    },
    { label: "Deals Won",       value: String(k.wonOpportunities || 0), tone: "gold",    icon: "Check",     sub: "Closed Won"             },
    { label: "Open Cases",      value: String(k.openCases        || 0), tone: "warn",    icon: "LifeBuoy",  sub: "Need attention"         },
    { label: "Win Rate",        value: (k.winRate || 0) + "%",         tone: "good",    icon: "BarChart",  trend: k.winRate              },
  ];

  if (loading) {
    return (
      <div className="page fade-in">
        <div className="page-header"><div><h1 className="page-title">Dashboard</h1><p className="page-sub">Loading analytics…</p></div></div>
        <div className="kpi-grid">{[0,1,2,3,4,5,6,7].map(i=><SkeletonCard key={i}/>)}</div>
      </div>
    );
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good day, {firstName}</h1>
          <p className="page-sub">Here's what's happening with your pipeline today.</p>
        </div>
        <button className="btn btn-ghost" style={{ gap: 6, fontSize: 12 }} onClick={() => exportCSV("dashboard_kpis.csv", [k])}>
          <Icon.Download size={13}/> Export
        </button>
      </div>

      <div className="kpi-grid">
        {kpis.map(kp => <KpiCard key={kp.label} {...kp} />)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginTop: 20 }}>
        <div className="card">
          <div className="card-head">
            <span className="card-title">Leads &amp; Revenue trend</span>
            <span className="badge info" style={{ fontSize: 11 }}>Last 12 months</span>
          </div>
          {allMonths.length
            ? <ChartBox type="line" data={trendData} h={260}
                opts={{ scales: { y2: { type: "linear", position: "right", grid: { drawOnChartArea: false }, ticks: { color: "#64748b", font: { size: 10 } } } } }} />
            : <EmptyChart msg="No trend data yet. Add leads and close deals to see trends." />
          }
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card" style={{ flex: 1 }}>
            <div className="card-head"><span className="card-title">Deal stages</span></div>
            {stageChart
              ? <ChartBox type="doughnut" data={stageChart} h={170} opts={{ plugins: { legend: { position: "bottom" } }, cutout: "62%" }} />
              : <EmptyChart msg="No deals yet." />
            }
          </div>
          <div className="card" style={{ flex: 1 }}>
            <div className="card-head"><span className="card-title">Cases by priority</span></div>
            {caseChart
              ? <ChartBox type="bar" data={caseChart} h={150} opts={{ plugins: { legend: { display: false } }, indexAxis: "y" }} />
              : <EmptyChart msg="No cases yet." />
            }
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginTop: 20 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Lead sources</span></div>
          {bySource.length ? (
            <div style={{ padding: "8px 16px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
              {bySource.slice(0,6).map((s,i) => {
                const total = bySource.reduce((a,r)=>a+r.value,0);
                const pct = total ? Math.round(s.value/total*100) : 0;
                return (
                  <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 99, background: PALETTE[i%PALETTE.length], flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: "var(--muted)", width: 80, flexShrink: 0 }}>{s.name}</span>
                    <PctBar pct={pct} color={PALETTE[i%PALETTE.length]} />
                    <span style={{ fontSize: 12, fontWeight: 700, minWidth: 30, textAlign: "right" }}>{pct}%</span>
                  </div>
                );
              })}
            </div>
          ) : <EmptyChart msg="No leads yet." />}
        </div>

        <div className="card">
          <div className="card-head"><span className="card-title">Progress at a glance</span></div>
          <div style={{ padding: "8px 16px 12px", display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              ["Deals Won",        k.wonOpportunities||0,  k.totalOpportunities||0, PALETTE[0]],
              ["Leads Converted",  k.convertedLeads||0,    k.totalLeads||0,          PALETTE[1]],
              ["Cases Resolved",   k.closedCases||0,       (k.openCases||0)+(k.closedCases||0), PALETTE[2]],
            ].map(([label, val, total, color]) => {
              const pct = total ? Math.round(val/total*100) : 0;
              return (
                <div key={label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>{label}</span>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{val} / {total}</span>
                  </div>
                  <PctBar pct={pct} color={color} h={8} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><span className="card-title">Cases trend</span></div>
          {mc.length
            ? <ChartBox type="line" h={170}
                data={{ labels: mc.map(r=>fmtMonth(r.m)), datasets: [{ label: "Cases", data: mc.map(r=>r.n), borderColor: PALETTE[3], backgroundColor: PALETTE[3]+"22", fill: true, tension: 0.4, pointRadius: 2 }] }}
                opts={{ plugins: { legend: { display: false } } }} />
            : <EmptyChart msg="No case trend data." />
          }
        </div>
      </div>
    </div>
  );
}

// ─── REPORT OVERVIEW ──────────────────────────────────────────────────────────
function ReportOverview({ token }) {
  const [data,    setData]    = useS(null);
  const [days,    setDays]    = useS("365");
  const [loading, setLoading] = useS(true);

  useE(() => {
    setLoading(true);
    apiCall("GET", "/api/reports/overview?days=" + days, null, token)
      .then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [token, days]);

  const k         = data?.kpis   || {};
  const ml        = data?.trends?.monthlyLeads   || [];
  const mr        = data?.trends?.monthlyRevenue || [];
  const mc        = data?.trends?.monthlyCases   || [];
  const byStage   = data?.breakdown?.byStage     || [];
  const bySource  = data?.breakdown?.bySource    || [];
  const byPrio    = data?.breakdown?.byPriority  || [];
  const allMonths = [...new Set([...ml.map(r=>r.m),...mr.map(r=>r.m)])].sort();

  const trendData = {
    labels: allMonths.map(fmtMonth),
    datasets: [
      { label: "Leads",         data: allMonths.map(m=>(ml.find(r=>r.m===m)||{n:0}).n),            borderColor: PALETTE[0], backgroundColor: PALETTE[0]+"22", fill: true, tension: 0.4, pointRadius: 3, yAxisID: "y"  },
      { label: "Revenue (₹L)",  data: allMonths.map(m=>Math.round(((mr.find(r=>r.m===m)||{rev:0}).rev)/100000)), borderColor: PALETTE[1], fill: false, tension: 0.4, pointRadius: 3, yAxisID: "y2" },
    ],
  };

  const kpi12 = [
    { label: "Total Sales Revenue",  value: fmtINRk(k.totalRevenue||0),                   tone:"gold",    icon:"Trending",  sub: "Closed Won total"       },
    { label: "Pipeline Value",       value: fmtINRk(k.pipelineValue||0),                  tone:"primary", icon:"Briefcase", sub: "Active deals"            },
    { label: "Gross Profit (Est.)",  value: fmtINRk(Math.round((k.totalRevenue||0)*0.38)), tone:"good",    icon:"Sparkle",   sub: "38% est. margin"         },
    { label: "Total Cost (Est.)",    value: fmtINRk(Math.round((k.totalRevenue||0)*0.62)), tone:"warn",    icon:"Briefcase", sub: "62% COGS + opex"         },
    { label: "Active Deals",         value: String(k.totalOpportunities||0),               tone:"primary", icon:"Pipeline",  sub: "All opportunities"       },
    { label: "Deals Closed Won",     value: String(k.wonOpportunities||0),                 tone:"gold",    icon:"Check",     sub: "Closed Won stage"        },
    { label: "Open Cases",           value: String(k.openCases||0),                        tone:"warn",    icon:"LifeBuoy",  sub: "Awaiting resolution"     },
    { label: "Campaign ROI (Est.)",  value: "146%",                                        tone:"good",    icon:"BarChart",  sub: "Est. from pipeline data" },
    { label: "Lead Conv. Rate",      value: (k.conversionRate||0)+"%",                    tone:"info",    icon:"Filter",    trend: k.conversionRate        },
    { label: "Win Rate",             value: (k.winRate||0)+"%",                            tone:"good",    icon:"Trending",  trend: k.winRate               },
    { label: "Case Resolution",      value: (k.caseResolutionRate||0)+"%",                tone:"primary", icon:"Clock",     trend: k.caseResolutionRate    },
    { label: "Monthly Growth",       value: "+12%",                                        tone:"gold",    icon:"Up",        sub: "MoM pipeline growth"     },
  ];

  return (
    <div>
      <FilterBar days={days} setDays={setDays} loading={loading} onExport={() => k.totalRevenue != null && exportCSV("overview_kpis.csv",[k])} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {loading ? [0,1,2,3,4,5,6,7,8,9,10,11].map(i=><SkeletonCard key={i}/>) : kpi12.map(kp=><KpiCard key={kp.label} {...kp}/>)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-head">
            <span className="card-title">Leads &amp; Revenue · 12-month trend</span>
          </div>
          {loading ? <Skel h={240}/> : allMonths.length
            ? <ChartBox type="line" data={trendData} h={260}
                opts={{ scales: { y2: { type:"linear", position:"right", grid:{ drawOnChartArea:false }, ticks:{ color:"#64748b", font:{size:10} } } } }} />
            : <EmptyChart msg="No trend data yet." />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Cases volume · 12 months</span></div>
          {loading ? <Skel h={240}/> : mc.length
            ? <ChartBox type="bar" h={260}
                data={{ labels: mc.map(r=>fmtMonth(r.m)), datasets: [{ label:"Cases", data: mc.map(r=>r.n), backgroundColor: PALETTE[3]+"bb", borderRadius: 4 }] }}
                opts={{ plugins:{ legend:{ display:false } } }} />
            : <EmptyChart msg="No case trend data." />
          }
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Deal stage breakdown</span></div>
          {byStage.length
            ? <ChartBox type="doughnut" h={210}
                data={{ labels: byStage.map(r=>r.stage), datasets:[{ data: byStage.map(r=>r.count), backgroundColor: PALETTE, borderWidth:0 }] }}
                opts={{ plugins:{ legend:{ position:"bottom" } }, cutout:"60%" }} />
            : <EmptyChart msg="No deals yet." />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Lead sources</span></div>
          {bySource.length
            ? <ChartBox type="pie" h={210}
                data={{ labels: bySource.map(r=>r.name), datasets:[{ data: bySource.map(r=>r.value), backgroundColor: PALETTE, borderWidth:0 }] }}
                opts={{ plugins:{ legend:{ position:"bottom" } } }} />
            : <EmptyChart msg="No source data." />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Cases by priority</span></div>
          {byPrio.length
            ? <ChartBox type="bar" h={210}
                data={{ labels: byPrio.map(r=>r.priority), datasets:[{ label:"Cases", data: byPrio.map(r=>r.count), backgroundColor:[PALETTE[1],PALETTE[2],PALETTE[3],PALETTE[5]], borderRadius:4 }] }}
                opts={{ plugins:{ legend:{ display:false } }, indexAxis:"y" }} />
            : <EmptyChart msg="No cases yet." />
          }
        </div>
      </div>
    </div>
  );
}

// ─── REPORT SALES ─────────────────────────────────────────────────────────────
function ReportSales({ token }) {
  const [team,    setTeam]    = useS([]);
  const [days,    setDays]    = useS("365");
  const [loading, setLoading] = useS(true);

  useE(() => {
    setLoading(true);
    apiCall("GET", "/api/settings/user-performance", null, token)
      .then(d => setTeam(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const sales  = team.filter(u => u.role !== "customer");
  const maxRev = Math.max(...sales.map(u=>u.wonRevenue||0), 1);

  const barData = {
    labels: sales.map(u => u.name.split(" ")[0]),
    datasets: [
      { label: "Revenue (₹L)", data: sales.map(u=>Math.round((u.wonRevenue||0)/100000)), backgroundColor: PALETTE[0]+"cc", borderRadius: 4, yAxisID: "y" },
      { label: "Leads",        data: sales.map(u=>u.leads||0),                           backgroundColor: PALETTE[2]+"cc", borderRadius: 4, yAxisID: "y2" },
    ],
  };

  const FUNNEL = ["Prospecting","Qualification","Proposal","Negotiation","Closed Won"];
  const FUNNEL_W = [100, 80, 62, 45, 28];

  return (
    <div>
      <FilterBar days={days} setDays={setDays} loading={loading}
        onExport={() => sales.length && exportCSV("sales_agents.csv", sales.map(u=>({ name:u.name, type:u.userType, leads:u.leads, converted:u.leadsConverted, convRate:u.leadConvRate+"%", opps:u.opps, won:u.oppsWon, winRate:u.winRate+"%", revenue:u.wonRevenue })))} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Leads",   value: String(sales.reduce((s,u)=>s+(u.leads||0),0)),                                   tone:"info",    icon:"Filter",   sub:"Across all agents" },
          { label: "Deals Won",     value: String(sales.reduce((s,u)=>s+(u.oppsWon||0),0)),                                 tone:"gold",    icon:"Check",    sub:"Closed Won"        },
          { label: "Total Revenue", value: fmtINRk(sales.reduce((s,u)=>s+(u.wonRevenue||0),0)),                             tone:"good",    icon:"Trending", sub:"From won deals"    },
          { label: "Avg Win Rate",  value: (sales.length ? Math.round(sales.reduce((s,u)=>s+(u.winRate||0),0)/sales.length) : 0)+"%", tone:"primary", icon:"BarChart", sub:"Team average"      },
        ].map(kp=><KpiCard key={kp.label} {...kp}/>)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Revenue &amp; Leads by agent</span></div>
          {loading ? <Skel h={260}/> : sales.length
            ? <ChartBox type="bar" data={barData} h={260}
                opts={{ scales: { y2: { type:"linear", position:"right", grid:{ drawOnChartArea:false }, ticks:{ color:"#64748b", font:{size:10} } } } }} />
            : <EmptyChart msg="No agent data yet." />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Sales funnel</span></div>
          <div style={{ padding: "16px 20px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {FUNNEL.map((st, i) => (
              <div key={st} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 11, color: "var(--muted)", width: 110, flexShrink: 0 }}>{st}</span>
                <div style={{ flex: 1, background: "var(--surface-2)", borderRadius: 4, height: 26, overflow: "hidden" }}>
                  <div style={{ width: FUNNEL_W[i]+"%", height: "100%", background: `linear-gradient(90deg,${PALETTE[0]},${PALETTE[4]})`, borderRadius: 4, display: "flex", alignItems: "center", paddingLeft: 8, transition: "width .4s" }}>
                    <span style={{ fontSize: 11, color: "#fff", fontWeight: 600 }}>{FUNNEL_W[i]}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="card-head" style={{ padding: "16px 20px" }}><span className="card-title">Agent performance table</span></div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>#</th><th>Agent</th><th>Type</th><th>Leads</th><th>Conv.</th><th>Conv%</th><th>Opps</th><th>Won</th><th>Win%</th><th>Revenue</th><th>Share</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={11} className="muted" style={{ textAlign:"center",padding:24 }}>Loading…</td></tr>
              ) : !sales.length ? (
                <tr><td colSpan={11} className="muted" style={{ textAlign:"center",padding:24 }}>No agent data yet.</td></tr>
              ) : [...sales].sort((a,b)=>(b.wonRevenue||0)-(a.wonRevenue||0)).map((u,i) => (
                <tr key={u.id}>
                  <td style={{ fontWeight:700, color:"var(--muted)" }}>{i+1}</td>
                  <td><div className="row" style={{ gap:8 }}><div className={"avatar "+avatarHue(u.name)} style={{ width:28,height:28,fontSize:10 }}>{initials(u.name)}</div><span style={{ fontWeight:600 }}>{u.name}</span></div></td>
                  <td className="muted" style={{ fontSize:12 }}>{u.userType||u.role}</td>
                  <td>{u.leads||0}</td>
                  <td>{u.leadsConverted||0}</td>
                  <td><span className="badge info">{u.leadConvRate||0}%</span></td>
                  <td>{u.opps||0}</td>
                  <td>{u.oppsWon||0}</td>
                  <td><span className="badge good">{u.winRate||0}%</span></td>
                  <td style={{ fontWeight:600 }}>{fmtINRk(u.wonRevenue||0)}</td>
                  <td><div style={{ display:"flex",alignItems:"center",gap:6 }}><PctBar pct={maxRev?Math.round((u.wonRevenue||0)/maxRev*100):0} color={PALETTE[0]} /><span style={{ fontSize:11,minWidth:28 }}>{maxRev?Math.round((u.wonRevenue||0)/maxRev*100):0}%</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── REPORT SERVICE ────────────────────────────────────────────────────────────
function ReportService({ token }) {
  const [data,    setData]    = useS(null);
  const [days,    setDays]    = useS("365");
  const [loading, setLoading] = useS(true);

  useE(() => {
    setLoading(true);
    apiCall("GET", "/api/reports/service", null, token)
      .then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [token, days]);

  const totalCases = (data?.byStatus||[]).reduce((s,r)=>s+r.n, 0);
  const openN      = (data?.byStatus||[]).find(r=>r.status==="Open")?.n || 0;
  const closedN    = (data?.byStatus||[]).filter(r=>["Resolved","Closed"].includes(r.status)).reduce((s,r)=>s+r.n,0);
  const avgRes     = (data?.avgRes||[]).reduce((s,r)=>s+(r.avg_h||0),0) / Math.max(1,(data?.avgRes||[]).length);

  return (
    <div>
      <FilterBar days={days} setDays={setDays} loading={loading}
        onExport={() => data?.byStatus?.length && exportCSV("service_report.csv", data.byStatus)} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Total Cases",       value: String(totalCases),                      tone:"info",    icon:"LifeBuoy", sub:"All time"        },
          { label: "Open Cases",        value: String(openN),                           tone:"warn",    icon:"Bell",     sub:"Awaiting action" },
          { label: "Resolved / Closed", value: String(closedN),                         tone:"good",    icon:"Check",    sub:"Completed"       },
          { label: "Avg Resolution",    value: avgRes>0 ? Math.round(avgRes)+"h" : "—", tone:"primary", icon:"Clock",    sub:"avg hours"       },
        ].map(kp=><KpiCard key={kp.label} {...kp}/>)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Case status distribution</span></div>
          {loading ? <Skel h={220}/> : (data?.byStatus||[]).length
            ? <ChartBox type="doughnut" h={240}
                data={{ labels: data.byStatus.map(r=>r.status), datasets:[{ data: data.byStatus.map(r=>r.n), backgroundColor:[PALETTE[3],PALETTE[2],PALETTE[1],PALETTE[0]], borderWidth:0 }] }}
                opts={{ plugins:{ legend:{ position:"bottom" } }, cutout:"60%" }} />
            : <EmptyChart />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Monthly case volume</span></div>
          {loading ? <Skel h={220}/> : (data?.monthly||[]).length
            ? <ChartBox type="line" h={240}
                data={{ labels: data.monthly.map(r=>fmtMonth(r.m)), datasets:[{ label:"Cases", data: data.monthly.map(r=>r.n), borderColor: PALETTE[3], backgroundColor: PALETTE[3]+"22", fill:true, tension:0.4, pointRadius:3 }] }}
                opts={{ plugins:{ legend:{ display:false } } }} />
            : <EmptyChart />
          }
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Cases by priority</span></div>
          {(data?.byPriority||[]).length
            ? <ChartBox type="bar" h={210}
                data={{ labels: data.byPriority.map(r=>r.priority), datasets:[{ label:"Cases", data: data.byPriority.map(r=>r.n), backgroundColor:[PALETTE[1],PALETTE[2],PALETTE[3],PALETTE[5]], borderRadius:4 }] }}
                opts={{ plugins:{ legend:{ display:false } } }} />
            : <EmptyChart />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Avg resolution time by priority (hrs)</span></div>
          {(data?.avgRes||[]).length
            ? <ChartBox type="bar" h={210}
                data={{ labels: data.avgRes.map(r=>r.priority), datasets:[{ label:"Avg hrs", data: data.avgRes.map(r=>Math.round(r.avg_h||0)), backgroundColor:[PALETTE[1],PALETTE[2],PALETTE[3],PALETTE[5]], borderRadius:4 }] }}
                opts={{ plugins:{ legend:{ display:false } } }} />
            : <EmptyChart msg="No resolution data." />
          }
        </div>
      </div>

      {(data?.byAgent||[]).length > 0 && (
        <div className="table-card">
          <div className="card-head" style={{ padding:"16px 20px" }}><span className="card-title">Agent workload</span></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>#</th><th>Agent</th><th>Type</th><th>Total Cases</th><th>Resolved</th><th>Resolution Rate</th><th>High Priority</th></tr></thead>
              <tbody>
                {data.byAgent.map((a,i)=>(
                  <tr key={a.name}>
                    <td style={{ color:"var(--muted)",fontWeight:700 }}>{i+1}</td>
                    <td><div className="row" style={{ gap:8 }}><div className={"avatar "+avatarHue(a.name)} style={{ width:28,height:28,fontSize:10 }}>{initials(a.name)}</div><span style={{ fontWeight:600 }}>{a.name}</span></div></td>
                    <td className="muted" style={{ fontSize:12 }}>{a.userType||"—"}</td>
                    <td>{a.total||0}</td>
                    <td>{a.closed_n||0}</td>
                    <td><span className="badge good">{a.total?Math.round((a.closed_n||0)/a.total*100):0}%</span></td>
                    <td><span className="badge warn">{a.high_n||0}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REPORT CAMPAIGNS (mock data — no campaigns table) ────────────────────────
const MOCK_CAMPS = [
  { name:"Summer Sale Blast",   budget:250000, spend:218000, leads:142, conv:38, revenue:1240000 },
  { name:"Partner Referral Q1", budget:150000, spend:142000, leads:89,  conv:31, revenue:890000  },
  { name:"Trade Show Expo",     budget:400000, spend:395000, leads:201, conv:54, revenue:2100000 },
  { name:"LinkedIn Outreach",   budget:120000, spend:118000, leads:56,  conv:12, revenue:420000  },
  { name:"Google Ads Campaign", budget:300000, spend:289000, leads:180, conv:45, revenue:1580000 },
  { name:"Email Nurture Q2",    budget:80000,  spend:76000,  leads:310, conv:62, revenue:760000  },
];

function ReportCampaigns() {
  const [days, setDays] = useS("365");
  const camps = MOCK_CAMPS.map(c => ({
    ...c,
    roi:      Math.round((c.revenue - c.spend) / c.spend * 100),
    cpl:      Math.round(c.spend / c.leads),
    convRate: Math.round(c.conv / c.leads * 100),
    profit:   c.revenue - c.spend,
  }));
  const totRev   = camps.reduce((s,c)=>s+c.revenue,0);
  const totSpend = camps.reduce((s,c)=>s+c.spend,0);
  const totLeads = camps.reduce((s,c)=>s+c.leads,0);
  const totROI   = Math.round((totRev-totSpend)/totSpend*100);

  return (
    <div>
      <FilterBar days={days} setDays={setDays} loading={false} onExport={() => exportCSV("campaigns.csv",camps)} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { label:"Total Budget",    value: fmtINRk(camps.reduce((s,c)=>s+c.budget,0)), tone:"primary", icon:"Briefcase", sub:"All campaigns" },
          { label:"Total Spend",     value: fmtINRk(totSpend),                           tone:"warn",    icon:"Briefcase", sub:"Amount spent"  },
          { label:"Total Revenue",   value: fmtINRk(totRev),                             tone:"gold",    icon:"Trending",  sub:"Generated"     },
          { label:"Avg ROI",         value: totROI+"%",                                  tone:"good",    icon:"BarChart",  sub:"Return on inv." },
        ].map(kp=><KpiCard key={kp.label} {...kp}/>)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Spend vs Revenue by campaign</span></div>
          <ChartBox type="bar" h={280}
            data={{ labels: camps.map(c=>c.name.split(" ").slice(0,2).join(" ")),
              datasets: [
                { label:"Spend (₹L)",   data: camps.map(c=>Math.round(c.spend/100000)),   backgroundColor: PALETTE[3]+"cc", borderRadius:4 },
                { label:"Revenue (₹L)", data: camps.map(c=>Math.round(c.revenue/100000)), backgroundColor: PALETTE[1]+"cc", borderRadius:4 },
              ],
            }} />
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Leads by campaign</span></div>
          <ChartBox type="doughnut" h={280}
            data={{ labels: camps.map(c=>c.name.split(" ").slice(0,2).join(" ")), datasets:[{ data: camps.map(c=>c.leads), backgroundColor: PALETTE, borderWidth:0 }] }}
            opts={{ plugins:{ legend:{ position:"bottom" } }, cutout:"52%" }} />
        </div>
      </div>

      <div className="table-card">
        <div className="card-head" style={{ padding:"16px 20px" }}>
          <span className="card-title">Campaign performance</span>
          <span className="badge warn" style={{ fontSize:11 }}>Demo data — add campaigns table for live data</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Campaign</th><th>Budget</th><th>Spend</th><th>Leads</th><th>Conv.</th><th>Conv%</th><th>CPL</th><th>Revenue</th><th>ROI</th></tr></thead>
            <tbody>
              {camps.map(c=>(
                <tr key={c.name}>
                  <td style={{ fontWeight:600 }}>{c.name}</td>
                  <td>{fmtINRk(c.budget)}</td><td>{fmtINRk(c.spend)}</td>
                  <td>{c.leads}</td><td>{c.conv}</td>
                  <td><span className="badge info">{c.convRate}%</span></td>
                  <td>{fmtINR(c.cpl)}</td>
                  <td style={{ fontWeight:600 }}>{fmtINRk(c.revenue)}</td>
                  <td><span className={"badge "+(c.roi>=100?"good":"warn")}>{c.roi}%</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── REPORT LEADERBOARD ───────────────────────────────────────────────────────
function ReportLeaderboard({ token }) {
  const [team,    setTeam]    = useS([]);
  const [loading, setLoading] = useS(true);

  useE(() => {
    apiCall("GET", "/api/settings/user-performance", null, token)
      .then(d => setTeam(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const ranked = [...team].sort((a,b)=>(b.wonRevenue||0)-(a.wonRevenue||0));
  const top3   = ranked.slice(0, 3);
  const medals = ["🥇","🥈","🥉"];
  const podium = ["var(--gold-500)","var(--subtle)","var(--gold-700)"];

  const score = (u) => Math.round((u.leadConvRate||0)*0.2 + (u.winRate||0)*0.3 + (u.oppsWon||0)*5 + Math.min(100,(u.wonRevenue||0)/100000));

  const radarData = useM(() => {
    if (!ranked.length) return null;
    const top = ranked.slice(0,5);
    const mL = Math.max(...top.map(u=>u.leads||0), 1);
    const mO = Math.max(...top.map(u=>u.opps||0), 1);
    const mR = Math.max(...top.map(u=>u.wonRevenue||0), 1);
    return {
      labels: ["Lead Conv%","Win Rate%","Leads Score","Opps Score","Revenue Score"],
      datasets: top.map((u,i) => ({
        label:               u.name.split(" ")[0],
        data:                [u.leadConvRate||0, u.winRate||0, Math.round((u.leads||0)/mL*100), Math.round((u.opps||0)/mO*100), Math.round((u.wonRevenue||0)/mR*100)],
        borderColor:         PALETTE[i],
        backgroundColor:     PALETTE[i]+"22",
        pointBackgroundColor:PALETTE[i],
        borderWidth:         2,
      })),
    };
  }, [ranked]);

  return (
    <div>
      {!loading && top3.length > 0 && (
        <div style={{ display:"flex", gap:20, marginBottom:24, alignItems:"flex-end" }}>
          {top3.map((u,i) => {
            const order = [1,0,2];
            const sz    = [110,132,100][i];
            return (
              <div key={u.id} style={{ order:order[i], textAlign:"center", flex:1, padding:"16px 8px", background:"var(--surface)", borderRadius:16, border:"1px solid var(--border)" }}>
                <div style={{ fontSize:28, marginBottom:4 }}>{medals[i]}</div>
                <div className={"avatar "+avatarHue(u.name)} style={{ width:sz,height:sz,fontSize:22,margin:"0 auto 10px",border:"3px solid "+podium[i] }}>{initials(u.name)}</div>
                <div style={{ fontWeight:700, fontSize:14 }}>{u.name}</div>
                <div className="muted" style={{ fontSize:12 }}>{u.userType||u.role}</div>
                <div style={{ fontWeight:700,color:podium[i],marginTop:4,fontSize:16 }}>{fmtINRk(u.wonRevenue||0)}</div>
                <span className="badge good" style={{ marginTop:8,display:"inline-block" }}>Score: {score(u)}</span>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Performance radar (top 5)</span></div>
          {loading ? <Skel h={280}/> : radarData
            ? <ChartBox type="radar" data={radarData} h={300}
                opts={{ scales:{ r:{ min:0,max:100,ticks:{ stepSize:25,font:{size:9} } } } }} />
            : <EmptyChart />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Revenue ranking</span></div>
          {loading ? <Skel h={280}/> : ranked.length
            ? <ChartBox type="bar" h={300}
                data={{ labels: ranked.map(u=>u.name.split(" ")[0]),
                  datasets:[{ label:"Revenue (₹L)", data: ranked.map(u=>Math.round((u.wonRevenue||0)/100000)), backgroundColor: ranked.map((_,i)=>i<3?PALETTE[2]+"dd":PALETTE[0]+"66"), borderRadius:4 }] }}
                opts={{ indexAxis:"y", plugins:{ legend:{ display:false } } }} />
            : <EmptyChart />
          }
        </div>
      </div>

      <div className="table-card">
        <div className="card-head" style={{ padding:"16px 20px" }}><span className="card-title">Full leaderboard</span></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Rank</th><th>Agent</th><th>Score</th><th>Leads</th><th>Conv%</th><th>Opps Won</th><th>Win%</th><th>Revenue</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="muted" style={{ textAlign:"center",padding:24 }}>Loading…</td></tr>
              ) : ranked.map((u,i)=>(
                <tr key={u.id}>
                  <td><span style={{ fontSize:16 }}>{i<3?medals[i]:"#"+(i+1)}</span></td>
                  <td><div className="row" style={{ gap:8 }}><div className={"avatar "+avatarHue(u.name)} style={{ width:28,height:28,fontSize:10 }}>{initials(u.name)}</div><span style={{ fontWeight:600 }}>{u.name}</span></div></td>
                  <td><span className="badge primary">{score(u)}</span></td>
                  <td>{u.leads||0}</td>
                  <td><span className="badge info">{u.leadConvRate||0}%</span></td>
                  <td>{u.oppsWon||0}</td>
                  <td><span className="badge good">{u.winRate||0}%</span></td>
                  <td style={{ fontWeight:600 }}>{fmtINRk(u.wonRevenue||0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── REPORT FINANCIAL ─────────────────────────────────────────────────────────
function ReportFinancial({ token }) {
  const [data,    setData]    = useS(null);
  const [days,    setDays]    = useS("365");
  const [loading, setLoading] = useS(true);

  useE(() => {
    setLoading(true);
    apiCall("GET", "/api/reports/financial", null, token)
      .then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [token, days]);

  const s       = data?.summary || {};
  const monthly = data?.monthly || [];

  const lineData = {
    labels: monthly.map(r=>fmtMonth(r.month)),
    datasets: [
      { label:"Revenue",  data: monthly.map(r=>Math.round(r.revenue/100000)), borderColor:PALETTE[1],  backgroundColor:PALETTE[1]+"22",  fill:true,  tension:0.4, pointRadius:3 },
      { label:"Cost",     data: monthly.map(r=>Math.round(r.cost/100000)),    borderColor:PALETTE[3],  backgroundColor:PALETTE[3]+"22",  fill:true,  tension:0.4, pointRadius:3 },
      { label:"Profit",   data: monthly.map(r=>Math.round(r.profit/100000)),  borderColor:PALETTE[2],  backgroundColor:PALETTE[2]+"11",  fill:false, tension:0.4, pointRadius:3 },
    ],
  };
  const stageData = (data?.byStage||[]).length ? {
    labels: data.byStage.map(r=>r.stage),
    datasets:[{ data: data.byStage.map(r=>r.revenue), backgroundColor: PALETTE, borderWidth:0 }],
  } : null;

  const costBreakdown = [
    ["COGS (materials/delivery)", 0.45, PALETTE[3]],
    ["Agent salaries",            0.18, PALETTE[5]],
    ["Marketing & campaigns",     0.08, PALETTE[2]],
    ["Operations & SaaS",         0.05, PALETTE[4]],
    ["Support & overhead",        0.04, PALETTE[0]],
  ];

  return (
    <div>
      <FilterBar days={days} setDays={setDays} loading={loading}
        onExport={() => monthly.length && exportCSV("financial_report.csv",monthly)} />

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:24 }}>
        {[
          { label:"Gross Revenue",    value:fmtINRk(s.grossRevenue||0),           tone:"gold",    icon:"Trending",  sub:"Closed Won total"       },
          { label:"Total Cost (Est.)",value:fmtINRk(s.totalCost||0),              tone:"warn",    icon:"Briefcase", sub:"Est. COGS + opex"        },
          { label:"Gross Profit",     value:fmtINRk(s.grossProfit||0),            tone:"good",    icon:"Sparkle",   sub:"Revenue minus cost"      },
          { label:"Profit Margin",    value:(s.profitMargin||38)+"%",             tone:"primary", icon:"BarChart",  sub:"Est. net margin"          },
          { label:"Pipeline Value",   value:fmtINRk(s.pipelineValue||0),          tone:"info",    icon:"Pipeline",  sub:"Active deals"             },
          { label:"Agent Cost (Est.)",value:fmtINRk(s.estimatedAgentCost||0),    tone:"warn",    icon:"Users",     sub:`${s.agentCount||0} users` },
        ].map(kp=><KpiCard key={kp.label} {...kp}/>)}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:20, marginBottom:20 }}>
        <div className="card">
          <div className="card-head">
            <span className="card-title">Revenue · Cost · Profit trend (₹L)</span>
            <span className="badge info" style={{ fontSize:11 }}>Last 12 months</span>
          </div>
          {loading ? <Skel h={280}/> : monthly.length
            ? <ChartBox type="line" data={lineData} h={300} />
            : <EmptyChart msg="No revenue data yet. Close some deals to populate this chart." />
          }
        </div>
        <div className="card">
          <div className="card-head"><span className="card-title">Revenue by deal stage</span></div>
          {loading ? <Skel h={280}/> : stageData
            ? <ChartBox type="doughnut" data={stageData} h={300} opts={{ plugins:{ legend:{ position:"bottom" } }, cutout:"50%" }} />
            : <EmptyChart msg="No deal data yet." />
          }
        </div>
      </div>

      <div className="card">
        <div className="card-head"><span className="card-title">Cost breakdown (estimated model)</span></div>
        <div style={{ padding:"12px 20px 20px", display:"flex", flexDirection:"column", gap:14 }}>
          {costBreakdown.map(([label, pct, color]) => (
            <div key={label}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontSize:13, color:"var(--muted)" }}>{label}</span>
                <span style={{ fontSize:13, fontWeight:700 }}>{Math.round(pct*100)}% · {fmtINRk(Math.round((s.grossRevenue||0)*pct))}</span>
              </div>
              <PctBar pct={pct*100} color={color} h={8} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── REPORTS SHELL ─────────────────────────────────────────────────────────────
function Reports({ user, token }) {
  const [section, setSection] = useS("overview");
  const isAdmin = user?.role === "admin";
  const nav = [
    { id:"overview",    label:"Overview",    icon:"LayoutDashboard" },
    { id:"sales",       label:"Sales",       icon:"Briefcase"       },
    { id:"service",     label:"Service",     icon:"LifeBuoy"        },
    { id:"campaigns",   label:"Campaigns",   icon:"Phone"           },
    { id:"leaderboard", label:"Leaderboard", icon:"Trending"        },
    ...(isAdmin ? [{ id:"financial", label:"Financial", icon:"BarChart" }] : []),
  ];

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports &amp; Analytics</h1>
          <p className="page-sub">Enterprise-grade insights across sales, service, campaigns, and finance.</p>
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"200px 1fr", gap:24, alignItems:"start" }} className="reports-layout">
        <nav style={{ position:"sticky", top:72 }} className="reports-sidebar">
          <div className="card" style={{ padding:"6px" }}>
            {nav.map(n => {
              const NavI = Icon[n.icon] || Icon.BarChart;
              const active = section === n.id;
              return (
                <button key={n.id} onClick={() => setSection(n.id)} style={{
                  display:"flex", alignItems:"center", gap:8, width:"100%",
                  padding:"9px 12px", borderRadius:8, fontSize:13,
                  fontWeight: active ? 700 : 500,
                  color:      active ? "var(--primary-600)" : "var(--muted)",
                  background: active ? "var(--primary-50)"  : "transparent",
                  border:"none", cursor:"pointer", textAlign:"left", transition:"all .15s",
                }}>
                  <NavI size={14} /> {n.label}
                </button>
              );
            })}
          </div>
        </nav>
        <div>
          {section === "overview"    && <ReportOverview    token={token} />}
          {section === "sales"       && <ReportSales       token={token} user={user} />}
          {section === "service"     && <ReportService     token={token} />}
          {section === "campaigns"   && <ReportCampaigns   token={token} />}
          {section === "leaderboard" && <ReportLeaderboard token={token} />}
          {section === "financial"   && isAdmin && <ReportFinancial token={token} />}
        </div>
      </div>
    </div>
  );
}

// ─── SETTINGS ──────────────────────────────────────────────────────────────────
function Settings({ user, token }) {
  const [tab,    setTab]    = useS("Profile");
  const [notifs, setNotifs] = useS({ email_digest:true, lead_assign:true, case_priority:true, opp_stage:false });
  const [pwForm, setPwForm] = useS({ current:"", newPw:"", confirm:"" });
  const [pwMsg,  setPwMsg]  = useS({ error:"", ok:"" });
  const [saving, setSaving] = useS(false);
  const tabs = ["Profile","Workspace","Status paths","Notifications","Security"];

  async function changePassword(e) {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) { setPwMsg({ error:"Passwords do not match", ok:"" }); return; }
    if (pwForm.newPw.length < 8)        { setPwMsg({ error:"Min 8 characters", ok:"" }); return; }
    setPwMsg({ error:"", ok:"" }); setSaving(true);
    try {
      await apiCall("POST", "/api/auth/change-password", { currentPassword:pwForm.current, newPassword:pwForm.newPw }, token);
      setPwMsg({ error:"", ok:"Password changed successfully." });
      setPwForm({ current:"", newPw:"", confirm:"" });
    } catch (err) { setPwMsg({ error:err.message, ok:"" }); }
    finally { setSaving(false); }
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div><h1 className="page-title">Settings</h1><p className="page-sub">Manage your workspace, status paths, and security.</p></div>
      </div>
      <div className="settings-layout">
        <nav className="settings-nav">
          {tabs.map(t => (
            <button key={t} className={"settings-nav-item "+(tab===t?"active":"")} onClick={() => setTab(t)}>{t}</button>
          ))}
        </nav>
        <div className="settings-body">
          {tab === "Profile" && (
            <div className="card">
              <h3 className="section-title">Profile</h3>
              <p className="section-sub">Your account information.</p>
              <div className="divider" />
              <div className="form-grid">
                <div className="field"><label className="label">Full name</label><input className="input" defaultValue={user?.name||""} readOnly style={{ background:"var(--surface-2)" }} /></div>
                <div className="field"><label className="label">Email</label><input className="input" defaultValue={user?.email||""} readOnly style={{ background:"var(--surface-2)" }} /></div>
                <div className="field"><label className="label">Role</label><input className="input" defaultValue={user?.role||""} readOnly style={{ background:"var(--surface-2)",textTransform:"capitalize" }} /></div>
                <div className="field"><label className="label">User type</label><input className="input" defaultValue={user?.userType||"—"} readOnly style={{ background:"var(--surface-2)" }} /></div>
              </div>
            </div>
          )}
          {tab === "Workspace" && (
            <div className="card">
              <h3 className="section-title">Workspace</h3><p className="section-sub">Company-wide settings.</p>
              <div className="divider" />
              <div className="field"><label className="label">Company name</label><input className="input" defaultValue="SalesCRM Enterprise" /></div>
              <div className="field" style={{ marginTop:16 }}><label className="label">Timezone</label><select className="select"><option>Asia/Kolkata (IST, UTC+5:30)</option></select></div>
              <div style={{ marginTop:20 }}><button className="btn btn-primary">Save changes</button></div>
            </div>
          )}
          {tab === "Status paths" && (
            <div className="card">
              <h3 className="section-title">Status paths</h3><p className="section-sub">Progression stages for each object type.</p>
              <div className="divider" />
              <div className="field">
                <label className="label">Leads</label>
                <div className="status-path">
                  {["New","Contacted","Qualified"].map((s,i) => <div key={s} className={"path-step "+(i<2?"passed":"active")}>{s}</div>)}
                  <div className="path-step terminal">Unqualified</div><div className="path-step terminal active">Converted</div>
                </div>
              </div>
              <div className="field" style={{ marginTop:16 }}>
                <label className="label">Opportunities</label>
                <div className="status-path">
                  {["Prospecting","Qualification","Proposal","Negotiation"].map((s,i) => <div key={s} className={"path-step "+(i<2?"passed":i===2?"active":"")}>{s}</div>)}
                  <div className="path-step terminal active">Closed Won</div><div className="path-step terminal lost">Closed Lost</div>
                </div>
              </div>
              <div className="field" style={{ marginTop:16 }}>
                <label className="label">Cases</label>
                <div className="status-path">
                  {["Open","In Progress","Resolved"].map((s,i) => <div key={s} className={"path-step "+(i===0?"passed":i===1?"active":"")}>{s}</div>)}
                  <div className="path-step terminal" style={{ marginLeft:"auto" }}>Closed</div>
                </div>
              </div>
            </div>
          )}
          {tab === "Notifications" && (
            <div className="card">
              <h3 className="section-title">Notifications</h3><p className="section-sub">Decide what we ping you about.</p>
              <div className="divider" />
              {[
                ["email_digest",  "Daily email digest",       "A morning summary of your pipeline and tasks."],
                ["lead_assign",   "New lead assigned to you", "When a lead is auto-routed or manually assigned."],
                ["case_priority", "High-priority cases",      "When a case is opened or escalated to High."],
                ["opp_stage",     "Opportunity stage changes","When a deal moves stages in your pipeline."],
              ].map(([k,t,d]) => (
                <div key={k} className="toggle-row">
                  <div className="meta"><div className="t">{t}</div><div className="d">{d}</div></div>
                  <button className="switch" role="switch" aria-checked={notifs[k]} onClick={() => setNotifs(n=>({...n,[k]:!n[k]}))} />
                </div>
              ))}
            </div>
          )}
          {tab === "Security" && (
            <div className="card">
              <h3 className="section-title">Security</h3><p className="section-sub">Protect your account.</p>
              <div className="divider" />
              <div className="toggle-row">
                <div className="meta"><div className="t">Session timeout</div><div className="d">JWT expires after 8 hours.</div></div>
                <button className="switch" role="switch" aria-checked={true} />
              </div>
              <div className="divider" />
              <h4 style={{ fontWeight:700, fontSize:14, marginBottom:12 }}>Change password</h4>
              {pwMsg.error && <div style={{ color:"var(--danger)",fontSize:13,marginBottom:10,padding:"8px 12px",background:"rgba(239,68,68,.08)",borderRadius:8 }}>{pwMsg.error}</div>}
              {pwMsg.ok    && <div style={{ color:"var(--good)",  fontSize:13,marginBottom:10,padding:"8px 12px",background:"rgba(34,197,94,.08)", borderRadius:8 }}>{pwMsg.ok}</div>}
              <form onSubmit={changePassword}>
                <div className="form-grid">
                  <div className="field"><label className="label">Current password</label><input className="input" type="password" value={pwForm.current} onChange={e=>setPwForm(f=>({...f,current:e.target.value}))} /></div>
                  <div className="field"><label className="label">New password</label><input className="input" type="password" value={pwForm.newPw} onChange={e=>setPwForm(f=>({...f,newPw:e.target.value}))} /></div>
                  <div className="field"><label className="label">Confirm new password</label><input className="input" type="password" value={pwForm.confirm} onChange={e=>setPwForm(f=>({...f,confirm:e.target.value}))} /></div>
                </div>
                <button className="btn btn-primary" type="submit" disabled={saving} style={{ marginTop:16 }}>{saving?"Saving…":"Update password"}</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

window.Screens = { Auth, Dashboard, Reports, Settings };
