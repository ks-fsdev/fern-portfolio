"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

// Sections that must finish their initial fetch before the loader leaves.
export const PAGE_SECTIONS = ["hero", "about", "experience"] as const;
export type PageSection = (typeof PAGE_SECTIONS)[number];

interface PageLoadState {
  readySections: Set<PageSection>;
  markReady: (section: PageSection) => void;
  /** True once the loader has finished its exit animation. */
  revealed: boolean;
  setRevealed: (value: boolean) => void;
}

const PageLoadContext = createContext<PageLoadState | null>(null);

export function PageLoadProvider({ children }: { children: React.ReactNode }) {
  const [readySections, setReadySections] = useState<Set<PageSection>>(
    () => new Set(),
  );
  const [revealed, setRevealed] = useState(false);

  const markReady = useCallback((section: PageSection) => {
    setReadySections((prev) => {
      if (prev.has(section)) return prev;
      const next = new Set(prev);
      next.add(section);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ readySections, markReady, revealed, setRevealed }),
    [readySections, markReady, revealed],
  );

  return (
    <PageLoadContext.Provider value={value}>{children}</PageLoadContext.Provider>
  );
}

export function usePageLoad() {
  const ctx = useContext(PageLoadContext);
  if (!ctx) {
    // Outside the provider (e.g. admin pages): behave as already loaded.
    return {
      readySections: new Set<PageSection>(PAGE_SECTIONS),
      markReady: () => {},
      revealed: true,
      setRevealed: () => {},
    } satisfies PageLoadState;
  }
  return ctx;
}

/** Report a section as ready once `isReady` becomes true. */
export function useReportReady(section: PageSection, isReady: boolean) {
  const { markReady } = usePageLoad();
  useEffect(() => {
    if (isReady) markReady(section);
  }, [isReady, section, markReady]);
}
