/* global React */
// Icon set mirroring lucide-react names from the real app.
const I = ({ size = 16, stroke = 1.75, fill = "none", children, d }) => (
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
  LayoutDashboard: (p) => <I {...p}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></I>,
  Phone:    (p) => <I {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></I>,
  Building: (p) => <I {...p}><rect x="3" y="3" width="14" height="18" rx="1.5"/><path d="M21 11v10"/><path d="M21 11h-4"/><path d="M7 7h3M7 11h3M7 15h3M13 7h0M13 11h0M13 15h0"/></I>,
  Filter:   (p) => <I {...p}><path d="M3 5h18l-7 9v6l-4-2v-4z"/></I>,
  Briefcase:(p) => <I {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></I>,
  LifeBuoy: (p) => <I {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="m5 5 4.5 4.5"/><path d="m14.5 14.5 4.5 4.5"/><path d="M19 5l-4.5 4.5"/><path d="M5 19l4.5-4.5"/></I>,
  BarChart: (p) => <I {...p}><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></I>,
  FileText: (p) => <I {...p}><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/></I>,
  Settings: (p) => <I {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 16.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.1l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></I>,
  Users:    (p) => <I {...p}><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5c2.6.6 4.5 2.9 4.5 5.5"/></I>,
  Trending: (p) => <I {...p}><path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/></I>,
  Bell:     (p) => <I {...p}><path d="M6 8a6 6 0 1 1 12 0c0 4 2 5 2 7H4c0-2 2-3 2-7"/><path d="M10 21a2 2 0 0 0 4 0"/></I>,
  Search:   (p) => <I {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></I>,
  Plus:     (p) => <I {...p}><path d="M12 5v14"/><path d="M5 12h14"/></I>,
  Edit:     (p) => <I {...p}><path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="m14 6 4 4"/></I>,
  Trash:    (p) => <I {...p}><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/></I>,
  X:        (p) => <I {...p}><path d="M6 6l12 12"/><path d="M18 6L6 18"/></I>,
  Check:    (p) => <I {...p}><path d="m5 12 5 5 9-11"/></I>,
  Download: (p) => <I {...p}><path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></I>,
  Upload:   (p) => <I {...p}><path d="M12 4v12"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/></I>,
  Mail:     (p) => <I {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></I>,
  PhoneCall:(p) => <I {...p}><path d="M15 5a4 4 0 0 1 4 4"/><path d="M15 1a8 8 0 0 1 8 8"/><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></I>,
  Calendar: (p) => <I {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/></I>,
  Clock:    (p) => <I {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></I>,
  Shield:   (p) => <I {...p}><path d="M12 3 4 6v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></I>,
  Key:      (p) => <I {...p}><circle cx="8" cy="14" r="4"/><path d="m12 14 9-9-2-2-2 2-2-2"/></I>,
  Logout:   (p) => <I {...p}><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="m10 16-4-4 4-4"/><path d="M14 12H4"/></I>,
  Chevron:  (p) => <I {...p}><path d="m7 10 5 5 5-5"/></I>,
  ChevronLeft:(p) => <I {...p}><path d="m14 5-7 7 7 7"/></I>,
  ChevronRight:(p) => <I {...p}><path d="m10 5 7 7-7 7"/></I>,
  Up:       (p) => <I {...p}><path d="m6 14 6-6 6 6"/></I>,
  Down:     (p) => <I {...p}><path d="m6 10 6 6 6-6"/></I>,
  Dot:      (p) => <I {...p}><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></I>,
  More:     (p) => <I {...p}><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/></I>,
  Sparkle:  (p) => <I {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></I>,
  Flame:    (p) => <I {...p}><path d="M12 22c4 0 7-2.5 7-7 0-3-2-5-3.5-7-1-1.5-1.5-3-1.5-5C9 5 5 9 5 14c0 5 3 8 7 8z"/></I>,
  Eye:      (p) => <I {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></I>,
  Filter2:  (p) => <I {...p}><path d="M3 5h18"/><path d="M7 12h10"/><path d="M10 19h4"/></I>,
  Sliders:  (p) => <I {...p}><path d="M4 21V14"/><path d="M4 10V3"/><path d="M12 21V12"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/></I>,
  Pipeline: (p) => <I {...p}><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/></I>,
  Tag:      (p) => <I {...p}><path d="M3 11.5V4a1 1 0 0 1 1-1h7.5L21 12.5 12.5 21 3 11.5z"/><circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none"/></I>,
  Image:    (p) => <I {...p}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5-9 9"/></I>,
  UserCheck:(p) => <I {...p}><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="m15 12 2 2 4-4"/></I>,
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
