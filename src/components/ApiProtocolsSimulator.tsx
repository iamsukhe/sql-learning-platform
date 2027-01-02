'use client';

import React, { useState } from 'react';
import {
  Send,
  Layers,
  Cpu,
  Check,
  ArrowRightLeft,
  Radio,
} from 'lucide-react';

type DemoTab = 'graphql' | 'grpc';
type GrpcMode = 'unary' | 'server-stream' | 'client-stream' | 'bidi';

const OPTIONAL_FIELDS = [
  { key: 'name', label: 'name', sample: '"Alex"', bytes: 16 },
  { key: 'avatar', label: 'avatar', sample: '"img.png"', bytes: 20 },
  { key: 'orders', label: 'orders { item }', sample: '[{ "item": "Pizza" }]', bytes: 34 },
  { key: 'reviews', label: 'reviews { stars }', sample: '[{ "stars": 5 }]', bytes: 28 },
] as const;

const GRPC_MODES: Record<
  GrpcMode,
  { label: string; flow: string; example: string; packets: { label: string; dir: 'right' | 'left' }[] }
> = {
  unary: {
    label: '1. Unary (1 → 1)',
    flow: '1 Request → 1 Response',
    example: 'Order Service asks Payment Service: "Charge ₹500" → "Paid ✓"',
    packets: [{ label: 'Charge(₹500) → Paid ✓', dir: 'right' }],
  },
  'server-stream': {
    label: '2. Server Stream (1 → Many)',
    flow: '1 Request → Continuous Stream Back',
    example: 'App asks: "Watch BTC price" → Server pushes live price ticks every second!',
    packets: [
      { label: 'Subscribe("BTC") →', dir: 'right' },
      { label: '← Tick $95,100 | $95,120 | $95,140', dir: 'left' },
    ],
  },
  'client-stream': {
    label: '3. Client Stream (Many → 1)',
    flow: 'Many Chunks → 1 Final Summary',
    example: 'Phone uploads a video in 50 tiny chunks → Server replies "Upload Complete ✓"',
    packets: [
      { label: 'Chunk #1 | Chunk #2 | Chunk #3 →', dir: 'right' },
      { label: '← 200 OK (Saved!)', dir: 'left' },
    ],
  },
  bidi: {
    label: '4. Bi-Directional (Many ↔ Many)',
    flow: 'Both Talk Simultaneously on 1 Pipe',
    example: 'Live GPS driver tracking or real-time voice translation — both sides stream at once!',
    packets: [
      { label: 'GPS(lat,lng) / Audio Chunks →', dir: 'right' },
      { label: '← Live Route / Translated Audio', dir: 'left' },
    ],
  },
};

