'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { firebaseAuth, initFirebaseAnalytics } from '../lib/firebase';
import {
  DbmsProgressSnapshot,
  SdProgressSnapshot,
  JsProgressSnapshot,
  OsProgressSnapshot,
  getDisplayUsername,
  loadCloudProgress,
  saveCloudProgress,
  mergeDbmsSnapshots,
  mergeSdSnapshots,
  mergeJsSnapshots,
  mergeOsSnapshots,
  signInWithUsername,
  signUpWithUsername,
  signOutAccount,
  changeAccountPassword,
} from '../services/cloudSync';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface UseAuthSyncParams {
  dbmsHydrated: boolean;
  sdHydrated: boolean;
  jsHydrated: boolean;
  osHydrated: boolean;
  notesHydrated: boolean;
  dbmsSnapshot: DbmsProgressSnapshot;
  sdSnapshot: SdProgressSnapshot;
  jsSnapshot: JsProgressSnapshot;
  osSnapshot: OsProgressSnapshot;
  lessonNotes: Record<string, string>;
  applyDbmsSnapshot: (snap: DbmsProgressSnapshot) => void;
  applySdSnapshot: (snap: SdProgressSnapshot) => void;
  applyJsSnapshot: (snap: JsProgressSnapshot) => void;
  applyOsSnapshot: (snap: OsProgressSnapshot) => void;
  applyLessonNotes: (notes: Record<string, string>) => void;
}

