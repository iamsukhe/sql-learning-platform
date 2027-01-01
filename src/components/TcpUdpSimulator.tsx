'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ShieldCheck,
  Radio,
  WifiOff,
  CheckCircle2,
  Columns2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type SimMode = 'compare' | 'tcp' | 'udp';

interface SimFrame {
  id: number;
  title: string;
  caption: string;
  tcpPacket?: {
    label: string;
    direction: 'right' | 'left';
    status: 'normal' | 'handshake' | 'ack' | 'lost' | 'resend';
  };
  tcpReceived: string[];
  tcpWaiting?: string;
  tcpStatusBadge: string;
  udpPacket?: {
    label: string;
    status: 'normal' | 'lost';
  };
  udpScreen: string;
  udpFrames: { label: string; ok: boolean }[];
  udpStatusBadge: string;
}

function buildFrames(simulateDrop: boolean): SimFrame[] {
  if (!simulateDrop) {
    return [
      {
        id: 0,
        title: 'Step 1: TCP Knocks First — UDP Starts Instantly',
        caption:
          'TCP sends a polite "Ready?" (SYN) to the Bank before sending money. UDP skips the hello and immediately streams Frame #1 to your friend!',
        tcpPacket: { label: 'SYN: "Ready?"', direction: 'right', status: 'handshake' },
        tcpReceived: [],
        tcpStatusBadge: 'Handshaking...',
        udpPacket: { label: 'Frame #1', status: 'normal' },
        udpScreen: 'Playing Live: Frame #1',
        udpFrames: [{ label: '#1', ok: true }],
        udpStatusBadge: 'Streaming Live',
      },
      {
        id: 1,
        title: 'Step 2: Bank Replies "Yes!" — UDP Plays Frame #2',
        caption:
          'The Bank replies "Yes, I hear you!" (SYN-ACK). Meanwhile, UDP is already streaming live Frame #2 with zero wait.',
        tcpPacket: { label: 'SYN-ACK: "Yes!"', direction: 'left', status: 'handshake' },
        tcpReceived: [],
        tcpStatusBadge: 'Connected!',
        udpPacket: { label: 'Frame #2', status: 'normal' },
        udpScreen: 'Playing Live: Frame #2',
        udpFrames: [
          { label: '#1', ok: true },
          { label: '#2', ok: true },
        ],
        udpStatusBadge: 'Streaming Live',
      },
      {
        id: 2,
        title: 'Step 3: Sending Box #1 ("SEND")',
        caption:
          'Now that the line is confirmed, TCP sends Box #1 ("SEND"). UDP fires Frame #3 immediately without waiting for any receipt.',
        tcpPacket: { label: 'Box #1: "SEND"', direction: 'right', status: 'normal' },
        tcpReceived: ['SEND'],
        tcpStatusBadge: 'Box #1 Delivered',
        udpPacket: { label: 'Frame #3', status: 'normal' },
        udpScreen: 'Playing Live: Frame #3',
        udpFrames: [
          { label: '#1', ok: true },
          { label: '#2', ok: true },
          { label: '#3', ok: true },
        ],
        udpStatusBadge: 'Streaming Live',
      },
      {
        id: 3,
        title: 'Step 4: Sending Box #2 ("₹500")',
        caption:
          'On good Wi-Fi, TCP delivers Box #2 ("₹500") safely. UDP already finishes sending Frame #4!',
        tcpPacket: { label: 'Box #2: "₹500"', direction: 'right', status: 'normal' },
        tcpReceived: ['SEND', '₹500'],
        tcpStatusBadge: 'Box #2 Delivered',
        udpPacket: { label: 'Frame #4', status: 'normal' },
        udpScreen: 'Playing Live: Frame #4',
        udpFrames: [
          { label: '#1', ok: true },
          { label: '#2', ok: true },
          { label: '#3', ok: true },
          { label: '#4', ok: true },
        ],
        udpStatusBadge: 'All 4 Live!',
      },
      {
        id: 4,
        title: 'Step 5: Complete!',
        caption:
          'TCP delivers Box #3 ("NOW") in exact order: "SEND ₹500 NOW". UDP finished faster because it skipped the handshake and delivery receipts.',
        tcpPacket: { label: 'Box #3: "NOW"', direction: 'right', status: 'normal' },
        tcpReceived: ['SEND', '₹500', 'NOW'],
        tcpStatusBadge: 'Exact Message ✓',
        udpScreen: 'Live Call Running Smoothly',
        udpFrames: [
          { label: '#1', ok: true },
          { label: '#2', ok: true },
          { label: '#3', ok: true },
          { label: '#4', ok: true },
        ],
        udpStatusBadge: 'Done (Fastest)',
      },
    ];
  }

  return [
    {
      id: 0,
      title: 'Step 1: TCP Says "Hello" First — UDP Starts Instantly',
      caption:
        'Before sending money, TCP checks if the bank is listening (3-way handshake: SYN). UDP never knocks — it throws live video Frame #1 across the network right away!',
      tcpPacket: { label: 'SYN: "Ready?"', direction: 'right', status: 'handshake' },
      tcpReceived: [],
      tcpStatusBadge: '1. Handshake (SYN)',
      udpPacket: { label: 'Frame #1', status: 'normal' },
      udpScreen: 'Playing Live: Frame #1',
      udpFrames: [{ label: '#1', ok: true }],
      udpStatusBadge: 'Live (0ms wait)',
    },
    {
      id: 1,
      title: 'Step 2: Bank Replies "Ready!" — UDP Hits Bad Wi-Fi!',
      caption:
        'The bank replies "Yes, I hear you!" (SYN-ACK). Meanwhile, UDP Frame #2 hits a bad Wi-Fi pocket and drops mid-air!',
      tcpPacket: { label: 'SYN-ACK: "Yes!"', direction: 'left', status: 'handshake' },
      tcpReceived: [],
      tcpStatusBadge: '2. Handshake OK',
      udpPacket: { label: '× Frame #2 LOST!', status: 'lost' },
      udpScreen: 'Tiny 0.05s blip (skipped!)',
      udpFrames: [
        { label: '#1', ok: true },
        { label: '#2 ×', ok: false },
      ],
      udpStatusBadge: 'Dropped #2 (No Pause)',
    },
    {
      id: 2,
      title: 'Step 3: TCP Sends Box #1 — UDP Moves Straight to Frame #3',
      caption:
        'TCP sends Box #1 ("SEND") safely. Notice UDP did NOT pause to rescue Frame #2 — it immediately plays live Frame #3 so your video call never freezes!',
      tcpPacket: { label: 'Box #1: "SEND"', direction: 'right', status: 'normal' },
      tcpReceived: ['SEND'],
      tcpStatusBadge: 'Box #1 Arrived ✓',
      udpPacket: { label: 'Frame #3', status: 'normal' },
      udpScreen: 'Playing Live: Frame #3',
      udpFrames: [
        { label: '#1', ok: true },
        { label: '#2 ×', ok: false },
        { label: '#3', ok: true },
      ],
      udpStatusBadge: 'Still Live!',
    },
    {
      id: 3,
      title: 'Step 4: Bank Sends Receipt ("Got #1!") — UDP Plays Frame #4',
      caption:
        'The bank mails a signed receipt (ACK #1) back to your phone. Meanwhile, UDP already delivered live Frame #4 and kept the conversation smooth.',
      tcpPacket: { label: 'ACK #1: "Got it!"', direction: 'left', status: 'ack' },
      tcpReceived: ['SEND'],
      tcpStatusBadge: 'Receipt #1 OK',
      udpPacket: { label: 'Frame #4', status: 'normal' },
      udpScreen: 'Playing Live: Frame #4',
      udpFrames: [
        { label: '#1', ok: true },
        { label: '#2 ×', ok: false },
        { label: '#3', ok: true },
        { label: '#4', ok: true },
      ],
      udpStatusBadge: 'Live & Smooth ✓',
    },
    {
      id: 4,
      title: 'Step 5: Oh No! TCP Box #2 ("₹500") Drops on Bad Wi-Fi!',
      caption:
        'Your phone sends Box #2 ("₹500"), and bad Wi-Fi drops it! Imagine if a bank ignored a missing amount — your transfer would break. Watch what TCP does next...',
      tcpPacket: { label: '× Box #2 LOST!', status: 'lost', direction: 'right' },
      tcpReceived: ['SEND'],
      tcpStatusBadge: 'Box #2 Lost!',
      udpScreen: 'Live Call Continuing (Zero Lag)',
      udpFrames: [
        { label: '#1', ok: true },
        { label: '#2 ×', ok: false },
        { label: '#3', ok: true },
        { label: '#4', ok: true },
      ],
      udpStatusBadge: 'No Freezing',
    },
    {
      id: 5,
      title: 'Step 6: Box #3 Arrives Early — TCP Holds It in Line!',
      caption:
        'Box #3 ("NOW") arrives before Box #2. TCP refuses to deliver out-of-order text ("SEND NOW" without ₹500!) — it holds Box #3 in a waiting tray until #2 arrives.',
      tcpPacket: { label: 'Box #3: "NOW"', direction: 'right', status: 'normal' },
      tcpReceived: ['SEND'],
      tcpWaiting: 'Holding #3 ("NOW") — waiting for #2...',
      tcpStatusBadge: 'Waiting for #2',
      udpScreen: 'Live Call Continuing (Zero Lag)',
      udpFrames: [
        { label: '#1', ok: true },
        { label: '#2 ×', ok: false },
        { label: '#3', ok: true },
        { label: '#4', ok: true },
      ],
      udpStatusBadge: 'No Freezing',
    },
    {
      id: 6,
      title: 'Step 7: TCP Automatically Resends Box #2 ("₹500")!',
      caption:
        'No receipt came back for Box #2 before the timer ran out, so your phone automatically mails a fresh copy of Box #2 ("₹500").',
      tcpPacket: { label: 'RESEND #2: "₹500"', direction: 'right', status: 'resend' },
      tcpReceived: ['SEND'],
      tcpWaiting: 'Holding #3 ("NOW")...',
      tcpStatusBadge: 'Resending #2...',
      udpScreen: 'Live Call Continuing (Zero Lag)',
      udpFrames: [
        { label: '#1', ok: true },
        { label: '#2 ×', ok: false },
        { label: '#3', ok: true },
        { label: '#4', ok: true },
      ],
      udpStatusBadge: 'No Freezing',
    },
    {
      id: 7,
      title: 'Step 8: 100% Exact Order Delivered!',
      caption:
        'Box #2 arrives! TCP unlocks Box #3 from the waiting tray and hands the Bank the exact message: "SEND ₹500 NOW". Slower, but 100% accurate — while UDP stayed instant and live!',
      tcpPacket: { label: 'ACK #2 & #3 ✓', direction: 'left', status: 'ack' },
      tcpReceived: ['SEND', '₹500', 'NOW'],
      tcpStatusBadge: '100% Exact ✓',
      udpScreen: 'Live Call Finished (3/4 Frames, 0s Freeze)',
      udpFrames: [
        { label: '#1', ok: true },
        { label: '#2 ×', ok: false },
        { label: '#3', ok: true },
        { label: '#4', ok: true },
      ],
      udpStatusBadge: 'Fastest Live ✓',
    },
  ];
}

