/** Navigation entries and their routes. Labels are i18n keys: pass them through t(). */
export interface NavItem {
  to: string;
  label: string;
  /** only active on this exact path */
  end?: boolean;
}

export const PUBLIC_LINKS: NavItem[] = [
  { to: '/workouts', label: 'Workouts' },
  { to: '/exercises', label: 'Exercises' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/help', label: 'Help' },
];

export const APP_LINKS: NavItem[] = [
  { to: '/app', label: 'Home', end: true },
  { to: '/app/exercises', label: 'Exercises' },
  { to: '/app/routines', label: 'Routines' },
  { to: '/app/history', label: 'History' },
  { to: '/app/body', label: 'Body tracking' },
  { to: '/app/settings', label: 'Settings' },
];

/** The phone tab bar holds five entries; Settings is reached from the avatar in the header. */
export const TAB_LINKS: NavItem[] = APP_LINKS.slice(0, 5).map((item) =>
  item.to === '/app/body' ? { ...item, label: 'Body' } : item,
);
