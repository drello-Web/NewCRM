/* global React, Icon, fmtINR, initials, avatarHue */
const { useState: useS, useMemo: useM, useEffect: useE } = React;

// ============================================================
// DRAWER — shared right-side record preview
// ============================================================
function Drawer({ open, onClose, kind = "lead", title, subtitle, status, statusTone, statusPath, actions, children }) {
  useE(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);

  const KindIcon = {
    lead: Icon.Filter, opp: Icon.Briefcase, case: Icon.LifeBuoy,
    account: Icon.Building, campaign: Icon.Phone, user: Icon.Users, doc: Icon.FileText,
  }[kind] || Icon.Filter;

  return (
    <div className={"drawer-root " + (open ? "drawer-open" : "")} aria-hidden={!open}>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header className="drawer-head">
          <div className={"drawer-icon " + kind}><KindIcon size={18} /></div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
              <h3 className="drawer-title">{title}</h3>
              {status && <span className={"badge " + (statusTone || "")}><span className="dot"/>{status}</span>}
            </div>
            {subtitle && <div className="drawer-sub">{subtitle}</div>}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><Icon.X size={16} /></button>
        </header>
        {statusPath}
        <div className="drawer-body">{children}</div>
        {actions && <footer className="drawer-foot">{actions}</footer>}
      </aside>
    </div>
  );
}

function FieldGroup({ title, children, cols = 2 }) {
  return (
    <section className="field-group">
      {title && <h4 className="field-group-title">{title}</h4>}
      <div className="field-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>{children}</div>
    </section>
  );
}
function Field({ label, value, mono, full }) {
  return (
    <div style={{ gridColumn: full ? "1 / -1" : undefined }}>
      <div className="field-label">{label}</div>
      <div className={"field-value " + (mono ? "mono" : "")}>{value != null && value !== "" ? value : <span className="muted">—</span>}</div>
    </div>
  );
}
function StatusPath({ steps, terminal, current }) {
  const allSteps = [...steps, ...terminal];
  const currentIdx = steps.indexOf(current);
  return (
    <div className="status-path" style={{ margin: "0 calc(var(--u) * 3) calc(var(--u) * 3)", flexShrink: 0 }}>
      {steps.map((s, i) => (
        <div key={s} className={"path-step " + (s === current ? "active" : i < currentIdx ? "passed" : "")}>{s}</div>
      ))}
      <span style={{ flex: 1 }} />
      {terminal.map((s) => (
        <div key={s} className={"path-step terminal " + (s === current ? "active " + (s.toLowerCase().includes("lost") || s === "Unqualified" ? "lost" : "") : "")}>{s}</div>
      ))}
    </div>
  );
}

// ============================================================
// LEADS
// ============================================================
const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Unqualified", "Converted"];
const LEAD_PATH = ["New", "Contacted", "Qualified"];
const LEAD_TERMINAL = ["Unqualified", "Converted"];
const LEAD_STATUS_TONE = { New: "info", Contacted: "warn", Qualified: "good", Unqualified: "gray", Converted: "purple" };
const RATING_TONE = { Hot: "danger", Warm: "warn", Cold: "info" };

const LEADS = [
  { id: 1,  firstName: "Arjun",    lastName: "Mehra",     email: "arjun@mehralogistics.in",  phone: "+91 98765 43201", company: "Mehra Logistics",   jobTitle: "VP Operations",   status: "Qualified",  source: "Web",          rating: "Hot",  assignedTo: "Mei Rao",        notes: "Looking at a 25-seat pilot. Prefers a phone demo on Tuesday.", createdAt: "May 12, 2026" },
  { id: 2,  firstName: "Sneha",    lastName: "Kapoor",    email: "sneha.k@bluepeak.in",      phone: "+91 99830 12044", company: "Bluepeak Foods",    jobTitle: "Marketing Lead",  status: "Contacted",  source: "Referral",     rating: "Warm", assignedTo: "Priya Nair",     notes: "Asked for a custom Hindi onboarding deck.",                    createdAt: "May 11, 2026" },
  { id: 3,  firstName: "Ravi",     lastName: "Iyer",      email: "ravi@iyertextiles.com",    phone: "+91 98112 02011", company: "Iyer Textiles",     jobTitle: "Founder",         status: "New",         source: "Trade Show",   rating: "Hot",  assignedTo: "Arjun Verma",    notes: "Met at TexCon Mumbai — sent intro deck.",                       createdAt: "May 13, 2026" },
  { id: 4,  firstName: "Priya",    lastName: "Nair",      email: "priya@nairco.in",          phone: "+91 70320 51199", company: "Nair & Co.",        jobTitle: "COO",             status: "Qualified",   source: "Partner",      rating: "Warm", assignedTo: "Mei Rao",        notes: "",                                                              createdAt: "May 10, 2026" },
  { id: 5,  firstName: "Tarun",    lastName: "Shetty",    email: "tarun@shettyimports.com",  phone: "+91 88456 22300", company: "Shetty Imports",    jobTitle: "Director",        status: "New",         source: "Phone Inquiry",rating: "Cold", assignedTo: "Tarun Bose",     notes: "Cold inbound call — wants info packet.",                        createdAt: "May 14, 2026" },
  { id: 6,  firstName: "Aisha",    lastName: "Khan",      email: "aisha.k@khangroup.in",     phone: "+91 70123 99812", company: "Khan Group",        jobTitle: "Head of Sales",   status: "Contacted",   source: "Referral",     rating: "Hot",  assignedTo: "Priya Nair",     notes: "Referred by Arjun Mehra. Sister company.",                      createdAt: "May 09, 2026" },
  { id: 7,  firstName: "Vikram",   lastName: "Singh",     email: "vikram@singhretail.in",    phone: "+91 99209 81202", company: "Singh Retail",      jobTitle: "CTO",             status: "Unqualified", source: "Web",          rating: "Cold", assignedTo: "Mei Rao",        notes: "Too small — under 5 seats.",                                    createdAt: "May 06, 2026" },
  { id: 8,  firstName: "Maya",     lastName: "Joshi",     email: "maya@joshilabs.io",        phone: "+91 98330 22011", company: "Joshi Labs",        jobTitle: "Founder",         status: "Converted",   source: "Partner",      rating: "Hot",  assignedTo: "Arjun Verma",    notes: "Converted to Opportunity #4 last week.",                        createdAt: "Apr 28, 2026" },
];

