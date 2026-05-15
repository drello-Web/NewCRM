/* global React, Icon */
const { useState: useState3, useEffect: useEffect3, useMemo: useMemo3 } = React;

const fmt3$ = (n) => "$" + Number(n).toLocaleString("en-US");
const initials = (s) => s.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

// =============================================================
// DRAWER — reusable right-side record preview
// =============================================================
function Drawer({ open, onClose, title, subtitle, status, statusTone, actions, children }) {
  useEffect3(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  return (
    <div className={"drawer-root " + (open ? "drawer-open" : "")} aria-hidden={!open}>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header className="drawer-head">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="row" style={{ gap: "calc(var(--u) * 1.5)" }}>
              <h3 className="drawer-title">{title}</h3>
              {status && <span className={"badge " + (statusTone || "")}><span className="dot" />{status}</span>}
            </div>
            {subtitle && <div className="drawer-sub">{subtitle}</div>}
          </div>
          <div className="row" style={{ gap: 4 }}>
            {actions}
            <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
              <Icon.X size={16} />
            </button>
          </div>
        </header>
        <div className="drawer-body">{children}</div>
      </aside>
    </div>
  );
}

// Layout primitives for record content
function FieldGroup({ title, children, cols = 2 }) {
  return (
    <section className="field-group">
      {title && <h4 className="field-group-title">{title}</h4>}
      <div className="field-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {children}
      </div>
    </section>
  );
}
function Field({ label, value, mono, full }) {
  return (
    <div className="field-cell" style={{ gridColumn: full ? "1 / -1" : undefined }}>
      <div className="field-label">{label}</div>
      <div className={"field-value " + (mono ? "mono" : "")}>{value ?? <span className="muted">—</span>}</div>
    </div>
  );
}

// Mini progress bar
function Bar({ value, max = 100, tone = "accent" }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="mini-bar"><div className="mini-bar-fill" style={{ width: pct + "%", background: tone === "warn" ? "var(--warn)" : tone === "danger" ? "var(--danger)" : "linear-gradient(90deg, var(--accent-2), var(--accent))" }} /></div>
  );
}

// =============================================================
// CAMPAIGNS
// =============================================================
const CAMPAIGNS = [
  { id: 1, name: "Spring Renewal Push",      type: "Email",   status: "Active",    audience: 4820, sent: 4820, opens: 1862, clicks: 412, conv: 38, revenue: 86400, budget: 4000, owner: "Mei L.",    start: "Apr 28, 2026", end: "May 26, 2026", channel: "Marketing Cloud", tags: ["renewal","priority"] },
  { id: 2, name: "Q2 Webinar — Pipeline 101",type: "Webinar", status: "Scheduled", audience: 1200, sent: 0,    opens: 0,    clicks: 0,   conv: 0,  revenue: 0,     budget: 1800, owner: "Jordan K.", start: "May 22, 2026", end: "May 22, 2026", channel: "Zoom + Email",    tags: ["education"] },
  { id: 3, name: "Outbound — Mid-Market US", type: "Email",   status: "Active",    audience: 2640, sent: 2640, opens: 824,  clicks: 188, conv: 14, revenue: 28200, budget: 2500, owner: "Ana S.",    start: "May 04, 2026", end: "Jun 04, 2026", channel: "Outreach",        tags: ["outbound","US"] },
  { id: 4, name: "LinkedIn Awareness",       type: "Social",  status: "Active",    audience: 18000,sent: 14200,opens: 5400, clicks: 612, conv: 22, revenue: 41800, budget: 5000, owner: "Theo R.",   start: "Apr 15, 2026", end: "Jun 15, 2026", channel: "LinkedIn Ads",    tags: ["paid","brand"] },
  { id: 5, name: "Customer Newsletter — May",type: "Email",   status: "Completed", audience: 9200, sent: 9200, opens: 4140, clicks: 728, conv: 12, revenue: 14600, budget: 800,  owner: "Mei L.",    start: "May 01, 2026", end: "May 05, 2026", channel: "Marketing Cloud", tags: ["nurture"] },
  { id: 6, name: "Partner Co-marketing",     type: "Webinar", status: "Draft",     audience: 0,    sent: 0,    opens: 0,    clicks: 0,   conv: 0,  revenue: 0,     budget: 3500, owner: "Jordan K.", start: "Jun 12, 2026", end: "Jun 12, 2026", channel: "Zoom + Email",    tags: ["partner"] },
];

