/* global React, ReactDOM, Icon, Screens, Screens2, Screens3, TweaksPanel, useTweaks, TweakSection, TweakRadio, TweakToggle */
const { useState, useEffect } = React;

// Tweak defaults — saved on disk via the EDITMODE markers below.
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "density": "comfortable"
}/*EDITMODE-END*/;

const NAV = [
  { id: "dashboard",     label: "Dashboard",     icon: Icon.Home },
  { id: "deals",         label: "Deals",         icon: Icon.Pipeline, count: 18 },
  { id: "opportunities", label: "Opportunities", icon: Icon.Target,   count: 12 },
  { id: "contacts",      label: "Contacts",      icon: Icon.Users,    count: 412 },
  { id: "campaigns",     label: "Campaigns",     icon: Icon.Megaphone, count: 6 },
  { id: "cases",         label: "Cases",         icon: Icon.LifeBuoy, count: 8 },
  { id: "tasks",         label: "Tasks",         icon: Icon.Tasks,    count: 5 },
  { id: "reports",       label: "Reports",       icon: Icon.Chart },
  { id: "settings",      label: "Settings",      icon: Icon.Settings },
];

function Sidebar({ route, setRoute, onSignOut }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">L</div>
        <div className="brand-name">Loop CRM</div>
      </div>

      <div className="nav-section-label">Workspace</div>
      {NAV.slice(0, 7).map((n) => {
        const I = n.icon;
        return (
          <button
            key={n.id}
            className="nav-item"
            aria-current={route === n.id ? "page" : undefined}
            onClick={() => setRoute(n.id)}
          >
            <I size={18} />
            <span>{n.label}</span>
            {n.count !== undefined && <span className="count">{n.count}</span>}
          </button>
        );
      })}

      <div className="nav-section-label">Insights</div>
      {NAV.slice(7).map((n) => {
        const I = n.icon;
        return (
          <button
            key={n.id}
            className="nav-item"
            aria-current={route === n.id ? "page" : undefined}
            onClick={() => setRoute(n.id)}
          >
            <I size={18} />
            <span>{n.label}</span>
          </button>
        );
      })}

      <div className="sidebar-footer">
        <div className="avatar">JK</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="user-name">Jordan Kim</div>
          <div className="user-mail">jordan@loopcrm.com</div>
        </div>
        <button className="btn btn-ghost btn-icon" title="Sign out" onClick={onSignOut}>
          <Icon.More size={16} />
        </button>
      </div>
    </aside>
  );
}

function Topbar({ route }) {
  const label = (NAV.find((n) => n.id === route) || {}).label || "";
  return (
    <header className="topbar">
      <div className="row" style={{ gap: "calc(var(--u) * 1.5)" }}>
        <span className="muted" style={{ fontSize: 13 }}>Workspace</span>
        <span className="muted">/</span>
        <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
      </div>
      <div className="search" role="button" tabIndex={0}>
        <Icon.Search size={14} />
        Search deals, contacts, notes…
        <kbd>⌘K</kbd>
      </div>
      <div className="topbar-actions">
        <button className="btn btn-ghost btn-icon" title="Help"><Icon.Help size={16}/></button>
        <button className="btn btn-ghost btn-icon" title="Notifications"><Icon.Bell size={16}/></button>
        <button className="btn btn-primary"><Icon.Plus size={16}/> <span className="btn-label">Create</span></button>
      </div>
    </header>
  );
}

// =============================================================
// Placeholder screens (out of scope but reachable from nav)
// =============================================================
function Placeholder({ title, blurb }) {
  return (
    <div className="page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-sub">{blurb}</p>
        </div>
      </div>
      <div className="card" style={{ display: "grid", placeItems: "center", padding: "calc(var(--u) * 12)" }}>
        <div style={{ textAlign: "center", maxWidth: 380 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14, background: "var(--accent-soft)", color: "var(--accent)",
            display: "grid", placeItems: "center", margin: "0 auto calc(var(--u) * 2)"
          }}>
            <Icon.Star size={26} />
          </div>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>This screen is on the roadmap</div>
          <p className="muted" style={{ fontSize: 13 }}>
            We focused this prototype on <b>Dashboard</b>, <b>Reports</b>, <b>Settings</b>, and <b>Auth</b>.
            Toggle Tweaks for theme and density.
          </p>
        </div>
      </div>
    </div>
  );
}

// =============================================================
// App
// =============================================================
function App() {
  const [signedIn, setSignedIn] = useState(false);
  const [route, setRoute] = useState("dashboard");
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Apply tweaks to <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", tweaks.theme);
    document.documentElement.setAttribute("data-density", tweaks.density);
  }, [tweaks.theme, tweaks.density]);

  if (!signedIn) {
    return (
      <>
        <Screens.Auth onSignIn={() => setSignedIn(true)} />
        <TweaksPanel title="Tweaks">
          <TweakSection label="Appearance">
            <TweakRadio
              label="Theme"
              value={tweaks.theme}
              onChange={(v) => setTweak("theme", v)}
              options={["light", "dark"]}
            />
            <TweakRadio
              label="Density"
              value={tweaks.density}
              onChange={(v) => setTweak("density", v)}
              options={["comfortable", "compact"]}
            />
          </TweakSection>
        </TweaksPanel>
      </>
    );
  }

  let body;
  switch (route) {
    case "dashboard":     body = <Screens.Dashboard />;          break;
    case "reports":       body = <Screens.Reports />;            break;
    case "settings":      body = <Screens.Settings />;           break;
    case "deals":         body = <Screens2.Deals />;             break;
    case "contacts":      body = <Screens2.Contacts />;          break;
    case "tasks":         body = <Screens2.Tasks />;             break;
    case "campaigns":     body = <Screens3.Campaigns />;         break;
    case "opportunities": body = <Screens3.Opportunities />;     break;
    case "cases":         body = <Screens3.Cases />;             break;
    default:              body = <Screens.Dashboard />;
  }

  return (
    <div className="app" data-screen-label={"01 " + (NAV.find(n => n.id === route)?.label || "")}>
      <Sidebar route={route} setRoute={setRoute} onSignOut={() => setSignedIn(false)} />
      <main className="main">
        <Topbar route={route} />
        {body}
      </main>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Appearance">
          <TweakRadio
            label="Theme"
            value={tweaks.theme}
            onChange={(v) => setTweak("theme", v)}
            options={["light", "dark"]}
          />
          <TweakRadio
            label="Density"
            value={tweaks.density}
            onChange={(v) => setTweak("density", v)}
            options={["comfortable", "compact"]}
          />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