export default function TcpUdpSimulator() {
  const [mode, setMode] = useState<SimMode>('compare');
  const [simulateDrop, setSimulateDrop] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [playNonce, setPlayNonce] = useState(0);

  const frames = buildFrames(simulateDrop);
  const safeIndex = Math.min(stepIndex, frames.length - 1);
  const current = frames[safeIndex];

  const handleReset = useCallback(() => {
    setStepIndex(0);
    setPlayNonce((n) => n + 1);
    setIsPlaying(true);
  }, []);

  const handleToggleDrop = () => {
    setSimulateDrop((prev) => !prev);
    setStepIndex(0);
    setPlayNonce((n) => n + 1);
    setIsPlaying(true);
  };

  const handlePrevStep = () => {
    setIsPlaying(false);
    setStepIndex((prev) => (prev - 1 + frames.length) % frames.length);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setStepIndex((prev) => (prev + 1) % frames.length);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % frames.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [isPlaying, frames.length]);

  const showTcp = mode === 'compare' || mode === 'tcp';
  const showUdp = mode === 'compare' || mode === 'udp';

  const getPacketStyle = (status?: string) => {
    switch (status) {
      case 'handshake':
        return 'bg-cyan-950 border-cyan-500 text-cyan-300';
      case 'ack':
        return 'bg-emerald-950 border-emerald-500 text-emerald-300';
      case 'lost':
        return 'bg-rose-950 border-rose-500 text-rose-300';
      case 'resend':
        return 'bg-amber-950 border-amber-500 text-amber-300';
      default:
        return 'bg-blue-950 border-blue-500 text-blue-300';
    }
  };

  const getPacketAnim = (direction: 'right' | 'left', status: string) => {
    if (status === 'lost') return 'animate-packet-drop';
    return direction === 'left' ? 'animate-packet-left' : 'animate-packet-right';
  };

  return (
    <div className="w-full border border-slate-800 bg-slate-950/60 rounded-xl p-4 my-5 shadow-lg flex flex-col gap-3.5 select-none font-sans">
      {/* Top Bar: Title & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-cyan-400 font-extrabold tracking-wider uppercase">
            Interactive Live Animation: TCP vs. UDP
          </span>
          <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-mono">
            Step {safeIndex + 1}/{frames.length}
          </span>
        </div>

        {/* Mode Tabs */}
        <div className="flex bg-slate-900 p-0.5 rounded-md border border-slate-800 gap-0.5">
          {(
            [
              { id: 'compare', label: 'Side-by-Side', icon: Columns2 },
              { id: 'tcp', label: 'TCP (Bank)', icon: ShieldCheck },
              { id: 'udp', label: 'UDP (Video Call)', icon: Radio },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                mode === id
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon size={11} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-2.5 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
          >
            {isPlaying ? <Pause size={11} /> : <Play size={11} className="fill-current" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrevStep}
            className="p-1 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 cursor-pointer transition-colors"
            title="Previous step"
            aria-label="Previous step"
          >
            <ChevronLeft size={13} />
          </button>
          <button
            type="button"
            onClick={handleNextStep}
            className="p-1 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 cursor-pointer transition-colors"
            title="Next step"
            aria-label="Next step"
          >
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-2 py-1 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            title="Restart animation"
          >
            <RotateCcw size={11} />
            <span className="hidden sm:inline">Replay</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleDrop}
          className={`px-2.5 py-1 rounded border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            simulateDrop
              ? 'bg-rose-950 border-rose-500/50 text-rose-400'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <WifiOff size={11} />
          <span>{simulateDrop ? 'Bad Wi-Fi (Drops #2): ON' : 'Bad Wi-Fi (Drops #2): OFF'}</span>
        </button>
      </div>

      {/* Animated Lanes */}
      <div className="flex flex-col gap-3">
        {/* TCP LANE */}
        {showTcp && (
          <div className="rounded-xl bg-slate-900 border border-cyan-500/35 p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck size={14} className="text-cyan-400 shrink-0" />
                <span className="text-xs font-extrabold text-slate-100 truncate">
                  TCP Example: Bank Transfer (&quot;SEND ₹500 NOW&quot;)
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/35 text-cyan-400 shrink-0">
                {current.tcpStatusBadge}
              </span>
            </div>

            {/* Track: Sender ---> Network ---> Receiver */}
            <div className="grid grid-cols-[84px_1fr_92px] items-center gap-2">
              <div className="rounded-lg bg-slate-950 border border-cyan-500/40 py-2.5 px-2 text-center">
                <div className="text-[10px] font-extrabold text-slate-100">Your Phone</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Sender</div>
              </div>

              {/* Animated Wire */}
              <div className="relative h-14 flex items-center overflow-hidden">
                <div className="w-full border-t-2 border-dashed border-cyan-500/35" />

                {current.tcpPacket && (
                  <div
                    key={`tcp-${simulateDrop}-${playNonce}-${safeIndex}`}
                    className={`absolute top-1/2 px-2.5 py-1 rounded-md border text-[10px] font-extrabold whitespace-nowrap shadow-md ${getPacketStyle(
                      current.tcpPacket.status
                    )} ${getPacketAnim(current.tcpPacket.direction, current.tcpPacket.status)}`}
                  >
                    {current.tcpPacket.direction === 'left' ? '← ' : ''}
                    {current.tcpPacket.label}
                    {current.tcpPacket.direction === 'right' ? ' →' : ''}
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-slate-950 border border-emerald-500/40 py-2.5 px-2 text-center">
                <div className="text-[10px] font-extrabold text-emerald-400">Bank Server</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Receiver</div>
              </div>
            </div>

            {/* Receiver Inbox State */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-[11px]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Bank Received:
                </span>
                {current.tcpReceived.length === 0 ? (
                  <span className="text-slate-500 italic text-[11px]">Waiting for handshake...</span>
                ) : (
                  current.tcpReceived.map((word, idx) => (
                    <span
                      key={`${word}-${idx}`}
                      className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-mono text-[10px] font-bold"
                    >
                      #{idx + 1} {word}
                    </span>
                  ))
                )}
              </div>
              {current.tcpWaiting && (
                <span className="text-[10px] font-semibold text-amber-400 bg-amber-950 border border-amber-500/35 px-2 py-0.5 rounded">
                  {current.tcpWaiting}
                </span>
              )}
            </div>
          </div>
        )}

        {/* UDP LANE */}
        {showUdp && (
          <div className="rounded-xl bg-slate-900 border border-blue-500/35 p-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Radio size={14} className="text-blue-400 shrink-0" />
                <span className="text-xs font-extrabold text-slate-100 truncate">
                  UDP Example: Live Video Call (Frames #1 → #4)
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-950 border border-blue-500/35 text-blue-400 shrink-0">
                {current.udpStatusBadge}
              </span>
            </div>

            {/* Track: Camera ---> Network ---> Live Screen */}
            <div className="grid grid-cols-[84px_1fr_92px] items-center gap-2">
              <div className="rounded-lg bg-slate-950 border border-blue-500/40 py-2.5 px-2 text-center">
                <div className="text-[10px] font-extrabold text-slate-100">Your Camera</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Live Stream</div>
              </div>

              {/* Animated Wire */}
              <div className="relative h-14 flex items-center overflow-hidden">
                <div className="w-full border-t-2 border-dashed border-blue-500/35" />

                {current.udpPacket && (
                  <div
                    key={`udp-${simulateDrop}-${playNonce}-${safeIndex}`}
                    className={`absolute top-1/2 px-2.5 py-1 rounded-md border text-[10px] font-extrabold whitespace-nowrap shadow-md ${
                      current.udpPacket.status === 'lost'
                        ? 'bg-rose-950 border-rose-500 text-rose-300 animate-packet-drop'
                        : 'bg-blue-950 border-blue-500 text-blue-300 animate-packet-right'
                    }`}
                  >
                    {current.udpPacket.label} →
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-slate-950 border border-emerald-500/40 py-2.5 px-2 text-center">
                <div className="text-[10px] font-extrabold text-emerald-400">Friend&apos;s TV</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Live Screen</div>
              </div>
            </div>

            {/* Live Stream Frame History */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-[11px]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Screen:
                </span>
                {current.udpFrames.map((f, idx) => (
                  <span
                    key={`${f.label}-${idx}`}
                    className={`px-2 py-0.5 rounded border font-mono text-[10px] font-bold ${
                      f.ok
                        ? 'bg-blue-950 border-blue-500/40 text-blue-400'
                        : 'bg-rose-950 border-rose-500/40 text-rose-400 line-through'
                    }`}
                  >
                    {f.label}
                  </span>
                ))}
              </div>
              <span className="text-[10px] text-slate-300 font-semibold flex items-center gap-1">
                <CheckCircle2 size={11} className="text-emerald-400 shrink-0" />
                {current.udpScreen}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Plain-English Live Story Caption + Clickable Step Dots */}
      <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-cyan-400">{current.title}</span>
          <div className="flex items-center gap-1 shrink-0">
            {frames.map((f, idx) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setStepIndex(idx);
                  setIsPlaying(false);
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-5 bg-cyan-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
                title={`Jump to Step ${idx + 1}`}
                aria-label={`Jump to Step ${idx + 1}`}
              />
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{current.caption}</p>
      </div>
    </div>
  );
}
