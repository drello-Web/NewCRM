/* global React, ReactDOM, Icon, Screens, Modules, TweaksPanel, useTweaks, TweakSection, TweakRadio */
const { useState, useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{ "theme": "light", "density": "comfortable" }/*EDITMODE-END*/;

const ALL_NAV = [
  { id: "dashboard",     label: "Dashboard",     icon: Icon.LayoutDashboard },
  { id: "campaign",      label: "Campaign",       icon: Icon.Phone },
  { id: "accounts",      label: "Accounts",       icon: Icon.Building },
  { id: "contacts",      label: "Contacts",       icon: Icon.UserCheck },
  { id: "leads",         label: "Leads",          icon: Icon.Filter },
  { id: "opportunities", label: "Opportunities",  icon: Icon.Briefcase },
  { id: "cases",         label: "Cases",          icon: Icon.LifeBuoy },
  { id: "reports",       label: "Reports",        icon: Icon.BarChart },
  { id: "documents",     label: "Documents",      icon: Icon.FileText },
  { id: "users",         label: "Users",          icon: Icon.Users },
  { id: "settings",      label: "Settings",       icon: Icon.Settings },
];

function getAllowedRoutes(user) {
  if (!user) return [];
  const r = user.role, t = user.userType;
  if (r === "admin") return ALL_NAV.map(n => n.id);
  if (r === "partner")  return ["dashboard", "leads", "opportunities", "accounts", "contacts", "documents"];
  if (r === "customer") return ["cases", "documents"];
  if (r === "employee") {
    if (t === "Sales")   return ["dashboard", "campaign", "accounts", "contacts", "leads", "opportunities", "reports", "documents"];
    if (t === "Service") return ["dashboard", "cases", "accounts", "contacts", "documents"];
    if (t === "HR")      return ["dashboard", "users", "reports"];
    return ["dashboard", "leads", "opportunities", "documents"];
  }
  return ["dashboard"];
}

function getRoleBadge(user) {
  if (!user) return { label: "User", tone: "gray" };
  const { role: r, userType: t } = user;
  if (r === "admin")    return { label: "Admin",    tone: "primary" };
  if (r === "partner")  return { label: "Partner",  tone: "purple" };
  if (r === "customer") return { label: "Customer", tone: "good" };
  if (t === "Sales")    return { label: "Sales",    tone: "info" };
  if (t === "Service")  return { label: "Service",  tone: "warn" };
  if (t === "HR")       return { label: "HR",       tone: "gold" };
  return { label: t || "Employee", tone: "gray" };
}

function Navbar({ route, setRoute, user, onSignOut }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const allowed = getAllowedRoutes(user);
  const nav = ALL_NAV.filter(n => allowed.includes(n.id));
  const badge = getRoleBadge(user);
  const av = user ? user.name.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase() : "?";

  return (
    <header className="navbar">
      <div className="brand">
        <div className="brand-mark"><Icon.Trending size={16} /></div>
        <div>
          <div className="brand-name">SalesCRM</div>
          <div className="brand-tag">Enterprise</div>
        </div>
      </div>

      <nav className="nav-tabs">
        {nav.map((n) => {
          const I = n.icon;
          return (
            <button key={n.id} className="nav-tab"
              aria-current={route === n.id ? "page" : undefined}
              onClick={() => setRoute(n.id)}>
              <I size={13} />{n.label}
            </button>
          );
        })}
      </nav>

      <div className="nav-actions">
        <button className="nav-icon-btn" title="Notifications">
          <Icon.Bell size={16} /><span className="badge-dot" />
        </button>
        <div style={{ position: "relative" }}>
          <button className="nav-user" onClick={() => setMenuOpen(o => !o)}>
            <div className="nav-avatar">{av}</div>
            <span className="hide-md">{user?.name?.split(" ")[0] || "User"}</span>
            <Icon.Chevron size={12} />
          </button>
          {menuOpen && (
            <>
              <div style={{ position: "fixed", inset: 0, zIndex: 1 }} onClick={() => setMenuOpen(false)} />
              <div style={{
                position: "absolute", right: 0, top: "calc(100% + 8px)", zIndex: 2,
                width: 220, background: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: 12, boxShadow: "var(--shadow-lg)", padding: "6px", color: "var(--text)",
              }}>
                <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--hairline)", marginBottom: 4 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{user?.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>{user?.email}</div>
                  <div style={{ marginTop: 6 }}>
                    <span className={"badge " + badge.tone}><Icon.Shield size={10} /> {badge.label}</span>
                  </div>
                </div>
                {allowed.includes("settings") && (
                  <button className="btn btn-ghost"
                    style={{ width: "100%", justifyContent: "flex-start", padding: "8px 12px", fontSize: 13 }}
                    onClick={() => { setMenuOpen(false); setRoute("settings"); }}>
                    <Icon.Settings size={14} /> Settings
                  </button>
                )}
                <button className="btn btn-ghost"
                  style={{ width: "100%", justifyContent: "flex-start", padding: "8px 12px", fontSize: 13, color: "var(--danger)" }}
                  onClick={() => { setMenuOpen(false); onSignOut(); }}>
                  <Icon.Logout size={14} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [route, setRoute] = useState("dashboard");
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("crm_user");
    if (!stored) { setBooting(false); return; }
    try {
      const u = JSON.parse(stored);
      if (!u?.token) { setBooting(false); return; }
      fetch("/api/auth/me", { headers: { Authorization: "Bearer " + u.token } })
        .then(r => {
          if (r.ok) {
            setUser(u);
            const allowed = getAllowedRoutes(u);
            setRoute(allowed[0] || "dashboard");
          } else {
            localStorage.removeItem("crm_user");
          }
        })
        .catch(() => {})
        .finally(() => setBooting(false));
    } catch (_) { setBooting(false); }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", tweaks.theme);
    document.documentElement.setAttribute("data-density", tweaks.density);
  }, [tweaks.theme, tweaks.density]);

  function handleSignIn(userData) {
    localStorage.setItem("crm_user", JSON.stringify(userData));
    setUser(userData);
    const allowed = getAllowedRoutes(userData);
    setRoute(allowed[0] || "dashboard");
  }

  function handleSignOut() {
    localStorage.removeItem("crm_user");
    setUser(null);
    setRoute("dashboard");
  }

  const Tweaks = (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Appearance">
        <TweakRadio label="Theme" value={tweaks.theme} onChange={(v) => setTweak("theme", v)} options={["light", "dark"]} />
        <TweakRadio label="Density" value={tweaks.density} onChange={(v) => setTweak("density", v)} options={["comfortable", "compact"]} />
      </TweakSection>
    </TweaksPanel>
  );

  if (booting) {
    return (
      <div style={{ display: "grid", placeItems: "center", height: "100vh", background: "var(--bg)", color: "var(--muted)" }}>
        <div style={{ textAlign: "center" }}>
          <Icon.Trending size={32} style={{ opacity: 0.3 }} />
          <div style={{ marginTop: 10, fontSize: 13 }}>Loading…</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <><Screens.Auth onSignIn={handleSignIn} />{Tweaks}</>;
  }

  const allowed = getAllowedRoutes(user);
  const safeRoute = allowed.includes(route) ? route : (allowed[0] || "dashboard");
  const token = user.token;

  let body;
  switch (safeRoute) {
    case "dashboard":     body = <Screens.Dashboard    user={user} token={token} />; break;
    case "campaign":      body = <Modules.Campaign     user={user} token={token} />; break;
    case "accounts":      body = <Modules.Accounts     user={user} token={token} />; break;
    case "contacts":      body = <Modules.Contacts     user={user} token={token} />; break;
    case "leads":         body = <Modules.Leads        user={user} token={token} />; break;
    case "opportunities": body = <Modules.Opportunities user={user} token={token} />; break;
    case "cases":         body = <Modules.Cases        user={user} token={token} />; break;
    case "reports":       body = <Screens.Reports      user={user} token={token} />; break;
    case "documents":     body = <Modules.Documents    user={user} token={token} />; break;
    case "users":         body = <Modules.UsersPage    user={user} token={token} />; break;
    case "settings":      body = <Screens.Settings     user={user} token={token} />; break;
    default:              body = <Screens.Dashboard    user={user} token={token} />;
  }

  return (
    <div className="app" data-screen-label={"01 " + (ALL_NAV.find(n => n.id === safeRoute)?.label || "")}>
      <Navbar route={safeRoute} setRoute={setRoute} user={user} onSignOut={handleSignOut} />
      <main className="main">{body}</main>
      {Tweaks}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