export default function ApiProtocolsSimulator() {
  const [tab, setTab] = useState<DemoTab>('graphql');

  // GraphQL interactive field picker
  const [selectedFields, setSelectedFields] = useState<string[]>(['name', 'orders']);
  const [gqlNonce, setGqlNonce] = useState(0);

  // gRPC streaming mode picker
  const [grpcMode, setGrpcMode] = useState<GrpcMode>('unary');
  const [grpcNonce, setGrpcNonce] = useState(0);

  const toggleField = (key: string) => {
    setSelectedFields((prev) => {
      if (prev.includes(key)) {
        return prev.length === 1 ? prev : prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
    setGqlNonce((n) => n + 1);
  };

  const gqlQueryLines = selectedFields.map((f) => {
    const found = OPTIONAL_FIELDS.find((item) => item.key === f);
    return `    ${found?.label ?? f}`;
  });
  const gqlQuery = `POST /graphql\n{\n  user(id: 42) {\n${gqlQueryLines.join('\n')}\n  }\n}`;

  const gqlResponseObj: Record<string, unknown> = {};
  if (selectedFields.includes('name')) gqlResponseObj.name = 'Alex';
  if (selectedFields.includes('avatar')) gqlResponseObj.avatar = 'img.png';
  if (selectedFields.includes('orders')) gqlResponseObj.orders = [{ item: 'Pizza' }];
  if (selectedFields.includes('reviews')) gqlResponseObj.reviews = [{ stars: 5 }];
  const gqlJson = JSON.stringify({ data: { user: gqlResponseObj } }, null, 2);

  const restCallsNeeded =
    1 +
    (selectedFields.includes('orders') ? 1 : 0) +
    (selectedFields.includes('reviews') ? 1 : 0);

  const activeGrpc = GRPC_MODES[grpcMode];

  return (
    <div className="w-full border border-slate-800 bg-slate-950/60 rounded-xl p-4 my-5 shadow-lg flex flex-col gap-3.5 select-none font-sans">
      {/* Header & Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] text-cyan-400 font-extrabold tracking-wider uppercase">
          Interactive Playground: How GraphQL &amp; gRPC Actually Work
        </span>

        <div className="flex bg-slate-900 p-0.5 rounded-md border border-slate-800 gap-0.5">
          <button
            type="button"
            onClick={() => setTab('graphql')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'graphql'
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers size={11} />
            <span>GraphQL (Custom Order)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('grpc')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'grpc'
                ? 'bg-cyan-500/20 text-cyan-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu size={11} />
            <span>gRPC (Binary Highway)</span>
          </button>
        </div>
      </div>

      {tab === 'graphql' ? (
        <div className="flex flex-col gap-3">
          {/* Field Picker */}
          <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-200">
                1. Pick ONLY the fields your screen needs:
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 border border-emerald-500/35 px-2 py-0.5 rounded">
                GraphQL: 1 Trip • REST: {restCallsNeeded} Trip{restCallsNeeded > 1 ? 's' : ''}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {OPTIONAL_FIELDS.map((field) => {
                const active = selectedFields.includes(field.key);
                return (
                  <button
                    key={field.key}
                    type="button"
                    onClick={() => toggleField(field.key)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-cyan-950 border-cyan-500/50 text-cyan-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                        active
                          ? 'bg-cyan-500 border-cyan-500 text-slate-950'
                          : 'border-slate-700'
                      }`}
                    >
                      {active && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span>{field.key}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Single Trip Bar */}
          <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2.5 grid grid-cols-[78px_1fr_84px] items-center gap-2">
            <div className="rounded bg-slate-950 border border-cyan-500/40 py-1.5 px-2 text-center text-[10px] font-bold text-slate-100">
              Mobile App
            </div>
            <div className="relative h-10 flex items-center overflow-hidden">
              <div className="w-full border-t-2 border-dashed border-cyan-500/35" />
              <div
                key={`gql-trip-${gqlNonce}`}
                className="absolute top-1/2 px-2.5 py-1 rounded border bg-cyan-950 border-cyan-500 text-cyan-300 text-[10px] font-mono font-bold whitespace-nowrap animate-packet-right"
              >
                1 Trip: {selectedFields.join(' + ')} →
              </div>
            </div>
            <div className="rounded bg-slate-950 border border-emerald-500/40 py-1.5 px-2 text-center text-[10px] font-bold text-emerald-400">
              /graphql
            </div>
          </div>

          {/* Query vs Exact Response */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 flex flex-col gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Your Exact Request (Single Endpoint)
              </span>
              <pre className="text-[11px] font-mono text-cyan-400 bg-slate-950/80 border border-slate-800 rounded p-2.5 overflow-x-auto leading-relaxed select-text">
                {gqlQuery}
              </pre>
            </div>
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 flex flex-col gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Exact JSON Returned (Zero Extra Junk!)
              </span>
              <pre className="text-[11px] font-mono text-emerald-400 bg-slate-950/80 border border-slate-800 rounded p-2.5 overflow-x-auto leading-relaxed select-text">
                {gqlJson}
              </pre>
            </div>
          </div>

          <p className="text-xs text-slate-300 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 leading-relaxed">
            <strong className="text-cyan-400">Why it helps:</strong> Like building a custom sandwich,
            you ask for <em>only</em> the exact ingredients you picked — no huge unwanted fields
            (<strong>no over-fetching</strong>) and no calling 3 separate URLs (<strong>no under-fetching</strong>)!
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* JSON vs Protobuf Size Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  REST sends bulky text (JSON)
                </span>
                <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950 border border-amber-500/35 px-1.5 py-0.5 rounded">
                  ~68 bytes
                </span>
              </div>
              <pre className="text-[11px] font-mono text-slate-300 bg-slate-950/80 border border-slate-800 rounded p-2 overflow-x-auto">
                {`{"userId": 42, "item": "Pizza", "amount": 500}`}
              </pre>
            </div>

            <div className="rounded-lg bg-slate-900 border border-cyan-500/40 p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  gRPC sends tiny Binary (Protobuf)
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-500/35 px-1.5 py-0.5 rounded">
                  ~14 bytes (5× smaller!)
                </span>
              </div>
              <pre className="text-[11px] font-mono text-cyan-400 bg-slate-950/80 border border-slate-800 rounded p-2 overflow-x-auto">
                {`08 2A 12 05 50 69 7A 7A 61 18 F4 03`}
              </pre>
            </div>
          </div>

          {/* 4 Streaming Modes */}
          <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Radio size={12} className="text-cyan-400" />
                <span>Pick a gRPC HTTP/2 Communication Mode:</span>
              </span>
              <button
                type="button"
                onClick={() => setGrpcNonce((n) => n + 1)}
                className="px-2 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-[10px] flex items-center gap-1 cursor-pointer"
              >
                <Send size={10} />
                <span>Replay Flow</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(GRPC_MODES) as GrpcMode[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setGrpcMode(key);
                    setGrpcNonce((n) => n + 1);
                  }}
                  className={`px-2 py-1 rounded border text-[10px] font-bold cursor-pointer transition-colors ${
                    grpcMode === key
                      ? 'bg-cyan-950 border-cyan-500/50 text-cyan-400'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {GRPC_MODES[key].label}
                </button>
              ))}
            </div>

            {/* Animated HTTP/2 Pipe */}
            <div className="grid grid-cols-[88px_1fr_94px] items-center gap-2 pt-1">
              <div className="rounded-lg bg-slate-950 border border-cyan-500/40 py-2 px-2 text-center">
                <div className="text-[10px] font-extrabold text-slate-100">Order Svc</div>
                <div className="text-[9px] text-slate-400">Node.js / Go</div>
              </div>

              <div className="relative h-16 flex flex-col justify-center gap-2 overflow-hidden">
                <div className="w-full border-t-2 border-dashed border-cyan-500/35" />
                {activeGrpc.packets.map((pkt, idx) => (
                  <div
                    key={`grpc-${grpcMode}-${grpcNonce}-${idx}`}
                    style={{ top: activeGrpc.packets.length > 1 ? (idx === 0 ? '30%' : '72%') : '50%' }}
                    className={`absolute px-2 py-0.5 rounded border text-[10px] font-mono font-bold whitespace-nowrap shadow-md ${
                      pkt.dir === 'right'
                        ? 'bg-cyan-950 border-cyan-500 text-cyan-300 animate-packet-right'
                        : 'bg-emerald-950 border-emerald-500 text-emerald-300 animate-packet-left'
                    }`}
                  >
                    {pkt.label}
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-slate-950 border border-emerald-500/40 py-2 px-2 text-center">
                <div className="text-[10px] font-extrabold text-emerald-400">Payment Svc</div>
                <div className="text-[9px] text-slate-400">Python / Java</div>
              </div>
            </div>

            <div className="text-xs text-slate-300 bg-slate-950/70 border border-slate-800 rounded px-3 py-2 flex items-start gap-2">
              <ArrowRightLeft size={13} className="text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-cyan-400">{activeGrpc.flow}:</span>{' '}
                {activeGrpc.example}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