const CAMPAIGN_TONE = { Active: "good", Scheduled: "warn", Completed: "", Draft: "" };

function Campaigns() {
  const [sel, setSel] = useState3(null);
  const [filter, setFilter] = useState3("All");
  const filters = ["All", "Active", "Scheduled", "Completed", "Draft"];
  const list = CAMPAIGNS.filter((c) => filter === "All" || c.status === filter);
  const totalRev = CAMPAIGNS.reduce((a, b) => a + b.revenue, 0);
  const totalSent = CAMPAIGNS.reduce((a, b) => a + b.sent, 0);
  const active = sel && CAMPAIGNS.find((c) => c.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Campaigns</h1>
          <p className="page-sub">{CAMPAIGNS.filter(c => c.status === "Active").length} active · {fmt3$(totalRev)} attributed revenue this quarter.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Arrow size={14}/> Export</button>
          <button className="btn btn-primary"><Icon.Plus size={16}/> <span className="btn-label">New campaign</span></button>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiMini label="Sent"        value={totalSent.toLocaleString("en-US")} delta="+18% mo" up />
        <KpiMini label="Avg open rate" value="38.6%" delta="+2.1% mo" up />
        <KpiMini label="Conversions" value="86" delta="+12 wk" up />
        <KpiMini label="ROI"         value="4.8×" delta="+0.6× mo" up />
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "calc(var(--u) * 2) calc(var(--u) * 3)", borderBottom: "1px solid var(--hairline)", display: "flex", gap: "calc(var(--u) * 1.5)", alignItems: "center", flexWrap: "wrap" }}>
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={"chip " + (filter === f ? "chip-on" : "")}>{f}
              <span className="muted" style={{ marginLeft: 6, fontSize: 11 }}>
                {f === "All" ? CAMPAIGNS.length : CAMPAIGNS.filter(c => c.status === f).length}
              </span>
            </button>
          ))}
          <span className="spacer" />
          <button className="btn btn-ghost"><Icon.Filter size={14}/> Filter</button>
          <button className="btn btn-ghost"><Icon.Sort size={14}/> Sort</button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Campaign</th>
              <th className="hide-md">Type</th>
              <th>Status</th>
              <th className="hide-lg" style={{ textAlign: "right" }}>Sent</th>
              <th className="hide-md">Engagement</th>
              <th className="hide-lg" style={{ textAlign: "right" }}>Revenue</th>
              <th className="hide-md">Owner</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => {
              const openRate = c.sent ? (c.opens / c.sent) * 100 : 0;
              return (
                <tr key={c.id} onClick={() => setSel(c.id)} style={{ cursor: "pointer" }}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{c.name}</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>{c.channel}</div>
                  </td>
                  <td className="hide-md"><span className="badge"><span className="dot" />{c.type}</span></td>
                  <td><span className={"badge " + (CAMPAIGN_TONE[c.status] || "")}><span className="dot" />{c.status}</span></td>
                  <td className="hide-lg" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{c.sent.toLocaleString("en-US")}</td>
                  <td className="hide-md" style={{ minWidth: 140 }}>
                    <div className="row" style={{ gap: "calc(var(--u) * 1.5)" }}>
                      <div style={{ flex: 1, maxWidth: 120 }}><Bar value={openRate} /></div>
                      <span className="muted" style={{ fontSize: 11, fontVariantNumeric: "tabular-nums", minWidth: 40 }}>{openRate.toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="hide-lg" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{c.revenue ? fmt3$(c.revenue) : <span className="muted">—</span>}</td>
                  <td className="hide-md">
                    <div className="contact-cell">
                      <div className="avatar" style={{ width: 24, height: 24, fontSize: 10 }}>{initials(c.owner)}</div>
                      <span className="muted" style={{ fontSize: 12 }}>{c.owner}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        title={active?.name}
        subtitle={active && (active.type + " · " + active.channel)}
        status={active?.status}
        statusTone={active && CAMPAIGN_TONE[active.status]}
        actions={<><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary">Open</button></>}
      >
        {active && (
          <>
            <FieldGroup title="Performance" cols={4}>
              <Field label="Audience" value={active.audience.toLocaleString("en-US")} mono />
              <Field label="Sent" value={active.sent.toLocaleString("en-US")} mono />
              <Field label="Opens" value={active.opens.toLocaleString("en-US") + (active.sent ? ` · ${((active.opens/active.sent)*100).toFixed(0)}%` : "")} mono />
              <Field label="Clicks" value={active.clicks.toLocaleString("en-US") + (active.opens ? ` · ${((active.clicks/active.opens)*100).toFixed(0)}%` : "")} mono />
              <Field label="Conversions" value={active.conv} mono />
              <Field label="Revenue" value={active.revenue ? fmt3$(active.revenue) : "—"} mono />
              <Field label="Budget" value={fmt3$(active.budget)} mono />
              <Field label="ROI" value={active.budget && active.revenue ? (active.revenue / active.budget).toFixed(1) + "×" : "—"} mono />
            </FieldGroup>

            <FieldGroup title="Schedule">
              <Field label="Start date" value={active.start} />
              <Field label="End date" value={active.end} />
              <Field label="Owner" value={active.owner} />
              <Field label="Channel" value={active.channel} />
            </FieldGroup>

            <FieldGroup title="Tags" cols={1}>
              <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                {active.tags.map((t) => <span key={t} className="badge"><Icon.Tag size={10}/> {t}</span>)}
              </div>
            </FieldGroup>

            <FieldGroup title="Recent activity" cols={1}>
              <div className="activity">
                <ActivityRow good text={<><b>Sent</b> to {active.audience.toLocaleString("en-US")} contacts</>} meta="Today, 9:02 AM" icon="Mail" />
                <ActivityRow text={<><b>Owner</b> changed to {active.owner}</>} meta="Yesterday" icon="Edit" />
                <ActivityRow text={<><b>Draft</b> created from template</>} meta={active.start} icon="Plus" />
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// =============================================================
// OPPORTUNITIES
// =============================================================
const OPPS = [
  { id: 1, name: "Acme · Enterprise renewal",   account: "Acme Inc.",        amount: 124000, stage: "Negotiation", prob: 75, close: "Jun 14, 2026", owner: "Jordan K.", type: "Renewal",   source: "Inbound",  next: "Send revised SOW for legal review", products: ["Loop Pro · 80 seats", "Premium support"] },
  { id: 2, name: "Hooli · Multi-year expansion",account: "Hooli",            amount: 248000, stage: "Proposal",    prob: 60, close: "Jun 28, 2026", owner: "Mei L.",    type: "Expansion", source: "Referral", next: "Confirm pricing with finance", products: ["Loop Pro · 200 seats","API add-on"] },
  { id: 3, name: "Initech · New logo",          account: "Initech",          amount: 56000,  stage: "Won",         prob: 100,close: "May 12, 2026", owner: "Ana S.",    type: "New",       source: "Outbound", next: "Kick off onboarding", products: ["Loop Standard · 40 seats"] },
  { id: 4, name: "Northwind · Annual",          account: "Northwind Co.",    amount: 38000,  stage: "Discovery",   prob: 25, close: "Jul 09, 2026", owner: "Jordan K.", type: "New",       source: "Inbound",  next: "Scope discovery call", products: ["Loop Standard · 25 seats"] },
  { id: 5, name: "Globex · Expansion",          account: "Globex",           amount: 22000,  stage: "Qualified",   prob: 40, close: "Jun 30, 2026", owner: "Ana S.",    type: "Expansion", source: "Partner",  next: "Demo for procurement team", products: ["Reports add-on"] },
  { id: 6, name: "Stark Co. · Pilot",           account: "Stark Co.",        amount: 14000,  stage: "Discovery",   prob: 20, close: "Jul 22, 2026", owner: "Theo R.",   type: "New",       source: "Inbound",  next: "Identify decision-maker", products: ["Pilot · 10 seats"] },
  { id: 7, name: "Massive Dynamic · Renewal",   account: "Massive Dynamic",  amount: 92000,  stage: "Negotiation", prob: 80, close: "Jun 05, 2026", owner: "Mei L.",    type: "Renewal",   source: "Inbound",  next: "Close paperwork", products: ["Loop Pro · 60 seats"] },
  { id: 8, name: "Pied Piper · Year 1",         account: "Pied Piper",       amount: 22000,  stage: "Proposal",    prob: 55, close: "Jun 20, 2026", owner: "Jordan K.", type: "New",       source: "Outbound", next: "Send revised quote", products: ["Loop Standard · 18 seats"] },
];

const STAGE_TONE_OPP = { Discovery: "", Qualified: "", Proposal: "warn", Negotiation: "", Won: "good", Lost: "danger" };

function Opportunities() {
  const [sel, setSel] = useState3(null);
  const [stageFilter, setStageFilter] = useState3("All");
  const stages = ["All", "Discovery", "Qualified", "Proposal", "Negotiation", "Won"];
  const list = OPPS.filter((o) => stageFilter === "All" || o.stage === stageFilter);
  const totalPipeline = OPPS.filter((o) => o.stage !== "Won").reduce((a, b) => a + b.amount, 0);
  const weighted = OPPS.filter((o) => o.stage !== "Won").reduce((a, b) => a + b.amount * (b.prob / 100), 0);
  const active = sel && OPPS.find((o) => o.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Opportunities</h1>
          <p className="page-sub">{OPPS.length} open · {fmt3$(totalPipeline)} pipeline · {fmt3$(Math.round(weighted))} weighted.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Arrow size={14}/> Export</button>
          <button className="btn btn-primary"><Icon.Plus size={16}/> <span className="btn-label">New opportunity</span></button>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiMini label="Open pipeline" value={fmt3$(totalPipeline)} delta="+8.2% mo" up />
        <KpiMini label="Weighted"      value={fmt3$(Math.round(weighted))} delta="+5.4% mo" up />
        <KpiMini label="Avg deal size" value={fmt3$(Math.round(totalPipeline / OPPS.filter(o => o.stage !== "Won").length))} delta="+$1.4k" up />
        <KpiMini label="Win rate"      value="42%" delta="+3.4%" up />
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "calc(var(--u) * 2) calc(var(--u) * 3)", borderBottom: "1px solid var(--hairline)", display: "flex", gap: "calc(var(--u) * 1.5)", alignItems: "center", flexWrap: "wrap" }}>
          {stages.map((s) => (
            <button key={s} onClick={() => setStageFilter(s)} className={"chip " + (stageFilter === s ? "chip-on" : "")}>{s}</button>
          ))}
          <span className="spacer" />
          <button className="btn btn-ghost"><Icon.Filter size={14}/> Filter</button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Opportunity</th>
              <th className="hide-md">Account</th>
              <th>Stage</th>
              <th className="hide-lg">Probability</th>
              <th style={{ textAlign: "right" }}>Amount</th>
              <th className="hide-md">Close date</th>
              <th className="hide-md">Owner</th>
            </tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id} onClick={() => setSel(o.id)} style={{ cursor: "pointer" }}>
                <td>
                  <div style={{ fontWeight: 500 }}>{o.name}</div>
                  <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>{o.type} · {o.source}</div>
                </td>
                <td className="hide-md">{o.account}</td>
                <td><span className={"badge " + (STAGE_TONE_OPP[o.stage] || "")}><span className="dot" />{o.stage}</span></td>
                <td className="hide-lg" style={{ minWidth: 140 }}>
                  <div className="row" style={{ gap: "calc(var(--u) * 1.5)" }}>
                    <div style={{ flex: 1, maxWidth: 100 }}><Bar value={o.prob} /></div>
                    <span className="muted" style={{ fontSize: 11, fontVariantNumeric: "tabular-nums" }}>{o.prob}%</span>
                  </div>
                </td>
                <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{fmt3$(o.amount)}</td>
                <td className="hide-md muted" style={{ fontSize: 12 }}>{o.close}</td>
                <td className="hide-md">
                  <div className="contact-cell">
                    <div className="avatar" style={{ width: 24, height: 24, fontSize: 10 }}>{initials(o.owner)}</div>
                    <span className="muted" style={{ fontSize: 12 }}>{o.owner}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        title={active?.name}
        subtitle={active && (active.account + " · " + active.type)}
        status={active?.stage}
        statusTone={active && STAGE_TONE_OPP[active.stage]}
        actions={<><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary">Advance stage</button></>}
      >
        {active && (
          <>
            <div className="drawer-hero">
              <div>
                <div className="drawer-hero-label">Amount</div>
                <div className="drawer-hero-value">{fmt3$(active.amount)}</div>
              </div>
              <div>
                <div className="drawer-hero-label">Weighted</div>
                <div className="drawer-hero-value">{fmt3$(Math.round(active.amount * active.prob / 100))}</div>
              </div>
              <div>
                <div className="drawer-hero-label">Probability</div>
                <div className="drawer-hero-value">{active.prob}%</div>
                <div style={{ marginTop: 8 }}><Bar value={active.prob} /></div>
              </div>
            </div>

            <FieldGroup title="Details">
              <Field label="Account" value={active.account} />
              <Field label="Stage" value={active.stage} />
              <Field label="Type" value={active.type} />
              <Field label="Source" value={active.source} />
              <Field label="Close date" value={active.close} />
              <Field label="Owner" value={active.owner} />
              <Field label="Next step" full value={active.next} />
            </FieldGroup>

            <FieldGroup title="Products" cols={1}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {active.products.map((p) => (
                  <div key={p} className="row" style={{ padding: "calc(var(--u) * 1.5)", background: "var(--surface-2)", borderRadius: 8 }}>
                    <Icon.Tag size={14} />
                    <span style={{ fontSize: 13 }}>{p}</span>
                  </div>
                ))}
              </div>
            </FieldGroup>

            <FieldGroup title="Timeline" cols={1}>
              <div className="activity">
                <ActivityRow good text={<>Moved to <b>{active.stage}</b></>} meta="2 days ago" icon="Pipeline" />
                <ActivityRow text={<>Proposal sent · v3</>} meta="Last week" icon="Mail" />
                <ActivityRow text={<>Discovery call · 45 min</>} meta="2 weeks ago" icon="Phone" />
                <ActivityRow text={<><b>{active.owner}</b> created opportunity</>} meta="Apr 12" icon="Plus" />
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// =============================================================
// CASES
// =============================================================
const CASES = [
  { id: "CS-1041", subject: "API rate-limit exceeded on bulk export", customer: "Acme Inc.",        contact: "Alex Chen",     priority: "High",   status: "Open",     category: "API",         sla: 4,  due: "Today, 4:30 PM", assignee: "Theo R.",  created: "May 14, 9:12 AM",  updated: "12 min ago", channel: "Email" },
  { id: "CS-1040", subject: "Cannot connect Google Calendar",         customer: "Northwind Co.",    contact: "Priya Shah",    priority: "Med",    status: "Pending",  category: "Integrations",sla: 18, due: "Tomorrow",        assignee: "Ana S.",   created: "May 13, 2:04 PM",  updated: "1 hour ago", channel: "Chat"  },
  { id: "CS-1039", subject: "Forecast totals off by one currency",    customer: "Hooli",            contact: "Mei Tanaka",    priority: "Urgent", status: "Open",     category: "Reports",     sla: 2,  due: "Today, 1:00 PM", assignee: "Jordan K.",created: "May 14, 8:01 AM",  updated: "5 min ago",  channel: "Phone" },
  { id: "CS-1038", subject: "Bulk import dropped 4 columns",          customer: "Initech",          contact: "Dana White",    priority: "Med",    status: "Resolved", category: "Data",        sla: 0,  due: "—",              assignee: "Theo R.",  created: "May 12, 3:30 PM",  updated: "Yesterday",  channel: "Email" },
  { id: "CS-1037", subject: "User can't log in via SSO",              customer: "Massive Dynamic",  contact: "Olivia D.",     priority: "High",   status: "New",      category: "Auth",        sla: 6,  due: "Today, 5:30 PM", assignee: "—",        created: "May 14, 11:08 AM", updated: "Just now",   channel: "Email" },
  { id: "CS-1036", subject: "How do I export to CSV?",                customer: "Globex",           contact: "Sam Reyes",     priority: "Low",    status: "Resolved", category: "How-to",      sla: 0,  due: "—",              assignee: "Ana S.",   created: "May 11, 10:18 AM", updated: "2 days ago", channel: "Chat"  },
  { id: "CS-1035", subject: "Webhook payload missing 'owner' field",  customer: "Soylent Corp.",    contact: "Rafa Ortega",   priority: "Med",    status: "Open",     category: "API",         sla: 22, due: "Fri, 5 PM",       assignee: "Theo R.",  created: "May 13, 4:45 PM",  updated: "3 hours ago",channel: "Email" },
  { id: "CS-1034", subject: "Annual invoice missing PO number",       customer: "Pied Piper",       contact: "Richard H.",    priority: "Low",    status: "Closed",   category: "Billing",     sla: 0,  due: "—",              assignee: "Mei L.",   created: "May 09, 8:55 AM",  updated: "5 days ago", channel: "Email" },
];

const PRIO_TONE = { Urgent: "danger", High: "danger", Med: "warn", Low: "" };
const STATUS_TONE_CASE = { New: "warn", Open: "", Pending: "warn", Resolved: "good", Closed: "" };

function Cases() {
  const [sel, setSel] = useState3(null);
  const [view, setView] = useState3("Open");
  const views = ["All", "New", "Open", "Pending", "Resolved", "Closed"];
  const list = CASES.filter((c) => view === "All" || c.status === view);
  const active = sel && CASES.find((c) => c.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Cases</h1>
          <p className="page-sub">{CASES.filter(c => ["New","Open","Pending"].includes(c.status)).length} open · {CASES.filter(c => c.priority === "Urgent" || c.priority === "High").length} high-priority.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Filter size={14}/> Filter</button>
          <button className="btn btn-primary"><Icon.Plus size={16}/> <span className="btn-label">New case</span></button>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiMini label="Open cases"   value={CASES.filter(c => c.status === "Open").length} delta="-2 wk" up />
        <KpiMini label="First reply"  value="38m" delta="-12m mo" up />
        <KpiMini label="Resolution"   value="6.2h" delta="-1.4h mo" up />
        <KpiMini label="CSAT"         value="94%" delta="+2% mo" up />
      </div>

      <div className="tabs">
        {views.map((v) => (
          <button key={v} className="tab" aria-selected={view === v} onClick={() => setView(v)}>
            {v}<span className="muted" style={{ marginLeft: 6, fontSize: 11, fontWeight: 400 }}>
              {v === "All" ? CASES.length : CASES.filter(c => c.status === v).length}
            </span>
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 90 }}>ID</th>
              <th>Subject</th>
              <th className="hide-md">Customer</th>
              <th>Priority</th>
              <th className="hide-lg">Status</th>
              <th className="hide-md">Assignee</th>
              <th className="hide-md">Updated</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id} onClick={() => setSel(c.id)} style={{ cursor: "pointer" }}>
                <td className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>{c.id}</td>
                <td>
                  <div style={{ fontWeight: 500 }}>{c.subject}</div>
                  <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>{c.category} · via {c.channel}</div>
                </td>
                <td className="hide-md">{c.customer}</td>
                <td><span className={"badge " + (PRIO_TONE[c.priority] || "")}><span className="dot" />{c.priority}</span></td>
                <td className="hide-lg"><span className={"badge " + (STATUS_TONE_CASE[c.status] || "")}><span className="dot" />{c.status}</span></td>
                <td className="hide-md">
                  {c.assignee === "—" ? <span className="muted">Unassigned</span> :
                    <div className="contact-cell">
                      <div className="avatar" style={{ width: 24, height: 24, fontSize: 10 }}>{initials(c.assignee)}</div>
                      <span className="muted" style={{ fontSize: 12 }}>{c.assignee}</span>
                    </div>}
                </td>
                <td className="hide-md muted" style={{ fontSize: 12 }}>{c.updated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        title={active?.subject}
        subtitle={active && (active.id + " · " + active.customer)}
        status={active?.status}
        statusTone={active && STATUS_TONE_CASE[active.status]}
        actions={<><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary">Reply</button></>}
      >
        {active && (
          <>
            <div className="drawer-hero">
              <div>
                <div className="drawer-hero-label">Priority</div>
                <div className="drawer-hero-value" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className={"badge " + (PRIO_TONE[active.priority] || "")} style={{ fontSize: 13, padding: "4px 10px" }}><span className="dot" />{active.priority}</span>
                </div>
              </div>
              <div>
                <div className="drawer-hero-label">SLA</div>
                <div className="drawer-hero-value" style={{ color: active.sla > 0 && active.sla < 6 ? "var(--danger)" : "var(--text)" }}>
                  {active.sla > 0 ? `${active.sla}h left` : "Met"}
                </div>
                <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>Due {active.due}</div>
              </div>
              <div>
                <div className="drawer-hero-label">Assignee</div>
                <div className="drawer-hero-value" style={{ fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  {active.assignee === "—" ? <span className="muted">Unassigned</span> :
                    <>
                      <div className="avatar" style={{ width: 26, height: 26, fontSize: 11 }}>{initials(active.assignee)}</div>
                      <span>{active.assignee}</span>
                    </>}
                </div>
              </div>
            </div>

            <FieldGroup title="Details">
              <Field label="Case ID" value={active.id} mono />
              <Field label="Status" value={active.status} />
              <Field label="Category" value={active.category} />
              <Field label="Channel" value={active.channel} />
              <Field label="Customer" value={active.customer} />
              <Field label="Contact" value={active.contact} />
              <Field label="Created" value={active.created} />
              <Field label="Last update" value={active.updated} />
            </FieldGroup>

            <FieldGroup title="Description" cols={1}>
              <div style={{ background: "var(--surface-2)", padding: "calc(var(--u) * 2)", borderRadius: 8, fontSize: 13, lineHeight: 1.55 }}>
                Hi team — we're seeing this issue affect a meaningful share of users this morning. Repro steps and a HAR file are attached. Would appreciate an ETA on a fix and any workaround we can share with our team in the meantime.
              </div>
            </FieldGroup>

            <FieldGroup title="Conversation" cols={1}>
              <div className="activity">
                <ActivityRow good text={<><b>{active.assignee !== "—" ? active.assignee : "Support"}</b> replied — investigating</>} meta="12 min ago" icon="Mail" />
                <ActivityRow text={<><b>{active.contact}</b> attached har-file.har</>} meta="38 min ago" icon="Mail" />
                <ActivityRow text={<><b>{active.contact}</b> opened case via {active.channel}</>} meta={active.created} icon="Plus" />
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// =============================================================
// Shared small components
// =============================================================
function KpiMini({ label, value, delta, up }) {
  return (
    <div className="card">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {delta && (
        <div className={"kpi-delta " + (up ? "up" : "down")}>
          {up ? <Icon.Up size={11}/> : <Icon.Down size={11}/>} {delta}
        </div>
      )}
    </div>
  );
}

function ActivityRow({ text, meta, icon, good }) {
  const Ico = Icon[icon] || Icon.Dot;
  return (
    <div className={"activity-item " + (good ? "good" : "")}>
      <div className="activity-dot"><Ico size={14} /></div>
      <div>
        <div className="activity-text">{text}</div>
        <div className="activity-meta">{meta}</div>
      </div>
    </div>
  );
}

window.Screens3 = { Campaigns, Opportunities, Cases };
