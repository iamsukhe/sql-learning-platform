'use client';

import React from 'react';

export type OsDiagramType =
  | 'os-layers'
  | 'kernel-types'
  | 'system-call'
  | 'boot-process'
  | 'memory-hierarchy'
  | 'process-memory-pcb'
  | 'process-states'
  | 'cpu-scheduling'
  | 'critical-section'
  | 'dining-philosophers'
  | 'deadlock-rag'
  | 'mmu-fragmentation'
  | 'paging-tlb'
  | 'page-fault'
  | 'thrashing-curve'
  | 'disk-scheduling';

interface OsDiagramProps {
  type: OsDiagramType;
}

function DiagramCard({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full border border-slate-800 bg-slate-950/60 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
      <div className="w-full flex items-center justify-between gap-2 mb-3">
        <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
          {title}
        </span>
        {badge && (
          <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 shrink-0">
            {badge}
          </span>
        )}
      </div>
      <div className="w-full overflow-x-auto flex justify-center rounded-lg bg-[#141210] p-3 border border-slate-800/70">
        {children}
      </div>
    </div>
  );
}

export default function OsDiagram({ type }: OsDiagramProps) {
  if (type === 'os-layers') {
    return (
      <DiagramCard title="How an Operating System Sits Between You & Hardware" badge="Abstraction + Resource Manager">
        <svg width="640" height="240" viewBox="0 0 640 240" className="max-w-full shrink-0">
          <defs>
            <marker id="os-arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
            </marker>
          </defs>
          {/* Layer 1: Users */}
          <rect x="70" y="10" width="500" height="40" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="320" y="28" fill="#f8fafc" textAnchor="middle" fontSize="12" fontWeight="700">Users (You &amp; Me)</text>
          <text x="320" y="42" fill="#94a3b8" textAnchor="middle" fontSize="9.5">Clicks icons, types commands, plays videos</text>

          <line x1="320" y1="50" x2="320" y2="66" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#os-arr-o)" />

          {/* Layer 2: Application Software */}
          <rect x="70" y="68" width="500" height="42" rx="8" fill="#1e293b" stroke="#a855f7" strokeWidth="1.8" />
          <text x="320" y="86" fill="#f3e8ff" textAnchor="middle" fontSize="12" fontWeight="700">Application Programs (Chrome, VS Code, Spotify, Games)</text>
          <text x="320" y="101" fill="#94a3b8" textAnchor="middle" fontSize="9.5">Ask the OS whenever they need memory, files, speaker, or screen</text>

          <line x1="320" y1="110" x2="320" y2="126" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#os-arr-o)" />

          {/* Layer 3: OS */}
          <rect x="70" y="128" width="500" height="44" rx="8" fill="#2a1d11" stroke="#e69138" strokeWidth="2.2" />
          <text x="320" y="147" fill="#ffd699" textAnchor="middle" fontSize="12.5" fontWeight="800">Operating System (Windows / Linux / macOS / Android)</text>
          <text x="320" y="163" fill="#e69138" textAnchor="middle" fontSize="9.5" fontWeight="600">Resource Manager (CPU, RAM, Disk, I/O) • Protection &amp; Isolation • Hides Hardware Complexity</text>

          <line x1="320" y1="172" x2="320" y2="188" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#os-arr-o)" />

          {/* Layer 4: Hardware */}
          <rect x="70" y="190" width="500" height="40" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
          <text x="320" y="208" fill="#a7f3d0" textAnchor="middle" fontSize="12" fontWeight="700">Computer Hardware (CPU, RAM, SSD/HDD, Keyboard, Screen, Wi-Fi)</text>
          <text x="320" y="222" fill="#94a3b8" textAnchor="middle" fontSize="9.5">Raw physical silicon &amp; circuits that only understand 0s and 1s</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'kernel-types') {
    return (
      <DiagramCard title="Monolithic vs Microkernel vs Hybrid Kernel Architecture" badge="User Space vs Kernel Space">
        <svg width="650" height="235" viewBox="0 0 650 235" className="max-w-full shrink-0">
          {/* Column 1: Monolithic */}
          <rect x="10" y="10" width="200" height="215" rx="10" fill="#18181b" stroke="#334155" strokeWidth="1.5" />
          <text x="110" y="30" fill="#e69138" textAnchor="middle" fontSize="11.5" fontWeight="800">1. MONOLITHIC</text>
          <text x="110" y="44" fill="#94a3b8" textAnchor="middle" fontSize="9">Linux, Unix, MS-DOS</text>
          <rect x="24" y="54" width="172" height="34" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.3" />
          <text x="110" y="75" fill="#e0f2fe" textAnchor="middle" fontSize="10" fontWeight="700">User Apps (User Space)</text>
          <rect x="24" y="98" width="172" height="90" rx="6" fill="#2a1d11" stroke="#e69138" strokeWidth="1.6" />
          <text x="110" y="116" fill="#ffd699" textAnchor="middle" fontSize="10" fontWeight="800">Kernel Space (ALL in one)</text>
          <text x="110" y="134" fill="#cbd5e1" textAnchor="middle" fontSize="9">• Process + Memory Mgmt</text>
          <text x="110" y="149" fill="#cbd5e1" textAnchor="middle" fontSize="9">• File System + IPC</text>
          <text x="110" y="164" fill="#cbd5e1" textAnchor="middle" fontSize="9">• All Device Drivers &amp; I/O</text>
          <text x="110" y="206" fill="#10b981" textAnchor="middle" fontSize="9" fontWeight="700">Fast • 1 crash = whole OS down</text>

          {/* Column 2: Microkernel */}
          <rect x="225" y="10" width="200" height="215" rx="10" fill="#18181b" stroke="#334155" strokeWidth="1.5" />
          <text x="325" y="30" fill="#38bdf8" textAnchor="middle" fontSize="11.5" fontWeight="800">2. MICROKERNEL</text>
          <text x="325" y="44" fill="#94a3b8" textAnchor="middle" fontSize="9">MINIX, L4, QNX, Symbian</text>
          <rect x="239" y="54" width="172" height="72" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.3" />
          <text x="325" y="72" fill="#e0f2fe" textAnchor="middle" fontSize="10" fontWeight="700">User Space</text>
          <text x="325" y="88" fill="#cbd5e1" textAnchor="middle" fontSize="9">• User Apps</text>
          <text x="325" y="102" fill="#cbd5e1" textAnchor="middle" fontSize="9">• File System Server</text>
          <text x="325" y="116" fill="#cbd5e1" textAnchor="middle" fontSize="9">• Device Drivers &amp; I/O</text>
          <rect x="239" y="136" width="172" height="52" rx="6" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="325" y="155" fill="#7dd3fc" textAnchor="middle" fontSize="10" fontWeight="800">Tiny Kernel Space</text>
          <text x="325" y="172" fill="#cbd5e1" textAnchor="middle" fontSize="9">Only CPU, Memory &amp; IPC</text>
          <text x="325" y="206" fill="#38bdf8" textAnchor="middle" fontSize="9" fontWeight="700">Very Stable • Slower (IPC jumps)</text>

          {/* Column 3: Hybrid */}
          <rect x="440" y="10" width="200" height="215" rx="10" fill="#18181b" stroke="#334155" strokeWidth="1.5" />
          <text x="540" y="30" fill="#10b981" textAnchor="middle" fontSize="11.5" fontWeight="800">3. HYBRID KERNEL</text>
          <text x="540" y="44" fill="#94a3b8" textAnchor="middle" fontSize="9">Windows NT/10/11, macOS</text>
          <rect x="454" y="54" width="172" height="52" rx="6" fill="#1e293b" stroke="#10b981" strokeWidth="1.3" />
          <text x="540" y="72" fill="#d1fae5" textAnchor="middle" fontSize="10" fontWeight="700">User Space</text>
          <text x="540" y="90" fill="#cbd5e1" textAnchor="middle" fontSize="9">Apps + Select Services / FS</text>
          <rect x="454" y="116" width="172" height="72" rx="6" fill="#0c2920" stroke="#10b981" strokeWidth="1.6" />
          <text x="540" y="135" fill="#6ee7b7" textAnchor="middle" fontSize="10" fontWeight="800">Hybrid Kernel Space</text>
          <text x="540" y="152" fill="#cbd5e1" textAnchor="middle" fontSize="9">Process, Memory, IPC +</text>
          <text x="540" y="167" fill="#cbd5e1" textAnchor="middle" fontSize="9">Speed-Critical Drivers</text>
          <text x="540" y="206" fill="#10b981" textAnchor="middle" fontSize="9" fontWeight="700">Best of Both: Fast + Modular</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'system-call') {
    return (
      <DiagramCard title="How a System Call Switches from User Mode to Kernel Mode" badge="Software Interrupt (Trap)">
        <svg width="640" height="215" viewBox="0 0 640 215" className="max-w-full shrink-0">
          <defs>
            <marker id="sc-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
            </marker>
            <marker id="sc-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
            </marker>
          </defs>
          {/* User Mode Band */}
          <rect x="14" y="12" width="612" height="82" rx="8" fill="#1e293b" fillOpacity="0.65" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="28" y="31" fill="#38bdf8" fontSize="10.5" fontWeight="800">USER MODE (Mode Bit = 1) — Restricted, No Direct Hardware Access</text>

          <rect x="34" y="44" width="150" height="38" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
          <text x="109" y="61" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">1. User App runs</text>
          <text x="109" y="75" fill="#94a3b8" textAnchor="middle" fontSize="9">e.g. open(&quot;notes.txt&quot;)</text>

          <rect x="454" y="44" width="152" height="38" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="1.4" />
          <text x="530" y="61" fill="#a7f3d0" textAnchor="middle" fontSize="10.5" fontWeight="700">4. App Resumes</text>
          <text x="530" y="75" fill="#94a3b8" textAnchor="middle" fontSize="9">Receives file handle</text>

          {/* Divider */}
          <line x1="14" y1="106" x2="626" y2="106" stroke="#e69138" strokeWidth="1.5" strokeDasharray="5,4" />
          <text x="320" y="102" fill="#e69138" textAnchor="middle" fontSize="9.5" fontWeight="700">Privileged Boundary (Only Crossed via System Calls)</text>

          {/* Kernel Mode Band */}
          <rect x="14" y="118" width="612" height="84" rx="8" fill="#2a1d11" fillOpacity="0.7" stroke="#e69138" strokeWidth="1.6" />
          <text x="28" y="137" fill="#ffd699" fontSize="10.5" fontWeight="800">KERNEL MODE (Mode Bit = 0) — Full Hardware &amp; Disk Privileges</text>

          <rect x="195" y="150" width="250" height="40" rx="6" fill="#141210" stroke="#e69138" strokeWidth="1.6" />
          <text x="320" y="167" fill="#ffd699" textAnchor="middle" fontSize="10.5" fontWeight="700">3. Kernel Executes System Call</text>
          <text x="320" y="182" fill="#cbd5e1" textAnchor="middle" fontSize="9">Checks permissions → Reads Disk → Prepares Result</text>

          {/* Arrows */}
          <path d="M 109 82 L 109 170 L 190 170" fill="none" stroke="#e69138" strokeWidth="2" markerEnd="url(#sc-arr)" />
          <text x="116" y="128" fill="#ffd699" fontSize="9" fontWeight="700">2. Software Trap</text>
          <text x="116" y="140" fill="#94a3b8" fontSize="8.5">(Mode Bit 1 → 0)</text>

          <path d="M 445 170 L 530 170 L 530 86" fill="none" stroke="#10b981" strokeWidth="2" markerEnd="url(#sc-arr-g)" />
          <text x="536" y="128" fill="#6ee7b7" fontSize="9" fontWeight="700">Return</text>
          <text x="536" y="140" fill="#94a3b8" fontSize="8.5">(Bit 0 → 1)</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'boot-process') {
    return (
      <DiagramCard title="Step-by-Step Computer Boot Sequence (Power Button → Desktop)" badge="BIOS / UEFI → Bootloader → Kernel">
        <svg width="650" height="175" viewBox="0 0 650 175" className="max-w-full shrink-0">
          <defs>
            <marker id="bp-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
            </marker>
          </defs>
          {[
            { x: 10, n: '1', t: 'Power On', s: 'CPU wakes up', c: '#38bdf8' },
            { x: 118, n: '2', t: 'BIOS / UEFI', s: 'ROM firmware', c: '#a855f7' },
            { x: 226, n: '3', t: 'POST Check', s: 'Tests RAM/CPU', c: '#f59e0b' },
            { x: 334, n: '4', t: 'MBR / EFI', s: 'Finds boot sector', c: '#e69138' },
            { x: 442, n: '5', t: 'Bootloader', s: 'GRUB / Bootmgr', c: '#10b981' },
            { x: 550, n: '6', t: 'OS Kernel', s: 'Loads Desktop!', c: '#22c55e' },
          ].map((box, idx) => (
            <g key={box.n}>
              <rect x={box.x} y="36" width="90" height="82" rx="8" fill="#18181b" stroke={box.c} strokeWidth="1.8" />
              <circle cx={box.x + 45} cy="36" r="11" fill={box.c} />
              <text x={box.x + 45} y="40" fill="#0f172a" textAnchor="middle" fontSize="10" fontWeight="800">{box.n}</text>
              <text x={box.x + 45} y="74" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">{box.t}</text>
              <text x={box.x + 45} y="94" fill="#94a3b8" textAnchor="middle" fontSize="8.5">{box.s}</text>
              {idx < 5 && (
                <line x1={box.x + 90} y1="77" x2={box.x + 106} y2="77" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#bp-arr)" />
              )}
            </g>
          ))}
          <text x="325" y="150" fill="#94a3b8" textAnchor="middle" fontSize="9.5">
            If POST fails (e.g., missing RAM), boot halts with beep codes • Bootloader loads Kernel into RAM first, then launches User Space (init/systemd)
          </text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'memory-hierarchy') {
    return (
      <DiagramCard title="Computer Memory Hierarchy Pyramid (Speed vs Size vs Cost)" badge="Faster & Costlier at Top">
        <svg width="640" height="235" viewBox="0 0 640 235" className="max-w-full shrink-0">
          {/* Pyramid levels */}
          <polygon points="320,16 250,62 390,62" fill="#7c2d12" stroke="#e69138" strokeWidth="1.8" />
          <text x="320" y="48" fill="#ffd699" textAnchor="middle" fontSize="10.5" fontWeight="800">Registers</text>

          <polygon points="244,68 396,68 432,110 208,110" fill="#1e3a5f" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="320" y="94" fill="#e0f2fe" textAnchor="middle" fontSize="11" fontWeight="700">L1 / L2 / L3 Cache (SRAM)</text>

          <polygon points="202,116 438,116 476,162 164,162" fill="#14332a" stroke="#10b981" strokeWidth="1.8" />
          <text x="320" y="144" fill="#d1fae5" textAnchor="middle" fontSize="11.5" fontWeight="700">Main Memory — RAM (DRAM, Volatile)</text>

          <polygon points="158,168 482,168 524,218 116,218" fill="#27272a" stroke="#a855f7" strokeWidth="1.8" />
          <text x="320" y="198" fill="#f3e8ff" textAnchor="middle" fontSize="11.5" fontWeight="700">Secondary Storage — SSD / HDD (Non-Volatile, TBs)</text>

          {/* Left Axis: Speed & Cost */}
          <line x1="62" y1="210" x2="62" y2="28" stroke="#e69138" strokeWidth="2" />
          <polygon points="62,20 57,30 67,30" fill="#e69138" />
          <text x="52" y="110" fill="#ffd699" textAnchor="middle" fontSize="9.5" fontWeight="700" transform="rotate(-90 52 110)">
            FASTER &amp; COSTLIER ↑
          </text>

          {/* Right Axis: Capacity */}
          <line x1="578" y1="28" x2="578" y2="210" stroke="#10b981" strokeWidth="2" />
          <polygon points="578,218 573,208 583,208" fill="#10b981" />
          <text x="592" y="118" fill="#6ee7b7" textAnchor="middle" fontSize="9.5" fontWeight="700" transform="rotate(90 592 118)">
            LARGER CAPACITY ↓
          </text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'process-memory-pcb') {
    return (
      <DiagramCard title="Inside a Process: Memory Layout & Process Control Block (PCB)" badge="Program → Active Process">
        <svg width="640" height="240" viewBox="0 0 640 240" className="max-w-full shrink-0">
          {/* Left: Process Memory Layout */}
          <text x="155" y="20" fill="#e69138" textAnchor="middle" fontSize="11" fontWeight="800">PROCESS IN RAM (MEMORY LAYOUT)</text>
          <rect x="45" y="30" width="220" height="36" fill="#2a1d11" stroke="#e69138" strokeWidth="1.6" />
          <text x="155" y="47" fill="#ffd699" textAnchor="middle" fontSize="10.5" fontWeight="700">Stack (grows ↓)</text>
          <text x="155" y="60" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Local variables, function calls</text>

          <rect x="45" y="66" width="220" height="34" fill="#141210" stroke="#475569" strokeDasharray="4,3" />
          <text x="155" y="87" fill="#64748b" textAnchor="middle" fontSize="9.5" fontStyle="italic">Free Space (Stack ↓ ... ↑ Heap)</text>

          <rect x="45" y="100" width="220" height="38" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="155" y="117" fill="#7dd3fc" textAnchor="middle" fontSize="10.5" fontWeight="700">Heap (grows ↑)</text>
          <text x="155" y="130" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Dynamic memory (malloc / new)</text>

          <rect x="45" y="138" width="220" height="38" fill="#0c2920" stroke="#10b981" strokeWidth="1.6" />
          <text x="155" y="155" fill="#6ee7b7" textAnchor="middle" fontSize="10.5" fontWeight="700">Data Section</text>
          <text x="155" y="168" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Global &amp; static variables</text>

          <rect x="45" y="176" width="220" height="42" fill="#231936" stroke="#a855f7" strokeWidth="1.6" />
          <text x="155" y="194" fill="#e9d5ff" textAnchor="middle" fontSize="10.5" fontWeight="700">Text (Code) Section</text>
          <text x="155" y="209" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Compiled instructions (read-only)</text>

          {/* Right: PCB */}
          <text x="470" y="20" fill="#38bdf8" textAnchor="middle" fontSize="11" fontWeight="800">PROCESS CONTROL BLOCK (PCB)</text>
          <rect x="340" y="30" width="260" height="188" rx="8" fill="#18181b" stroke="#38bdf8" strokeWidth="1.8" />
          {[
            ['Process ID (PID)', 'Unique ID e.g. 4021'],
            ['Process State', 'Ready / Running / Waiting'],
            ['Program Counter (PC)', 'Address of NEXT instruction'],
            ['CPU Registers', 'Saved during Context Switch'],
            ['Scheduling Info', 'Priority, queue pointers'],
            ['Memory Limits', 'Page Table Base (PTBR)'],
            ['Open Files & I/O', 'Files, sockets, devices'],
          ].map(([k, v], i) => (
            <g key={k}>
              <line x1="340" y1={56 + i * 26} x2="600" y2={56 + i * 26} stroke="#334155" strokeWidth="0.9" />
              <text x="352" y={48 + i * 26} fill="#7dd3fc" fontSize="9.5" fontWeight="700">{k}</text>
              <text x="590" y={48 + i * 26} fill="#cbd5e1" textAnchor="end" fontSize="9">{v}</text>
            </g>
          ))}
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'process-states') {
    return (
      <DiagramCard title="Process Lifecycle: 5 Core States + Suspend States & Schedulers" badge="LTS • STS • MTS">
        <svg width="650" height="245" viewBox="0 0 650 245" className="max-w-full shrink-0">
          <defs>
            <marker id="ps-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
            </marker>
            <marker id="ps-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
            </marker>
          </defs>

          {/* NEW */}
          <rect x="14" y="68" width="84" height="44" rx="22" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.8" />
          <text x="56" y="94" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="700">NEW</text>

          {/* READY */}
          <rect x="162" y="68" width="102" height="44" rx="22" fill="#0c2633" stroke="#38bdf8" strokeWidth="2" />
          <text x="213" y="94" fill="#7dd3fc" textAnchor="middle" fontSize="11" fontWeight="800">READY</text>

          {/* RUNNING */}
          <rect x="366" y="68" width="110" height="44" rx="22" fill="#2a1d11" stroke="#e69138" strokeWidth="2.2" />
          <text x="421" y="94" fill="#ffd699" textAnchor="middle" fontSize="11" fontWeight="800">RUNNING</text>

          {/* TERMINATED */}
          <rect x="536" y="68" width="102" height="44" rx="22" fill="#0c2920" stroke="#10b981" strokeWidth="2" />
          <text x="587" y="94" fill="#6ee7b7" textAnchor="middle" fontSize="10.5" fontWeight="800">TERMINATED</text>

          {/* WAITING */}
          <rect x="366" y="172" width="110" height="44" rx="22" fill="#2e1a2b" stroke="#f472b6" strokeWidth="1.8" />
          <text x="421" y="198" fill="#fbcfe8" textAnchor="middle" fontSize="11" fontWeight="700">WAITING</text>

          {/* SUSPEND READY */}
          <rect x="152" y="172" width="122" height="44" rx="10" fill="#18181b" stroke="#a855f7" strokeWidth="1.6" strokeDasharray="4,2" />
          <text x="213" y="192" fill="#e9d5ff" textAnchor="middle" fontSize="9.5" fontWeight="700">SUSPEND READY</text>
          <text x="213" y="206" fill="#94a3b8" textAnchor="middle" fontSize="8">(Swapped to Disk)</text>

          {/* Arrows */}
          <line x1="98" y1="90" x2="156" y2="90" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#ps-arr)" />
          <text x="128" y="82" fill="#cbd5e1" textAnchor="middle" fontSize="8.5" fontWeight="700">LTS</text>
          <text x="128" y="106" fill="#94a3b8" textAnchor="middle" fontSize="8">Admit</text>

          {/* Ready -> Running */}
          <path d="M 264 80 L 360 80" fill="none" stroke="#e69138" strokeWidth="2" markerEnd="url(#ps-arr)" />
          <text x="312" y="72" fill="#ffd699" textAnchor="middle" fontSize="8.5" fontWeight="700">STS Dispatch</text>

          {/* Running -> Ready (Preempt / TQ) */}
          <path d="M 366 102 L 270 102" fill="none" stroke="#38bdf8" strokeWidth="1.6" markerEnd="url(#ps-arr-b)" />
          <text x="318" y="118" fill="#7dd3fc" textAnchor="middle" fontSize="8.5">Time Quantum / Preempt</text>

          {/* Running -> Terminated */}
          <line x1="476" y1="90" x2="530" y2="90" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#ps-arr)" />
          <text x="504" y="82" fill="#6ee7b7" textAnchor="middle" fontSize="8.5">Exit</text>

          {/* Running -> Waiting */}
          <line x1="421" y1="112" x2="421" y2="166" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#ps-arr)" />
          <text x="466" y="143" fill="#fbcfe8" textAnchor="middle" fontSize="8.5">I/O Request</text>

          {/* Waiting -> Ready */}
          <path d="M 366 184 Q 305 162 246 116" fill="none" stroke="#38bdf8" strokeWidth="1.6" markerEnd="url(#ps-arr-b)" />
          <text x="318" y="152" fill="#7dd3fc" textAnchor="middle" fontSize="8.5">I/O Done</text>

          {/* Ready <-> Suspend Ready (MTS) */}
          <line x1="204" y1="112" x2="204" y2="166" stroke="#a855f7" strokeWidth="1.5" />
          <line x1="222" y1="166" x2="222" y2="112" stroke="#a855f7" strokeWidth="1.5" />
          <text x="164" y="143" fill="#d8b4fe" textAnchor="middle" fontSize="8.5" fontWeight="700">MTS Swap</text>

          <text x="325" y="236" fill="#94a3b8" textAnchor="middle" fontSize="9">
            LTS = Long-Term Scheduler (Disk → RAM) • STS = Short-Term Scheduler (RAM → CPU) • MTS = Medium-Term Scheduler (Swapping)
          </text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'cpu-scheduling') {
    return (
      <DiagramCard title="Gantt Chart Comparison: FCFS Convoy Effect vs SJF vs Round Robin" badge="P1=24ms, P2=3ms, P3=3ms (All AT=0)">
        <svg width="640" height="225" viewBox="0 0 640 225" className="max-w-full shrink-0">
          {/* Row 1: FCFS */}
          <text x="14" y="24" fill="#f87171" fontSize="10.5" fontWeight="800">1. FCFS (Convoy Effect!) — Avg Waiting Time = (0 + 24 + 27) / 3 = 17.0 ms</text>
          <rect x="14" y="34" width="440" height="30" rx="4" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.5" />
          <text x="234" y="53" fill="#fecaca" textAnchor="middle" fontSize="10.5" fontWeight="700">P1 (24ms — blocks everyone!)</text>
          <rect x="454" y="34" width="84" height="30" rx="4" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="496" y="53" fill="#7dd3fc" textAnchor="middle" fontSize="10" fontWeight="700">P2 (3)</text>
          <rect x="538" y="34" width="84" height="30" rx="4" fill="#0c2920" stroke="#10b981" strokeWidth="1.5" />
          <text x="580" y="53" fill="#6ee7b7" textAnchor="middle" fontSize="10" fontWeight="700">P3 (3)</text>
          <text x="14" y="76" fill="#94a3b8" fontSize="8.5">0</text>
          <text x="450" y="76" fill="#94a3b8" fontSize="8.5">24</text>
          <text x="534" y="76" fill="#94a3b8" fontSize="8.5">27</text>
          <text x="612" y="76" fill="#94a3b8" fontSize="8.5">30</text>

          {/* Row 2: SJF */}
          <text x="14" y="102" fill="#10b981" fontSize="10.5" fontWeight="800">2. SJF (Shortest Job First) — Avg Waiting Time = (0 + 3 + 6) / 3 = 3.0 ms (Optimal!)</text>
          <rect x="14" y="112" width="84" height="30" rx="4" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="56" y="131" fill="#7dd3fc" textAnchor="middle" fontSize="10" fontWeight="700">P2 (3)</text>
          <rect x="98" y="112" width="84" height="30" rx="4" fill="#0c2920" stroke="#10b981" strokeWidth="1.5" />
          <text x="140" y="131" fill="#6ee7b7" textAnchor="middle" fontSize="10" fontWeight="700">P3 (3)</text>
          <rect x="182" y="112" width="440" height="30" rx="4" fill="#2a1d11" stroke="#e69138" strokeWidth="1.5" />
          <text x="402" y="131" fill="#ffd699" textAnchor="middle" fontSize="10.5" fontWeight="700">P1 (24ms)</text>
          <text x="14" y="154" fill="#94a3b8" fontSize="8.5">0</text>
          <text x="95" y="154" fill="#94a3b8" fontSize="8.5">3</text>
          <text x="179" y="154" fill="#94a3b8" fontSize="8.5">6</text>
          <text x="612" y="154" fill="#94a3b8" fontSize="8.5">30</text>

          {/* Row 3: Round Robin */}
          <text x="14" y="178" fill="#38bdf8" fontSize="10.5" fontWeight="800">3. Round Robin (TQ = 4ms) — Fair! No Starvation, Fast Response Time</text>
          <rect x="14" y="188" width="94" height="28" rx="4" fill="#2a1d11" stroke="#e69138" strokeWidth="1.4" />
          <text x="61" y="206" fill="#ffd699" textAnchor="middle" fontSize="9.5" fontWeight="700">P1 (4)</text>
          <rect x="108" y="188" width="76" height="28" rx="4" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.4" />
          <text x="146" y="206" fill="#7dd3fc" textAnchor="middle" fontSize="9.5" fontWeight="700">P2 (3✓)</text>
          <rect x="184" y="188" width="76" height="28" rx="4" fill="#0c2920" stroke="#10b981" strokeWidth="1.4" />
          <text x="222" y="206" fill="#6ee7b7" textAnchor="middle" fontSize="9.5" fontWeight="700">P3 (3✓)</text>
          <rect x="260" y="188" width="362" height="28" rx="4" fill="#2a1d11" stroke="#e69138" strokeWidth="1.4" />
          <text x="441" y="206" fill="#ffd699" textAnchor="middle" fontSize="9.5" fontWeight="700">P1 finishes remaining 20ms (in 4ms slices)</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'critical-section') {
    return (
      <DiagramCard title="Race Condition vs Mutex Lock Protecting a Critical Section" badge="Mutual Exclusion">
        <svg width="640" height="205" viewBox="0 0 640 205" className="max-w-full shrink-0">
          {/* Left: Race Condition */}
          <rect x="10" y="12" width="300" height="182" rx="10" fill="#261212" stroke="#f87171" strokeWidth="1.5" />
          <text x="160" y="34" fill="#fca5a5" textAnchor="middle" fontSize="11" fontWeight="800">WITHOUT LOCK (RACE CONDITION!)</text>
          <text x="160" y="54" fill="#cbd5e1" textAnchor="middle" fontSize="9.5">Shared counter = 5. Both run counter++:</text>
          <rect x="26" y="66" width="126" height="58" rx="6" fill="#18181b" stroke="#f87171" strokeWidth="1.2" />
          <text x="89" y="84" fill="#fca5a5" textAnchor="middle" fontSize="9.5" fontWeight="700">Thread A</text>
          <text x="89" y="100" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">Reads 5 → +1 = 6</text>
          <text x="89" y="114" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">Writes 6</text>

          <rect x="168" y="66" width="126" height="58" rx="6" fill="#18181b" stroke="#f87171" strokeWidth="1.2" />
          <text x="231" y="84" fill="#fca5a5" textAnchor="middle" fontSize="9.5" fontWeight="700">Thread B</text>
          <text x="231" y="100" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">Reads 5 → +1 = 6</text>
          <text x="231" y="114" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">Overwrites 6!</text>

          <rect x="26" y="138" width="268" height="42" rx="6" fill="#450a0a" stroke="#ef4444" strokeWidth="1.4" />
          <text x="160" y="156" fill="#fecaca" textAnchor="middle" fontSize="10" fontWeight="800">Final Value = 6 (BUG! Should be 7)</text>
          <text x="160" y="171" fill="#fca5a5" textAnchor="middle" fontSize="8.5">Lost update because both entered together</text>

          {/* Right: With Mutex */}
          <rect x="330" y="12" width="300" height="182" rx="10" fill="#0d221a" stroke="#10b981" strokeWidth="1.5" />
          <text x="480" y="34" fill="#6ee7b7" textAnchor="middle" fontSize="11" fontWeight="800">WITH MUTEX LOCK (SAFE!)</text>
          <rect x="352" y="48" width="256" height="30" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.3" />
          <text x="480" y="67" fill="#7dd3fc" textAnchor="middle" fontSize="9.5" fontWeight="700">1. Entry Section: lock.acquire()</text>
          <rect x="352" y="88" width="256" height="38" rx="6" fill="#2a1d11" stroke="#e69138" strokeWidth="1.8" />
          <text x="480" y="105" fill="#ffd699" textAnchor="middle" fontSize="10" fontWeight="800">2. CRITICAL SECTION (Only 1 Thread!)</text>
          <text x="480" y="119" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">Thread A: 5 → 6, then Thread B: 6 → 7</text>
          <rect x="352" y="136" width="256" height="28" rx="6" fill="#1e293b" stroke="#10b981" strokeWidth="1.3" />
          <text x="480" y="154" fill="#6ee7b7" textAnchor="middle" fontSize="9.5" fontWeight="700">3. Exit Section: lock.release()</text>
          <text x="480" y="182" fill="#a7f3d0" textAnchor="middle" fontSize="9.5" fontWeight="700">Final Value = 7 ✓ (Always Consistent)</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'dining-philosophers') {
    return (
      <DiagramCard title="The Dining Philosophers Table (5 Philosophers, 5 Forks)" badge="Deadlock vs Odd-Even Fix">
        <svg width="640" height="225" viewBox="0 0 640 225" className="max-w-full shrink-0">
          {/* Table */}
          <circle cx="170" cy="115" r="64" fill="#2a1d11" stroke="#e69138" strokeWidth="2" />
          <circle cx="170" cy="115" r="24" fill="#18181b" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="170" y="119" fill="#ffd699" textAnchor="middle" fontSize="9.5" fontWeight="700">Noodles</text>

          {/* 5 Philosophers */}
          {[
            { label: 'P0', x: 170, y: 30 },
            { label: 'P1', x: 256, y: 88 },
            { label: 'P2', x: 224, y: 188 },
            { label: 'P3', x: 116, y: 188 },
            { label: 'P4', x: 84, y: 88 },
          ].map((p) => (
            <g key={p.label}>
              <circle cx={p.x} cy={p.y} r="17" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.8" />
              <text x={p.x} y={p.y + 4} fill="#e0f2fe" textAnchor="middle" fontSize="10" fontWeight="800">{p.label}</text>
            </g>
          ))}

          {/* 5 Forks */}
          {[
            { label: 'F0', x: 214, y: 56 },
            { label: 'F1', x: 238, y: 138 },
            { label: 'F2', x: 170, y: 182 },
            { label: 'F3', x: 102, y: 138 },
            { label: 'F4', x: 126, y: 56 },
          ].map((f) => (
            <g key={f.label}>
              <rect x={f.x - 13} y={f.y - 9} width="26" height="18" rx="4" fill="#450a0a" stroke="#f87171" strokeWidth="1.2" />
              <text x={f.x} y={f.y + 3.5} fill="#fecaca" textAnchor="middle" fontSize="8.5" fontWeight="700">{f.label}</text>
            </g>
          ))}

          {/* Right side explanation */}
          <rect x="315" y="16" width="312" height="86" rx="8" fill="#261212" stroke="#f87171" strokeWidth="1.4" />
          <text x="330" y="36" fill="#fca5a5" fontSize="10.5" fontWeight="800">WHY NAIVE SEMAPHORE DEADLOCKS:</text>
          <text x="330" y="54" fill="#e2e8f0" fontSize="9.5">All 5 pick up their LEFT fork simultaneously.</text>
          <text x="330" y="70" fill="#e2e8f0" fontSize="9.5">Every fork semaphore becomes 0.</text>
          <text x="330" y="86" fill="#fca5a5" fontSize="9.5" fontWeight="700">Everyone waits forever for RIGHT fork → DEADLOCK!</text>

          <rect x="315" y="114" width="312" height="96" rx="8" fill="#0d221a" stroke="#10b981" strokeWidth="1.4" />
          <text x="330" y="134" fill="#6ee7b7" fontSize="10.5" fontWeight="800">3 DEADLOCK-FREE FIXES (CODEHELP):</text>
          <text x="330" y="153" fill="#e2e8f0" fontSize="9.5">1. Allow at most 4 philosophers at the table at once.</text>
          <text x="330" y="170" fill="#e2e8f0" fontSize="9.5">2. Pick up both forks atomically in a Critical Section.</text>
          <text x="330" y="187" fill="#a7f3d0" fontSize="9.5" fontWeight="700">3. Odd-Even Rule: Odd picks Left→Right; Even Right→Left!</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'deadlock-rag') {
    return (
      <DiagramCard title="Deadlock Resource Allocation Graph (Circular Wait Cycle)" badge="All 4 Coffman Conditions">
        <svg width="640" height="205" viewBox="0 0 640 205" className="max-w-full shrink-0">
          <defs>
            <marker id="dl-arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#f87171" />
            </marker>
            <marker id="dl-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
            </marker>
          </defs>

          {/* Left: RAG Cycle */}
          <circle cx="95" cy="102" r="28" fill="#0c2633" stroke="#38bdf8" strokeWidth="2" />
          <text x="95" y="106" fill="#e0f2fe" textAnchor="middle" fontSize="12" fontWeight="800">P1</text>

          <circle cx="295" cy="102" r="28" fill="#0c2633" stroke="#38bdf8" strokeWidth="2" />
          <text x="295" y="106" fill="#e0f2fe" textAnchor="middle" fontSize="12" fontWeight="800">P2</text>

          <rect x="165" y="20" width="60" height="38" rx="6" fill="#2a1d11" stroke="#e69138" strokeWidth="2" />
          <text x="195" y="43" fill="#ffd699" textAnchor="middle" fontSize="11.5" fontWeight="800">R1</text>

          <rect x="165" y="146" width="60" height="38" rx="6" fill="#2a1d11" stroke="#e69138" strokeWidth="2" />
          <text x="195" y="169" fill="#ffd699" textAnchor="middle" fontSize="11.5" fontWeight="800">R2</text>

          {/* R1 -> P1 (Allocated) */}
          <line x1="165" y1="45" x2="118" y2="80" stroke="#10b981" strokeWidth="2" markerEnd="url(#dl-arr-g)" />
          <text x="115" y="54" fill="#6ee7b7" fontSize="8.5" fontWeight="700">Assigned</text>

          {/* P1 -> R2 (Requests) */}
          <line x1="118" y1="124" x2="163" y2="156" stroke="#f87171" strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#dl-arr-r)" />
          <text x="108" y="152" fill="#fca5a5" fontSize="8.5" fontWeight="700">Waits for</text>

          {/* R2 -> P2 (Allocated) */}
          <line x1="225" y1="158" x2="270" y2="124" stroke="#10b981" strokeWidth="2" markerEnd="url(#dl-arr-g)" />
          <text x="278" y="152" fill="#6ee7b7" fontSize="8.5" fontWeight="700">Assigned</text>

          {/* P2 -> R1 (Requests) */}
          <line x1="272" y1="80" x2="228" y2="46" stroke="#f87171" strokeWidth="2" strokeDasharray="4,2" markerEnd="url(#dl-arr-r)" />
          <text x="276" y="54" fill="#fca5a5" fontSize="8.5" fontWeight="700">Waits for</text>

          {/* Right: 4 Necessary Conditions */}
          <rect x="355" y="16" width="272" height="172" rx="10" fill="#18181b" stroke="#f87171" strokeWidth="1.5" />
          <text x="491" y="38" fill="#fca5a5" textAnchor="middle" fontSize="11" fontWeight="800">4 NECESSARY CONDITIONS</text>
          <text x="370" y="64" fill="#ffd699" fontSize="10" fontWeight="700">1. Mutual Exclusion</text>
          <text x="370" y="79" fill="#94a3b8" fontSize="8.5">Only 1 process can hold R1 or R2 at a time</text>
          <text x="370" y="100" fill="#ffd699" fontSize="10" fontWeight="700">2. Hold &amp; Wait</text>
          <text x="370" y="115" fill="#94a3b8" fontSize="8.5">P1 holds R1 while waiting for R2</text>
          <text x="370" y="136" fill="#ffd699" fontSize="10" fontWeight="700">3. No Preemption</text>
          <text x="370" y="151" fill="#94a3b8" fontSize="8.5">OS cannot forcibly snatch R1 or R2</text>
          <text x="370" y="172" fill="#ffd699" fontSize="10" fontWeight="700">4. Circular Wait</text>
          <text x="370" y="184" fill="#94a3b8" fontSize="8.5">P1 → R2 → P2 → R1 → P1 closed loop!</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'mmu-fragmentation') {
    return (
      <DiagramCard title="MMU Address Translation + Internal vs External Fragmentation" badge="Hardware Protection">
        <svg width="650" height="220" viewBox="0 0 650 220" className="max-w-full shrink-0">
          <defs>
            <marker id="mmu-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
            </marker>
          </defs>
          {/* Top Row: MMU Translation */}
          <rect x="14" y="20" width="84" height="46" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="56" y="40" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="800">CPU</text>
          <text x="56" y="55" fill="#7dd3fc" textAnchor="middle" fontSize="8.5">Logical = 346</text>

          <line x1="98" y1="43" x2="148" y2="43" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#mmu-arr)" />

          <rect x="154" y="18" width="132" height="50" rx="8" fill="#2a1d11" stroke="#e69138" strokeWidth="1.6" />
          <text x="220" y="38" fill="#ffd699" textAnchor="middle" fontSize="10" fontWeight="800">Limit Register Check</text>
          <text x="220" y="54" fill="#cbd5e1" textAnchor="middle" fontSize="9">346 &lt; 1000 ? YES ✓</text>

          <line x1="286" y1="43" x2="334" y2="43" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#mmu-arr)" />

          <rect x="340" y="18" width="146" height="50" rx="8" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="413" y="38" fill="#7dd3fc" textAnchor="middle" fontSize="10" fontWeight="800">+ Relocation (Base)</text>
          <text x="413" y="54" fill="#cbd5e1" textAnchor="middle" fontSize="9">346 + 14000 = 14346</text>

          <line x1="486" y1="43" x2="532" y2="43" stroke="#e69138" strokeWidth="1.8" markerEnd="url(#mmu-arr)" />

          <rect x="538" y="20" width="98" height="46" rx="8" fill="#0c2920" stroke="#10b981" strokeWidth="1.6" />
          <text x="587" y="40" fill="#6ee7b7" textAnchor="middle" fontSize="11" fontWeight="800">RAM</text>
          <text x="587" y="55" fill="#a7f3d0" textAnchor="middle" fontSize="8.5">Addr 14346</text>

          {/* Bottom Row: Internal vs External Fragmentation */}
          <rect x="14" y="96" width="302" height="110" rx="8" fill="#18181b" stroke="#f59e0b" strokeWidth="1.4" />
          <text x="165" y="116" fill="#fcd34d" textAnchor="middle" fontSize="10.5" fontWeight="800">INTERNAL FRAGMENTATION (Fixed Partitions)</text>
          <rect x="32" y="128" width="170" height="36" fill="#0c2633" stroke="#38bdf8" strokeWidth="1.4" />
          <text x="117" y="150" fill="#e0f2fe" textAnchor="middle" fontSize="9.5" fontWeight="700">Process (3 MB)</text>
          <rect x="202" y="128" width="96" height="36" fill="#451a03" stroke="#f59e0b" strokeDasharray="3,2" />
          <text x="250" y="150" fill="#fcd34d" textAnchor="middle" fontSize="9" fontWeight="700">1 MB Wasted!</text>
          <text x="165" y="186" fill="#94a3b8" textAnchor="middle" fontSize="9">4 MB box holds 3 MB process → 1 MB stuck unused INSIDE</text>

          <rect x="334" y="96" width="302" height="110" rx="8" fill="#18181b" stroke="#f87171" strokeWidth="1.4" />
          <text x="485" y="116" fill="#fca5a5" textAnchor="middle" fontSize="10.5" fontWeight="800">EXTERNAL FRAGMENTATION (Dynamic)</text>
          <rect x="350" y="128" width="60" height="36" fill="#450a0a" stroke="#f87171" strokeDasharray="3,2" />
          <text x="380" y="150" fill="#fca5a5" textAnchor="middle" fontSize="8.5" fontWeight="700">2MB Free</text>
          <rect x="410" y="128" width="92" height="36" fill="#0c2920" stroke="#10b981" strokeWidth="1.4" />
          <text x="456" y="150" fill="#6ee7b7" textAnchor="middle" fontSize="9" fontWeight="700">P1 (Used)</text>
          <rect x="502" y="128" width="60" height="36" fill="#450a0a" stroke="#f87171" strokeDasharray="3,2" />
          <text x="532" y="150" fill="#fca5a5" textAnchor="middle" fontSize="8.5" fontWeight="700">2MB Free</text>
          <rect x="562" y="128" width="58" height="36" fill="#0c2920" stroke="#10b981" strokeWidth="1.4" />
          <text x="591" y="150" fill="#6ee7b7" textAnchor="middle" fontSize="9" fontWeight="700">P2</text>
          <text x="485" y="186" fill="#94a3b8" textAnchor="middle" fontSize="9">4 MB total free, yet a 3 MB process CANNOT fit contiguously!</text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'paging-tlb') {
    return (
      <DiagramCard title="Paging Address Translation with TLB (Fast Hardware Cache)" badge="Logical (p, d) → Physical (f, d)">
        <svg width="650" height="235" viewBox="0 0 650 235" className="max-w-full shrink-0">
          <defs>
            <marker id="pg-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
            </marker>
            <marker id="pg-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
            </marker>
          </defs>

          {/* CPU Logical Address */}
          <rect x="14" y="68" width="110" height="58" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="69" y="88" fill="#e0f2fe" textAnchor="middle" fontSize="10.5" fontWeight="800">CPU Address</text>
          <rect x="24" y="96" width="42" height="22" fill="#0c2633" stroke="#38bdf8" />
          <text x="45" y="111" fill="#7dd3fc" textAnchor="middle" fontSize="10" fontWeight="800">p</text>
          <rect x="66" y="96" width="48" height="22" fill="#2a1d11" stroke="#e69138" />
          <text x="90" y="111" fill="#ffd699" textAnchor="middle" fontSize="10" fontWeight="800">d</text>

          {/* TLB Cache */}
          <rect x="190" y="20" width="144" height="72" rx="8" fill="#0c2920" stroke="#10b981" strokeWidth="2" />
          <text x="262" y="40" fill="#6ee7b7" textAnchor="middle" fontSize="11" fontWeight="800">TLB (Fast Cache)</text>
          <text x="262" y="57" fill="#cbd5e1" textAnchor="middle" fontSize="9">Page p → Frame f</text>
          <text x="262" y="75" fill="#10b981" textAnchor="middle" fontSize="9" fontWeight="700">TLB HIT = Instant! ✓</text>

          {/* Page Table (RAM) */}
          <rect x="190" y="128" width="144" height="76" rx="8" fill="#2a1d11" stroke="#e69138" strokeWidth="1.8" />
          <text x="262" y="149" fill="#ffd699" textAnchor="middle" fontSize="10.5" fontWeight="800">Page Table (in RAM)</text>
          <text x="262" y="167" fill="#cbd5e1" textAnchor="middle" fontSize="9">Indexed by p (PTBR)</text>
          <text x="262" y="185" fill="#f59e0b" textAnchor="middle" fontSize="8.5">Used on TLB MISS → updates TLB</text>

          {/* Physical Address */}
          <rect x="412" y="68" width="110" height="58" rx="8" fill="#1e293b" stroke="#10b981" strokeWidth="1.8" />
          <text x="467" y="88" fill="#a7f3d0" textAnchor="middle" fontSize="10.5" fontWeight="800">Physical Addr</text>
          <rect x="422" y="96" width="42" height="22" fill="#0c2920" stroke="#10b981" />
          <text x="443" y="111" fill="#6ee7b7" textAnchor="middle" fontSize="10" fontWeight="800">f</text>
          <rect x="464" y="96" width="48" height="22" fill="#2a1d11" stroke="#e69138" />
          <text x="488" y="111" fill="#ffd699" textAnchor="middle" fontSize="10" fontWeight="800">d</text>

          {/* RAM Frames */}
          <rect x="556" y="42" width="80" height="114" rx="8" fill="#18181b" stroke="#a855f7" strokeWidth="1.8" />
          <text x="596" y="62" fill="#e9d5ff" textAnchor="middle" fontSize="10" fontWeight="800">RAM</text>
          <rect x="564" y="72" width="64" height="20" fill="#27272a" stroke="#475569" />
          <text x="596" y="86" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Frame 0</text>
          <rect x="564" y="96" width="64" height="22" fill="#0c2920" stroke="#10b981" strokeWidth="1.5" />
          <text x="596" y="111" fill="#6ee7b7" textAnchor="middle" fontSize="8.5" fontWeight="700">Frame f</text>
          <rect x="564" y="122" width="64" height="20" fill="#27272a" stroke="#475569" />
          <text x="596" y="136" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Frame N</text>

          {/* Arrows */}
          <path d="M 124 88 L 185 56" fill="none" stroke="#10b981" strokeWidth="1.8" markerEnd="url(#pg-arr-g)" />
          <path d="M 124 108 L 185 162" fill="none" stroke="#e69138" strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#pg-arr)" />
          <path d="M 334 56 L 408 88" fill="none" stroke="#10b981" strokeWidth="1.8" markerEnd="url(#pg-arr-g)" />
          <path d="M 334 162 L 408 112" fill="none" stroke="#e69138" strokeWidth="1.6" markerEnd="url(#pg-arr)" />
          <line x1="522" y1="97" x2="552" y2="97" stroke="#e69138" strokeWidth="2" markerEnd="url(#pg-arr)" />

          <text x="325" y="226" fill="#94a3b8" textAnchor="middle" fontSize="9">
            Offset (d) NEVER changes! Only Page Number (p) translates to Frame Number (f) • Zero External Fragmentation
          </text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'page-fault') {
    return (
      <DiagramCard title="6-Step Demand Paging Page Fault Handling Flow" badge="Virtual Memory Trap → Swap-In">
        <svg width="650" height="215" viewBox="0 0 650 215" className="max-w-full shrink-0">
          <defs>
            <marker id="pf-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
            </marker>
          </defs>
          {[
            { x: 12, y: 20, n: '1', t: 'CPU Requests Page', s: 'Checks Page Table', c: '#38bdf8' },
            { x: 224, y: 20, n: '2', t: 'Invalid Bit = 0!', s: 'Hardware Trap to OS', c: '#f87171' },
            { x: 436, y: 20, n: '3', t: 'OS Checks PCB', s: 'Valid? Find Free Frame', c: '#e69138' },
            { x: 436, y: 122, n: '4', t: 'Disk Swap-In', s: 'Reads page from Swap', c: '#a855f7' },
            { x: 224, y: 122, n: '5', t: 'Update Page Table', s: 'Frame f, Valid Bit = 1', c: '#10b981' },
            { x: 12, y: 122, n: '6', t: 'Restart Instruction', s: 'Now hits RAM cleanly!', c: '#22c55e' },
          ].map((b) => (
            <g key={b.n}>
              <rect x={b.x} y={b.y} width="196" height="66" rx="8" fill="#18181b" stroke={b.c} strokeWidth="1.7" />
              <circle cx={b.x + 18} cy={b.y + 20} r="10" fill={b.c} />
              <text x={b.x + 18} y={b.y + 24} fill="#0f172a" textAnchor="middle" fontSize="9.5" fontWeight="800">{b.n}</text>
              <text x={b.x + 36} y={b.y + 24} fill="#f8fafc" fontSize="10.5" fontWeight="700">{b.t}</text>
              <text x={b.x + 18} y={b.y + 48} fill="#94a3b8" fontSize="9">{b.s}</text>
            </g>
          ))}
          <line x1="208" y1="53" x2="219" y2="53" stroke="#e69138" strokeWidth="2" markerEnd="url(#pf-arr)" />
          <line x1="420" y1="53" x2="431" y2="53" stroke="#e69138" strokeWidth="2" markerEnd="url(#pf-arr)" />
          <line x1="534" y1="86" x2="534" y2="117" stroke="#e69138" strokeWidth="2" markerEnd="url(#pf-arr)" />
          <line x1="436" y1="155" x2="425" y2="155" stroke="#e69138" strokeWidth="2" markerEnd="url(#pf-arr)" />
          <line x1="224" y1="155" x2="213" y2="155" stroke="#e69138" strokeWidth="2" markerEnd="url(#pf-arr)" />
          <text x="325" y="206" fill="#94a3b8" textAnchor="middle" fontSize="9">
            If the page is illegal (out of process bounds), Step 3 aborts with Segmentation Fault instead of swapping in.
          </text>
        </svg>
      </DiagramCard>
    );
  }

  if (type === 'thrashing-curve') {
    return (
      <DiagramCard title="The Thrashing Cliff: CPU Utilization vs Degree of Multiprogramming" badge="Too Many Processes → Disk Thrash">
        <svg width="640" height="215" viewBox="0 0 640 215" className="max-w-full shrink-0">
          {/* Axes */}
          <line x1="72" y1="176" x2="590" y2="176" stroke="#64748b" strokeWidth="2" />
          <line x1="72" y1="176" x2="72" y2="24" stroke="#64748b" strokeWidth="2" />
          <text x="330" y="200" fill="#cbd5e1" textAnchor="middle" fontSize="10.5" fontWeight="700">Degree of Multiprogramming (Number of Processes in RAM) →</text>
          <text x="26" y="102" fill="#cbd5e1" textAnchor="middle" fontSize="10.5" fontWeight="700" transform="rotate(-90 26 102)">CPU Utilization % →</text>

          {/* Healthy Region */}
          <rect x="74" y="26" width="276" height="148" fill="#10b981" fillOpacity="0.07" />
          <text x="210" y="46" fill="#6ee7b7" textAnchor="middle" fontSize="10" fontWeight="800">HEALTHY ZONE</text>
          <text x="210" y="60" fill="#94a3b8" textAnchor="middle" fontSize="8.5">More processes = higher CPU usage</text>

          {/* Thrashing Region */}
          <rect x="350" y="26" width="236" height="148" fill="#ef4444" fillOpacity="0.09" />
          <text x="468" y="46" fill="#fca5a5" textAnchor="middle" fontSize="10" fontWeight="800">THRASHING ZONE!</text>
          <text x="468" y="60" fill="#fca5a5" textAnchor="middle" fontSize="8.5">Endless page faults — CPU sits idle!</text>

          {/* Curve */}
          <path d="M 74 170 Q 175 56 346 42 Q 390 42 424 148 Q 450 168 575 170" fill="none" stroke="#e69138" strokeWidth="3" />
          <circle cx="348" cy="42" r="5" fill="#10b981" />
          <line x1="348" y1="42" x2="348" y2="176" stroke="#f87171" strokeWidth="1.4" strokeDasharray="4,3" />
          <text x="348" y="34" fill="#ffd699" textAnchor="middle" fontSize="9.5" fontWeight="800">Optimal Peak</text>
        </svg>
      </DiagramCard>
    );
  }

  // disk-scheduling
  return (
    <DiagramCard title="Disk Scheduling: Head Movement Comparison (Queue: 82, 170, 43, 140, 24)" badge="Head Starts at Track 50">
      <svg width="640" height="210" viewBox="0 0 640 210" className="max-w-full shrink-0">
        {/* Track Axis */}
        <line x1="40" y1="32" x2="600" y2="32" stroke="#64748b" strokeWidth="1.8" />
        {[
          { v: 0, x: 40 },
          { v: 24, x: 107 },
          { v: 43, x: 160 },
          { v: 50, x: 180 },
          { v: 82, x: 270 },
          { v: 140, x: 432 },
          { v: 170, x: 516 },
          { v: 199, x: 598 },
        ].map((t) => (
          <g key={t.v}>
            <line x1={t.x} y1="26" x2={t.x} y2="38" stroke="#94a3b8" strokeWidth="1.4" />
            <text x={t.x} y="20" fill="#cbd5e1" textAnchor="middle" fontSize="9" fontWeight="700">{t.v}</text>
          </g>
        ))}

        {/* FCFS Zig-Zag (Red) */}
        <polyline
          points="180,50 270,74 516,98 160,122 432,146 107,170"
          fill="none"
          stroke="#f87171"
          strokeWidth="2"
          strokeDasharray="4,2"
        />
        {/* SSTF Smooth (Green) */}
        <polyline
          points="180,50 160,78 107,106 270,134 432,162 516,184"
          fill="none"
          stroke="#10b981"
          strokeWidth="2.4"
        />

        {/* Legend */}
        <line x1="40" y1="196" x2="68" y2="196" stroke="#f87171" strokeWidth="2" strokeDasharray="4,2" />
        <text x="74" y="200" fill="#fca5a5" fontSize="9.5" fontWeight="700">FCFS: Wild zig-zag (460 tracks moved)</text>

        <line x1="330" y1="196" x2="358" y2="196" stroke="#10b981" strokeWidth="2.4" />
        <text x="364" y="200" fill="#6ee7b7" fontSize="9.5" fontWeight="700">SSTF: Nearest track first (172 tracks! ✓)</text>
      </svg>
    </DiagramCard>
  );
}
