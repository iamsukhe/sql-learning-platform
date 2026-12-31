'use client';

import React, { useState, useMemo } from 'react';
import {
  Cpu,
  Layers,
  Plus,
  Trash2,
  RotateCcw,
  Sliders,
} from 'lucide-react';

type CpuAlgo = 'FCFS' | 'SJF' | 'SRTF' | 'RR';
type PageAlgo = 'FIFO' | 'LRU' | 'OPT';

interface SimProcess {
  id: string;
  at: number;
  bt: number;
}

interface GanttBlock {
  pid: string;
  start: number;
  end: number;
}

interface ComputedProcessRow extends SimProcess {
  ct: number;
  tat: number;
  wt: number;
}

const PROC_COLORS = [
  'bg-cyan-500/25 border-cyan-500 text-cyan-300',
  'bg-emerald-500/25 border-emerald-500 text-emerald-300',
  'bg-amber-500/25 border-amber-500 text-amber-300',
  'bg-rose-500/25 border-rose-500 text-rose-300',
  'bg-blue-500/25 border-blue-500 text-blue-300',
];

const DEFAULT_PROCESSES: SimProcess[] = [
  { id: 'P1', at: 0, bt: 8 },
  { id: 'P2', at: 1, bt: 4 },
  { id: 'P3', at: 2, bt: 2 },
  { id: 'P4', at: 3, bt: 3 },
];

const CONVOY_PRESET: SimProcess[] = [
  { id: 'P1', at: 0, bt: 24 },
  { id: 'P2', at: 0, bt: 3 },
  { id: 'P3', at: 0, bt: 3 },
];

function runCpuSimulation(
  processes: SimProcess[],
  algo: CpuAlgo,
  quantum: number
): { gantt: GanttBlock[]; rows: ComputedProcessRow[]; avgTat: number; avgWt: number } {
  const clean = processes
    .map((p) => ({
      id: p.id,
      at: Math.max(0, Math.floor(Number(p.at) || 0)),
      bt: Math.max(1, Math.min(50, Math.floor(Number(p.bt) || 1))),
    }))
    .slice(0, 8);

  if (clean.length === 0) {
    return { gantt: [], rows: [], avgTat: 0, avgWt: 0 };
  }

  const gantt: GanttBlock[] = [];
  const completionMap = new Map<string, number>();

  const pushBlock = (pid: string, start: number, end: number) => {
    const last = gantt[gantt.length - 1];
    if (last && last.pid === pid && last.end === start) {
      last.end = end;
    } else {
      gantt.push({ pid, start, end });
    }
  };

  if (algo === 'FCFS') {
    const sorted = [...clean].sort((a, b) => a.at - b.at);
    let t = 0;
    for (const p of sorted) {
      if (t < p.at) {
        pushBlock('IDLE', t, p.at);
        t = p.at;
      }
      pushBlock(p.id, t, t + p.bt);
      t += p.bt;
      completionMap.set(p.id, t);
    }
  } else if (algo === 'SJF') {
    const remaining = [...clean];
    let t = 0;
    while (remaining.length > 0) {
      const ready = remaining.filter((p) => p.at <= t);
      if (ready.length === 0) {
        const nextAt = Math.min(...remaining.map((p) => p.at));
        pushBlock('IDLE', t, nextAt);
        t = nextAt;
        continue;
      }
      ready.sort((a, b) => a.bt - b.bt || a.at - b.at);
      const chosen = ready[0];
      pushBlock(chosen.id, t, t + chosen.bt);
      t += chosen.bt;
      completionMap.set(chosen.id, t);
      const idx = remaining.findIndex((p) => p.id === chosen.id);
      remaining.splice(idx, 1);
    }
  } else if (algo === 'SRTF') {
    const rem = new Map(clean.map((p) => [p.id, p.bt]));
    let done = 0;
    let t = 0;
    while (done < clean.length && t < 500) {
      const ready = clean.filter((p) => p.at <= t && (rem.get(p.id) || 0) > 0);
      if (ready.length === 0) {
        const nextAt = Math.min(
          ...clean.filter((p) => (rem.get(p.id) || 0) > 0).map((p) => p.at)
        );
        pushBlock('IDLE', t, nextAt);
        t = nextAt;
        continue;
      }
      ready.sort(
        (a, b) => (rem.get(a.id) || 0) - (rem.get(b.id) || 0) || a.at - b.at
      );
      const chosen = ready[0];
      pushBlock(chosen.id, t, t + 1);
      t += 1;
      const nextRem = (rem.get(chosen.id) || 1) - 1;
      rem.set(chosen.id, nextRem);
      if (nextRem === 0) {
        completionMap.set(chosen.id, t);
        done++;
      }
    }
  } else {
    // Round Robin
    const q = Math.max(1, Math.min(20, Math.floor(quantum) || 2));
    const sorted = [...clean].sort((a, b) => a.at - b.at);
    const rem = new Map(sorted.map((p) => [p.id, p.bt]));
    const queue: SimProcess[] = [];
    let idx = 0;
    let t = 0;
    let done = 0;

    while (done < sorted.length && t < 500) {
      while (idx < sorted.length && sorted[idx].at <= t) {
        queue.push(sorted[idx++]);
      }
      if (queue.length === 0) {
        const nextAt = sorted[idx].at;
        pushBlock('IDLE', t, nextAt);
        t = nextAt;
        continue;
      }
      const curr = queue.shift()!;
      const left = rem.get(curr.id) || 0;
      const slice = Math.min(q, left);
      pushBlock(curr.id, t, t + slice);
      t += slice;
      const after = left - slice;
      rem.set(curr.id, after);
      while (idx < sorted.length && sorted[idx].at <= t) {
        queue.push(sorted[idx++]);
      }
      if (after > 0) {
        queue.push(curr);
      } else {
        completionMap.set(curr.id, t);
        done++;
      }
    }
  }

  const rows: ComputedProcessRow[] = clean.map((p) => {
    const ct = completionMap.get(p.id) ?? p.at + p.bt;
    const tat = ct - p.at;
    const wt = tat - p.bt;
    return { ...p, ct, tat, wt };
  });

  const avgTat = rows.reduce((s, r) => s + r.tat, 0) / rows.length;
  const avgWt = rows.reduce((s, r) => s + r.wt, 0) / rows.length;
  return { gantt, rows, avgTat, avgWt };
}

