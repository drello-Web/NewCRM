/* global React */
// Tiny inline SVG icon set — keeps tokens/cost low, no icon-lib dependency.

const I = ({ d, size = 18, stroke = 1.6, fill = "none", children }) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24"
    fill={fill} stroke="currentColor" strokeWidth={stroke}
    strokeLinecap="round" strokeLinejoin="round"
    className="icon" aria-hidden="true"
  >
    {d ? <path d={d} /> : children}
  </svg>
);

const Icon = {
  Home: (p) => <I {...p} d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  Chart: (p) => <I {...p}><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></I>,
  Pipeline: (p) => <I {...p}><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/></I>,
  Users: (p) => <I {...p}><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5c2.6.6 4.5 2.9 4.5 5.5"/></I>,
  Inbox: (p) => <I {...p}><path d="M3 12h5l2 3h4l2-3h5"/><path d="M5 5h14l2 7v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-7z"/></I>,
  Tasks: (p) => <I {...p}><path d="M3 7h13"/><path d="M3 12h13"/><path d="M3 17h9"/><path d="m18 14 2 2 3-4"/></I>,
  Settings: (p) => <I {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 16.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.1l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></I>,
  Search: (p) => <I {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></I>,
  Plus: (p) => <I {...p}><path d="M12 5v14"/><path d="M5 12h14"/></I>,
  Bell: (p) => <I {...p}><path d="M6 8a6 6 0 1 1 12 0c0 4 2 5 2 7H4c0-2 2-3 2-7"/><path d="M10 21a2 2 0 0 0 4 0"/></I>,
  Help: (p) => <I {...p}><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 4"/><path d="M12 17h.01"/></I>,
  Megaphone: (p) => <I {...p}><path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M14 8a4 4 0 0 1 0 8"/><path d="M18 5a8 8 0 0 1 0 14"/></I>,
  Target: (p) => <I {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></I>,
  LifeBuoy: (p) => <I {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="m5 5 4.5 4.5"/><path d="m14.5 14.5 4.5 4.5"/><path d="M19 5l-4.5 4.5"/><path d="M5 19l4.5-4.5"/></I>,
  X: (p) => <I {...p}><path d="M6 6l12 12"/><path d="M18 6L6 18"/></I>,
  Tag: (p) => <I {...p}><path d="M3 11.5V4a1 1 0 0 1 1-1h7.5L21 12.5 12.5 21 3 11.5z"/><circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none"/></I>,
  Building: (p) => <I {...p}><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/></I>,
  Clock: (p) => <I {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></I>,
  Edit: (p) => <I {...p}><path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="m14 6 4 4"/></I>,
  Arrow: (p) => <I {...p}><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></I>,
  Up: (p) => <I {...p}><path d="m6 14 6-6 6 6"/></I>,
  Down: (p) => <I {...p}><path d="m6 10 6 6 6-6"/></I>,
  Check: (p) => <I {...p}><path d="m5 12 5 5 9-11"/></I>,
  Calendar: (p) => <I {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/></I>,
  Mail: (p) => <I {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></I>,
  Phone: (p) => <I {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></I>,
  Star: (p) => <I {...p}><path d="m12 3 2.7 5.5 6 .9-4.4 4.3 1 6L12 17l-5.4 2.8 1-6L3.3 9.4l6-.9z"/></I>,
  Filter: (p) => <I {...p}><path d="M3 5h18"/><path d="M7 12h10"/><path d="M10 19h4"/></I>,
  Sort: (p) => <I {...p}><path d="M7 4v16"/><path d="m3 8 4-4 4 4"/><path d="M17 20V4"/><path d="m13 16 4 4 4-4"/></I>,
  Dot: (p) => <I {...p}><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></I>,
  More: (p) => <I {...p}><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/></I>,
  Google: (p) => (
    <svg width={p?.size || 16} height={p?.size || 16} viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2c-.3 1.5-1.1 2.7-2.4 3.5v2.9h3.8c2.2-2 3.4-5 3.4-8.5z"/>
      <path fill="#34A853" d="M12 23c3.2 0 5.9-1.1 7.8-2.9l-3.8-2.9c-1.1.7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.7-4.9H1.4v3C3.3 20.4 7.4 23 12 23z"/>
      <path fill="#FBBC05" d="M5.3 13.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4V5.6H1.4C.5 7.3 0 9.1 0 11s.5 3.7 1.4 5.4l3.9-3z"/>
      <path fill="#EA4335" d="M12 4.4c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1 15.2 0 12 0 7.4 0 3.3 2.6 1.4 6.6l3.9 3C6.3 6.5 8.9 4.4 12 4.4z"/>
    </svg>
  ),
};
window.Icon = Icon;
