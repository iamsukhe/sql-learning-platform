'use client';

import { useState, useEffect, useCallback } from 'react';

const SIDEBAR_WIDTH_KEY = 'devquest-sidebar-width';
const LEGACY_SIDEBAR_WIDTH_KEY = 'dbmsquest-sidebar-width';
const SIDEBAR_COLLAPSED_KEY = 'devquest-sidebar-collapsed';
const LEGACY_SIDEBAR_COLLAPSED_KEY = 'dbmsquest-sidebar-collapsed';

export function usePersistedSplit(
  storageKey: string,
  defaultPercent: number,
  minPercent = 25,
  maxPercent = 75
): [number, (next: number) => void] {
  const [percent, setPercentState] = useState<number>(defaultPercent);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = parseFloat(saved);
        if (!Number.isNaN(parsed) && parsed >= minPercent && parsed <= maxPercent) {
          queueMicrotask(() => setPercentState(parsed));
        }
      }
    } catch {}
  }, [storageKey, minPercent, maxPercent]);

  const setPercent = useCallback(
    (next: number) => {
      const clamped = Math.max(minPercent, Math.min(maxPercent, next));
      setPercentState(clamped);
      try {
        localStorage.setItem(storageKey, String(Math.round(clamped * 10) / 10));
      } catch {}
    },
    [storageKey, minPercent, maxPercent]
  );

  return [percent, setPercent];
}

export function useSharedSidebarState(defaultWidth = 300) {
  const [sidebarWidth, setSidebarWidthState] = useState<number>(defaultWidth);
  const [isDesktopCollapsed, setIsDesktopCollapsedState] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedWidth =
        localStorage.getItem(SIDEBAR_WIDTH_KEY) ||
        localStorage.getItem(LEGACY_SIDEBAR_WIDTH_KEY) ||
        localStorage.getItem('sqlquest-sidebar-width');
      const savedCollapsed =
        localStorage.getItem(SIDEBAR_COLLAPSED_KEY) ||
        localStorage.getItem(LEGACY_SIDEBAR_COLLAPSED_KEY);

      queueMicrotask(() => {
        if (savedWidth) {
          const parsed = parseInt(savedWidth, 10);
          if (!Number.isNaN(parsed) && parsed >= 240 && parsed <= 520) {
            setSidebarWidthState(parsed);
          }
        }
        if (savedCollapsed === 'true') {
          setIsDesktopCollapsedState(true);
        }
      });
    } catch {}
  }, []);

  const setSidebarWidth = useCallback((nextWidth: number) => {
    const clamped = Math.max(240, Math.min(520, Math.round(nextWidth)));
    setSidebarWidthState(clamped);
    try {
      localStorage.setItem(SIDEBAR_WIDTH_KEY, String(clamped));
    } catch {}
  }, []);

  const setIsDesktopCollapsed = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    setIsDesktopCollapsedState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleDesktopCollapsed = useCallback(() => {
    setIsDesktopCollapsed((prev) => !prev);
  }, [setIsDesktopCollapsed]);

  return {
    sidebarWidth,
    setSidebarWidth,
    isDesktopCollapsed,
    setIsDesktopCollapsed,
    toggleDesktopCollapsed,
  };
}
