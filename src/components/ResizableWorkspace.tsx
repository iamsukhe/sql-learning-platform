'use client';

import React, { useRef } from 'react';

interface SidebarResizeHandleProps {
  width: number;
  onWidthChange: (nextWidth: number) => void;
  minWidth?: number;
  maxWidth?: number;
}

export function SidebarResizeHandle({
  width,
  onWidthChange,
  minWidth = 240,
  maxWidth = 520,
}: SidebarResizeHandleProps) {
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = width;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      onWidthChange(Math.max(minWidth, Math.min(maxWidth, startWidth + deltaX)));
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('select-none', 'cursor-col-resize');
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.classList.add('select-none', 'cursor-col-resize');
  };

  return (
    <div
      className="hidden lg:block absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-cyan-500/40 active:bg-cyan-500 transition-colors z-50 select-none"
      onMouseDown={handleMouseDown}
      title="Drag to resize sidebar"
    />
  );
}

interface ResizableSidebarLayoutProps {
  sidebarWidth: number;
  isDesktopCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  onCloseMobileSidebar: () => void;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

export function ResizableSidebarLayout({
  sidebarWidth,
  isDesktopCollapsed,
  isMobileSidebarOpen,
  onCloseMobileSidebar,
  sidebar,
  children,
}: ResizableSidebarLayoutProps) {
  return (
    <div
      style={{ '--sidebar-width': `${sidebarWidth}px` } as React.CSSProperties}
      className={`grid grid-cols-1 h-full w-full overflow-hidden relative ${
        isDesktopCollapsed ? 'lg:grid-cols-1' : 'lg:grid-cols-[var(--sidebar-width)_1fr]'
      }`}
    >
      {sidebar}

      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-30 lg:hidden cursor-pointer"
          onClick={onCloseMobileSidebar}
        />
      )}

      {children}
    </div>
  );
}

interface ResizableHorizontalSplitProps {
  splitPercent: number;
  onSplitChange: (nextPercent: number) => void;
  minPercent?: number;
  maxPercent?: number;
  left: React.ReactNode;
  right: React.ReactNode;
  className?: string;
}

export function ResizableHorizontalSplit({
  splitPercent,
  onSplitChange,
  minPercent = 25,
  maxPercent = 75,
  left,
  right,
  className = 'flex flex-col gap-4 p-3 sm:p-4 h-full overflow-y-auto bg-slate-950/20 w-full lg:grid lg:gap-0 lg:overflow-hidden',
}: ResizableHorizontalSplitProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const container = containerRef.current;
    if (!container) return;
    const containerWidth = container.getBoundingClientRect().width;
    if (containerWidth <= 0) return;
    const startPercent = splitPercent;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const next = Math.max(
        minPercent,
        Math.min(maxPercent, startPercent + (deltaX / containerWidth) * 100)
      );
      onSplitChange(next);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('select-none', 'cursor-col-resize');
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.classList.add('select-none', 'cursor-col-resize');
  };

  return (
    <div
      ref={containerRef}
      style={
        {
          '--split-left': `calc(${splitPercent}% - 6px)`,
          '--split-right': `calc(${100 - splitPercent}% - 6px)`,
        } as React.CSSProperties
      }
      className={`${className} lg:grid-cols-[var(--split-left)_12px_var(--split-right)]`}
    >
      {left}

      {/* Desktop Column Drag Handle */}
      <div
        onMouseDown={handleMouseDown}
        className="hidden lg:flex w-[12px] h-full items-center justify-center cursor-col-resize group z-10 select-none"
        title="Drag to resize panels"
      >
        <div className="w-[1px] h-[30%] bg-slate-800/80 group-hover:bg-cyan-500 transition-colors group-hover:w-[2px] group-hover:shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
      </div>

      {right}
    </div>
  );
}

interface ResizableVerticalSplitProps {
  splitPercent: number;
  onSplitChange: (nextPercent: number) => void;
  minPercent?: number;
  maxPercent?: number;
  top: React.ReactNode;
  bottom: React.ReactNode;
  alwaysSplit?: boolean;
  handleTitle?: string;
  className?: string;
}

export function ResizableVerticalSplit({
  splitPercent,
  onSplitChange,
  minPercent = 25,
  maxPercent = 80,
  top,
  bottom,
  alwaysSplit = false,
  handleTitle = 'Drag to resize panels',
  className = '',
}: ResizableVerticalSplitProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const container = containerRef.current;
    if (!container) return;
    const containerHeight = container.getBoundingClientRect().height;
    if (containerHeight <= 0) return;
    const startPercent = splitPercent;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const next = Math.max(
        minPercent,
        Math.min(maxPercent, startPercent + (deltaY / containerHeight) * 100)
      );
      onSplitChange(next);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('select-none', 'cursor-row-resize');
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.classList.add('select-none', 'cursor-row-resize');
  };

  if (alwaysSplit) {
    return (
      <div
        ref={containerRef}
        className={`flex-1 flex flex-col overflow-hidden ${className}`}
      >
        <div style={{ height: `${splitPercent}%` }} className="flex flex-col overflow-hidden shrink-0 min-h-[140px]">
          {top}
        </div>
        <div
          onMouseDown={handleMouseDown}
          className="h-[10px] bg-slate-950/80 border-y border-slate-800 flex items-center justify-center cursor-row-resize group shrink-0 select-none"
          title={handleTitle}
        >
          <div className="h-[2px] w-14 rounded-full bg-slate-700 group-hover:bg-cyan-400 transition-colors" />
        </div>
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {bottom}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={
        {
          '--split-top': `calc(${splitPercent}% - 6px)`,
          '--split-bottom': `calc(${100 - splitPercent}% - 6px)`,
        } as React.CSSProperties
      }
      className={`flex flex-col gap-4 h-auto lg:h-full lg:overflow-hidden shrink-0 lg:shrink lg:grid lg:gap-0 lg:grid-rows-[var(--split-top)_12px_var(--split-bottom)] ${className}`}
    >
      {top}

      <div
        onMouseDown={handleMouseDown}
        className="hidden lg:flex w-full h-[12px] items-center justify-center cursor-row-resize group z-10 select-none"
        title={handleTitle}
      >
        <div className="h-[1px] w-[20%] bg-slate-800/80 group-hover:bg-cyan-500 transition-colors group-hover:h-[2px] group-hover:shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
      </div>

      {bottom}
    </div>
  );
}
