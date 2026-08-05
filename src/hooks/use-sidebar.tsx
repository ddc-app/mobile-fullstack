/**
 * Open state for the primary-nav drawer (see components/sidebar.tsx). A
 * plain React context — this is UI-only state, not worth persisting.
 */
import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

interface SidebarState {
  open: boolean;
  show: () => void;
  hide: () => void;
  toggle: () => void;
}

const SidebarContext = createContext<SidebarState | null>(null);

export function SidebarProvider({ children }: PropsWithChildren) {
  const [open, setOpen] = useState(false);
  const value = useMemo<SidebarState>(
    () => ({
      open,
      show: () => setOpen(true),
      hide: () => setOpen(false),
      toggle: () => setOpen((o) => !o),
    }),
    [open],
  );
  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

export function useSidebar(): SidebarState {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error('useSidebar must be used within a SidebarProvider');
  return ctx;
}
