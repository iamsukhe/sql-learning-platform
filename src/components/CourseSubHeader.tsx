'use client';

import React, { useState } from 'react';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
  Trash2,
  LucideIcon,
} from 'lucide-react';

export interface CourseSubTab<T extends string = string> {
  id: T;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
}

interface CourseSubHeaderProps<T extends string> {
  title: string;
  icon: LucideIcon;
  tabs: CourseSubTab<T>[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  showSidebarToggles: boolean;
  isDesktopCollapsed: boolean;
  onToggleMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  sidebarLabel?: string;
  progressLabel?: string;
  onClickProgress?: () => void;
  progressTitle?: string;
  onConfirmReset?: () => void;
  resetTitle?: string;
}

export default function CourseSubHeader<T extends string>({
  title,
  icon: Icon,
  tabs,
  activeTab,
  onSelectTab,
  showSidebarToggles,
  isDesktopCollapsed,
  onToggleMobileSidebar,
  onToggleDesktopSidebar,
  sidebarLabel = 'Sidebar',
  progressLabel,
  onClickProgress,
  progressTitle,
  onConfirmReset,
  resetTitle = 'Reset progress',
}: CourseSubHeaderProps<T>) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleReset = () => {
    setConfirmReset(false);
    onConfirmReset?.();
  };

  return (
    <div className="flex items-center justify-between px-4 bg-slate-900/80 border-b border-slate-800 gap-2 z-10">
      <div className="flex items-center gap-2 min-w-0">
        {showSidebarToggles && (
          <>
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 lg:hidden cursor-pointer"
              title={`Toggle ${sidebarLabel}`}
              aria-label={`Toggle ${sidebarLabel}`}
            >
              <Menu size={14} />
            </button>
            <button
              type="button"
              onClick={onToggleDesktopSidebar}
              className="hidden lg:flex p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 cursor-pointer transition-colors"
              title={isDesktopCollapsed ? `Show ${sidebarLabel}` : `Hide ${sidebarLabel}`}
              aria-label={isDesktopCollapsed ? `Show ${sidebarLabel}` : `Hide ${sidebarLabel}`}
            >
              {isDesktopCollapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
            </button>
          </>
        )}

        <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-200 shrink-0">
          <Icon size={14} className="text-cyan-400" />
          <span>{title}</span>
        </div>

        <div className="flex bg-slate-950 p-0.5 rounded-md border border-slate-800 min-w-0 overflow-x-auto gap-0.5 sm:ml-1">
          {tabs.map(({ id, label, shortLabel, icon: TabIcon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`px-2 py-1 sm:px-2.5 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                activeTab === id
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TabIcon size={12} />
              {shortLabel ? (
                <>
                  <span className="hidden md:inline">{label}</span>
                  <span className="md:hidden">{shortLabel}</span>
                </>
              ) : (
                <span>{label}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {progressLabel &&
          (onClickProgress ? (
            <button
              type="button"
              onClick={onClickProgress}
              className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-cyan-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800 hover:border-cyan-500/40 font-semibold cursor-pointer shrink-0 transition-colors"
              title={progressTitle}
            >
              <Layers size={12} className="text-cyan-400" />
              <span>{progressLabel}</span>
            </button>
          ) : (
            <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800 font-semibold">
              <Layers size={12} className="text-cyan-400" />
              <span>{progressLabel}</span>
            </div>
          ))}

        {onConfirmReset &&
          (!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              title={resetTitle}
            >
              <Trash2 size={11} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                className="px-2 py-1 rounded bg-red-600 text-white text-[10px] font-bold hover:bg-red-500 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
