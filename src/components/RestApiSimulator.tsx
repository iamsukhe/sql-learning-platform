'use client';

import React, { useState } from 'react';
import {
  Send,
  ArrowRight,
  RotateCcw,
  UtensilsCrossed,
  Server,
  Smartphone,
} from 'lucide-react';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface OrderItem {
  id: number;
  item: string;
  size: string;
  status: string;
}

const INITIAL_ORDERS: OrderItem[] = [
  { id: 101, item: 'Margherita Pizza', size: 'Medium', status: 'Preparing' },
  { id: 102, item: 'Garlic Bread', size: 'Regular', status: 'Served' },
];

interface ActionPreset {
  method: HttpMethod;
  endpoint: string;
  title: string;
  plainEnglish: string;
  requestBody?: string;
}

const ACTION_PRESETS: ActionPreset[] = [
  {
    method: 'GET',
    endpoint: '/api/v1/orders',
    title: 'Read Menu / Orders',
    plainEnglish:
      '"Waiter, please show me all current orders." Safe & read-only — changes nothing in the kitchen!',
  },
  {
    method: 'POST',
    endpoint: '/api/v1/orders',
    title: 'Create New Order',
    plainEnglish:
      '"Waiter, please place a BRAND NEW order for a Large Pepperoni Pizza!" Creates a new resource (201 Created).',
    requestBody: '{ "item": "Pepperoni Pizza", "size": "Large" }',
  },
  {
    method: 'PATCH',
    endpoint: '/api/v1/orders/101',
    title: 'Small Edit (Size Only)',
    plainEnglish:
      '"Waiter, just change the size of Order #101 to Large — keep everything else the same!" Partial update.',
    requestBody: '{ "size": "Large" }',
  },
  {
    method: 'PUT',
    endpoint: '/api/v1/orders/101',
    title: 'Full Replacement',
    plainEnglish:
      '"Waiter, throw away Order #101 and replace the ENTIRE order with Farm Fresh Pizza (Small)!" Full overwrite.',
    requestBody: '{ "item": "Farm Fresh Pizza", "size": "Small", "status": "Preparing" }',
  },
  {
    method: 'DELETE',
    endpoint: '/api/v1/orders/102',
    title: 'Cancel Order #102',
    plainEnglish:
      '"Waiter, please cancel and remove Order #102!" Deletes that specific resource from the server.',
  },
];

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: 'bg-emerald-950 border-emerald-500/50 text-emerald-400',
  POST: 'bg-cyan-950 border-cyan-500/50 text-cyan-400',
  PATCH: 'bg-amber-950 border-amber-500/50 text-amber-400',
  PUT: 'bg-blue-950 border-blue-500/50 text-blue-400',
  DELETE: 'bg-rose-950 border-rose-500/50 text-rose-400',
};

