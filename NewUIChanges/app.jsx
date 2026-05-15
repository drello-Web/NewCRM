/* global React, ReactDOM, Icon, Screens, Modules, TweaksPanel, useTweaks, TweakSection, TweakRadio */
const { useState, useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "density": "comfortable"
}/*EDITMODE-END*/;

const NAV = [
  { id: "dashboard",     label: "Dashboard",     icon: Icon.LayoutDashboard },
  { id: "campaign",      label: "Campaign",      icon: Icon.Phone },
  { id: "accounts",      label: "Accounts",      icon: Icon.Building },
  { id: "leads",         label: "Leads",         icon: Icon.Filter },
  { id: "opportunities", label: "Opportunities", icon: Icon.Briefcase },
  { id: "cases",         label: "Cases",         icon: Icon.LifeBuoy },
  { id: "reports",       label: "Reports",       icon: Icon.BarChart },
  { id: "documents",     label: "Documents",     icon: Icon.FileText },
  { id: "users",         label: "Users",         icon: Icon.Users, adminOnly: true },
  { id: "settings",      label: "Settings",      icon: Icon.Settings, adminOnly: true },
];

function Navbar({ route, setRoute, onSignOut }) {
  const [menuOpen, setMenuOpen] = useState(false);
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
        {NAV.map((n) => {
          const I = n.icon;
          return (
            <button
              key={n.id}
              className="nav-tab"
              aria-current={route === n.id ? "page" : undefined}
              onClick={() => setRoute(n.id)}
            >
              <I size={13} />
              {n.label}
            </button>
          );
        })}
      </nav>

      <div className="nav-actions">
        <button className="nav-icon-btn" title="Notifications">
          <Icon.Bell size={16} />
          <span className="badge-dot" />
        </button>
        <div style={{ position: "relative" }}>
          <button className="nav-user" onClick={() => setMenuOpen(o => !o)}>
            <div className="nav-avatar">A</div>
            <span className="hide-md">Admin</span>
            <Icon.Chevron size={12} />
          </button>
          {menuOpen && (
            <>
              <div style={{ position: "fixed", inset: 0, zIndex: 1 }} onClick={() => setMenuOpen(false)} />
              <div style={{
                position: "absolute", right: 0, top: "calc(100% + 8px)", zIndex: 2,
                width: 220, background: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: 12, boxShadow: "var(--shadow-lg)", padding: "6px", color: "var(--text)"
              }}>
                <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--hairline)", marginBottom: 4 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>Admin</div>
                  <div className="muted" style={{ fontSize: 12 }}>admin@crm.local</div>
                  <div style={{ marginTop: 6 }}><span className="badge primary"><Icon.Shield size={10}/> Administrator</span></div>
                </div>
                <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "flex-start", padding: "8px 12px", fontSize: 13 }} onClick={() => { setMenuOpen(false); setRoute("settings"); }}>
                  <Icon.Settings size={14}/> Settings
                </button>
                <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "flex-start", padding: "8px 12px", fontSize: 13, color: "var(--danger)" }} onClick={() => { setMenuOpen(false); onSignOut(); }}>
                  <Icon.Logout size={14}/> Sign out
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
  const [signedIn, setSignedIn] = useState(false);
  const [route, setRoute] = useState("dashboard");
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", tweaks.theme);
    document.documentElement.setAttribute("data-density", tweaks.density);
  }, [tweaks.theme, tweaks.density]);

  const Tweaks = (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Appearance">
        <TweakRadio label="Theme" value={tweaks.theme} onChange={(v) => setTweak("theme", v)} options={["light", "dark"]} />
        <TweakRadio label="Density" value={tweaks.density} onChange={(v) => setTweak("density", v)} options={["comfortable", "compact"]} />
      </TweakSection>
    </TweaksPanel>
  );

  if (!signedIn) {
    return <>
      <Screens.Auth onSignIn={() => setSignedIn(true)} />
      {Tweaks}
    </>;
  }

  let body;
  switch (route) {
    case "dashboard":     body = <Screens.Dashboard />;       break;
    case "campaign":      body = <Modules.Campaign />;        break;
    case "accounts":      body = <Modules.Accounts />;        break;
    case "leads":         body = <Modules.Leads />;           break;
    case "opportunities": body = <Modules.Opportunities />;   break;
    case "cases":         body = <Modules.Cases />;           break;
    case "reports":       body = <Screens.Reports />;         break;
    case "documents":     body = <Modules.Documents />;       break;
    case "users":         body = <Modules.UsersPage />;       break;
    case "settings":      body = <Screens.Settings />;        break;
    default:              body = <Screens.Dashboard />;
  }

  return (
    <div className="app" data-screen-label={"01 " + (NAV.find(n => n.id === route)?.label || "")}>
      <Navbar route={route} setRoute={setRoute} onSignOut={() => setSignedIn(false)} />
      <main className="main">{body}</main>
      {Tweaks}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
