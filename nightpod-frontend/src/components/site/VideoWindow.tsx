import type { ReactNode } from 'react';

/** The BabyJet video belongs to the website. The phone app has no player. See VideoWindow.web.tsx. */
export function VideoWindowProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function WatchVideoButton(_props: { title: string }) {
  return null;
}