export default function RestApiSimulator() {
  const [orders, setOrders] = useState<OrderItem[]>(INITIAL_ORDERS);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [runNonce, setRunNonce] = useState<number>(0);
  const [phase, setPhase] = useState<'idle' | 'request' | 'response'>('idle');
  const [lastResponse, setLastResponse] = useState<{
    status: string;
    ok: boolean;
    body: string;
    summary: string;
  }>({
    status: '200 OK',
    ok: true,
    body: JSON.stringify(INITIAL_ORDERS, null, 2),
    summary: 'Click any HTTP button above and press "Send Request" to watch the REST Waiter in action!',
  });

  const activePreset = ACTION_PRESETS[selectedIdx];

  const handleSend = (presetIndex = selectedIdx) => {
    const preset = ACTION_PRESETS[presetIndex];
    setSelectedIdx(presetIndex);
    setRunNonce((n) => n + 1);
    setPhase('request');

    setTimeout(() => {
      let status = '200 OK';
      let ok = true;
      let nextOrders = [...orders];
      let responseBody: unknown = nextOrders;
      let summary = '';

      if (preset.method === 'GET') {
        responseBody = nextOrders;
        summary = `Waiter returned all ${nextOrders.length} orders without changing anything in the kitchen.`;
      } else if (preset.method === 'POST') {
        const nextId = nextOrders.length > 0 ? Math.max(...nextOrders.map((o) => o.id)) + 1 : 101;
        const created: OrderItem = {
          id: nextId,
          item: 'Pepperoni Pizza',
          size: 'Large',
          status: 'Preparing',
        };
        nextOrders = [...nextOrders, created];
        setOrders(nextOrders);
        status = '201 Created';
        responseBody = created;
        summary = `Kitchen created a brand-new Order #${nextId} and returned HTTP 201 Created!`;
      } else if (preset.method === 'PATCH') {
        const exists = nextOrders.find((o) => o.id === 101);
        if (!exists) {
          status = '404 Not Found';
          ok = false;
          responseBody = { error: 'Order #101 not found' };
          summary = 'Order #101 was not in the kitchen — REST politely replies 404 Not Found.';
        } else {
          const updated = { ...exists, size: 'Large' };
          nextOrders = nextOrders.map((o) => (o.id === 101 ? updated : o));
          setOrders(nextOrders);
          responseBody = updated;
          summary = 'PATCH updated ONLY the "size" field of Order #101 and left the dish name untouched!';
        }
      } else if (preset.method === 'PUT') {
        const exists = nextOrders.find((o) => o.id === 101);
        const replaced: OrderItem = {
          id: 101,
          item: 'Farm Fresh Pizza',
          size: 'Small',
          status: 'Preparing',
        };
        if (!exists) {
          nextOrders = [...nextOrders, replaced];
          status = '201 Created';
        } else {
          nextOrders = nextOrders.map((o) => (o.id === 101 ? replaced : o));
        }
        setOrders(nextOrders);
        responseBody = replaced;
        summary = 'PUT replaced the ENTIRE Order #101 object with the new payload (idempotent!).';
      } else if (preset.method === 'DELETE') {
        const exists = nextOrders.find((o) => o.id === 102);
        if (!exists) {
          status = '404 Not Found';
          ok = false;
          responseBody = { error: 'Order #102 was already cancelled or does not exist' };
          summary = 'Order #102 is already gone — Kitchen replies 404 Not Found! Try clicking Reset.';
        } else {
          nextOrders = nextOrders.filter((o) => o.id !== 102);
          setOrders(nextOrders);
          status = '200 OK';
          responseBody = { message: 'Order #102 cancelled successfully' };
          summary = 'Kitchen deleted Order #102 from the database and sent back confirmation.';
        }
      }

      setLastResponse({
        status,
        ok,
        body: JSON.stringify(responseBody, null, 2),
        summary,
      });
      setPhase('response');
    }, 650);
  };

  const handleReset = () => {
    setOrders(INITIAL_ORDERS);
    setSelectedIdx(0);
    setPhase('idle');
    setLastResponse({
      status: '200 OK',
      ok: true,
      body: JSON.stringify(INITIAL_ORDERS, null, 2),
      summary: 'Kitchen reset to 2 starting orders. Try GET, POST, PATCH, PUT, or DELETE!',
    });
  };

  return (
    <div className="w-full border border-slate-800 bg-slate-950/60 rounded-xl p-4 my-5 shadow-lg flex flex-col gap-3.5 select-none font-sans">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UtensilsCrossed size={14} className="text-cyan-400" />
          <span className="text-[10px] text-cyan-400 font-extrabold tracking-wider uppercase">
            Interactive REST API Simulator — The Restaurant Waiter
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
        >
          <RotateCcw size={10} />
          <span>Reset Kitchen</span>
        </button>
      </div>

      {/* Method Action Pills */}
      <div className="flex flex-wrap gap-1.5">
        {ACTION_PRESETS.map((preset, idx) => (
          <button
            key={`${preset.method}-${preset.endpoint}`}
            type="button"
            onClick={() => handleSend(idx)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              idx === selectedIdx
                ? `${METHOD_COLORS[preset.method]} ring-1 ring-cyan-500/30`
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="font-mono font-extrabold">{preset.method}</span>
            <span className="text-[10px] opacity-85 hidden sm:inline">{preset.title}</span>
          </button>
        ))}
      </div>

      {/* Animated Waiter Stage */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 flex flex-col gap-3">
        <div className="grid grid-cols-[90px_1fr_94px] items-center gap-2">
          {/* Customer / App */}
          <div className="rounded-lg bg-slate-950 border border-cyan-500/40 py-2.5 px-2 text-center flex flex-col items-center gap-1">
            <Smartphone size={14} className="text-cyan-400" />
            <div className="text-[10px] font-extrabold text-slate-100">Your App</div>
            <div className="text-[9px] text-slate-400">Customer</div>
          </div>

          {/* Animated Waiter Track */}
          <div className="relative h-14 flex items-center overflow-hidden">
            <div className="w-full border-t-2 border-dashed border-cyan-500/35" />
            {phase === 'request' && (
              <div
                key={`req-${runNonce}`}
                className={`absolute top-1/2 px-2.5 py-1 rounded-md border text-[10px] font-mono font-extrabold whitespace-nowrap shadow-md animate-packet-right ${METHOD_COLORS[activePreset.method]}`}
              >
                {activePreset.method} {activePreset.endpoint} →
              </div>
            )}
            {phase === 'response' && (
              <div
                key={`res-${runNonce}`}
                className={`absolute top-1/2 px-2.5 py-1 rounded-md border text-[10px] font-mono font-extrabold whitespace-nowrap shadow-md animate-packet-left ${
                  lastResponse.ok
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                    : 'bg-rose-950 border-rose-500 text-rose-400'
                }`}
              >
                ← HTTP {lastResponse.status}
              </div>
            )}
            {phase === 'idle' && (
              <div className="mx-auto px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                <span>Waiter carries request &amp; response</span>
                <ArrowRight size={10} className="text-cyan-400" />
              </div>
            )}
          </div>

          {/* Kitchen / Server */}
          <div className="rounded-lg bg-slate-950 border border-emerald-500/40 py-2.5 px-2 text-center flex flex-col items-center gap-1">
            <Server size={14} className="text-emerald-400" />
            <div className="text-[10px] font-extrabold text-emerald-400">REST API</div>
            <div className="text-[9px] text-slate-400">Kitchen + DB</div>
          </div>
        </div>

        {/* Plain-English What Happened */}
        <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2 flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono font-bold text-cyan-400">
              {activePreset.method} {activePreset.endpoint}
            </span>
            <button
              type="button"
              onClick={() => handleSend(selectedIdx)}
              className="px-2.5 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Send size={10} />
              <span>Send Again</span>
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{activePreset.plainEnglish}</p>
          <p className="text-[11px] text-emerald-400 font-semibold">{lastResponse.summary}</p>
        </div>

        {/* Request Payload & Live Kitchen DB Side by Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Server Response
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                  lastResponse.ok
                    ? 'bg-emerald-950 border-emerald-500/40 text-emerald-400'
                    : 'bg-rose-950 border-rose-500/40 text-rose-400'
                }`}
              >
                {lastResponse.status}
              </span>
            </div>
            <pre className="text-[11px] font-mono text-cyan-400 overflow-x-auto max-h-36 leading-relaxed select-text">
              {lastResponse.body}
            </pre>
          </div>

          <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Live Kitchen Database ({orders.length} Orders)
              </span>
              <span className="text-[10px] text-slate-500 font-mono">table: orders</span>
            </div>
            {orders.length === 0 ? (
              <div className="text-xs text-slate-500 italic py-4 text-center">
                No orders left — click POST to create one!
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between text-[11px] bg-slate-900 border border-slate-800 rounded px-2 py-1"
                  >
                    <span className="font-mono text-cyan-400 font-bold">#{o.id}</span>
                    <span className="text-slate-200 font-semibold truncate mx-2">{o.item}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">{o.size}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