interface PageStep {
  page: number;
  frames: (number | null)[];
  hit: boolean;
  evicted: number | null;
}

function runPageSimulation(
  refList: number[],
  frameCount: number,
  algo: PageAlgo
): { steps: PageStep[]; faults: number; hits: number } {
  const frames: number[] = [];
  const lastUsed = new Map<number, number>();
  let fifoPtr = 0;
  let faults = 0;
  let hits = 0;
  const steps: PageStep[] = [];

  for (let i = 0; i < refList.length; i++) {
    const page = refList[i];
    const hit = frames.includes(page);
    let evicted: number | null = null;

    if (hit) {
      hits++;
      lastUsed.set(page, i);
    } else {
      faults++;
      if (frames.length < frameCount) {
        frames.push(page);
      } else if (algo === 'FIFO') {
        evicted = frames[fifoPtr];
        frames[fifoPtr] = page;
        fifoPtr = (fifoPtr + 1) % frameCount;
      } else if (algo === 'LRU') {
        let victimIdx = 0;
        let oldestUse = Infinity;
        for (let f = 0; f < frames.length; f++) {
          const usedAt = lastUsed.get(frames[f]) ?? -1;
          if (usedAt < oldestUse) {
            oldestUse = usedAt;
            victimIdx = f;
          }
        }
        evicted = frames[victimIdx];
        frames[victimIdx] = page;
      } else {
        // Optimal: farthest future use
        let victimIdx = 0;
        let farthest = -1;
        for (let f = 0; f < frames.length; f++) {
          const nextIdx = refList.indexOf(frames[f], i + 1);
          if (nextIdx === -1) {
            victimIdx = f;
            break;
          }
          if (nextIdx > farthest) {
            farthest = nextIdx;
            victimIdx = f;
          }
        }
        evicted = frames[victimIdx];
        frames[victimIdx] = page;
      }
      lastUsed.set(page, i);
    }

    const padded: (number | null)[] = Array.from({ length: frameCount }, (_, idx) =>
      idx < frames.length ? frames[idx] : null
    );
    steps.push({ page, frames: padded, hit, evicted });
  }

  return { steps, faults, hits };
}

