import type { ReactNode } from 'react';

/** The BabyJet video belongs to the website. The phone app has no player. See VideoWindow.web.tsx. */
export function VideoWindowProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export const useVideoWindow = (): { open: () => void } => ({ open: () => undefined });
