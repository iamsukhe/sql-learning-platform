'use client';

import React, { useState } from 'react';
import {
  X,
  User,
  Lock,
  Eye,
  EyeOff,
  Cloud,
  CloudOff,
  RefreshCw,
  LogOut,
  LogIn,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Database,
  Network,
  FileCode2,
  Cpu,
} from 'lucide-react';
import { SyncStatus } from '../hooks/useAuthSync';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  username: string;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  syncError: string | null;
  dbmsSolved: number;
  dbmsTotal: number;
  sdSolved: number;
  sdTotal: number;
  jsSolved: number;
  jsTotal: number;
  osSolved: number;
  osTotal: number;
  onLogin: (username: string, password: string) => Promise<unknown>;
  onSignup: (username: string, password: string) => Promise<unknown>;
  onLogout: () => Promise<void>;
  onChangePassword?: (currentPassword: string, newPassword: string) => Promise<void>;
  onSyncNow: () => Promise<void>;
}

export default function AuthModal({
  isOpen,
  onClose,
  isAuthenticated,
  username,
  syncStatus,
  lastSyncedAt,
  syncError,
  dbmsSolved,
  dbmsTotal,
  sdSolved,
  sdTotal,
  jsSolved,
  jsTotal,
  osSolved,
  osTotal,
  onLogin,
  onSignup,
  onLogout,
  onChangePassword,
  onSyncNow,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [inputUsername, setInputUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Change password state (signed-in view)
  const [showPassChange, setShowPassChange] = useState(false);
  const [currPass, setCurrPass] = useState('');
  const [nextPass, setNextPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setInputUsername('');
    setPassword('');
    setConfirmPassword('');
    setError(null);
    setShowPassword(false);
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onLogin(inputUsername, password);
      } else {
        await onSignup(inputUsername, password);
      }
      resetForm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoutClick = async () => {
    setSubmitting(true);
    try {
      await onLogout();
      resetForm();
      setShowPassChange(false);
      setCurrPass('');
      setNextPass('');
      setPassMsg(null);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onChangePassword) return;
    setPassMsg(null);
    setSubmitting(true);
    try {
      await onChangePassword(currPass, nextPass);
      setCurrPass('');
      setNextPass('');
      setPassMsg({ type: 'ok', text: 'Password updated successfully!' });
    } catch (err) {
      setPassMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not update password.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formattedLastSync = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 select-none"
      onClick={handleClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-950/60 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Cloud size={18} className="text-cyan-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                {isAuthenticated ? 'Cloud Account & Sync' : 'DevQuest Cloud Sync'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isAuthenticated
                  ? 'Progress saved automatically to Firebase'
                  : 'Save all 4 DevQuest courses across devices'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 cursor-pointer"
            title="Close"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        {isAuthenticated ? (
          <div className="p-5 flex flex-col gap-4">
            {/* Signed-in User Card */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-extrabold text-sm uppercase shrink-0">
                  {username.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-slate-100 truncate">@{username}</div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                    {syncStatus === 'syncing' ? (
                      <>
                        <RefreshCw size={11} className="text-cyan-400 animate-spin" />
                        <span className="text-cyan-400 font-semibold">Syncing to cloud...</span>
                      </>
                    ) : syncStatus === 'error' ? (
                      <>
                        <CloudOff size={11} className="text-red-400" />
                        <span className="text-red-400 font-semibold">Sync paused (local saved)</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={11} className="text-emerald-400" />
                        <span className="text-emerald-400 font-semibold">
                          Synced{formattedLastSync ? ` at ${formattedLastSync}` : ''}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {syncError && (
              <div className="p-3 rounded-lg bg-red-950 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span className="leading-relaxed">{syncError}</span>
              </div>
            )}

            {/* Synced Courses Summary */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  <Database size={10} className="text-cyan-400 shrink-0" />
                  <span className="truncate">DBMSQuest</span>
                </div>
                <div className="text-sm font-extrabold text-slate-100 mt-1 font-mono">
                  {dbmsSolved}/{dbmsTotal}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  <Network size={10} className="text-cyan-400 shrink-0" />
                  <span className="truncate">System Design</span>
                </div>
                <div className="text-sm font-extrabold text-slate-100 mt-1 font-mono">
                  {sdSolved}/{sdTotal}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  <FileCode2 size={10} className="text-cyan-400 shrink-0" />
                  <span className="truncate">JavaScript</span>
                </div>
                <div className="text-sm font-extrabold text-slate-100 mt-1 font-mono">
                  {jsSolved}/{jsTotal}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800">
                <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  <Cpu size={10} className="text-cyan-400 shrink-0" />
                  <span className="truncate">Operating Systems</span>
                </div>
                <div className="text-sm font-extrabold text-slate-100 mt-1 font-mono">
                  {osSolved}/{osTotal}
                </div>
              </div>
            </div>

            {/* Optional Change Password Toggle */}
            {onChangePassword && (
              <div className="rounded-lg bg-slate-950/40 border border-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setShowPassChange((v) => !v);
                    setPassMsg(null);
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-300 hover:text-cyan-400 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Lock size={12} className="text-cyan-400" />
                    <span>Change Password</span>
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {showPassChange ? 'Hide' : 'Update'}
                  </span>
                </button>
                {showPassChange && (
                  <form
                    onSubmit={handlePasswordUpdate}
                    className="p-3 border-t border-slate-800 flex flex-col gap-2"
                  >
                    <input
                      type="password"
                      required
                      placeholder="Current password"
                      value={currPass}
                      onChange={(e) => setCurrPass(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500"
                    />
                    <input
                      type="password"
                      required
                      placeholder="New password (min 6 chars)"
                      value={nextPass}
                      onChange={(e) => setNextPass(e.target.value)}
                      className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500"
                    />
                    {passMsg && (
                      <div
                        className={`text-[11px] font-semibold ${
                          passMsg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {passMsg.text}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? 'Updating...' : 'Save New Password'}
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncStatus === 'syncing'}
                className="flex-1 py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-slate-200 hover:text-cyan-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <RefreshCw size={13} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                <span>Sync Now</span>
              </button>
              <button
                type="button"
                onClick={handleLogoutClick}
                disabled={submitting}
                className="py-2 px-4 rounded-lg bg-red-950 border border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-1.5 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LogIn size={13} />
                <span>Log In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`py-1.5 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserPlus size={13} />
                <span>Create Account</span>
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-950 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {/* Username Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-username" className="text-xs font-semibold text-slate-300">
                Username
              </label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-2.5 text-slate-500" />
                <input
                  id="auth-username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="e.g. alex_dev"
                  value={inputUsername}
                  onChange={(e) => setInputUsername(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-xs placeholder-slate-500 outline-none focus:border-cyan-500"
                />
              </div>
              <span className="text-[10px] text-slate-500">
                3–20 characters: letters, numbers, underscores (_) or hyphens (-)
              </span>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-password" className="text-xs font-semibold text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-2.5 text-slate-500" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-9 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-xs placeholder-slate-500 outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-200 cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Confirm Password on Sign Up */}
            {mode === 'signup' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="auth-confirm" className="text-xs font-semibold text-slate-300">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-2.5 text-slate-500" />
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-xs placeholder-slate-500 outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer transition-all mt-1"
            >
              {submitting
                ? mode === 'login'
                  ? 'Logging in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Log In & Sync Progress'
                : 'Create Account & Save Progress'}
            </button>

            <p className="text-[10px] text-slate-500 text-center leading-relaxed">
              Your existing local progress across all 4 DevQuest courses is automatically merged when you sign in.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