function Leads() {
  const [sel, setSel] = useS(null);
  const [search, setSearch] = useS("");
  const [statusFilter, setStatusFilter] = useS("");
  const list = LEADS.filter(l => {
    const matchSearch = !search || ((l.firstName + " " + l.lastName + " " + l.company + " " + l.email).toLowerCase().includes(search.toLowerCase()));
    return matchSearch && (!statusFilter || l.status === statusFilter);
  });
  const active = sel && LEADS.find((l) => l.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="page-sub">{LEADS.length} total prospects · {LEADS.filter(l => l.status === "Qualified").length} qualified this month.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Download size={14}/> Export</button>
          <button className="btn"><Icon.Upload size={14}/> Import</button>
          <button className="btn btn-primary"><Icon.Plus size={14}/> New lead</button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input">
            <Icon.Search size={14} />
            <span className="icon-left"><Icon.Search size={14}/></span>
            <input className="input" placeholder="Search name, company, email…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="select" style={{ width: "auto" }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {(search || statusFilter) && (
            <button className="btn btn-ghost" onClick={() => { setSearch(""); setStatusFilter(""); }}><Icon.X size={12}/> Clear</button>
          )}
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Contact</th>
                <th className="hide-md">Company</th>
                <th>Status</th>
                <th className="hide-lg">Rating</th>
                <th className="hide-md">Source</th>
                <th className="hide-md">Assigned to</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((l) => (
                <tr key={l.id} onClick={() => setSel(l.id)}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <div className={"avatar " + avatarHue(l.firstName)}>{(l.firstName[0] + l.lastName[0]).toUpperCase()}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>{l.firstName} {l.lastName}</div>
                        <div className="muted" style={{ fontSize: 11 }}>{l.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="hide-md">
                    <div style={{ fontWeight: 500 }}>{l.company}</div>
                    <div className="muted" style={{ fontSize: 11 }}>{l.jobTitle}</div>
                  </td>
                  <td><span className={"badge " + LEAD_STATUS_TONE[l.status]}><span className="dot"/>{l.status}</span></td>
                  <td className="hide-lg"><span className={"badge " + RATING_TONE[l.rating]}><span className="dot"/>{l.rating}</span></td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{l.source}</td>
                  <td className="hide-md">
                    <div className="row" style={{ gap: 8 }}>
                      <div className={"avatar " + avatarHue(l.assignedTo)} style={{ width: 22, height: 22, fontSize: 9 }}>{initials(l.assignedTo)}</div>
                      <span className="muted" style={{ fontSize: 12 }}>{l.assignedTo}</span>
                    </div>
                  </td>
                  <td><button className="btn btn-ghost btn-icon" onClick={(e) => { e.stopPropagation(); }}><Icon.More size={14}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        kind="lead"
        title={active && active.firstName + " " + active.lastName}
        subtitle={active && active.jobTitle + " · " + active.company}
        status={active?.status}
        statusTone={active && LEAD_STATUS_TONE[active.status]}
        statusPath={active && <StatusPath steps={LEAD_PATH} terminal={LEAD_TERMINAL} current={active.status} />}
        actions={<><button className="btn btn-ghost"><Icon.Trash size={14}/></button><span className="spacer"/><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary">Convert to opportunity</button></>}
      >
        {active && (
          <>
            <FieldGroup title="Contact information">
              <Field label="First name" value={active.firstName} />
              <Field label="Last name" value={active.lastName} />
              <Field label="Email" value={active.email} />
              <Field label="Phone" value={active.phone} mono />
            </FieldGroup>
            <FieldGroup title="Company">
              <Field label="Company" value={active.company} />
              <Field label="Job title" value={active.jobTitle} />
            </FieldGroup>
            <FieldGroup title="Qualification" cols={3}>
              <Field label="Status" value={active.status} />
              <Field label="Source" value={active.source} />
              <Field label="Rating" value={active.rating} />
            </FieldGroup>
            <FieldGroup title="Ownership">
              <Field label="Assigned to" value={active.assignedTo} />
              <Field label="Created" value={active.createdAt} />
            </FieldGroup>
            <FieldGroup title="Notes" cols={1}>
              <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                {active.notes || <span className="muted">No notes yet.</span>}
              </div>
            </FieldGroup>
            <FieldGroup title="Activity" cols={1}>
              <div className="activity">
                <div className="activity-item primary"><div className="activity-dot"><Icon.PhoneCall size={13}/></div><div><div className="activity-text">Logged a discovery call</div><div className="activity-meta">2 hours ago</div></div></div>
                <div className="activity-item warn"><div className="activity-dot"><Icon.Mail size={13}/></div><div><div className="activity-text">Sent intro deck v2</div><div className="activity-meta">Yesterday</div></div></div>
                <div className="activity-item"><div className="activity-dot"><Icon.Plus size={13}/></div><div><div className="activity-text">Lead created from <b>{active.source}</b></div><div className="activity-meta">{active.createdAt}</div></div></div>
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// OPPORTUNITIES
// ============================================================
const OPP_STAGES = ["Prospecting", "Qualification", "Proposal", "Negotiation"];
const OPP_TERMINAL = ["Closed Won", "Closed Lost"];
const OPP_STAGE_TONE = { Prospecting: "gray", Qualification: "info", Proposal: "warn", Negotiation: "purple", "Closed Won": "good", "Closed Lost": "danger" };
const OPP_TYPES = ["New Business", "Existing Business", "Renewal"];

const OPPS = [
  { id: 1, name: "Mehra Logistics · Enterprise renewal", accountName: "Mehra Logistics",  amount: 12400000, stage: "Negotiation", probability: 75, closeDate: "Jun 14, 2026", type: "Renewal",          assignedTo: "Mei Rao",      leadName: "Arjun Mehra",   description: "80-seat renewal with premium support add-on. Procurement reviewing the revised SOW." },
  { id: 2, name: "Bluepeak Foods · Multi-year expansion", accountName: "Bluepeak Foods",   amount: 24800000, stage: "Proposal",     probability: 60, closeDate: "Jun 28, 2026", type: "Existing Business", assignedTo: "Priya Nair",   leadName: "Sneha Kapoor",  description: "Expansion from 40 to 200 seats. Finance approval pending." },
  { id: 3, name: "Joshi Labs · New logo",                 accountName: "Joshi Labs",       amount:  5600000, stage: "Closed Won",   probability: 100, closeDate: "May 12, 2026", type: "New Business",     assignedTo: "Arjun Verma",  leadName: "Maya Joshi",    description: "Won — kicking off onboarding next Monday." },
  { id: 4, name: "Nair & Co. · Annual",                   accountName: "Nair & Co.",       amount:  3800000, stage: "Qualification", probability: 35, closeDate: "Jul 09, 2026", type: "New Business",     assignedTo: "Mei Rao",      leadName: "Priya Nair",    description: "Scoping discovery call complete. Awaiting requirements doc." },
  { id: 5, name: "Iyer Textiles · Expansion",             accountName: "Iyer Textiles",    amount:  2200000, stage: "Prospecting",   probability: 20, closeDate: "Jul 22, 2026", type: "Existing Business", assignedTo: "Arjun Verma",  leadName: "Ravi Iyer",     description: "Early-stage demo planned for next week." },
  { id: 6, name: "Khan Group · Pilot",                    accountName: "Khan Group",       amount:  1800000, stage: "Proposal",     probability: 55, closeDate: "Jun 20, 2026", type: "New Business",     assignedTo: "Priya Nair",   leadName: "Aisha Khan",    description: "Pilot proposal with 6-month evaluation period." },
  { id: 7, name: "Shetty Imports · Renewal",              accountName: "Shetty Imports",   amount:  4200000, stage: "Negotiation", probability: 80, closeDate: "Jun 05, 2026", type: "Renewal",          assignedTo: "Tarun Bose",   leadName: "Tarun Shetty",  description: "Standard 30-seat renewal, terms agreed." },
];

function Opportunities() {
  const [sel, setSel] = useS(null);
  const [stageFilter, setStageFilter] = useS("All");
  const stages = ["All", ...OPP_STAGES, ...OPP_TERMINAL];
  const list = OPPS.filter((o) => stageFilter === "All" || o.stage === stageFilter);
  const totalPipeline = OPPS.filter(o => !o.stage.includes("Closed")).reduce((a, b) => a + b.amount, 0);
  const weighted = OPPS.filter(o => !o.stage.includes("Closed")).reduce((a, b) => a + b.amount * (b.probability / 100), 0);
  const active = sel && OPPS.find((o) => o.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Opportunities</h1>
          <p className="page-sub">{OPPS.length} deals · {fmtINR(totalPipeline)} open pipeline · {fmtINR(Math.round(weighted))} weighted.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Download size={14}/> Export</button>
          <button className="btn btn-primary"><Icon.Plus size={14}/> New opportunity</button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          {stages.map((s) => (
            <button key={s} onClick={() => setStageFilter(s)} className={"chip " + (stageFilter === s ? "chip-on" : "")}>{s}
              {s !== "All" && <span style={{ marginLeft: 6, opacity: 0.7, fontWeight: 500 }}>{OPPS.filter(o => o.stage === s).length}</span>}
            </button>
          ))}
          <span className="spacer" />
          <button className="btn btn-ghost"><Icon.Sliders size={13}/> Sort</button>
        </div>
        <div className="table-wrap">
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
                <tr key={o.id} onClick={() => setSel(o.id)}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.name}</div>
                    <div className="muted" style={{ fontSize: 11 }}>{o.type}</div>
                  </td>
                  <td className="hide-md">{o.accountName}</td>
                  <td><span className={"badge " + OPP_STAGE_TONE[o.stage]}><span className="dot"/>{o.stage}</span></td>
                  <td className="hide-lg" style={{ minWidth: 140 }}>
                    <div className="row" style={{ gap: 10 }}>
                      <div className="mini-bar" style={{ flex: 1, maxWidth: 100 }}>
                        <div className="mini-bar-fill" style={{ width: o.probability + "%" }}/>
                      </div>
                      <span className="muted mono" style={{ fontSize: 11 }}>{o.probability}%</span>
                    </div>
                  </td>
                  <td style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{fmtINR(o.amount)}</td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{o.closeDate}</td>
                  <td className="hide-md">
                    <div className="row" style={{ gap: 8 }}>
                      <div className={"avatar " + avatarHue(o.assignedTo)} style={{ width: 22, height: 22, fontSize: 9 }}>{initials(o.assignedTo)}</div>
                      <span className="muted" style={{ fontSize: 12 }}>{o.assignedTo}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        kind="opp"
        title={active?.name}
        subtitle={active && active.accountName + " · " + active.type}
        status={active?.stage}
        statusTone={active && OPP_STAGE_TONE[active.stage]}
        statusPath={active && !active.stage.includes("Closed") && <StatusPath steps={OPP_STAGES} terminal={OPP_TERMINAL} current={active.stage} />}
        actions={<><button className="btn btn-ghost"><Icon.Trash size={14}/></button><span className="spacer"/><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary">Advance stage</button></>}
      >
        {active && (
          <>
            <div className="drawer-hero">
              <div>
                <div className="drawer-hero-label">Amount</div>
                <div className="drawer-hero-value">{fmtINR(active.amount)}</div>
              </div>
              <div>
                <div className="drawer-hero-label">Weighted</div>
                <div className="drawer-hero-value">{fmtINR(Math.round(active.amount * active.probability / 100))}</div>
              </div>
              <div>
                <div className="drawer-hero-label">Probability</div>
                <div className="drawer-hero-value">{active.probability}%</div>
                <div style={{ marginTop: 8 }}><div className="mini-bar"><div className="mini-bar-fill" style={{ width: active.probability + "%" }}/></div></div>
              </div>
            </div>
            <FieldGroup title="Deal information">
              <Field label="Opportunity name" full value={active.name} />
              <Field label="Account name" value={active.accountName} />
              <Field label="Type" value={active.type} />
              <Field label="Stage" value={active.stage} />
              <Field label="Close date" value={active.closeDate} />
              <Field label="Amount" value={fmtINR(active.amount)} mono />
              <Field label="Probability" value={active.probability + "%"} mono />
            </FieldGroup>
            <FieldGroup title="Relationships">
              <Field label="Related lead" value={active.leadName} />
              <Field label="Assigned to" value={active.assignedTo} />
            </FieldGroup>
            <FieldGroup title="Description" cols={1}>
              <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                {active.description}
              </div>
            </FieldGroup>
            <FieldGroup title="Timeline" cols={1}>
              <div className="activity">
                <div className="activity-item good"><div className="activity-dot"><Icon.Up size={13}/></div><div><div className="activity-text">Moved to <b>{active.stage}</b></div><div className="activity-meta">2 days ago</div></div></div>
                <div className="activity-item primary"><div className="activity-dot"><Icon.Mail size={13}/></div><div><div className="activity-text">Proposal v3 sent to procurement</div><div className="activity-meta">5 days ago</div></div></div>
                <div className="activity-item"><div className="activity-dot"><Icon.PhoneCall size={13}/></div><div><div className="activity-text">Discovery call · 45 min</div><div className="activity-meta">2 weeks ago</div></div></div>
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// CASES
// ============================================================
const CASE_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const CASE_PATH = ["Open", "In Progress", "Resolved"];
const CASE_TERMINAL = ["Closed"];
const CASE_PRIORITIES = ["Low", "Medium", "High", "Critical"];
const CASE_TYPES = ["Technical", "Billing", "Feature Request", "General", "Other"];
const CASE_STATUS_TONE = { Open: "danger", "In Progress": "warn", Resolved: "info", Closed: "gray" };
const CASE_PRIO_TONE = { Critical: "danger", High: "warn", Medium: "info", Low: "gray" };

const CASES = [
  { id: "CS-1041", subject: "API rate-limit exceeded on bulk export", status: "Open",        priority: "High",     type: "Technical",       accountName: "Mehra Logistics",  contactName: "Arjun Mehra",   contactEmail: "arjun@mehralogistics.in",  assignedTo: "Tarun Bose",   description: "We're seeing 429s when exporting > 5000 records. Need a workaround for end-of-month reporting.",                  resolution: "",                                                       createdAt: "May 14, 2026" },
  { id: "CS-1040", subject: "Cannot connect Google Calendar",         status: "In Progress", priority: "Medium",   type: "Technical",       accountName: "Bluepeak Foods",   contactName: "Sneha Kapoor",  contactEmail: "sneha.k@bluepeak.in",      assignedTo: "Priya Nair",   description: "OAuth flow returns 'invalid_grant' after redirect.",                                                              resolution: "",                                                       createdAt: "May 13, 2026" },
  { id: "CS-1039", subject: "Forecast totals off by one currency",    status: "Open",        priority: "Critical", type: "Technical",       accountName: "Hooli India",      contactName: "Mei Tanaka",    contactEmail: "mei@hooli.in",             assignedTo: "Mei Rao",      description: "Dashboard sum shows ₹ but should be USD for our US subsidiary.",                                                  resolution: "",                                                       createdAt: "May 14, 2026" },
  { id: "CS-1038", subject: "Bulk import dropped 4 columns",          status: "Resolved",    priority: "Medium",   type: "Technical",       accountName: "Initech",          contactName: "Dana White",    contactEmail: "dana@initech.in",          assignedTo: "Tarun Bose",   description: "Imported a 1200-row CSV; rating/source/notes/jobTitle columns came through blank.",                              resolution: "Fixed encoding mismatch in CSV parser. Customer notified.", createdAt: "May 12, 2026" },
  { id: "CS-1037", subject: "User can't log in via SSO",              status: "Open",        priority: "High",     type: "Technical",       accountName: "Massive Dynamic",  contactName: "Olivia D.",     contactEmail: "olivia@md.in",             assignedTo: null,           description: "Azure SSO returns user to login page after auth.",                                                                resolution: "",                                                       createdAt: "May 14, 2026" },
  { id: "CS-1036", subject: "How do I export to CSV?",                status: "Resolved",    priority: "Low",      type: "General",         accountName: "Globex",           contactName: "Sam Reyes",     contactEmail: "sam@globex.com",           assignedTo: "Priya Nair",   description: "User asking where the export button is.",                                                                          resolution: "Sent documentation link. User confirmed resolved.",       createdAt: "May 11, 2026" },
  { id: "CS-1035", subject: "Webhook payload missing 'owner' field",  status: "In Progress", priority: "Medium",   type: "Feature Request", accountName: "Soylent India",    contactName: "Rafa Ortega",   contactEmail: "rafa@soylent.in",          assignedTo: "Tarun Bose",   description: "Need owner.id and owner.name in deal.updated webhooks.",                                                          resolution: "",                                                       createdAt: "May 13, 2026" },
  { id: "CS-1034", subject: "Annual invoice missing PO number",       status: "Closed",      priority: "Low",      type: "Billing",         accountName: "Pied Piper",       contactName: "Richard H.",    contactEmail: "richard@pp.in",            assignedTo: "Mei Rao",      description: "PO# 4422 should appear on May invoice.",                                                                          resolution: "Re-issued invoice with PO. Closed.",                      createdAt: "May 09, 2026" },
];

function Cases() {
  const [sel, setSel] = useS(null);
  const [view, setView] = useS("Open");
  const views = ["All", ...CASE_STATUSES];
  const list = CASES.filter((c) => view === "All" || c.status === view);
  const active = sel && CASES.find((c) => c.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Cases</h1>
          <p className="page-sub">{CASES.filter(c => c.status === "Open" || c.status === "In Progress").length} open · {CASES.filter(c => c.priority === "Critical" || c.priority === "High").length} high-priority.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Download size={14}/> Export</button>
          <button className="btn btn-primary"><Icon.Plus size={14}/> New case</button>
        </div>
      </div>

      <div className="tabs">
        {views.map((v) => (
          <button key={v} className="tab" aria-selected={view === v} onClick={() => setView(v)}>
            {v}<span className="muted" style={{ marginLeft: 6, fontSize: 11, fontWeight: 500 }}>
              {v === "All" ? CASES.length : CASES.filter(c => c.status === v).length}
            </span>
          </button>
        ))}
      </div>

      <div className="table-card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 90 }}>ID</th>
                <th>Subject</th>
                <th className="hide-md">Account</th>
                <th>Priority</th>
                <th className="hide-lg">Status</th>
                <th className="hide-md">Assigned to</th>
                <th className="hide-md">Created</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} onClick={() => setSel(c.id)}>
                  <td className="muted mono" style={{ fontSize: 11 }}>{c.id}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{c.subject}</div>
                    <div className="muted" style={{ fontSize: 11 }}>{c.type}</div>
                  </td>
                  <td className="hide-md">{c.accountName}</td>
                  <td><span className={"badge " + CASE_PRIO_TONE[c.priority]}><span className="dot"/>{c.priority}</span></td>
                  <td className="hide-lg"><span className={"badge " + CASE_STATUS_TONE[c.status]}><span className="dot"/>{c.status}</span></td>
                  <td className="hide-md">
                    {c.assignedTo ?
                      <div className="row" style={{ gap: 8 }}>
                        <div className={"avatar " + avatarHue(c.assignedTo)} style={{ width: 22, height: 22, fontSize: 9 }}>{initials(c.assignedTo)}</div>
                        <span className="muted" style={{ fontSize: 12 }}>{c.assignedTo}</span>
                      </div>
                      : <span className="muted" style={{ fontSize: 12 }}>Unassigned</span>}
                  </td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{c.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        kind="case"
        title={active?.subject}
        subtitle={active && active.id + " · " + active.accountName}
        status={active?.status}
        statusTone={active && CASE_STATUS_TONE[active.status]}
        statusPath={active && <StatusPath steps={CASE_PATH} terminal={CASE_TERMINAL} current={active.status} />}
        actions={<><button className="btn btn-ghost"><Icon.Trash size={14}/></button><span className="spacer"/><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary">Reply</button></>}
      >
        {active && (
          <>
            <div className="drawer-hero">
              <div>
                <div className="drawer-hero-label">Priority</div>
                <div className="drawer-hero-value" style={{ fontSize: 16 }}>
                  <span className={"badge " + CASE_PRIO_TONE[active.priority]} style={{ fontSize: 13, padding: "5px 10px" }}><span className="dot"/>{active.priority}</span>
                </div>
              </div>
              <div>
                <div className="drawer-hero-label">Type</div>
                <div className="drawer-hero-value" style={{ fontSize: 16 }}>{active.type}</div>
              </div>
              <div>
                <div className="drawer-hero-label">Assigned to</div>
                <div className="drawer-hero-value" style={{ fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  {active.assignedTo ?
                    <><div className={"avatar " + avatarHue(active.assignedTo)} style={{ width: 26, height: 26, fontSize: 10 }}>{initials(active.assignedTo)}</div><span>{active.assignedTo}</span></>
                    : <span className="muted">Unassigned</span>}
                </div>
              </div>
            </div>
            <FieldGroup title="Case details">
              <Field label="Case ID" value={active.id} mono />
              <Field label="Status" value={active.status} />
              <Field label="Type" value={active.type} />
              <Field label="Priority" value={active.priority} />
            </FieldGroup>
            <FieldGroup title="Customer">
              <Field label="Account" value={active.accountName} />
              <Field label="Contact name" value={active.contactName} />
              <Field label="Contact email" value={active.contactEmail} />
              <Field label="Created" value={active.createdAt} />
            </FieldGroup>
            <FieldGroup title="Description" cols={1}>
              <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                {active.description}
              </div>
            </FieldGroup>
            <FieldGroup title="Resolution" cols={1}>
              <div style={{ background: active.resolution ? "var(--good-soft)" : "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid " + (active.resolution ? "transparent" : "var(--hairline)"), color: active.resolution ? "#14532d" : "var(--muted)" }}>
                {active.resolution || "No resolution logged yet."}
              </div>
            </FieldGroup>
            <FieldGroup title="Activity" cols={1}>
              <div className="activity">
                <div className="activity-item primary"><div className="activity-dot"><Icon.Mail size={13}/></div><div><div className="activity-text">{active.assignedTo ? <><b>{active.assignedTo}</b> replied</> : "Awaiting assignment"}</div><div className="activity-meta">12 min ago</div></div></div>
                <div className="activity-item warn"><div className="activity-dot"><Icon.Mail size={13}/></div><div><div className="activity-text"><b>{active.contactName}</b> attached log file</div><div className="activity-meta">38 min ago</div></div></div>
                <div className="activity-item"><div className="activity-dot"><Icon.Plus size={13}/></div><div><div className="activity-text">Case opened by <b>{active.contactName}</b></div><div className="activity-meta">{active.createdAt}</div></div></div>
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// ACCOUNTS (Accounts + Contacts merged page from real app)
// ============================================================
const ACCOUNTS = [
  { id: 1, name: "Mehra Logistics",  industry: "Logistics",      city: "Mumbai",     contactsCount: 6, opensCount: 2, revenue: 24800000, owner: "Mei Rao",     phone: "+91 22 4000 1100", website: "mehralogistics.in", primaryContact: "Arjun Mehra",  primaryEmail: "arjun@mehralogistics.in" },
  { id: 2, name: "Bluepeak Foods",   industry: "FMCG",           city: "Bengaluru",  contactsCount: 4, opensCount: 1, revenue: 31200000, owner: "Priya Nair",  phone: "+91 80 4123 0099", website: "bluepeak.in",      primaryContact: "Sneha Kapoor", primaryEmail: "sneha.k@bluepeak.in" },
  { id: 3, name: "Iyer Textiles",    industry: "Manufacturing",  city: "Coimbatore", contactsCount: 3, opensCount: 1, revenue:  8400000, owner: "Arjun Verma", phone: "+91 422 200 4400", website: "iyertextiles.com", primaryContact: "Ravi Iyer",    primaryEmail: "ravi@iyertextiles.com" },
  { id: 4, name: "Joshi Labs",       industry: "Pharma",         city: "Pune",       contactsCount: 5, opensCount: 0, revenue:  5600000, owner: "Arjun Verma", phone: "+91 20 6709 1100", website: "joshilabs.io",     primaryContact: "Maya Joshi",   primaryEmail: "maya@joshilabs.io" },
  { id: 5, name: "Khan Group",       industry: "Real Estate",    city: "Delhi",      contactsCount: 8, opensCount: 1, revenue: 18200000, owner: "Priya Nair",  phone: "+91 11 4500 2200", website: "khangroup.in",     primaryContact: "Aisha Khan",   primaryEmail: "aisha.k@khangroup.in" },
  { id: 6, name: "Nair & Co.",       industry: "Consulting",     city: "Kochi",      contactsCount: 2, opensCount: 1, revenue:  3800000, owner: "Mei Rao",     phone: "+91 484 300 1900", website: "nairco.in",        primaryContact: "Priya Nair",   primaryEmail: "priya@nairco.in" },
  { id: 7, name: "Shetty Imports",   industry: "Trading",        city: "Mangaluru",  contactsCount: 3, opensCount: 1, revenue:  4200000, owner: "Tarun Bose",  phone: "+91 824 220 5050", website: "shettyimports.com",primaryContact: "Tarun Shetty", primaryEmail: "tarun@shettyimports.com" },
];

function Accounts() {
  const [sel, setSel] = useS(null);
  const [search, setSearch] = useS("");
  const list = ACCOUNTS.filter(a => !search || (a.name + a.industry + a.city + a.owner).toLowerCase().includes(search.toLowerCase()));
  const active = sel && ACCOUNTS.find((a) => a.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-sub">{ACCOUNTS.length} accounts · {ACCOUNTS.reduce((a, b) => a + b.contactsCount, 0)} associated contacts.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Download size={14}/> Export</button>
          <button className="btn"><Icon.Upload size={14}/> Import</button>
          <button className="btn btn-primary"><Icon.Plus size={14}/> New account</button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input">
            <span className="icon-left"><Icon.Search size={14}/></span>
            <input className="input" placeholder="Search account, industry, city…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {search && <button className="btn btn-ghost" onClick={() => setSearch("")}><Icon.X size={12}/> Clear</button>}
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Account</th>
                <th className="hide-md">Industry</th>
                <th className="hide-md">City</th>
                <th className="hide-lg" style={{ textAlign: "right" }}>Contacts</th>
                <th className="hide-lg" style={{ textAlign: "right" }}>Open deals</th>
                <th style={{ textAlign: "right" }}>Lifetime value</th>
                <th className="hide-md">Owner</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} onClick={() => setSel(a.id)}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <div className={"avatar " + avatarHue(a.name)} style={{ borderRadius: 8 }}><Icon.Building size={14}/></div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{a.name}</div>
                        <div className="muted" style={{ fontSize: 11 }}>{a.website}</div>
                      </div>
                    </div>
                  </td>
                  <td className="hide-md">{a.industry}</td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{a.city}</td>
                  <td className="hide-lg mono" style={{ textAlign: "right" }}>{a.contactsCount}</td>
                  <td className="hide-lg mono" style={{ textAlign: "right" }}>{a.opensCount}</td>
                  <td style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{fmtINR(a.revenue)}</td>
                  <td className="hide-md">
                    <div className="row" style={{ gap: 8 }}>
                      <div className={"avatar " + avatarHue(a.owner)} style={{ width: 22, height: 22, fontSize: 9 }}>{initials(a.owner)}</div>
                      <span className="muted" style={{ fontSize: 12 }}>{a.owner}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        kind="account"
        title={active?.name}
        subtitle={active && active.industry + " · " + active.city}
        actions={<><button className="btn btn-ghost"><Icon.Trash size={14}/></button><span className="spacer"/><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary">Add contact</button></>}
      >
        {active && (
          <>
            <div className="drawer-hero">
              <div><div className="drawer-hero-label">Lifetime value</div><div className="drawer-hero-value">{fmtINR(active.revenue)}</div></div>
              <div><div className="drawer-hero-label">Contacts</div><div className="drawer-hero-value">{active.contactsCount}</div></div>
              <div><div className="drawer-hero-label">Open deals</div><div className="drawer-hero-value">{active.opensCount}</div></div>
            </div>
            <FieldGroup title="Account information">
              <Field label="Account name" value={active.name} />
              <Field label="Industry" value={active.industry} />
              <Field label="City" value={active.city} />
              <Field label="Website" value={active.website} />
              <Field label="Phone" value={active.phone} mono />
              <Field label="Owner" value={active.owner} />
            </FieldGroup>
            <FieldGroup title="Primary contact">
              <Field label="Name" value={active.primaryContact} />
              <Field label="Email" value={active.primaryEmail} />
            </FieldGroup>
            <FieldGroup title="Recent activity" cols={1}>
              <div className="activity">
                <div className="activity-item primary"><div className="activity-dot"><Icon.Pipeline size={13}/></div><div><div className="activity-text">Opportunity <b>moved to Negotiation</b></div><div className="activity-meta">2 days ago</div></div></div>
                <div className="activity-item"><div className="activity-dot"><Icon.PhoneCall size={13}/></div><div><div className="activity-text">15-min check-in with <b>{active.primaryContact}</b></div><div className="activity-meta">Last week</div></div></div>
                <div className="activity-item gold"><div className="activity-dot"><Icon.Sparkle size={13}/></div><div><div className="activity-text">Account created</div><div className="activity-meta">Apr 12</div></div></div>
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// CAMPAIGN (Call list — matches real app's Campaign.jsx)
// ============================================================
const CAMP_STATUSES = ["New", "Lead", "OutOfNetwork", "SwitchOff"];
const CAMP_TONE = { New: "info", Lead: "good", OutOfNetwork: "warn", SwitchOff: "danger" };
const CAMPAIGNS = [
  { id: 1, customerName: "Ravi Kumar",     mobile: "9876543210", place: "Chennai",    status: "New",          createdAt: "May 14, 2026", notes: "Asked for callback at 4 PM." },
  { id: 2, customerName: "Anita Sharma",   mobile: "9823014502", place: "Mumbai",     status: "Lead",         createdAt: "May 14, 2026", notes: "Interested — sending pricing." },
  { id: 3, customerName: "Suresh Reddy",   mobile: "9988104400", place: "Hyderabad",  status: "OutOfNetwork", createdAt: "May 13, 2026", notes: "Try again tomorrow." },
  { id: 4, customerName: "Kavita Verma",   mobile: "9712301298", place: "Pune",       status: "Lead",         createdAt: "May 13, 2026", notes: "Owns 2 stores in Pune." },
  { id: 5, customerName: "Mohammed Ali",   mobile: "9012204411", place: "Bengaluru",  status: "New",          createdAt: "May 12, 2026", notes: "" },
  { id: 6, customerName: "Deepa Nair",     mobile: "9844011990", place: "Kochi",      status: "SwitchOff",    createdAt: "May 12, 2026", notes: "Phone off — retry next week." },
  { id: 7, customerName: "Arjun Sinha",    mobile: "9700212033", place: "Delhi",      status: "Lead",         createdAt: "May 11, 2026", notes: "Wants demo on Wed." },
  { id: 8, customerName: "Lakshmi Pillai", mobile: "9923004411", place: "Trivandrum", status: "New",          createdAt: "May 11, 2026", notes: "" },
];

function Campaign() {
  const [sel, setSel] = useS(null);
  const [search, setSearch] = useS("");
  const [statusFilter, setStatusFilter] = useS("");
  const list = CAMPAIGNS.filter(r => {
    const m = !search || (r.customerName + r.mobile + r.place).toLowerCase().includes(search.toLowerCase());
    return m && (!statusFilter || r.status === statusFilter);
  });
  const active = sel && CAMPAIGNS.find(c => c.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Campaign Calls</h1>
          <p className="page-sub">{CAMPAIGNS.length} call records · {CAMPAIGNS.filter(c => c.status === "Lead").length} qualified.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Upload size={14}/> Import</button>
          <button className="btn"><Icon.Download size={14}/> Export</button>
          <button className="btn btn-primary"><Icon.Plus size={14}/> Add record</button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input">
            <span className="icon-left"><Icon.Search size={14}/></span>
            <input className="input" placeholder="Search name, mobile or place…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="select" style={{ width: "auto" }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {CAMP_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Mobile</th>
                <th className="hide-md">Place</th>
                <th>Status</th>
                <th className="hide-md">Created</th>
              </tr>
            </thead>
            <tbody>
              {list.map(r => (
                <tr key={r.id} onClick={() => setSel(r.id)}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <div className={"avatar " + avatarHue(r.customerName)} style={{ width: 28, height: 28, fontSize: 10 }}>{initials(r.customerName)}</div>
                      <span style={{ fontWeight: 600 }}>{r.customerName}</span>
                    </div>
                  </td>
                  <td className="mono">{r.mobile}</td>
                  <td className="hide-md muted">{r.place}</td>
                  <td><span className={"badge " + CAMP_TONE[r.status]}><span className="dot"/>{r.status}</span></td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{r.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        kind="campaign"
        title={active?.customerName}
        subtitle={active && active.place + " · " + active.mobile}
        status={active?.status}
        statusTone={active && CAMP_TONE[active.status]}
        actions={<><button className="btn btn-ghost"><Icon.Trash size={14}/></button><span className="spacer"/><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary"><Icon.PhoneCall size={14}/> Call</button></>}
      >
        {active && (
          <>
            <FieldGroup title="Customer">
              <Field label="Customer name" value={active.customerName} />
              <Field label="Mobile" value={active.mobile} mono />
              <Field label="Place" value={active.place} />
              <Field label="Status" value={active.status} />
              <Field label="Created" value={active.createdAt} />
            </FieldGroup>
            <FieldGroup title="Call notes" cols={1}>
              <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                {active.notes || <span className="muted">No notes yet.</span>}
              </div>
            </FieldGroup>
            <FieldGroup title="Call history" cols={1}>
              <div className="activity">
                <div className="activity-item primary"><div className="activity-dot"><Icon.PhoneCall size={13}/></div><div><div className="activity-text">Outbound call · 4 min 12 sec</div><div className="activity-meta">Today, 11:22</div></div></div>
                <div className="activity-item warn"><div className="activity-dot"><Icon.PhoneCall size={13}/></div><div><div className="activity-text">Missed — left voicemail</div><div className="activity-meta">Yesterday</div></div></div>
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// DOCUMENTS
// ============================================================
const DOCS = [
  { id: 1, name: "Mehra Logistics — Master Agreement.pdf", type: "pdf", size: "2.4 MB", owner: "Mei Rao",    updated: "Today",     account: "Mehra Logistics" },
  { id: 2, name: "Bluepeak Foods — Pricing Proposal.pdf",  type: "pdf", size: "1.1 MB", owner: "Priya Nair", updated: "Yesterday", account: "Bluepeak Foods"   },
  { id: 3, name: "Q2 Forecast.xlsx",                       type: "xls", size: "640 KB", owner: "Mei Rao",    updated: "2 days",   account: ""                 },
  { id: 4, name: "Onboarding Deck v3.pptx",                type: "doc", size: "8.2 MB", owner: "Arjun V.",   updated: "3 days",   account: ""                 },
  { id: 5, name: "Joshi Labs — Signed SOW.pdf",            type: "pdf", size: "780 KB", owner: "Arjun V.",   updated: "5 days",   account: "Joshi Labs"        },
  { id: 6, name: "Q1 Revenue Report.pdf",                  type: "pdf", size: "1.8 MB", owner: "Mei Rao",    updated: "1 week",   account: ""                 },
  { id: 7, name: "Product brochure.pdf",                   type: "pdf", size: "3.2 MB", owner: "Priya Nair", updated: "2 weeks",  account: ""                 },
  { id: 8, name: "Khan Group — RFP Response.docx",         type: "doc", size: "920 KB", owner: "Priya Nair", updated: "2 weeks",  account: "Khan Group"        },
];

const DOC_LABELS = { pdf: "PDF", xls: "XLS", doc: "DOC", img: "IMG" };

function Documents() {
  const [sel, setSel] = useS(null);
  const [view, setView] = useS("all");
  const tabs = [
    { id: "all",     label: "All files" },
    { id: "shared",  label: "Shared with me" },
    { id: "mine",    label: "My files" },
    { id: "recent",  label: "Recent" },
  ];
  const active = sel && DOCS.find(d => d.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="page-sub">{DOCS.length} files · stored securely on your server.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Upload size={14}/> Upload</button>
          <button className="btn btn-primary"><Icon.Plus size={14}/> New folder</button>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(t => <button key={t.id} className="tab" aria-selected={view === t.id} onClick={() => setView(t.id)}>{t.label}</button>)}
      </div>

      <div className="doc-grid">
        {DOCS.map(d => (
          <div key={d.id} className="doc-card" onClick={() => setSel(d.id)}>
            <div className={"doc-thumb " + d.type}>
              <Icon.FileText size={32} stroke={1.5} />
              <span className="doc-thumb-label">{DOC_LABELS[d.type]}</span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</div>
            <div className="row" style={{ marginTop: 6, gap: 6 }}>
              <div className={"avatar " + avatarHue(d.owner)} style={{ width: 18, height: 18, fontSize: 8 }}>{initials(d.owner)}</div>
              <span className="muted" style={{ fontSize: 11 }}>{d.owner}</span>
              <span className="spacer" />
              <span className="muted" style={{ fontSize: 11 }}>{d.updated}</span>
            </div>
          </div>
        ))}
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        kind="doc"
        title={active?.name}
        subtitle={active && active.size + " · " + active.type.toUpperCase()}
        actions={<><button className="btn btn-ghost"><Icon.Trash size={14}/></button><span className="spacer"/><button className="btn"><Icon.Download size={14}/> Download</button><button className="btn btn-primary">Open</button></>}
      >
        {active && (
          <>
            <div style={{ aspectRatio: "16/10", borderRadius: 12, background: "var(--surface-2)", display: "grid", placeItems: "center", border: "1px solid var(--hairline)" }}>
              <div className={"doc-thumb " + active.type} style={{ width: 120, height: 90, aspectRatio: "unset" }}>
                <Icon.FileText size={36} stroke={1.4} />
              </div>
            </div>
            <FieldGroup title="File details">
              <Field label="Name" full value={active.name} />
              <Field label="Type" value={active.type.toUpperCase()} />
              <Field label="Size" value={active.size} />
              <Field label="Owner" value={active.owner} />
              <Field label="Last updated" value={active.updated} />
              <Field label="Related account" value={active.account || "—"} />
            </FieldGroup>
            <FieldGroup title="Access" cols={1}>
              <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                <span className="badge primary"><Icon.Eye size={10}/> Viewable by team</span>
                <span className="badge good"><Icon.Shield size={10}/> Server-encrypted</span>
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// USERS (Admin)
// ============================================================
const USER_TYPES = ["System Admin", "Sales", "Service", "Operations"];
const USER_TYPE_TONE = { "System Admin": "primary", "Sales": "info", "Service": "good", "Operations": "warn" };

const USERS_DATA = [
  { id: 1,  name: "Admin",          email: "admin@crm.local",        role: "admin", userType: "System Admin", isActive: true,  lastSeen: "Just now"   },
  { id: 2,  name: "Mei Rao",        email: "mei@crm.local",          role: "user",  userType: "Sales",        isActive: true,  lastSeen: "12m ago"    },
  { id: 3,  name: "Priya Nair",     email: "priya@crm.local",        role: "user",  userType: "Sales",        isActive: true,  lastSeen: "1h ago"     },
  { id: 4,  name: "Arjun Verma",    email: "arjun@crm.local",        role: "user",  userType: "Sales",        isActive: true,  lastSeen: "3h ago"     },
  { id: 5,  name: "Tarun Bose",     email: "tarun@crm.local",        role: "user",  userType: "Service",      isActive: true,  lastSeen: "5h ago"     },
  { id: 6,  name: "Anita Roy",      email: "anita@crm.local",        role: "user",  userType: "Service",      isActive: true,  lastSeen: "Today"      },
  { id: 7,  name: "Vikram Pillai",  email: "vikram@crm.local",       role: "user",  userType: "Operations",   isActive: true,  lastSeen: "Yesterday"  },
  { id: 8,  name: "Deepa Singh",    email: "deepa@crm.local",        role: "user",  userType: "Sales",        isActive: true,  lastSeen: "2 days"     },
  { id: 9,  name: "Rahul Khanna",   email: "rahul@crm.local",        role: "user",  userType: "Sales",        isActive: false, lastSeen: "1 month"    },
];

function UsersPage() {
  const [sel, setSel] = useS(null);
  const active = sel && USERS_DATA.find(u => u.id === sel);
  const capacity = USERS_DATA.length;
  const pct = (capacity / 11) * 100;

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">User management</h1>
          <p className="page-sub"><b>{capacity}</b> / 11 users · 10 reps + 1 admin.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Download size={14}/> Export</button>
          <button className="btn btn-primary" disabled={capacity >= 11}><Icon.Plus size={14}/> New user</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20, padding: "14px 18px" }}>
        <div className="row" style={{ gap: 18 }}>
          <div style={{ flex: 1 }}>
            <div className="row" style={{ marginBottom: 8, gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>User capacity</span>
              <span className="spacer"/>
              <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>{capacity} / 11</span>
            </div>
            <div className="mini-bar" style={{ height: 8 }}><div className="mini-bar-fill" style={{ width: pct + "%" }}/></div>
          </div>
          <div style={{ display: "flex" }}>
            {USERS_DATA.slice(0, 6).map((u, i) => (
              <div key={u.id} className={"avatar " + avatarHue(u.name)} style={{ width: 30, height: 30, fontSize: 11, marginLeft: i ? -8 : 0, border: "2px solid var(--surface)" }} title={u.name}>{u.name.charAt(0)}</div>
            ))}
            {USERS_DATA.length > 6 && (
              <div style={{ width: 30, height: 30, borderRadius: 999, background: "var(--surface-3)", color: "var(--muted)", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, marginLeft: -8, border: "2px solid var(--surface)" }}>
                +{USERS_DATA.length - 6}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th className="hide-md">Email</th>
                <th>Type</th>
                <th>Role</th>
                <th>Status</th>
                <th className="hide-md">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {USERS_DATA.map(u => (
                <tr key={u.id} onClick={() => setSel(u.id)}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <div className={"avatar " + avatarHue(u.name)}>{u.name.charAt(0)}</div>
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                    </div>
                  </td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{u.email}</td>
                  <td><span className={"badge " + USER_TYPE_TONE[u.userType]}><span className="dot"/>{u.userType}</span></td>
                  <td>
                    <span className={"badge " + (u.role === "admin" ? "purple" : "gray")}>
                      {u.role === "admin" ? <Icon.Shield size={10}/> : <Icon.Users size={10}/>}
                      {u.role}
                    </span>
                  </td>
                  <td><span className={"badge " + (u.isActive ? "good" : "gray")}><span className="dot"/>{u.isActive ? "Active" : "Inactive"}</span></td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{u.lastSeen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setSel(null)}
        kind="user"
        title={active?.name}
        subtitle={active && active.userType + " · " + active.role}
        status={active && (active.isActive ? "Active" : "Inactive")}
        statusTone={active && (active.isActive ? "good" : "gray")}
        actions={<><button className="btn btn-danger" disabled={active?.role === "admin"}><Icon.Trash size={14}/> Delete</button><span className="spacer"/><button className="btn"><Icon.Key size={14}/> Reset password</button><button className="btn btn-primary"><Icon.Edit size={14}/> Edit</button></>}
      >
        {active && (
          <>
            <FieldGroup title="Account">
              <Field label="Full name" value={active.name} />
              <Field label="Email" value={active.email} />
              <Field label="Role" value={active.role === "admin" ? "Administrator" : "User"} />
              <Field label="User type" value={active.userType} />
              <Field label="Status" value={active.isActive ? "Active" : "Inactive"} />
              <Field label="Last seen" value={active.lastSeen} />
            </FieldGroup>
            <FieldGroup title="Permissions" cols={1}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {active.role === "admin" ? (
                  <>
                    <div className="badge primary" style={{ alignSelf: "flex-start" }}><Icon.Shield size={10}/> Full administrative access</div>
                    <div className="muted" style={{ fontSize: 12 }}>Can manage users, delete records, and configure status paths.</div>
                  </>
                ) : (
                  <>
                    <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                      <span className="badge good"><Icon.Check size={10}/> Manage own leads</span>
                      <span className="badge good"><Icon.Check size={10}/> Manage own opportunities</span>
                      <span className="badge good"><Icon.Check size={10}/> Manage own cases</span>
                    </div>
                    <div className="muted" style={{ fontSize: 12 }}>Limited to records assigned to {active.name}.</div>
                  </>
                )}
              </div>
            </FieldGroup>
          </>
        )}
      </Drawer>
    </div>
  );
}

window.Modules = { Leads, Opportunities, Cases, Accounts, Campaign, Documents, UsersPage };