export default function OsSimulator() {
  const [labTab, setLabTab] = useState<'cpu' | 'paging'>('cpu');

  // CPU Simulator State
  const [processes, setProcesses] = useState<SimProcess[]>(DEFAULT_PROCESSES);
  const [cpuAlgo, setCpuAlgo] = useState<CpuAlgo>('RR');
  const [quantum, setQuantum] = useState<number>(2);

  // Page Replacement State
  const [refInput, setRefInput] = useState('7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3');
  const [frameCount, setFrameCount] = useState<number>(3);
  const [pageAlgo, setPageAlgo] = useState<PageAlgo>('LRU');

  const cpuResult = useMemo(
    () => runCpuSimulation(processes, cpuAlgo, quantum),
    [processes, cpuAlgo, quantum]
  );

  const totalSpan = useMemo(() => {
    if (cpuResult.gantt.length === 0) return 1;
    return Math.max(1, cpuResult.gantt[cpuResult.gantt.length - 1].end);
  }, [cpuResult.gantt]);

  const pidColorMap = useMemo(() => {
    const map = new Map<string, string>();
    processes.forEach((p, i) => map.set(p.id, PROC_COLORS[i % PROC_COLORS.length]));
    return map;
  }, [processes]);

  const parsedRefs = useMemo(() => {
    return refInput
      .split(/[\s,]+/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 99)
      .slice(0, 20);
  }, [refInput]);

  const pageSim = useMemo(
    () => runPageSimulation(parsedRefs, frameCount, pageAlgo),
    [parsedRefs, frameCount, pageAlgo]
  );

  const compareAllPageAlgos = useMemo(() => {
    return {
      FIFO: runPageSimulation(parsedRefs, frameCount, 'FIFO').faults,
      LRU: runPageSimulation(parsedRefs, frameCount, 'LRU').faults,
      OPT: runPageSimulation(parsedRefs, frameCount, 'OPT').faults,
    };
  }, [parsedRefs, frameCount]);

  const addProcess = () => {
    if (processes.length >= 7) return;
    const nextNum = processes.length + 1;
    setProcesses((prev) => [...prev, { id: `P${nextNum}`, at: prev.length, bt: 4 }]);
  };

  const updateProcess = (idx: number, field: 'at' | 'bt', val: number) => {
    setProcesses((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: Number.isNaN(val) ? 0 : val } : p))
    );
  };

  const removeProcess = (idx: number) => {
    if (processes.length <= 1) return;
    setProcesses((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/30 text-slate-100 select-none">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 flex flex-col gap-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <Sliders size={14} />
              <span>Interactive OS Algorithm Lab</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight">
              Visualize CPU Scheduling &amp; Page Replacement Live
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Tweak arrival times, burst times, time quantum, or frame counts and watch Gantt charts and Page Faults calculate instantly.
            </p>
          </div>

          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 shrink-0 gap-1">
            <button
              type="button"
              onClick={() => setLabTab('cpu')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                labTab === 'cpu'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu size={13} />
              <span>CPU Scheduling</span>
            </button>
            <button
              type="button"
              onClick={() => setLabTab('paging')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                labTab === 'paging'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers size={13} />
              <span>Page Replacement</span>
            </button>
          </div>
        </div>

        {labTab === 'cpu' ? (
          <div className="flex flex-col gap-5">
            {/* Controls Bar */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['FCFS', 'SJF', 'SRTF', 'RR'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setCpuAlgo(a)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer border transition-colors ${
                      cpuAlgo === a
                        ? 'bg-cyan-950/60 border-cyan-500 text-cyan-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {a === 'RR' ? 'Round Robin (RR)' : a}
                  </button>
                ))}
                {cpuAlgo === 'RR' && (
                  <label className="ml-2 flex items-center gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-md">
                    <span className="font-semibold text-slate-400">TQ:</span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={quantum}
                      onChange={(e) => setQuantum(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-12 bg-transparent text-cyan-400 font-mono font-bold outline-none"
                    />
                  </label>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setProcesses(CONVOY_PRESET);
                    setCpuAlgo('FCFS');
                  }}
                  className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 hover:border-amber-500/50 text-[11px] font-semibold text-amber-400 cursor-pointer"
                >
                  Convoy Effect Preset
                </button>
                <button
                  type="button"
                  onClick={() => setProcesses(DEFAULT_PROCESSES)}
                  className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={11} />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={addProcess}
                  disabled={processes.length >= 7}
                  className="px-2.5 py-1.5 rounded bg-cyan-950/50 border border-cyan-500/40 text-cyan-400 text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
                >
                  <Plus size={12} />
                  Add Process
                </button>
              </div>
            </div>

            {/* Process Input Table + Computed Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Process Inputs &amp; Computed Metrics
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                        <th className="py-2 px-2">PID</th>
                        <th className="py-2 px-2">Arrival (AT)</th>
                        <th className="py-2 px-2">Burst (BT)</th>
                        <th className="py-2 px-2 font-mono">CT</th>
                        <th className="py-2 px-2 font-mono">TAT</th>
                        <th className="py-2 px-2 font-mono">WT</th>
                        <th className="py-2 px-1" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {cpuResult.rows.map((row, idx) => (
                        <tr key={row.id}>
                          <td className="py-2 px-2 font-mono font-bold text-cyan-400">{row.id}</td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={0}
                              max={30}
                              value={processes[idx]?.at ?? 0}
                              onChange={(e) => updateProcess(idx, 'at', parseInt(e.target.value, 10))}
                              className="w-14 px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-100 font-mono text-xs outline-none focus:border-cyan-500"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              min={1}
                              max={40}
                              value={processes[idx]?.bt ?? 1}
                              onChange={(e) => updateProcess(idx, 'bt', parseInt(e.target.value, 10))}
                              className="w-14 px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-100 font-mono text-xs outline-none focus:border-cyan-500"
                            />
                          </td>
                          <td className="py-2 px-2 font-mono text-slate-300">{row.ct}</td>
                          <td className="py-2 px-2 font-mono text-emerald-400 font-semibold">{row.tat}</td>
                          <td className="py-2 px-2 font-mono text-amber-400 font-semibold">{row.wt}</td>
                          <td className="py-2 px-1">
                            <button
                              type="button"
                              disabled={processes.length <= 1}
                              onClick={() => removeProcess(idx)}
                              className="p-1 text-slate-500 hover:text-red-400 disabled:opacity-30 cursor-pointer"
                              title="Remove process"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Averages Summary */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Performance Summary ({cpuAlgo})
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-[11px] text-slate-500 font-semibold">Avg Waiting Time</div>
                    <div className="text-2xl font-extrabold font-mono text-amber-400 mt-1">
                      {cpuResult.avgWt.toFixed(2)}
                      <span className="text-xs text-slate-500 font-normal"> ms</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-[11px] text-slate-500 font-semibold">Avg Turnaround</div>
                    <div className="text-2xl font-extrabold font-mono text-emerald-400 mt-1">
                      {cpuResult.avgTat.toFixed(2)}
                      <span className="text-xs text-slate-500 font-normal"> ms</span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-400 leading-relaxed bg-slate-950/40 border border-slate-800/80 rounded-lg p-3">
                  <strong className="text-slate-200">Formulas:</strong>{' '}
                  <code className="font-mono text-cyan-400">TAT = CT - AT</code> and{' '}
                  <code className="font-mono text-cyan-400">WT = TAT - BT</code>. Try switching between{' '}
                  <strong>FCFS</strong>, <strong>SJF</strong>, <strong>SRTF</strong>, and <strong>RR</strong> on the Convoy Effect preset to see Avg WT drop from 17.0ms to 3.0ms!
                </div>
              </div>
            </div>

            {/* Live Gantt Chart */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Live CPU Gantt Chart (Total Time: {totalSpan} ms)
                </h3>
                <span className="text-[11px] font-mono text-slate-500">
                  {cpuResult.gantt.length} execution slices
                </span>
              </div>
              <div className="w-full overflow-x-auto pb-2">
                <div className="flex min-w-[540px] w-full rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
                  {cpuResult.gantt.map((blk, i) => {
                    const widthPct = ((blk.end - blk.start) / totalSpan) * 100;
                    const cls =
                      blk.pid === 'IDLE'
                        ? 'bg-slate-900 border-slate-700 text-slate-500'
                        : pidColorMap.get(blk.pid) || PROC_COLORS[0];
                    return (
                      <div
                        key={`${blk.pid}-${blk.start}-${i}`}
                        style={{ width: `${Math.max(widthPct, 5)}%` }}
                        className={`border-r last:border-r-0 px-1.5 py-3 flex flex-col items-center justify-center ${cls}`}
                        title={`${blk.pid}: ${blk.start} → ${blk.end} (${blk.end - blk.start}ms)`}
                      >
                        <span className="text-xs font-extrabold font-mono">{blk.pid}</span>
                        <span className="text-[10px] font-mono opacity-80 mt-0.5">
                          {blk.start}–{blk.end}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Page Replacement Controls */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['FIFO', 'LRU', 'OPT'] as const).map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setPageAlgo(a)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer border transition-colors ${
                        pageAlgo === a
                          ? 'bg-cyan-950/60 border-cyan-500 text-cyan-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {a === 'OPT' ? 'Optimal (OPT)' : a}
                    </button>
                  ))}
                  <label className="ml-2 flex items-center gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-md">
                    <span className="font-semibold text-slate-400">Frames:</span>
                    <input
                      type="number"
                      min={2}
                      max={6}
                      value={frameCount}
                      onChange={(e) =>
                        setFrameCount(Math.max(2, Math.min(6, parseInt(e.target.value, 10) || 3)))
                      }
                      className="w-10 bg-transparent text-cyan-400 font-mono font-bold outline-none"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRefInput('1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5');
                    setPageAlgo('FIFO');
                    setFrameCount(3);
                  }}
                  className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 hover:border-amber-500/50 text-[11px] font-semibold text-amber-400 cursor-pointer"
                >
                  Belady&apos;s Anomaly Preset (Try 3 vs 4 Frames!)
                </button>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold text-slate-400">
                  Page Reference String (comma or space separated, up to 20 pages)
                </label>
                <input
                  type="text"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 font-mono text-xs outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Stats & Side-by-Side Comparison */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] text-slate-500 font-semibold">Page Faults ({pageAlgo})</div>
                <div className="text-2xl font-extrabold font-mono text-rose-400 mt-1">
                  {pageSim.faults}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] text-slate-500 font-semibold">Page Hits</div>
                <div className="text-2xl font-extrabold font-mono text-emerald-400 mt-1">
                  {pageSim.hits}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] text-slate-500 font-semibold">Hit Ratio</div>
                <div className="text-2xl font-extrabold font-mono text-cyan-400 mt-1">
                  {parsedRefs.length > 0
                    ? `${Math.round((pageSim.hits / parsedRefs.length) * 100)}%`
                    : '0%'}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] text-slate-500 font-semibold">Compare Faults</div>
                <div className="text-xs font-mono text-slate-300 mt-2 flex items-center gap-2 flex-wrap">
                  <span>FIFO: <strong className="text-rose-400">{compareAllPageAlgos.FIFO}</strong></span>
                  <span>LRU: <strong className="text-amber-400">{compareAllPageAlgos.LRU}</strong></span>
                  <span>OPT: <strong className="text-emerald-400">{compareAllPageAlgos.OPT}</strong></span>
                </div>
              </div>
            </div>

            {/* Step-by-Step Frame Grid */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Frame-by-Frame Execution Trace ({frameCount} Frames)
              </h3>
              <table className="w-full text-center border-collapse font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="py-2 px-2 text-left text-slate-500">Page →</th>
                    {pageSim.steps.map((s, idx) => (
                      <th key={idx} className="py-2 px-2 text-cyan-400 font-extrabold">
                        {s.page}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {Array.from({ length: frameCount }, (_, fIdx) => (
                    <tr key={fIdx}>
                      <td className="py-2 px-2 text-left text-slate-500">F{fIdx + 1}</td>
                      {pageSim.steps.map((s, sIdx) => (
                        <td key={sIdx} className="py-2 px-2 text-slate-200">
                          {s.frames[fIdx] === null ? '—' : s.frames[fIdx]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t border-slate-700">
                    <td className="py-2 px-2 text-left text-slate-400 font-bold">Status</td>
                    {pageSim.steps.map((s, idx) => (
                      <td key={idx} className="py-2 px-1">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            s.hit
                              ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-950/60 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {s.hit ? 'HIT' : 'MISS'}
                        </span>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
