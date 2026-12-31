import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { firebaseAuth, firestoreDb } from '../lib/firebase';

const SYNTHETIC_EMAIL_DOMAIN = 'users.devquest.app';

export interface DbmsProgressSnapshot {
  solvedProblems: string[];
  solvedAt: Record<string, string>;
  attemptedProblems: string[];
  bookmarkedProblems: string[];
  activityDates: string[];
  userCodes: Record<string, string>;
  currentProblemId: string;
}

export interface SdProgressSnapshot {
  solvedIds: string[];
  bookmarkedIds: string[];
  activityDates: string[];
  currentLessonId: string;
}

export interface JsProgressSnapshot {
  solvedIds: string[];
  bookmarkedIds: string[];
  activityDates: string[];
  currentLessonId: string;
}

export interface OsProgressSnapshot {
  solvedIds: string[];
  bookmarkedIds: string[];
  activityDates: string[];
  currentLessonId: string;
}

export interface CloudUserProgress {
  version: 1;
  uid: string;
  username: string;
  updatedAt: string;
  dbms?: Partial<DbmsProgressSnapshot>;
  systemDesign?: Partial<SdProgressSnapshot>;
  javascript?: Partial<JsProgressSnapshot>;
  operatingSystems?: Partial<OsProgressSnapshot>;
  lessonNotes?: Record<string, string>;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateUsername(raw: string): string | null {
  const clean = normalizeUsername(raw);
  if (clean.length < 3 || clean.length > 20) {
    return 'Username must be between 3 and 20 characters.';
  }
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(clean)) {
    return 'Username must start with a letter or number and use only letters, numbers, _ or -.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return null;
}

function usernameToEmail(username: string): string {
  return `${normalizeUsername(username)}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

export function getDisplayUsername(user: User | null): string {
  if (!user) return '';
  if (user.displayName) return user.displayName;
  if (user.email && user.email.includes('@')) {
    return user.email.split('@')[0];
  }
  return 'learner';
}

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'That username is already taken. Please pick another username or log in.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid username or password. Please check your credentials and try again.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not enabled yet. In Firebase Console → Build → Authentication → click "Get Started" and enable Email/Password sign-in.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

function requireAuth() {
  if (!firebaseAuth) {
    throw new Error(
      'Firebase is not configured. Please set NEXT_PUBLIC_FIREBASE_* variables in .env.local and restart the dev server.'
    );
  }
  return firebaseAuth;
}

function requireDb() {
  if (!firestoreDb) {
    throw new Error(
      'Firebase Firestore is not configured. Please set NEXT_PUBLIC_FIREBASE_* variables in .env.local and restart the dev server.'
    );
  }
  return firestoreDb;
}

export async function signUpWithUsername(
  rawUsername: string,
  password: string
): Promise<User> {
  const auth = requireAuth();
  const userErr = validateUsername(rawUsername);
  if (userErr) throw new Error(userErr);
  const passErr = validatePassword(password);
  if (passErr) throw new Error(passErr);

  const username = normalizeUsername(rawUsername);
  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      usernameToEmail(username),
      password
    );
    await updateProfile(cred.user, { displayName: username });
    return cred.user;
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function signInWithUsername(
  rawUsername: string,
  password: string
): Promise<User> {
  const auth = requireAuth();
  const userErr = validateUsername(rawUsername);
  if (userErr) throw new Error(userErr);
  if (!password) throw new Error('Please enter your password.');

  const username = normalizeUsername(rawUsername);
  try {
    const cred = await signInWithEmailAndPassword(
      auth,
      usernameToEmail(username),
      password
    );
    return cred.user;
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

export async function signOutAccount(): Promise<void> {
  if (!firebaseAuth) return;
  await signOut(firebaseAuth);
}

/**
 * Re-authenticate and update the signed-in user's password.
 */
export async function changeAccountPassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const auth = requireAuth();
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('You must be signed in to change your password.');
  }
  const passErr = validatePassword(newPassword);
  if (passErr) throw new Error(passErr);

  try {
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
  } catch (err) {
    throw new Error(mapFirebaseAuthError(err));
  }
}

/**
 * Load a user's unified course progress document from Cloud Firestore.
 */
export async function loadCloudProgress(uid: string): Promise<CloudUserProgress | null> {
  const db = requireDb();
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as CloudUserProgress;
}

/**
 * Save a user's unified course progress (DBMSQuest + System Design + JavaScript + OS) to Cloud Firestore.
 */
export async function saveCloudProgress(
  uid: string,
  username: string,
  payload: {
    dbms: DbmsProgressSnapshot;
    systemDesign: SdProgressSnapshot;
    javascript: JsProgressSnapshot;
    operatingSystems: OsProgressSnapshot;
    lessonNotes?: Record<string, string>;
  }
): Promise<void> {
  const db = requireDb();
  const ref = doc(db, 'users', uid);
  const docData: CloudUserProgress = {
    version: 1,
    uid,
    username,
    updatedAt: new Date().toISOString(),
    dbms: payload.dbms,
    systemDesign: payload.systemDesign,
    javascript: payload.javascript,
    operatingSystems: payload.operatingSystems,
    ...(payload.lessonNotes ? { lessonNotes: payload.lessonNotes } : {}),
  };
  await setDoc(ref, docData, { merge: true });
}

/**
 * Union-merge local + cloud DBMSQuest progress so signing in on a new or existing device
 * never loses solved problems, bookmarks, streaks, or saved SQL code.
 */
export function mergeDbmsSnapshots(
  local: DbmsProgressSnapshot,
  cloud?: Partial<DbmsProgressSnapshot>
): DbmsProgressSnapshot {
  if (!cloud) return local;
  return {
    solvedProblems: Array.from(
      new Set([...(cloud.solvedProblems || []), ...local.solvedProblems])
    ),
    solvedAt: { ...(local.solvedAt || {}), ...(cloud.solvedAt || {}) },
    attemptedProblems: Array.from(
      new Set([...(cloud.attemptedProblems || []), ...local.attemptedProblems])
    ),
    bookmarkedProblems: Array.from(
      new Set([...(cloud.bookmarkedProblems || []), ...local.bookmarkedProblems])
    ),
    activityDates: Array.from(
      new Set([...(cloud.activityDates || []), ...local.activityDates])
    ),
    userCodes: { ...(local.userCodes || {}), ...(cloud.userCodes || {}) },
    currentProblemId: cloud.currentProblemId || local.currentProblemId,
  };
}

/**
 * Union-merge local + cloud System Design progress.
 */
export function mergeSdSnapshots(
  local: SdProgressSnapshot,
  cloud?: Partial<SdProgressSnapshot>
): SdProgressSnapshot {
  if (!cloud) return local;
  return {
    solvedIds: Array.from(new Set([...(cloud.solvedIds || []), ...local.solvedIds])),
    bookmarkedIds: Array.from(
      new Set([...(cloud.bookmarkedIds || []), ...local.bookmarkedIds])
    ),
    activityDates: Array.from(
      new Set([...(cloud.activityDates || []), ...local.activityDates])
    ),
    currentLessonId: cloud.currentLessonId || local.currentLessonId,
  };
}

/**
 * Union-merge local + cloud JavaScript (Namaste JS) progress.
 */
export function mergeJsSnapshots(
  local: JsProgressSnapshot,
  cloud?: Partial<JsProgressSnapshot>
): JsProgressSnapshot {
  if (!cloud) return local;
  return {
    solvedIds: Array.from(new Set([...(cloud.solvedIds || []), ...local.solvedIds])),
    bookmarkedIds: Array.from(
      new Set([...(cloud.bookmarkedIds || []), ...local.bookmarkedIds])
    ),
    activityDates: Array.from(
      new Set([...(cloud.activityDates || []), ...local.activityDates])
    ),
    currentLessonId: cloud.currentLessonId || local.currentLessonId,
  };
}

/**
 * Union-merge local + cloud Operating Systems progress.
 */
export function mergeOsSnapshots(
  local: OsProgressSnapshot,
  cloud?: Partial<OsProgressSnapshot>
): OsProgressSnapshot {
  if (!cloud) return local;
  return {
    solvedIds: Array.from(new Set([...(cloud.solvedIds || []), ...local.solvedIds])),
    bookmarkedIds: Array.from(
      new Set([...(cloud.bookmarkedIds || []), ...local.bookmarkedIds])
    ),
    activityDates: Array.from(
      new Set([...(cloud.activityDates || []), ...local.activityDates])
    ),
    currentLessonId: cloud.currentLessonId || local.currentLessonId,
  };
}
