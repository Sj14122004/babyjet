import { createContext, useContext, type ReactNode } from 'react';
import { useRemote, type Remote } from '@/hooks/useRemote';
import { getSite } from '@/services/site.service';
import type { SiteData } from '@/types/cms';

const Ctx = createContext<Remote<SiteData> | null>(null);

/** Loads the website's content once and shares it, so moving between pages is instant. */
export function SiteProvider({ children }: { children: ReactNode }) {
  const site = useRemote(getSite, []);
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}

export function useSite(): Remote<SiteData> {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSite must be used inside SiteProvider');
  return v;
}
