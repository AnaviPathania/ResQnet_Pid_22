// A small set of hand-built line icons (stroke-based, currentColor) so the
// app has one consistent icon language instead of emoji, which render
// differently across OS/browsers and don't take theme color. Each icon
// accepts className so callers control size/color via CSS.

export function IconAmbulance({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 16V8.5A1.5 1.5 0 0 1 4.5 7H13l4 4h2.5a1.5 1.5 0 0 1 1.5 1.5V16" />
      <path d="M3 16h1.5" />
      <path d="M15.5 16h-6" />
      <path d="M22 16h-1.5" />
      <circle cx="7.5" cy="16.5" r="2" />
      <circle cx="17.5" cy="16.5" r="2" />
      <path d="M8 10.2v3M6.5 11.7h3" />
    </svg>
  );
}

export function IconBed({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 19v-7a2 2 0 0 1 2-2h5.5a2 2 0 0 1 2 2v1.2" />
      <path d="M12 13.2h7.5a2 2 0 0 1 2 2V19" />
      <path d="M2.5 19h19" />
      <path d="M2.5 11.5V5.5" />
      <circle cx="6.2" cy="10.5" r="1.6" />
    </svg>
  );
}

export function IconBlood({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.5s6.2 7.4 6.2 12a6.2 6.2 0 1 1-12.4 0C5.8 9.9 12 2.5 12 2.5Z" />
    </svg>
  );
}

export function IconHospital({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 20.5V5.8a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v14.7" />
      <path d="M15.5 20.5v-8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v8" />
      <path d="M2.5 20.5h19" />
      <path d="M8.5 8v4M6.5 10h4" />
      <path d="M18 14.5v3M16.5 16h3" />
    </svg>
  );
}

export function IconHeart({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.6 5A5.5 5.5 0 0 0 13 5.2L12 6.2l-1-1A5.5 5.5 0 0 0 3.4 13l1 1L12 21.6 19.6 14l1-1a5.5 5.5 0 0 0 0-8Z" />
    </svg>
  );
}

export function IconSiren({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a5 5 0 0 1 5 5v5.5H7V8a5 5 0 0 1 5-5Z" />
      <path d="M4.5 17.5h15l1 3h-17l1-3Z" />
      <path d="M12 3V1.4" />
      <path d="M3 21h18" />
    </svg>
  );
}

export function IconPulse({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12h4l2-6 3 12 2.5-8.5 1.5 2.5h6.5" />
    </svg>
  );
}

export function IconLocation({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21.5S5 14.9 5 9.8a7 7 0 0 1 14 0c0 5.1-7 11.7-7 11.7Z" />
      <circle cx="12" cy="9.7" r="2.4" />
    </svg>
  );
}

export function IconShield({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.5 4.5 5.5v6c0 5 3.2 8.8 7.5 10 4.3-1.2 7.5-5 7.5-10v-6L12 2.5Z" />
      <path d="M8.7 12.2l2.2 2.2 4.4-4.6" />
    </svg>
  );
}