export function useAuthSync({
  dbmsHydrated,
  sdHydrated,
  jsHydrated,
  osHydrated,
  notesHydrated,
  dbmsSnapshot,
  sdSnapshot,
  jsSnapshot,
  osSnapshot,
  lessonNotes,
  applyDbmsSnapshot,
  applySdSnapshot,
  applyJsSnapshot,
  applyOsSnapshot,
  applyLessonNotes,
}: UseAuthSyncParams) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const syncedUidRef = useRef<string | null>(null);
  const lastSavedPayloadRef = useRef<string>('');
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep latest snapshots in refs so async handlers never read stale state
  const dbmsSnapRef = useRef(dbmsSnapshot);
  const sdSnapRef = useRef(sdSnapshot);
  const jsSnapRef = useRef(jsSnapshot);
  const osSnapRef = useRef(osSnapshot);
  const notesRef = useRef(lessonNotes);
  useEffect(() => {
    dbmsSnapRef.current = dbmsSnapshot;
    sdSnapRef.current = sdSnapshot;
    jsSnapRef.current = jsSnapshot;
    osSnapRef.current = osSnapshot;
    notesRef.current = lessonNotes;
  }, [dbmsSnapshot, sdSnapshot, jsSnapshot, osSnapshot, lessonNotes]);

  // 1. Initialize Firebase Analytics & subscribe to Firebase Auth state
  useEffect(() => {
    initFirebaseAnalytics();
    if (!firebaseAuth) {
      queueMicrotask(() => setAuthLoading(false));
      return;
    }
    const unsub = onAuthStateChanged(firebaseAuth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      if (!nextUser) {
        syncedUidRef.current = null;
        lastSavedPayloadRef.current = '';
        setSyncStatus('idle');
        setSyncError(null);
      }
    });
    return () => unsub();
  }, []);

  // 2. Perform initial Cloud Load + Union Merge once authenticated & local storage hydrated
  useEffect(() => {
    if (!user || !dbmsHydrated || !sdHydrated || !jsHydrated || !osHydrated || !notesHydrated) return;
    if (syncedUidRef.current === user.uid) return;

    let cancelled = false;
    const uid = user.uid;
    const username = getDisplayUsername(user);

    async function hydrateAndMergeCloud() {
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        const cloud = await loadCloudProgress(uid);
        if (cancelled) return;

        const mergedDbms = mergeDbmsSnapshots(dbmsSnapRef.current, cloud?.dbms);
        const mergedSd = mergeSdSnapshots(sdSnapRef.current, cloud?.systemDesign);
        const mergedJs = mergeJsSnapshots(jsSnapRef.current, cloud?.javascript);
        const mergedOs = mergeOsSnapshots(osSnapRef.current, cloud?.operatingSystems);
        const mergedNotes = { ...(cloud?.lessonNotes || {}), ...notesRef.current };

        applyDbmsSnapshot(mergedDbms);
        applySdSnapshot(mergedSd);
        applyJsSnapshot(mergedJs);
        applyOsSnapshot(mergedOs);
        applyLessonNotes(mergedNotes);

        const serialized = JSON.stringify({
          dbms: mergedDbms,
          systemDesign: mergedSd,
          javascript: mergedJs,
          operatingSystems: mergedOs,
          lessonNotes: mergedNotes,
        });
        lastSavedPayloadRef.current = serialized;
        syncedUidRef.current = uid;

        // Write merged state back to Firestore so both devices & brand-new accounts are in sync
        await saveCloudProgress(uid, username, {
          dbms: mergedDbms,
          systemDesign: mergedSd,
          javascript: mergedJs,
          operatingSystems: mergedOs,
          lessonNotes: mergedNotes,
        });
        if (!cancelled) {
          setSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Cloud initial sync failed:', err);
          syncedUidRef.current = uid; // allow subsequent manual/auto retries
          setSyncStatus('error');
          setSyncError(
            err instanceof Error
              ? err.message
              : 'Could not sync with Firestore. Check Firestore rules & internet.'
          );
        }
      }
    }

    hydrateAndMergeCloud();
    return () => {
      cancelled = true;
    };
  }, [
    user,
    dbmsHydrated,
    sdHydrated,
    jsHydrated,
    osHydrated,
    notesHydrated,
    applyDbmsSnapshot,
    applySdSnapshot,
    applyJsSnapshot,
    applyOsSnapshot,
    applyLessonNotes,
  ]);

  // 3. Debounced auto-sync to Cloud Firestore whenever progress changes while signed in
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) return;

    const payload = {
      dbms: dbmsSnapshot,
      systemDesign: sdSnapshot,
      javascript: jsSnapshot,
      operatingSystems: osSnapshot,
      lessonNotes,
    };
    const serialized = JSON.stringify(payload);
    if (serialized === lastSavedPayloadRef.current) return;

    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    const uid = user.uid;
    const username = getDisplayUsername(user);

    syncTimerRef.current = setTimeout(async () => {
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        await saveCloudProgress(uid, username, payload);
        lastSavedPayloadRef.current = serialized;
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        console.error('Cloud auto-sync failed:', err);
        setSyncStatus('error');
        setSyncError(
          err instanceof Error ? err.message : 'Failed to save progress to cloud.'
        );
      }
    }, 1200);

    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [user, dbmsSnapshot, sdSnapshot, jsSnapshot, osSnapshot, lessonNotes]);

  // Manual / immediate cloud flush (used by "Sync Now" & Reset Progress)
  const syncNow = useCallback(
    async (overridePayload?: {
      dbms: DbmsProgressSnapshot;
      systemDesign: SdProgressSnapshot;
      javascript: JsProgressSnapshot;
      operatingSystems: OsProgressSnapshot;
      lessonNotes?: Record<string, string>;
    }) => {
      if (!user) return;
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const payload = overridePayload
        ? { ...overridePayload, lessonNotes: overridePayload.lessonNotes ?? notesRef.current }
        : {
            dbms: dbmsSnapRef.current,
            systemDesign: sdSnapRef.current,
            javascript: jsSnapRef.current,
            operatingSystems: osSnapRef.current,
            lessonNotes: notesRef.current,
          };
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        await saveCloudProgress(user.uid, getDisplayUsername(user), payload);
        lastSavedPayloadRef.current = JSON.stringify(payload);
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setSyncStatus('error');
        setSyncError(
          err instanceof Error ? err.message : 'Could not sync progress to cloud.'
        );
      }
    },
    [user]
  );

  const login = useCallback(async (username: string, password: string) => {
    const authedUser = await signInWithUsername(username, password);
    setUser(authedUser);
    return authedUser;
  }, []);

  const signup = useCallback(async (username: string, password: string) => {
    const authedUser = await signUpWithUsername(username, password);
    setUser(authedUser);
    return authedUser;
  }, []);

  const logout = useCallback(async () => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    await signOutAccount();
    syncedUidRef.current = null;
    lastSavedPayloadRef.current = '';
    setUser(null);
    setSyncStatus('idle');
    setSyncError(null);
  }, []);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      await changeAccountPassword(currentPassword, newPassword);
    },
    []
  );

  return {
    user,
    username: getDisplayUsername(user),
    authLoading,
    syncStatus,
    lastSyncedAt,
    syncError,
    login,
    signup,
    logout,
    changePassword,
    syncNow,
  };
}
