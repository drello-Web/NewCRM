/* global React, Icon, fmtINR, fmtINRk, initials, avatarHue, fmtDate, fmtSize, apiCall, uploadFile, downloadFile */
const { useState: useS, useMemo: useM, useEffect: useE, useRef: useR } = React;

// ============================================================
// SHARED — Drawer, FieldGroup, Field, StatusPath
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
  const currentIdx = steps.indexOf(current);
  return (
    <div className="status-path" style={{ margin: "0 calc(var(--u)*3) calc(var(--u)*3)", flexShrink: 0 }}>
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

function Spinner() {
  return <div className="muted" style={{ textAlign: "center", padding: "48px 0", fontSize: 13 }}>Loading…</div>;
}

// ============================================================
// LEADS
// ============================================================
const LEAD_STATUSES  = ["New", "Contacted", "Qualified", "Unqualified", "Converted"];
const LEAD_PATH      = ["New", "Contacted", "Qualified"];
const LEAD_TERMINAL  = ["Unqualified", "Converted"];
const LEAD_STATUS_TONE = { New: "info", Contacted: "warn", Qualified: "good", Unqualified: "gray", Converted: "purple" };
const RATING_TONE      = { Hot: "danger", Warm: "warn", Cold: "info" };

const LEAD_SOURCES = ["Website","Referral","Cold Call","Email Campaign","Social Media","Trade Show","Partner","Other"];
const LEAD_RATINGS = ["Hot","Warm","Cold"];

function Leads({ user, token }) {
  const [leads,    setLeads]    = useS([]);
  const [loading,  setLoading]  = useS(true);
  const [sel,      setSel]      = useS(null);
  const [search,   setSearch]   = useS("");
  const [filter,   setFilter]   = useS("");
  const [saving,   setSaving]   = useS(false);
  const [showForm, setShowForm] = useS(false);
  const [form,     setForm]     = useS({ firstName:"", lastName:"", email:"", phone:"", company:"", jobTitle:"", source:"Website", rating:"Warm", status:"New", notes:"" });
  const [fErr,     setFErr]     = useS("");
  const timer = useR(null);

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email) { setFErr("First name, last name and email are required"); return; }
    setFErr(""); setSaving(true);
    try {
      const nl = await apiCall("POST", "/api/leads", { ...form }, token);
      setLeads(ls => [nl, ...ls]);
      setShowForm(false);
      setForm({ firstName:"", lastName:"", email:"", phone:"", company:"", jobTitle:"", source:"Website", rating:"Warm", status:"New", notes:"" });
    } catch (err) { setFErr(err.message); }
    finally { setSaving(false); }
  }

  function load(q, f) {
    const p = new URLSearchParams({ limit: 50 });
    if (f) p.set("status", f);
    if (q) p.set("search", q);
    setLoading(true);
    apiCall("GET", `/api/leads?${p}`, null, token)
      .then(d => setLeads(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useE(() => { load(search, filter); }, [token, filter]);

  function handleSearch(e) {
    const v = e.target.value; setSearch(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => load(v, filter), 500);
  }

  const active = useM(() => leads.find(l => l.id === sel), [leads, sel]);

  async function changeStatus(lead, newStatus) {
    setSaving(true);
    try {
      await apiCall("PUT", `/api/leads/${lead.id}`, {
        firstName: lead.firstName, lastName: lead.lastName,
        email: lead.email, phone: lead.phone, company: lead.company,
        jobTitle: lead.jobTitle, status: newStatus, source: lead.source,
        notes: lead.notes, rating: lead.rating, assignedToId: lead.assignedToId || null,
      }, token);
      setLeads(ls => ls.map(l => l.id === lead.id ? { ...l, status: newStatus } : l));
    } catch (err) { alert("Update failed: " + err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(lead) {
    if (!confirm(`Delete lead ${lead.firstName} ${lead.lastName}?`)) return;
    try {
      await apiCall("DELETE", `/api/leads/${lead.id}`, null, token);
      setLeads(ls => ls.filter(l => l.id !== lead.id)); setSel(null);
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="page-sub">{leads.length} records · {leads.filter(l => l.status === "Qualified").length} qualified.</p>
        </div>
        <div className="row">
          <button className="btn"><Icon.Download size={14}/> Export</button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)} disabled={showForm}><Icon.Plus size={14}/> New lead</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20, padding: "20px 24px" }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Create new lead</h3>
            <span className="spacer"/>
            <button className="btn btn-ghost btn-icon" onClick={() => { setShowForm(false); setFErr(""); }}><Icon.X size={16}/></button>
          </div>
          {fErr && <div style={{ color:"var(--danger)", fontSize:13, marginBottom:12, padding:"8px 12px", background:"rgba(239,68,68,.08)", borderRadius:8 }}>{fErr}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field"><label className="label">First name *</label><input className="input" value={form.firstName} onChange={e => setF("firstName", e.target.value)} /></div>
              <div className="field"><label className="label">Last name *</label><input className="input" value={form.lastName} onChange={e => setF("lastName", e.target.value)} /></div>
              <div className="field"><label className="label">Email *</label><input className="input" type="email" value={form.email} onChange={e => setF("email", e.target.value)} /></div>
              <div className="field"><label className="label">Phone</label><input className="input" value={form.phone} onChange={e => setF("phone", e.target.value)} /></div>
              <div className="field"><label className="label">Company</label><input className="input" value={form.company} onChange={e => setF("company", e.target.value)} /></div>
              <div className="field"><label className="label">Job title</label><input className="input" value={form.jobTitle} onChange={e => setF("jobTitle", e.target.value)} /></div>
              <div className="field"><label className="label">Source</label>
                <select className="select" value={form.source} onChange={e => setF("source", e.target.value)}>
                  {LEAD_SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field"><label className="label">Rating</label>
                <select className="select" value={form.rating} onChange={e => setF("rating", e.target.value)}>
                  {LEAD_RATINGS.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="field"><label className="label">Status</label>
                <select className="select" value={form.status} onChange={e => setF("status", e.target.value)}>
                  {LEAD_STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field" style={{ gridColumn:"1/-1" }}><label className="label">Notes</label><textarea className="input" rows={2} style={{ resize:"vertical" }} value={form.notes} onChange={e => setF("notes", e.target.value)} /></div>
            </div>
            <div className="row" style={{ marginTop:16, gap:8 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create lead"}</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setShowForm(false); setFErr(""); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input">
            <span className="icon-left"><Icon.Search size={14}/></span>
            <input className="input" placeholder="Search name, company, email…" value={search} onChange={handleSearch} />
          </div>
          <select className="select" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {LEAD_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          {(search || filter) && (
            <button className="btn btn-ghost" onClick={() => { setSearch(""); setFilter(""); load("", ""); }}><Icon.X size={12}/> Clear</button>
          )}
        </div>
        <div className="table-wrap">
          {loading ? <Spinner /> : (
            <table className="table">
              <thead>
                <tr>
                  <th>Contact</th><th className="hide-md">Company</th><th>Status</th>
                  <th className="hide-lg">Rating</th><th className="hide-md">Source</th>
                  <th className="hide-md">Assigned to</th><th></th>
                </tr>
              </thead>
              <tbody>
                {leads.length === 0 ? (
                  <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 24, fontSize: 13 }}>No leads found.</td></tr>
                ) : leads.map((l) => (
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
                    <td><span className={"badge " + (LEAD_STATUS_TONE[l.status] || "gray")}><span className="dot"/>{l.status}</span></td>
                    <td className="hide-lg"><span className={"badge " + (RATING_TONE[l.rating] || "gray")}><span className="dot"/>{l.rating}</span></td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{l.source}</td>
                    <td className="hide-md">
                      <div className="row" style={{ gap: 8 }}>
                        <div className={"avatar " + avatarHue(l.assignedTo?.name)} style={{ width: 22, height: 22, fontSize: 9 }}>{initials(l.assignedTo?.name)}</div>
                        <span className="muted" style={{ fontSize: 12 }}>{l.assignedTo?.name || "—"}</span>
                      </div>
                    </td>
                    <td><button className="btn btn-ghost btn-icon" onClick={e => e.stopPropagation()}><Icon.More size={14}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="lead" title={active && (active.firstName + " " + active.lastName)}
        subtitle={active && (active.company || active.email)}
        status={active?.status} statusTone={active && LEAD_STATUS_TONE[active.status]}
        statusPath={active && <StatusPath steps={LEAD_PATH} terminal={LEAD_TERMINAL} current={active.status} />}
        actions={
          <React.Fragment>
            {user?.role === "admin" && (
              <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => handleDelete(active)}><Icon.Trash size={14}/></button>
            )}
            <span className="spacer"/>
            <select className="select" style={{ width: 140 }}
              value={active?.status || ""} disabled={saving}
              onChange={e => changeStatus(active, e.target.value)}>
              {LEAD_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </React.Fragment>
        }
      >
        {active && (
          <React.Fragment>
            <FieldGroup title="Contact">
              <Field label="First name"  value={active.firstName} />
              <Field label="Last name"   value={active.lastName} />
              <Field label="Email"       value={active.email} />
              <Field label="Phone"       value={active.phone} mono />
              <Field label="Job title"   value={active.jobTitle} />
              <Field label="Rating"      value={active.rating} />
              <Field label="Source"      value={active.source} />
              <Field label="Assigned to" value={active.assignedTo?.name} />
              <Field label="Created"     value={fmtDate(active.createdAt)} />
            </FieldGroup>
            {active.notes && (
              <FieldGroup title="Notes" cols={1}>
                <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                  {active.notes}
                </div>
              </FieldGroup>
            )}
          </React.Fragment>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// OPPORTUNITIES
// ============================================================
const OPP_STAGES    = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
const OPP_PATH      = ["Prospecting", "Qualification", "Proposal", "Negotiation"];
const OPP_TERMINAL  = ["Closed Won", "Closed Lost"];
const OPP_TONE      = { Prospecting: "info", Qualification: "primary", Proposal: "warn", Negotiation: "gold", "Closed Won": "good", "Closed Lost": "gray" };

function Opportunities({ user, token }) {
  const [opps,     setOpps]     = useS([]);
  const [loading,  setLoading]  = useS(true);
  const [sel,      setSel]      = useS(null);
  const [filter,   setFilter]   = useS("All");
  const [saving,   setSaving]   = useS(false);
  const [showForm, setShowForm] = useS(false);
  const [form,     setForm]     = useS({ name:"", accountName:"", amount:"", stage:"Prospecting", closeDate:"", probability:"", description:"" });
  const [fErr,     setFErr]     = useS("");

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name) { setFErr("Opportunity name is required"); return; }
    setFErr(""); setSaving(true);
    try {
      const no = await apiCall("POST", "/api/opportunities", {
        name: form.name, accountName: form.accountName || undefined,
        amount: form.amount ? Number(form.amount) : undefined,
        stage: form.stage,
        closeDate: form.closeDate || undefined,
        probability: form.probability ? Number(form.probability) : undefined,
        description: form.description || undefined,
      }, token);
      setOpps(os => [no, ...os]);
      setShowForm(false);
      setForm({ name:"", accountName:"", amount:"", stage:"Prospecting", closeDate:"", probability:"", description:"" });
    } catch (err) { setFErr(err.message); }
    finally { setSaving(false); }
  }

  useE(() => {
    const p = new URLSearchParams({ limit: 50 });
    if (filter !== "All") p.set("stage", filter);
    setLoading(true);
    apiCall("GET", `/api/opportunities?${p}`, null, token)
      .then(d => setOpps(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, filter]);

  const active = useM(() => opps.find(o => o.id === sel), [opps, sel]);

  async function changeStage(opp, newStage) {
    setSaving(true);
    try {
      await apiCall("PUT", `/api/opportunities/${opp.id}`, {
        name: opp.name, accountName: opp.accountName, amount: opp.amount,
        stage: newStage, closeDate: opp.closeDate, probability: opp.probability,
        description: opp.description, type: opp.type, leadId: opp.leadId,
        assignedToId: opp.assignedToId || null,
      }, token);
      setOpps(os => os.map(o => o.id === opp.id ? { ...o, stage: newStage } : o));
    } catch (err) { alert("Update failed: " + err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(opp) {
    if (!confirm(`Delete opportunity "${opp.name}"?`)) return;
    try {
      await apiCall("DELETE", `/api/opportunities/${opp.id}`, null, token);
      setOpps(os => os.filter(o => o.id !== opp.id)); setSel(null);
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Opportunities</h1>
          <p className="page-sub">{opps.length} deals · {opps.filter(o => !["Closed Won","Closed Lost"].includes(o.stage)).length} active.</p>
        </div>
        <div className="row">
          <button className="btn btn-primary" onClick={() => setShowForm(true)} disabled={showForm}><Icon.Plus size={14}/> New opportunity</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20, padding: "20px 24px" }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Create new opportunity</h3>
            <span className="spacer"/>
            <button className="btn btn-ghost btn-icon" onClick={() => { setShowForm(false); setFErr(""); }}><Icon.X size={16}/></button>
          </div>
          {fErr && <div style={{ color:"var(--danger)", fontSize:13, marginBottom:12, padding:"8px 12px", background:"rgba(239,68,68,.08)", borderRadius:8 }}>{fErr}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field" style={{ gridColumn:"1/-1" }}><label className="label">Opportunity name *</label><input className="input" value={form.name} onChange={e => setF("name", e.target.value)} /></div>
              <div className="field"><label className="label">Account name</label><input className="input" value={form.accountName} onChange={e => setF("accountName", e.target.value)} /></div>
              <div className="field"><label className="label">Amount (₹)</label><input className="input" type="number" min="0" value={form.amount} onChange={e => setF("amount", e.target.value)} /></div>
              <div className="field"><label className="label">Stage</label>
                <select className="select" value={form.stage} onChange={e => setF("stage", e.target.value)}>
                  {OPP_STAGES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field"><label className="label">Probability (%)</label><input className="input" type="number" min="0" max="100" value={form.probability} onChange={e => setF("probability", e.target.value)} /></div>
              <div className="field"><label className="label">Close date</label><input className="input" type="date" value={form.closeDate} onChange={e => setF("closeDate", e.target.value)} /></div>
              <div className="field" style={{ gridColumn:"1/-1" }}><label className="label">Description</label><textarea className="input" rows={2} style={{ resize:"vertical" }} value={form.description} onChange={e => setF("description", e.target.value)} /></div>
            </div>
            <div className="row" style={{ marginTop:16, gap:8 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create opportunity"}</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setShowForm(false); setFErr(""); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="tabs">
        {["All", ...OPP_STAGES].map(s => (
          <button key={s} className="tab" aria-selected={filter === s} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      <div className="table-card">
        <div className="table-wrap">
          {loading ? <Spinner /> : (
            <table className="table">
              <thead>
                <tr>
                  <th>Opportunity</th><th className="hide-md">Account</th><th>Stage</th>
                  <th className="hide-md">Amount</th><th className="hide-lg">Close date</th>
                  <th className="hide-md">Assigned</th><th></th>
                </tr>
              </thead>
              <tbody>
                {opps.length === 0 ? (
                  <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 24, fontSize: 13 }}>No opportunities found.</td></tr>
                ) : opps.map(o => (
                  <tr key={o.id} onClick={() => setSel(o.id)}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <div className={"avatar " + avatarHue(o.name)} style={{ width: 28, height: 28, fontSize: 10 }}>
                          {initials(o.name)}
                        </div>
                        <span style={{ fontWeight: 600 }}>{o.name}</span>
                      </div>
                    </td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{o.accountName || "—"}</td>
                    <td><span className={"badge " + (OPP_TONE[o.stage] || "gray")}><span className="dot"/>{o.stage}</span></td>
                    <td className="hide-md" style={{ fontWeight: 600 }}>{o.amount ? fmtINRk(o.amount) : "—"}</td>
                    <td className="hide-lg muted" style={{ fontSize: 12 }}>{o.closeDate ? new Date(o.closeDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}</td>
                    <td className="hide-md">
                      <div className="row" style={{ gap: 8 }}>
                        <div className={"avatar " + avatarHue(o.assignedTo?.name)} style={{ width: 22, height: 22, fontSize: 9 }}>{initials(o.assignedTo?.name)}</div>
                        <span className="muted" style={{ fontSize: 12 }}>{o.assignedTo?.name || "—"}</span>
                      </div>
                    </td>
                    <td><button className="btn btn-ghost btn-icon" onClick={e => e.stopPropagation()}><Icon.More size={14}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="opp" title={active?.name}
        subtitle={active && (active.accountName || "No account")}
        status={active?.stage} statusTone={active && OPP_TONE[active.stage]}
        statusPath={active && <StatusPath steps={OPP_PATH} terminal={OPP_TERMINAL} current={active.stage} />}
        actions={
          <React.Fragment>
            {user?.role === "admin" && (
              <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => handleDelete(active)}><Icon.Trash size={14}/></button>
            )}
            <span className="spacer"/>
            <select className="select" style={{ width: 160 }}
              value={active?.stage || ""} disabled={saving}
              onChange={e => changeStage(active, e.target.value)}>
              {OPP_STAGES.map(s => <option key={s}>{s}</option>)}
            </select>
          </React.Fragment>
        }
      >
        {active && (
          <React.Fragment>
            <div className="drawer-hero-row">
              <div className="drawer-hero">
                <div className="drawer-hero-label">Amount</div>
                <div className="drawer-hero-value">{active.amount ? fmtINR(active.amount) : "—"}</div>
              </div>
              <div className="drawer-hero">
                <div className="drawer-hero-label">Probability</div>
                <div className="drawer-hero-value">{active.probability != null ? active.probability + "%" : "—"}</div>
              </div>
              <div className="drawer-hero">
                <div className="drawer-hero-label">Weighted</div>
                <div className="drawer-hero-value">{(active.amount && active.probability) ? fmtINRk(active.amount * active.probability / 100) : "—"}</div>
              </div>
            </div>
            <FieldGroup title="Details">
              <Field label="Account"     value={active.accountName} />
              <Field label="Type"        value={active.type} />
              <Field label="Close date"  value={active.closeDate ? new Date(active.closeDate).toLocaleDateString("en-IN") : "—"} />
              <Field label="Assigned to" value={active.assignedTo?.name} />
              <Field label="Created"     value={fmtDate(active.createdAt)} />
            </FieldGroup>
            {active.description && (
              <FieldGroup title="Description" cols={1}>
                <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                  {active.description}
                </div>
              </FieldGroup>
            )}
          </React.Fragment>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// CASES
// ============================================================
const CASE_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const CASE_PATH     = ["Open", "In Progress", "Resolved"];
const CASE_TERMINAL = ["Closed"];
const CASE_TONE     = { Open: "danger", "In Progress": "warn", Resolved: "good", Closed: "gray" };
const PRIO_TONE     = { Low: "info", Medium: "warn", High: "danger", Critical: "danger" };

const CASE_TYPES = ["Question","Problem","Feature Request","Other"];
const CASE_PRIOS = ["Low","Medium","High","Critical"];

function Cases({ user, token }) {
  const [cases,    setCases]    = useS([]);
  const [loading,  setLoading]  = useS(true);
  const [sel,      setSel]      = useS(null);
  const [filter,   setFilter]   = useS("All");
  const [saving,   setSaving]   = useS(false);
  const [showForm, setShowForm] = useS(false);
  const [form,     setForm]     = useS({ subject:"", description:"", priority:"Medium", type:"Problem", accountName:"", contactName:"", contactEmail:"" });
  const [fErr,     setFErr]     = useS("");

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.subject) { setFErr("Subject is required"); return; }
    setFErr(""); setSaving(true);
    try {
      const nc = await apiCall("POST", "/api/cases", { ...form }, token);
      setCases(cs => [nc, ...cs]);
      setShowForm(false);
      setForm({ subject:"", description:"", priority:"Medium", type:"Problem", accountName:"", contactName:"", contactEmail:"" });
    } catch (err) { setFErr(err.message); }
    finally { setSaving(false); }
  }

  useE(() => {
    const p = new URLSearchParams({ limit: 50 });
    if (filter !== "All") p.set("status", filter);
    setLoading(true);
    apiCall("GET", `/api/cases?${p}`, null, token)
      .then(d => setCases(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, filter]);

  const active = useM(() => cases.find(c => c.id === sel), [cases, sel]);

  async function changeStatus(c, newStatus) {
    setSaving(true);
    try {
      await apiCall("PUT", `/api/cases/${c.id}`, {
        subject: c.subject, description: c.description, status: newStatus,
        priority: c.priority, type: c.type, accountName: c.accountName,
        contactName: c.contactName, contactEmail: c.contactEmail,
        resolution: c.resolution, assignedToId: c.assignedToId || null,
      }, token);
      setCases(cs => cs.map(x => x.id === c.id ? { ...x, status: newStatus } : x));
    } catch (err) { alert("Update failed: " + err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(c) {
    if (!confirm(`Delete case "${c.subject}"?`)) return;
    try {
      await apiCall("DELETE", `/api/cases/${c.id}`, null, token);
      setCases(cs => cs.filter(x => x.id !== c.id)); setSel(null);
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Cases</h1>
          <p className="page-sub">{cases.length} total · {cases.filter(c => c.status === "Open").length} open.</p>
        </div>
        <div className="row">
          <button className="btn btn-primary" onClick={() => setShowForm(true)} disabled={showForm}><Icon.Plus size={14}/> New case</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20, padding: "20px 24px" }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Create new case</h3>
            <span className="spacer"/>
            <button className="btn btn-ghost btn-icon" onClick={() => { setShowForm(false); setFErr(""); }}><Icon.X size={16}/></button>
          </div>
          {fErr && <div style={{ color:"var(--danger)", fontSize:13, marginBottom:12, padding:"8px 12px", background:"rgba(239,68,68,.08)", borderRadius:8 }}>{fErr}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field" style={{ gridColumn:"1/-1" }}><label className="label">Subject *</label><input className="input" value={form.subject} onChange={e => setF("subject", e.target.value)} /></div>
              <div className="field"><label className="label">Priority</label>
                <select className="select" value={form.priority} onChange={e => setF("priority", e.target.value)}>
                  {CASE_PRIOS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="field"><label className="label">Type</label>
                <select className="select" value={form.type} onChange={e => setF("type", e.target.value)}>
                  {CASE_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="field"><label className="label">Account name</label><input className="input" value={form.accountName} onChange={e => setF("accountName", e.target.value)} /></div>
              <div className="field"><label className="label">Contact name</label><input className="input" value={form.contactName} onChange={e => setF("contactName", e.target.value)} /></div>
              <div className="field"><label className="label">Contact email</label><input className="input" type="email" value={form.contactEmail} onChange={e => setF("contactEmail", e.target.value)} /></div>
              <div className="field" style={{ gridColumn:"1/-1" }}><label className="label">Description</label><textarea className="input" rows={3} style={{ resize:"vertical" }} value={form.description} onChange={e => setF("description", e.target.value)} /></div>
            </div>
            <div className="row" style={{ marginTop:16, gap:8 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create case"}</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setShowForm(false); setFErr(""); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="tabs">
        {["All", ...CASE_STATUSES].map(s => (
          <button key={s} className="tab" aria-selected={filter === s} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      <div className="table-card">
        <div className="table-wrap">
          {loading ? <Spinner /> : (
            <table className="table">
              <thead>
                <tr>
                  <th>Subject</th><th className="hide-md">Account</th><th>Status</th>
                  <th>Priority</th><th className="hide-md">Contact</th>
                  <th className="hide-md">Assigned</th><th></th>
                </tr>
              </thead>
              <tbody>
                {cases.length === 0 ? (
                  <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 24, fontSize: 13 }}>No cases found.</td></tr>
                ) : cases.map(c => (
                  <tr key={c.id} onClick={() => setSel(c.id)}>
                    <td style={{ fontWeight: 600 }}>{c.subject}</td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{c.accountName || "—"}</td>
                    <td><span className={"badge " + (CASE_TONE[c.status] || "gray")}><span className="dot"/>{c.status}</span></td>
                    <td><span className={"badge " + (PRIO_TONE[c.priority] || "gray")}>{c.priority}</span></td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{c.contactName || "—"}</td>
                    <td className="hide-md">
                      <div className="row" style={{ gap: 8 }}>
                        <div className={"avatar " + avatarHue(c.assignedTo?.name)} style={{ width: 22, height: 22, fontSize: 9 }}>{initials(c.assignedTo?.name)}</div>
                        <span className="muted" style={{ fontSize: 12 }}>{c.assignedTo?.name || "—"}</span>
                      </div>
                    </td>
                    <td><button className="btn btn-ghost btn-icon" onClick={e => e.stopPropagation()}><Icon.More size={14}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="case" title={active?.subject}
        subtitle={active && (active.accountName || active.contactName || "No account")}
        status={active?.status} statusTone={active && CASE_TONE[active.status]}
        statusPath={active && <StatusPath steps={CASE_PATH} terminal={CASE_TERMINAL} current={active.status} />}
        actions={
          <React.Fragment>
            {user?.role === "admin" && (
              <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => handleDelete(active)}><Icon.Trash size={14}/></button>
            )}
            <span className="spacer"/>
            <select className="select" style={{ width: 140 }}
              value={active?.status || ""} disabled={saving}
              onChange={e => changeStatus(active, e.target.value)}>
              {CASE_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </React.Fragment>
        }
      >
        {active && (
          <React.Fragment>
            <FieldGroup title="Case details">
              <Field label="Priority"      value={active.priority} />
              <Field label="Type"          value={active.type} />
              <Field label="Account"       value={active.accountName} />
              <Field label="Contact"       value={active.contactName} />
              <Field label="Contact email" value={active.contactEmail} />
              <Field label="Assigned to"  value={active.assignedTo?.name} />
              <Field label="Created"       value={fmtDate(active.createdAt)} />
            </FieldGroup>
            {active.description && (
              <FieldGroup title="Description" cols={1}>
                <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                  {active.description}
                </div>
              </FieldGroup>
            )}
            {active.resolution && (
              <FieldGroup title="Resolution" cols={1}>
                <div style={{ background: "rgba(34,197,94,.06)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid rgba(34,197,94,.2)" }}>
                  {active.resolution}
                </div>
              </FieldGroup>
            )}
          </React.Fragment>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// ACCOUNTS
// ============================================================
const ACCOUNT_TYPES = ["Customer","Partner","Prospect","Vendor","Other"];
const ACCOUNT_INDUSTRIES = ["Technology","Finance","Healthcare","Manufacturing","Retail","Education","Real Estate","Consulting","Media","Other"];

function Accounts({ user, token }) {
  const [accounts, setAccounts] = useS([]);
  const [loading,  setLoading]  = useS(true);
  const [sel,      setSel]      = useS(null);
  const [search,   setSearch]   = useS("");
  const [showForm, setShowForm] = useS(false);
  const [form,     setForm]     = useS({ name:"", type:"Customer", industry:"Technology", website:"", phone:"", billingCity:"", billingState:"", billingCountry:"India" });
  const [fErr,     setFErr]     = useS("");
  const [saving,   setSaving]   = useS(false);
  const timer = useR(null);

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name) { setFErr("Account name is required"); return; }
    setFErr(""); setSaving(true);
    try {
      const na = await apiCall("POST", "/api/accounts", { ...form, website: form.website || undefined, phone: form.phone || undefined }, token);
      setAccounts(as => [na, ...as]);
      setShowForm(false);
      setForm({ name:"", type:"Customer", industry:"Technology", website:"", phone:"", billingCity:"", billingState:"", billingCountry:"India" });
    } catch (err) { setFErr(err.message); }
    finally { setSaving(false); }
  }

  function load(q) {
    const p = new URLSearchParams({ limit: 50 });
    if (q) p.set("search", q);
    setLoading(true);
    apiCall("GET", `/api/accounts?${p}`, null, token)
      .then(d => setAccounts(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useE(() => { load(""); }, [token]);

  function handleSearch(e) {
    const v = e.target.value; setSearch(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => load(v), 500);
  }

  const active = useM(() => accounts.find(a => a.id === sel), [accounts, sel]);

  async function handleDelete(a) {
    if (!confirm(`Delete account "${a.name}"?`)) return;
    try {
      await apiCall("DELETE", `/api/accounts/${a.id}`, null, token);
      setAccounts(as => as.filter(x => x.id !== a.id)); setSel(null);
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-sub">{accounts.length} accounts.</p>
        </div>
        <div className="row">
          <button className="btn btn-primary" onClick={() => setShowForm(true)} disabled={showForm}><Icon.Plus size={14}/> New account</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20, padding: "20px 24px" }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Create new account</h3>
            <span className="spacer"/>
            <button className="btn btn-ghost btn-icon" onClick={() => { setShowForm(false); setFErr(""); }}><Icon.X size={16}/></button>
          </div>
          {fErr && <div style={{ color:"var(--danger)", fontSize:13, marginBottom:12, padding:"8px 12px", background:"rgba(239,68,68,.08)", borderRadius:8 }}>{fErr}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field" style={{ gridColumn:"1/-1" }}><label className="label">Account name *</label><input className="input" value={form.name} onChange={e => setF("name", e.target.value)} /></div>
              <div className="field"><label className="label">Type</label>
                <select className="select" value={form.type} onChange={e => setF("type", e.target.value)}>
                  {ACCOUNT_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="field"><label className="label">Industry</label>
                <select className="select" value={form.industry} onChange={e => setF("industry", e.target.value)}>
                  {ACCOUNT_INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div className="field"><label className="label">Website</label><input className="input" value={form.website} onChange={e => setF("website", e.target.value)} /></div>
              <div className="field"><label className="label">Phone</label><input className="input" value={form.phone} onChange={e => setF("phone", e.target.value)} /></div>
              <div className="field"><label className="label">City</label><input className="input" value={form.billingCity} onChange={e => setF("billingCity", e.target.value)} /></div>
              <div className="field"><label className="label">State</label><input className="input" value={form.billingState} onChange={e => setF("billingState", e.target.value)} /></div>
              <div className="field"><label className="label">Country</label><input className="input" value={form.billingCountry} onChange={e => setF("billingCountry", e.target.value)} /></div>
            </div>
            <div className="row" style={{ marginTop:16, gap:8 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create account"}</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setShowForm(false); setFErr(""); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input">
            <span className="icon-left"><Icon.Search size={14}/></span>
            <input className="input" placeholder="Search name, industry, city…" value={search} onChange={handleSearch} />
          </div>
        </div>
        <div className="table-wrap">
          {loading ? <Spinner /> : (
            <table className="table">
              <thead>
                <tr>
                  <th>Account</th><th className="hide-md">Industry</th><th className="hide-md">Type</th>
                  <th className="hide-lg">Revenue</th><th className="hide-md">Contacts</th><th></th>
                </tr>
              </thead>
              <tbody>
                {accounts.length === 0 ? (
                  <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 24, fontSize: 13 }}>No accounts found.</td></tr>
                ) : accounts.map(a => (
                  <tr key={a.id} onClick={() => setSel(a.id)}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <div className={"avatar " + avatarHue(a.name)} style={{ width: 28, height: 28, fontSize: 10 }}>{initials(a.name)}</div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{a.name}</div>
                          <div className="muted" style={{ fontSize: 11 }}>{a.billingCity}{a.billingState ? ", " + a.billingState : ""}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{a.industry || "—"}</td>
                    <td className="hide-md">
                      {a.type && <span className="badge info">{a.type}</span>}
                    </td>
                    <td className="hide-lg" style={{ fontWeight: 500 }}>{a.annualRevenue ? fmtINRk(a.annualRevenue) : "—"}</td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{a._count?.contacts ?? 0} contacts</td>
                    <td><button className="btn btn-ghost btn-icon" onClick={e => e.stopPropagation()}><Icon.More size={14}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="account" title={active?.name}
        subtitle={active && (active.industry || active.type || "Account")}
        actions={
          <React.Fragment>
            {user?.role === "admin" && (
              <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => handleDelete(active)}><Icon.Trash size={14}/></button>
            )}
            <span className="spacer"/>
            <button className="btn btn-primary"><Icon.Edit size={14}/> Edit</button>
          </React.Fragment>
        }
      >
        {active && (
          <React.Fragment>
            <div className="drawer-hero-row">
              <div className="drawer-hero">
                <div className="drawer-hero-label">Lifetime value</div>
                <div className="drawer-hero-value">{active.annualRevenue ? fmtINRk(active.annualRevenue) : "—"}</div>
              </div>
              <div className="drawer-hero">
                <div className="drawer-hero-label">Employees</div>
                <div className="drawer-hero-value">{active.employees ?? "—"}</div>
              </div>
              <div className="drawer-hero">
                <div className="drawer-hero-label">Contacts</div>
                <div className="drawer-hero-value">{active._count?.contacts ?? 0}</div>
              </div>
            </div>
            <FieldGroup title="Account info">
              <Field label="Type"       value={active.type} />
              <Field label="Industry"   value={active.industry} />
              <Field label="Website"    value={active.website} />
              <Field label="Phone"      value={active.phone} mono />
              <Field label="City"       value={active.billingCity} />
              <Field label="State"      value={active.billingState} />
              <Field label="Country"    value={active.billingCountry} />
              <Field label="Created by" value={active.createdBy?.name} />
            </FieldGroup>
            {active.description && (
              <FieldGroup title="Description" cols={1}>
                <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                  {active.description}
                </div>
              </FieldGroup>
            )}
          </React.Fragment>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// CAMPAIGN  (static call list — connects to contacts API)
// ============================================================
const CAMP_STATUSES = ["Not Called", "Called", "Lead", "Not Interested", "Callback"];
const CAMP_TONE = { "Not Called": "gray", Called: "info", Lead: "good", "Not Interested": "danger", Callback: "warn" };
const CAMPAIGNS = [
  { id: 1, customerName: "Rajesh Kumar",   mobile: "+91 98765 11001", place: "Mumbai",    status: "Called",          notes: "Interested in 10-seat plan.", createdAt: "May 14, 2026" },
  { id: 2, customerName: "Sunita Sharma",  mobile: "+91 99001 22033", place: "Delhi",     status: "Callback",        notes: "Call back Thursday 3 PM.",    createdAt: "May 14, 2026" },
  { id: 3, customerName: "Mohan Gupta",    mobile: "+91 98111 33044", place: "Ahmedabad", status: "Lead",            notes: "Converted to lead.",           createdAt: "May 13, 2026" },
  { id: 4, customerName: "Kavitha Rajan",  mobile: "+91 70455 44055", place: "Chennai",   status: "Not Called",      notes: "",                             createdAt: "May 13, 2026" },
  { id: 5, customerName: "Pankaj Mishra",  mobile: "+91 88990 55066", place: "Lucknow",   status: "Not Interested",  notes: "Budget constraints.",          createdAt: "May 12, 2026" },
  { id: 6, customerName: "Ananya Das",     mobile: "+91 91234 66077", place: "Kolkata",   status: "Called",          notes: "Demo scheduled Monday.",       createdAt: "May 12, 2026" },
  { id: 7, customerName: "Suresh Pillai",  mobile: "+91 80123 77088", place: "Kochi",     status: "Lead",            notes: "Very interested.",             createdAt: "May 11, 2026" },
  { id: 8, customerName: "Ritu Agarwal",   mobile: "+91 75678 88099", place: "Jaipur",    status: "Not Called",      notes: "",                             createdAt: "May 11, 2026" },
];

function Campaign({ user, token }) {
  const [sel,    setSel]    = useS(null);
  const [search, setSearch] = useS("");
  const [filter, setFilter] = useS("");
  const list = CAMPAIGNS.filter(r => {
    const ms = !search || (r.customerName + r.mobile + r.place).toLowerCase().includes(search.toLowerCase());
    return ms && (!filter || r.status === filter);
  });
  const active = CAMPAIGNS.find(r => r.id === sel);

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Campaign Calls</h1>
          <p className="page-sub">{CAMPAIGNS.length} call records · {CAMPAIGNS.filter(c => c.status === "Lead").length} qualified.</p>
        </div>
        <div className="row">
          <button className="btn btn-primary"><Icon.Plus size={14}/> Add record</button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input">
            <span className="icon-left"><Icon.Search size={14}/></span>
            <input className="input" placeholder="Search name, mobile or place…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="select" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {CAMP_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th><th>Mobile</th><th className="hide-md">Place</th><th>Status</th><th className="hide-md">Created</th>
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
                  <td><span className={"badge " + (CAMP_TONE[r.status] || "gray")}><span className="dot"/>{r.status}</span></td>
                  <td className="hide-md muted" style={{ fontSize: 12 }}>{r.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="campaign" title={active?.customerName}
        subtitle={active && (active.place + " · " + active.mobile)}
        status={active?.status} statusTone={active && CAMP_TONE[active.status]}
        actions={<React.Fragment><span className="spacer"/><button className="btn"><Icon.Edit size={14}/> Edit</button><button className="btn btn-primary"><Icon.PhoneCall size={14}/> Call</button></React.Fragment>}
      >
        {active && (
          <React.Fragment>
            <FieldGroup title="Customer">
              <Field label="Name"    value={active.customerName} />
              <Field label="Mobile"  value={active.mobile} mono />
              <Field label="Place"   value={active.place} />
              <Field label="Status"  value={active.status} />
              <Field label="Created" value={active.createdAt} />
            </FieldGroup>
            {active.notes && (
              <FieldGroup title="Notes" cols={1}>
                <div style={{ background: "var(--surface-2)", padding: 14, borderRadius: 8, fontSize: 13, lineHeight: 1.55, border: "1px solid var(--hairline)" }}>
                  {active.notes}
                </div>
              </FieldGroup>
            )}
          </React.Fragment>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// DOCUMENTS
// ============================================================
function docType(mime) {
  if (!mime) return "doc";
  if (mime.includes("pdf")) return "pdf";
  if (mime.includes("sheet") || mime.includes("excel") || mime.includes("csv")) return "xls";
  if (mime.includes("image")) return "img";
  return "doc";
}
const DOC_LABELS = { pdf: "PDF", xls: "XLS", doc: "DOC", img: "IMG" };

function Documents({ user, token }) {
  const [docs,       setDocs]       = useS([]);
  const [loading,    setLoading]    = useS(true);
  const [sel,        setSel]        = useS(null);
  const [uploading,  setUploading]  = useS(false);
  const [downloading,setDownloading]= useS(null);
  const fileRef = React.useRef(null);

  function load() {
    setLoading(true);
    apiCall("GET", "/api/documents", null, token)
      .then(setDocs).catch(() => {}).finally(() => setLoading(false));
  }

  useE(() => { load(); }, [token]);

  const active = useM(() => docs.find(d => d.id === sel), [docs, sel]);

  async function handleUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("name", file.name);
    try {
      const doc = await uploadFile("/api/documents", fd, token);
      setDocs(d => [doc, ...d]);
    } catch (err) { alert("Upload failed: " + err.message); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  }

  async function handleDownload(doc) {
    setDownloading(doc.id);
    try {
      await downloadFile(`/api/documents/${doc.id}/file`, doc.originalName, token);
    } catch (err) { alert("Download failed: " + err.message); }
    finally { setDownloading(null); }
  }

  async function handleDelete(doc) {
    if (!confirm(`Delete "${doc.originalName}"?`)) return;
    try {
      await apiCall("DELETE", `/api/documents/${doc.id}`, null, token);
      setDocs(d => d.filter(x => x.id !== doc.id));
      if (sel === doc.id) setSel(null);
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  const canDelete = (doc) => user?.role === "admin" || doc.uploadedById === user?.id;

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="page-sub">{docs.length} files · stored securely on your server.</p>
        </div>
        <div className="row">
          <input ref={fileRef} type="file" style={{ display: "none" }} onChange={handleUpload} />
          <button className="btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Icon.Upload size={14}/> {uploading ? "Uploading…" : "Upload file"}
          </button>
        </div>
      </div>

      {loading ? <Spinner /> : docs.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <Icon.FileText size={36} style={{ opacity: 0.2, marginBottom: 12 }} />
          <div className="muted" style={{ fontSize: 13 }}>No documents yet. Upload your first file above.</div>
        </div>
      ) : (
        <div className="doc-grid">
          {docs.map(d => {
            const dt = docType(d.mimeType);
            const isDown = downloading === d.id;
            return (
              <div key={d.id} className="doc-card" onClick={() => setSel(d.id)}
                style={{ position: "relative" }}>
                <div className={"doc-thumb " + dt}>
                  <Icon.FileText size={32} stroke={1.5} />
                  <span className="doc-thumb-label">{DOC_LABELS[dt]}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</div>
                <div className="row" style={{ marginTop: 6, gap: 6 }}>
                  <div className={"avatar " + avatarHue(d.uploaderName)} style={{ width: 18, height: 18, fontSize: 8 }}>{initials(d.uploaderName)}</div>
                  <span className="muted" style={{ fontSize: 11 }}>{d.uploaderName}</span>
                  <span className="spacer"/>
                  <span className="muted" style={{ fontSize: 11 }}>{fmtDate(d.createdAt)}</span>
                </div>
                <button
                  className="btn btn-ghost"
                  title={isDown ? "Downloading…" : "Download"}
                  disabled={isDown}
                  style={{ marginTop: 8, width: "100%", justifyContent: "center", gap: 6, fontSize: 12, padding: "6px 0", borderTop: "1px solid var(--hairline)" }}
                  onClick={(e) => { e.stopPropagation(); handleDownload(d); }}
                >
                  <Icon.Download size={13} />
                  {isDown ? "Downloading…" : "Download"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="doc" title={active?.name}
        subtitle={active && (fmtSize(active.size) + " · " + (DOC_LABELS[docType(active.mimeType)] || "FILE"))}
        actions={
          <React.Fragment>
            {active && canDelete(active) && (
              <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => handleDelete(active)}><Icon.Trash size={14}/></button>
            )}
            <span className="spacer"/>
            <button className="btn" onClick={() => active && handleDownload(active)}
              disabled={downloading === active?.id}>
              <Icon.Download size={14}/> {downloading === active?.id ? "Downloading…" : "Download"}
            </button>
          </React.Fragment>
        }
      >
        {active && (
          <React.Fragment>
            <div style={{ aspectRatio: "16/10", borderRadius: 12, background: "var(--surface-2)", display: "grid", placeItems: "center", border: "1px solid var(--hairline)", marginBottom: 4 }}>
              <div className={"doc-thumb " + docType(active.mimeType)} style={{ width: 120, height: 90, aspectRatio: "unset" }}>
                <Icon.FileText size={36} stroke={1.4} />
              </div>
            </div>
            <FieldGroup title="File details">
              <Field label="File name"   value={active.originalName} full />
              <Field label="Type"        value={DOC_LABELS[docType(active.mimeType)]} />
              <Field label="Size"        value={fmtSize(active.size)} />
              <Field label="Uploaded by" value={active.uploaderName} />
              <Field label="Uploaded"    value={fmtDate(active.createdAt)} />
            </FieldGroup>
            <FieldGroup title="Access" cols={1}>
              <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                <span className="badge primary"><Icon.Eye size={10}/> Viewable by team</span>
                <span className="badge good"><Icon.Shield size={10}/> Server-encrypted</span>
              </div>
            </FieldGroup>
          </React.Fragment>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// USERS — Admin create / HR view-only
// ============================================================
const ROLE_OPTIONS = [
  { value: "admin",    label: "Admin",    desc: "Full access to all modules." },
  { value: "employee", label: "Employee", desc: "Access based on user type (Sales/Service/HR)." },
  { value: "partner",  label: "Partner",  desc: "Leads, opportunities, accounts, documents." },
  { value: "customer", label: "Customer", desc: "Cases and documents only." },
];
const EMPLOYEE_TYPES = ["Sales", "Service", "HR"];

function roleLabel(u) {
  if (u.role === "admin")    return "Admin";
  if (u.role === "partner")  return "Partner";
  if (u.role === "customer") return "Customer";
  return u.userType || "Employee";
}
function roleTone(u) {
  if (u.role === "admin")    return "primary";
  if (u.role === "partner")  return "purple";
  if (u.role === "customer") return "good";
  if (u.userType === "Sales")    return "info";
  if (u.userType === "Service")  return "warn";
  if (u.userType === "HR")       return "gold";
  return "gray";
}

function UsersPage({ user, token }) {
  const isAdmin = user?.role === "admin";
  const [users,    setUsers]    = useS([]);
  const [loading,  setLoading]  = useS(true);
  const [sel,      setSel]      = useS(null);
  const [showForm, setShowForm] = useS(false);
  const [form,     setForm]     = useS({ name: "", email: "", password: "", role: "employee", userType: "Sales", username: "", phone: "" });
  const [fErr,     setFErr]     = useS("");
  const [saving,   setSaving]   = useS(false);

  useE(() => {
    apiCall("GET", "/api/users", null, token)
      .then(setUsers).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const active   = useM(() => users.find(u => u.id === sel), [users, sel]);
  const capacity = users.length;
  const pct      = (capacity / 11) * 100;

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { setFErr("Name, email and password are required"); return; }
    setFErr(""); setSaving(true);
    try {
      const ut = form.role === "employee" ? form.userType
               : form.role === "admin"    ? "System Admin"
               : form.role === "partner"  ? "Partner"
               : "Customer";
      const nu = await apiCall("POST", "/api/users", {
        name: form.name, email: form.email, password: form.password,
        role: form.role, userType: ut,
        username: form.username || undefined,
        phone:    form.phone    || undefined,
      }, token);
      setUsers(us => [...us, nu]);
      setShowForm(false);
      setForm({ name: "", email: "", password: "", role: "employee", userType: "Sales", username: "", phone: "" });
    } catch (err) { setFErr(err.message); }
    finally { setSaving(false); }
  }

  async function handleToggle(u) {
    try {
      const updated = await apiCall("PUT", `/api/users/${u.id}`, { ...u, isActive: !u.isActive }, token);
      setUsers(us => us.map(x => x.id === u.id ? { ...updated, isActive: !u.isActive } : x));
    } catch (err) { alert("Update failed: " + err.message); }
  }

  async function handleResetPw(u) {
    const newPw = prompt(`New password for ${u.name} (min 8 chars):`);
    if (!newPw) return;
    if (newPw.length < 8) { alert("Password must be at least 8 characters"); return; }
    try {
      await apiCall("POST", `/api/users/${u.id}/reset-password`, { newPassword: newPw }, token);
      alert("Password reset successfully.");
    } catch (err) { alert("Reset failed: " + err.message); }
  }

  async function handleDelete(u) {
    if (u.id === user?.id) { alert("You cannot delete your own account."); return; }
    if (!confirm(`Delete user ${u.name}? This cannot be undone.`)) return;
    try {
      await apiCall("DELETE", `/api/users/${u.id}`, null, token);
      setUsers(us => us.filter(x => x.id !== u.id)); setSel(null);
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">User management</h1>
          <p className="page-sub"><b>{capacity}</b> / 11 seats · {isAdmin ? "Full management access" : "View only"}.</p>
        </div>
        <div className="row">
          {isAdmin && (
            <button className="btn btn-primary" disabled={capacity >= 11 || showForm}
              onClick={() => setShowForm(true)}>
              <Icon.Plus size={14}/> New user
            </button>
          )}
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
            <div className="mini-bar" style={{ height: 8 }}>
              <div className="mini-bar-fill" style={{ width: pct + "%" }}/>
            </div>
          </div>
          <div style={{ display: "flex" }}>
            {users.slice(0, 6).map((u, i) => (
              <div key={u.id} className={"avatar " + avatarHue(u.name)}
                style={{ width: 30, height: 30, fontSize: 11, marginLeft: i ? -8 : 0, border: "2px solid var(--surface)" }}
                title={u.name}>{u.name.charAt(0)}</div>
            ))}
            {users.length > 6 && (
              <div style={{ width: 30, height: 30, borderRadius: 999, background: "var(--surface-3)", color: "var(--muted)", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, marginLeft: -8, border: "2px solid var(--surface)" }}>
                +{users.length - 6}
              </div>
            )}
          </div>
        </div>
      </div>

      {showForm && isAdmin && (
        <div className="card" style={{ marginBottom: 20, padding: "20px 24px" }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Create new user</h3>
            <span className="spacer"/>
            <button className="btn btn-ghost btn-icon" onClick={() => { setShowForm(false); setFErr(""); }}><Icon.X size={16}/></button>
          </div>
          {fErr && <div style={{ color: "var(--danger)", fontSize: 13, marginBottom: 12, padding: "8px 12px", background: "rgba(239,68,68,.08)", borderRadius: 8 }}>{fErr}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field"><label className="label">Full name *</label>
                <input className="input" value={form.name} onChange={e => setF("name", e.target.value)} /></div>
              <div className="field"><label className="label">Email *</label>
                <input className="input" type="email" value={form.email} onChange={e => setF("email", e.target.value)} /></div>
              <div className="field"><label className="label">Password *</label>
                <input className="input" type="password" value={form.password} onChange={e => setF("password", e.target.value)} placeholder="Min 8 characters" /></div>
              <div className="field"><label className="label">Phone</label>
                <input className="input" value={form.phone} onChange={e => setF("phone", e.target.value)} /></div>
              <div className="field"><label className="label">Role *</label>
                <select className="select" value={form.role} onChange={e => setF("role", e.target.value)}>
                  {ROLE_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.label} — {r.desc}</option>)}
                </select>
              </div>
              {form.role === "employee" && (
                <div className="field"><label className="label">User type *</label>
                  <select className="select" value={form.userType} onChange={e => setF("userType", e.target.value)}>
                    {EMPLOYEE_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="row" style={{ marginTop: 16, gap: 8 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create user"}</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setShowForm(false); setFErr(""); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-card">
        <div className="table-wrap">
          {loading ? <Spinner /> : (
            <table className="table">
              <thead>
                <tr>
                  <th>User</th><th className="hide-md">Email</th><th>Role / Type</th>
                  <th>Status</th><th className="hide-md">Created</th>{isAdmin && <th></th>}
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={isAdmin ? 6 : 5} className="muted" style={{ textAlign: "center", padding: 24, fontSize: 13 }}>No users found.</td></tr>
                ) : users.map(u => (
                  <tr key={u.id} onClick={() => setSel(u.id)}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <div className={"avatar " + avatarHue(u.name)}>{u.name.charAt(0)}</div>
                        <span style={{ fontWeight: 600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{u.email}</td>
                    <td><span className={"badge " + roleTone(u)}><span className="dot"/>{roleLabel(u)}</span></td>
                    <td><span className={"badge " + (u.isActive ? "good" : "gray")}><span className="dot"/>{u.isActive ? "Active" : "Inactive"}</span></td>
                    <td className="hide-md muted" style={{ fontSize: 12 }}>{fmtDate(u.createdAt)}</td>
                    {isAdmin && (
                      <td onClick={e => e.stopPropagation()}>
                        <div className="row" style={{ gap: 4 }}>
                          <button className="btn btn-ghost btn-icon" title="Reset password" onClick={() => handleResetPw(u)}><Icon.Key size={13}/></button>
                          <button className="btn btn-ghost btn-icon" title={u.isActive ? "Deactivate" : "Activate"} onClick={() => handleToggle(u)}>
                            {u.isActive ? <Icon.Eye size={13}/> : <Icon.Check size={13}/>}
                          </button>
                          {u.id !== user?.id && (
                            <button className="btn btn-ghost btn-icon" style={{ color: "var(--danger)" }} title="Delete" onClick={() => handleDelete(u)}><Icon.Trash size={13}/></button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="user" title={active?.name}
        subtitle={active && (roleLabel(active) + " · " + active.email)}
        status={active && (active.isActive ? "Active" : "Inactive")}
        statusTone={active && (active.isActive ? "good" : "gray")}
        actions={
          isAdmin ? (
            <React.Fragment>
              {active?.id !== user?.id && (
                <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => handleDelete(active)}><Icon.Trash size={14}/></button>
              )}
              <span className="spacer"/>
              <button className="btn" onClick={() => active && handleToggle(active)}>
                {active?.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-primary" onClick={() => active && handleResetPw(active)}>
                <Icon.Key size={14}/> Reset password
              </button>
            </React.Fragment>
          ) : <span className="spacer"/>
        }
      >
        {active && (
          <React.Fragment>
            <FieldGroup title="Account">
              <Field label="Full name"  value={active.name} />
              <Field label="Email"      value={active.email} />
              <Field label="Phone"      value={active.phone} mono />
              <Field label="Username"   value={active.username} />
              <Field label="Role"       value={active.role} />
              <Field label="User type"  value={active.userType} />
              <Field label="Status"     value={active.isActive ? "Active" : "Inactive"} />
              <Field label="Created"    value={fmtDate(active.createdAt)} />
            </FieldGroup>
            <FieldGroup title="Permissions" cols={1}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {active.role === "admin" ? (
                  <>
                    <div className="badge primary" style={{ alignSelf: "flex-start" }}><Icon.Shield size={10}/> Full administrative access</div>
                    <div className="muted" style={{ fontSize: 12 }}>Can manage users, delete records, and configure status paths.</div>
                  </>
                ) : active.role === "partner" ? (
                  <>
                    <div className="badge purple" style={{ alignSelf: "flex-start" }}><Icon.Users size={10}/> Partner access</div>
                    <div className="muted" style={{ fontSize: 12 }}>Can view and manage leads, opportunities, accounts, and documents.</div>
                  </>
                ) : active.role === "customer" ? (
                  <>
                    <div className="badge good" style={{ alignSelf: "flex-start" }}><Icon.Users size={10}/> Customer access</div>
                    <div className="muted" style={{ fontSize: 12 }}>Can view their cases and upload/download documents.</div>
                  </>
                ) : (
                  <>
                    <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                      {active.userType === "Sales"   && <><span className="badge info"><Icon.Check size={10}/> Leads</span><span className="badge info"><Icon.Check size={10}/> Opportunities</span><span className="badge info"><Icon.Check size={10}/> Campaign</span></>}
                      {active.userType === "Service" && <><span className="badge warn"><Icon.Check size={10}/> Cases</span><span className="badge warn"><Icon.Check size={10}/> Accounts</span></>}
                      {active.userType === "HR"      && <><span className="badge gold"><Icon.Check size={10}/> Users (view)</span><span className="badge gold"><Icon.Check size={10}/> Reports</span></>}
                    </div>
                    <div className="muted" style={{ fontSize: 12 }}>Limited to records assigned to {active.name}.</div>
                  </>
                )}
              </div>
            </FieldGroup>
          </React.Fragment>
        )}
      </Drawer>
    </div>
  );
}

// ============================================================
// CONTACTS
// ============================================================
function Contacts({ user, token }) {
  const [contacts, setContacts] = useS([]);
  const [loading,  setLoading]  = useS(true);
  const [sel,      setSel]      = useS(null);
  const [search,   setSearch]   = useS("");
  const [showForm, setShowForm] = useS(false);
  const [form,     setForm]     = useS({ firstName:"", lastName:"", email:"", phone:"", jobTitle:"", department:"", leadSource:"" });
  const [fErr,     setFErr]     = useS("");
  const [saving,   setSaving]   = useS(false);
  const timer = useR(null);

  function load(q) {
    const p = new URLSearchParams({ limit: 50 });
    if (q) p.set("search", q);
    setLoading(true);
    apiCall("GET", `/api/contacts?${p}`, null, token)
      .then(d => setContacts(Array.isArray(d) ? d : (d.data || [])))
      .catch(() => {}).finally(() => setLoading(false));
  }

  useE(() => { load(""); }, [token]);

  function handleSearch(e) {
    const v = e.target.value; setSearch(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => load(v), 500);
  }

  const active = useM(() => contacts.find(c => c.id === sel), [contacts, sel]);

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.firstName || !form.lastName) { setFErr("First name and last name are required"); return; }
    setFErr(""); setSaving(true);
    try {
      const nc = await apiCall("POST", "/api/contacts", {
        firstName: form.firstName, lastName: form.lastName,
        email: form.email || undefined, phone: form.phone || undefined,
        jobTitle: form.jobTitle || undefined, department: form.department || undefined,
        leadSource: form.leadSource || undefined,
      }, token);
      setContacts(cs => [nc, ...cs]);
      setShowForm(false);
      setForm({ firstName:"", lastName:"", email:"", phone:"", jobTitle:"", department:"", leadSource:"" });
    } catch (err) { setFErr(err.message); }
    finally { setSaving(false); }
  }

  async function handleDelete(c) {
    if (!confirm(`Delete contact ${c.firstName} ${c.lastName}?`)) return;
    try {
      await apiCall("DELETE", `/api/contacts/${c.id}`, null, token);
      setContacts(cs => cs.filter(x => x.id !== c.id)); setSel(null);
    } catch (err) { alert("Delete failed: " + err.message); }
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="page-sub">{contacts.length} contacts.</p>
        </div>
        <div className="row">
          <button className="btn btn-primary" onClick={() => setShowForm(true)} disabled={showForm}><Icon.Plus size={14}/> New contact</button>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20, padding: "20px 24px" }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Create new contact</h3>
            <span className="spacer"/>
            <button className="btn btn-ghost btn-icon" onClick={() => { setShowForm(false); setFErr(""); }}><Icon.X size={16}/></button>
          </div>
          {fErr && <div style={{ color:"var(--danger)", fontSize:13, marginBottom:12, padding:"8px 12px", background:"rgba(239,68,68,.08)", borderRadius:8 }}>{fErr}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field"><label className="label">First name *</label><input className="input" value={form.firstName} onChange={e => setF("firstName", e.target.value)} /></div>
              <div className="field"><label className="label">Last name *</label><input className="input" value={form.lastName} onChange={e => setF("lastName", e.target.value)} /></div>
              <div className="field"><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={e => setF("email", e.target.value)} /></div>
              <div className="field"><label className="label">Phone</label><input className="input" value={form.phone} onChange={e => setF("phone", e.target.value)} /></div>
              <div className="field"><label className="label">Job title</label><input className="input" value={form.jobTitle} onChange={e => setF("jobTitle", e.target.value)} /></div>
              <div className="field"><label className="label">Department</label><input className="input" value={form.department} onChange={e => setF("department", e.target.value)} /></div>
              <div className="field"><label className="label">Lead source</label>
                <select className="select" value={form.leadSource} onChange={e => setF("leadSource", e.target.value)}>
                  <option value="">— none —</option>
                  {LEAD_SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="row" style={{ marginTop:16, gap:8 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create contact"}</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setShowForm(false); setFErr(""); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-card">
        <div className="table-toolbar">
          <div className="search-input">
            <span className="icon-left"><Icon.Search size={14}/></span>
            <input className="input" placeholder="Search name, email, company…" value={search} onChange={handleSearch} />
          </div>
        </div>
        <div className="table-wrap">
          {loading ? <Spinner /> : (
            <table className="table">
              <thead>
                <tr>
                  <th>Contact</th><th className="hide-md">Account</th>
                  <th className="hide-md">Title</th><th className="hide-lg">Phone</th><th></th>
                </tr>
              </thead>
              <tbody>
                {contacts.length === 0 ? (
                  <tr><td colSpan={5} className="muted" style={{ textAlign:"center", padding:24, fontSize:13 }}>No contacts found.</td></tr>
                ) : contacts.map(c => (
                  <tr key={c.id} onClick={() => setSel(c.id)}>
                    <td>
                      <div className="row" style={{ gap:10 }}>
                        <div className={"avatar " + avatarHue(c.firstName)} style={{ width:28, height:28, fontSize:10 }}>
                          {((c.firstName||"")[0] + (c.lastName||"")[0]).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight:600 }}>{c.firstName} {c.lastName}</div>
                          <div className="muted" style={{ fontSize:11 }}>{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hide-md muted" style={{ fontSize:12 }}>{c.accountName || c.account?.name || "—"}</td>
                    <td className="hide-md muted" style={{ fontSize:12 }}>{c.title || "—"}</td>
                    <td className="hide-lg mono" style={{ fontSize:12 }}>{c.phone || "—"}</td>
                    <td><button className="btn btn-ghost btn-icon" onClick={e => e.stopPropagation()}><Icon.More size={14}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Drawer
        open={!!active} onClose={() => setSel(null)}
        kind="user" title={active && (active.firstName + " " + active.lastName)}
        subtitle={active && (active.accountName || active.account?.name || active.email || "Contact")}
        actions={
          <React.Fragment>
            {user?.role === "admin" && (
              <button className="btn btn-ghost" style={{ color:"var(--danger)" }} onClick={() => handleDelete(active)}><Icon.Trash size={14}/></button>
            )}
            <span className="spacer"/>
          </React.Fragment>
        }
      >
        {active && (
          <FieldGroup title="Contact info">
            <Field label="First name"    value={active.firstName} />
            <Field label="Last name"     value={active.lastName} />
            <Field label="Email"         value={active.email} />
            <Field label="Phone"         value={active.phone} mono />
            <Field label="Job title"     value={active.jobTitle} />
            <Field label="Department"    value={active.department} />
            <Field label="Account"       value={active.accountName || active.account?.name} />
            <Field label="Created"       value={fmtDate(active.createdAt)} />
          </FieldGroup>
        )}
      </Drawer>
    </div>
  );
}

window.Modules = { Leads, Opportunities, Cases, Accounts, Contacts, Campaign, Documents, UsersPage };
