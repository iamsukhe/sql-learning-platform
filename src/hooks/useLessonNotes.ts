'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

const NOTES_STORAGE_KEY = 'devquest-lesson-notes';

export function useLessonNotes() {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [hydrated, setHydrated] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string>;
        if (parsed && typeof parsed === 'object') {
          queueMicrotask(() => {
            setNotes(parsed);
            setHydrated(true);
          });
          return;
        }
      }
    } catch {}
    queueMicrotask(() => setHydrated(true));
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const setNote = useCallback((lessonKey: string, text: string) => {
    setNotes((prev) => {
      const next = { ...prev };
      if (text.trim().length === 0) {
        delete next[lessonKey];
      } else {
        next[lessonKey] = text;
      }
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        try {
          localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
        } catch {}
      }, 300);
      return next;
    });
  }, []);

  const applyNotes = useCallback((incoming: Record<string, string>) => {
    setNotes(incoming);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(incoming));
    } catch {}
  }, []);

  return {
    hydrated,
    notes,
    setNote,
    applyNotes,
  };
}
