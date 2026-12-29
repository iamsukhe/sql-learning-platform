'use client';

import React from 'react';

export type SdDiagramType =
  | 'client-server'
  | 'scaling'
  | 'load-balancer'
  | 'caching'
  | 'sharding'
  | 'message-queue'
  | 'microservices'
  | 'full-architecture'
  | 'consistent-hashing'
  | 'zero-to-millions';

interface SystemDesignDiagramProps {
  type: SdDiagramType;
}

export default function SystemDesignDiagram({ type }: SystemDesignDiagramProps) {
  if (type === 'client-server') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Client–Server &amp; DNS Request Flow
          </span>
          <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            DNS → TCP/TLS → HTTP
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="205" viewBox="0 0 640 205" className="max-w-full shrink-0">
            <defs>
              <marker id="sd-arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#e69138" />
              </marker>
              <marker id="sd-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
              </marker>
              <marker id="sd-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Client */}
            <rect x="24" y="72" width="120" height="58" rx="8" fill="#0f172a" stroke="#e69138" strokeWidth="2" />
            <text x="84" y="97" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Client / Browser</text>
            <text x="84" y="114" fill="#94a3b8" textAnchor="middle" fontSize="9">app.example.com</text>

            {/* DNS Server */}
            <rect x="258" y="14" width="124" height="46" rx="8" fill="#0f172a" stroke="#a855f7" strokeWidth="1.8" />
            <text x="320" y="34" fill="#e9d5ff" textAnchor="middle" fontSize="11" fontWeight="700">DNS Resolver</text>
            <text x="320" y="49" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Returns 93.184.216.34</text>

            {/* Backend Server */}
            <rect x="492" y="72" width="124" height="58" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <text x="554" y="97" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Backend Server</text>
            <text x="554" y="114" fill="#94a3b8" textAnchor="middle" fontSize="9">Port 443 (HTTPS)</text>

            {/* Step 1: DNS Query */}
            <path d="M 110 72 Q 150 32 254 34" fill="none" stroke="#a855f7" strokeWidth="1.6" strokeDasharray="4,3" />
            <text x="165" y="34" fill="#c084fc" fontSize="8.5" fontWeight="700">1. DNS Lookup</text>

            {/* Step 2: HTTPS Request */}
            <line x1="146" y1="92" x2="486" y2="92" stroke="#e69138" strokeWidth="2" markerEnd="url(#sd-arrow-cyan)" />
            <text x="320" y="84" fill="#ffd699" textAnchor="middle" fontSize="9.5" fontWeight="700">
              2. TCP/TLS Handshake + HTTP GET /api/users
            </text>

            {/* Step 3: HTTP Response */}
            <line x1="490" y1="115" x2="150" y2="115" stroke="#10b981" strokeWidth="2" markerEnd="url(#sd-arrow-green)" />
            <text x="320" y="132" fill="#a7f3d0" textAnchor="middle" fontSize="9.5" fontWeight="700">
              3. HTTP 200 OK (JSON + Cookies / Headers)
            </text>

            {/* Bottom Legend */}
            <text x="320" y="178" fill="#94a3b8" textAnchor="middle" fontSize="9.5">
              DNS resolves domain → IP • Ports route traffic (80 HTTP, 443 HTTPS) • TCP guarantees reliable delivery
            </text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'scaling') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Vertical Scaling (Scale Up) vs. Horizontal Scaling (Scale Out)
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="200" viewBox="0 0 640 200" className="max-w-full shrink-0">
            {/* Left Box: Vertical */}
            <rect x="12" y="12" width="296" height="176" rx="10" fill="#0f172a" fillOpacity="0.6" stroke="#334155" strokeWidth="1.5" />
            <text x="160" y="34" fill="#e69138" textAnchor="middle" fontSize="11" fontWeight="800">VERTICAL SCALING (SCALE UP)</text>
            <rect x="40" y="74" width="64" height="50" rx="6" fill="#020617" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="72" y="96" fill="#e2e8f0" textAnchor="middle" fontSize="9.5" fontWeight="700">4 CPU</text>
            <text x="72" y="111" fill="#94a3b8" textAnchor="middle" fontSize="8.5">8 GB RAM</text>

            <text x="136" y="103" fill="#e69138" textAnchor="middle" fontSize="16" fontWeight="800">→</text>

            <rect x="168" y="52" width="118" height="90" rx="8" fill="#020617" stroke="#e69138" strokeWidth="2.2" />
            <text x="227" y="88" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="800">64 CPU</text>
            <text x="227" y="105" fill="#ffd699" textAnchor="middle" fontSize="10" fontWeight="700">256 GB RAM</text>
            <text x="227" y="124" fill="#94a3b8" textAnchor="middle" fontSize="8">Hardware ceiling &amp; SPOF</text>
            <text x="160" y="172" fill="#94a3b8" textAnchor="middle" fontSize="9">Bigger single machine — simple, but limited</text>

            {/* Right Box: Horizontal */}
            <rect x="332" y="12" width="296" height="176" rx="10" fill="#0f172a" fillOpacity="0.6" stroke="#334155" strokeWidth="1.5" />
            <text x="480" y="34" fill="#10b981" textAnchor="middle" fontSize="11" fontWeight="800">HORIZONTAL SCALING (SCALE OUT)</text>
            <rect x="352" y="76" width="70" height="44" rx="6" fill="#020617" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="387" y="96" fill="#bae6fd" textAnchor="middle" fontSize="9" fontWeight="700">Load</text>
            <text x="387" y="109" fill="#bae6fd" textAnchor="middle" fontSize="9" fontWeight="700">Balancer</text>

            <line x1="422" y1="90" x2="494" y2="62" stroke="#10b981" strokeWidth="1.5" />
            <line x1="422" y1="98" x2="494" y2="98" stroke="#10b981" strokeWidth="1.5" />
            <line x1="422" y1="106" x2="494" y2="134" stroke="#10b981" strokeWidth="1.5" />

            {[
              { y: 46, label: 'Server 1' },
              { y: 82, label: 'Server 2' },
              { y: 118, label: 'Server N' },
            ].map((srv) => (
              <g key={srv.label}>
                <rect x="496" y={srv.y} width="112" height="30" rx="5" fill="#020617" stroke="#10b981" strokeWidth="1.6" />
                <text x="552" y={srv.y + 19} fill="#f8fafc" textAnchor="middle" fontSize="9.5" fontWeight="700">{srv.label}</text>
              </g>
            ))}
            <text x="480" y="172" fill="#94a3b8" textAnchor="middle" fontSize="9">Add more stateless nodes — resilient &amp; elastic</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'load-balancer') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Load Balancer Architecture &amp; Health Checks
          </span>
          <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            L4 (TCP) / L7 (HTTP)
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="205" viewBox="0 0 640 205" className="max-w-full shrink-0">
            {/* Users */}
            <rect x="20" y="72" width="110" height="54" rx="8" fill="#0f172a" stroke="#e69138" strokeWidth="2" />
            <text x="75" y="96" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="700">Clients</text>
            <text x="75" y="112" fill="#94a3b8" textAnchor="middle" fontSize="8.5">10k req/sec</text>

            {/* Arrow Clients -> LB */}
            <line x1="130" y1="99" x2="210" y2="99" stroke="#e69138" strokeWidth="2.2" />

            {/* Load Balancer */}
            <rect x="212" y="56" width="150" height="86" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
            <text x="287" y="84" fill="#bae6fd" textAnchor="middle" fontSize="11.5" fontWeight="800">Load Balancer</text>
            <text x="287" y="102" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Round Robin / Least Conn</text>
            <text x="287" y="118" fill="#94a3b8" textAnchor="middle" fontSize="8.5">SSL Termination + Health</text>

            {/* Routing Lines */}
            <line x1="362" y1="78" x2="462" y2="42" stroke="#10b981" strokeWidth="2" />
            <line x1="362" y1="99" x2="462" y2="99" stroke="#10b981" strokeWidth="2" />
            <line x1="362" y1="120" x2="462" y2="156" stroke="#ef4444" strokeWidth="1.6" strokeDasharray="5,4" />

            {/* Healthy Server 1 */}
            <rect x="464" y="20" width="152" height="44" rx="7" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
            <text x="540" y="39" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">App Server 1</text>
            <text x="540" y="54" fill="#34d399" textAnchor="middle" fontSize="8.5">● Healthy (200 OK)</text>

            {/* Healthy Server 2 */}
            <rect x="464" y="77" width="152" height="44" rx="7" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
            <text x="540" y="96" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">App Server 2</text>
            <text x="540" y="111" fill="#34d399" textAnchor="middle" fontSize="8.5">● Healthy (200 OK)</text>

            {/* Unhealthy Server 3 */}
            <rect x="464" y="134" width="152" height="44" rx="7" fill="#1f1215" stroke="#ef4444" strokeWidth="1.6" strokeDasharray="4,3" />
            <text x="540" y="153" fill="#fca5a5" textAnchor="middle" fontSize="10.5" fontWeight="700">App Server 3</text>
            <text x="540" y="168" fill="#f87171" textAnchor="middle" fontSize="8.5">× Unhealthy (Removed)</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'caching') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Cache-Aside Pattern (Redis + Database)
          </span>
          <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            Sub-ms Hit vs. DB Miss
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="215" viewBox="0 0 640 215" className="max-w-full shrink-0">
            {/* App Service */}
            <rect x="30" y="75" width="140" height="60" rx="8" fill="#0f172a" stroke="#e69138" strokeWidth="2" />
            <text x="100" y="102" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Backend Service</text>
            <text x="100" y="119" fill="#94a3b8" textAnchor="middle" fontSize="9">Read user:42</text>

            {/* Redis Cache */}
            <rect x="275" y="18" width="150" height="58" rx="8" fill="#0f172a" stroke="#ef4444" strokeWidth="2" />
            <text x="350" y="44" fill="#fca5a5" textAnchor="middle" fontSize="11.5" fontWeight="800">Redis Cache</text>
            <text x="350" y="61" fill="#94a3b8" textAnchor="middle" fontSize="8.5">In-Memory • TTL 5m</text>

            {/* Primary Database */}
            <rect x="468" y="115" width="146" height="60" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <text x="541" y="142" fill="#a7f3d0" textAnchor="middle" fontSize="11.5" fontWeight="700">Primary DB</text>
            <text x="541" y="159" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Source of Truth</text>

            {/* Step 1: Check Cache */}
            <path d="M 140 75 Q 190 42 273 45" fill="none" stroke="#e69138" strokeWidth="2" />
            <text x="186" y="42" fill="#ffd699" fontSize="9" fontWeight="700">1. Check Cache (Hit → Return)</text>

            {/* Step 2: Cache Miss -> Query DB */}
            <line x1="170" y1="125" x2="465" y2="145" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5,3" />
            <text x="305" y="154" fill="#bae6fd" textAnchor="middle" fontSize="9" fontWeight="700">2. On Miss: Query Primary DB</text>

            {/* Step 3: Populate Cache */}
            <path d="M 520 115 Q 500 58 428 52" fill="none" stroke="#10b981" strokeWidth="1.8" />
            <text x="530" y="74" fill="#6ee7b7" fontSize="9" fontWeight="700">3. Set + TTL</text>

            <text x="320" y="200" fill="#94a3b8" textAnchor="middle" fontSize="9.5">
              Fast reads on cache hits • Resilient if cache fails • Use TTL &amp; invalidation to limit stale data
            </text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'sharding') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Horizontal Database Sharding (Key-Based Routing)
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="205" viewBox="0 0 640 205" className="max-w-full shrink-0">
            {/* Router */}
            <rect x="210" y="14" width="220" height="50" rx="8" fill="#0f172a" stroke="#e69138" strokeWidth="2" />
            <text x="320" y="36" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Shard Router / Proxy</text>
            <text x="320" y="52" fill="#ffd699" textAnchor="middle" fontSize="9">shard = hash(user_id) % 3</text>

            <line x1="260" y1="64" x2="115" y2="106" stroke="#38bdf8" strokeWidth="1.8" />
            <line x1="320" y1="64" x2="320" y2="106" stroke="#38bdf8" strokeWidth="1.8" />
            <line x1="380" y1="64" x2="525" y2="106" stroke="#38bdf8" strokeWidth="1.8" />

            {[
              { x: 25, title: 'Shard 0 (DB Node 1)', range: 'user_id hash % 3 = 0', rows: '~33M rows' },
              { x: 230, title: 'Shard 1 (DB Node 2)', range: 'user_id hash % 3 = 1', rows: '~33M rows' },
              { x: 435, title: 'Shard 2 (DB Node 3)', range: 'user_id hash % 3 = 2', rows: '~33M rows' },
            ].map((s) => (
              <g key={s.title}>
                <rect x={s.x} y="108" width="180" height="64" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
                <text x={s.x + 90} y="130" fill="#a7f3d0" textAnchor="middle" fontSize="10.5" fontWeight="700">{s.title}</text>
                <text x={s.x + 90} y="147" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">{s.range}</text>
                <text x={s.x + 90} y="162" fill="#64748b" textAnchor="middle" fontSize="8.5">{s.rows}</text>
              </g>
            ))}

            <text x="320" y="195" fill="#94a3b8" textAnchor="middle" fontSize="9">
              Use Consistent Hashing to minimize data movement when adding or removing shards
            </text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'message-queue') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Asynchronous Message Queue &amp; Dead-Letter Queue (DLQ)
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="205" viewBox="0 0 640 205" className="max-w-full shrink-0">
            {/* Producers */}
            <rect x="20" y="56" width="124" height="58" rx="8" fill="#0f172a" stroke="#e69138" strokeWidth="2" />
            <text x="82" y="81" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="700">Order Service</text>
            <text x="82" y="98" fill="#ffd699" textAnchor="middle" fontSize="8.5">Producer</text>

            <line x1="144" y1="85" x2="196" y2="85" stroke="#e69138" strokeWidth="2" />

            {/* Message Broker / Queue */}
            <rect x="198" y="42" width="184" height="86" rx="10" fill="#0f172a" stroke="#a855f7" strokeWidth="2" />
            <text x="290" y="64" fill="#e9d5ff" textAnchor="middle" fontSize="11" fontWeight="800">Kafka / RabbitMQ</text>
            {[214, 250, 286, 322].map((bx) => (
              <rect key={bx} x={bx} y="76" width="28" height="22" rx="4" fill="#1e1b2e" stroke="#a855f7" strokeWidth="1.2" />
            ))}
            <text x="290" y="114" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Buffered Events (Topic: orders)</text>

            {/* Consumers */}
            <line x1="382" y1="68" x2="466" y2="42" stroke="#10b981" strokeWidth="1.8" />
            <line x1="382" y1="98" x2="466" y2="112" stroke="#10b981" strokeWidth="1.8" />

            <rect x="468" y="18" width="148" height="46" rx="7" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
            <text x="542" y="38" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">Email Worker</text>
            <text x="542" y="53" fill="#6ee7b7" textAnchor="middle" fontSize="8.5">Consumer Group A</text>

            <rect x="468" y="88" width="148" height="46" rx="7" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
            <text x="542" y="108" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">Inventory Worker</text>
            <text x="542" y="123" fill="#6ee7b7" textAnchor="middle" fontSize="8.5">Consumer Group B</text>

            {/* DLQ */}
            <line x1="542" y1="134" x2="542" y2="156" stroke="#ef4444" strokeWidth="1.6" strokeDasharray="4,3" />
            <rect x="454" y="158" width="176" height="34" rx="6" fill="#1f1215" stroke="#ef4444" strokeWidth="1.5" />
            <text x="542" y="179" fill="#fca5a5" textAnchor="middle" fontSize="9.5" fontWeight="700">Dead-Letter Queue (Failed Retries)</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'microservices') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Microservices Architecture with API Gateway &amp; Database-per-Service
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="230" viewBox="0 0 640 230" className="max-w-full shrink-0">
            {/* API Gateway */}
            <rect x="200" y="12" width="240" height="46" rx="8" fill="#0f172a" stroke="#e69138" strokeWidth="2.2" />
            <text x="320" y="33" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="800">API Gateway</text>
            <text x="320" y="48" fill="#ffd699" textAnchor="middle" fontSize="8.5">Auth • Rate Limit • Routing • TLS</text>

            {/* Gateway to Services */}
            <line x1="255" y1="58" x2="115" y2="96" stroke="#38bdf8" strokeWidth="1.8" />
            <line x1="320" y1="58" x2="320" y2="96" stroke="#38bdf8" strokeWidth="1.8" />
            <line x1="385" y1="58" x2="525" y2="96" stroke="#38bdf8" strokeWidth="1.8" />

            {[
              { x: 35, svc: 'User Service', db: 'Users DB (Postgres)', color: '#38bdf8' },
              { x: 240, svc: 'Order Service', db: 'Orders DB (Postgres)', color: '#10b981' },
              { x: 445, svc: 'Catalog Service', db: 'Catalog DB (Mongo)', color: '#a855f7' },
            ].map((m) => (
              <g key={m.svc}>
                <rect x={m.x} y="98" width="160" height="44" rx="7" fill="#0f172a" stroke={m.color} strokeWidth="1.8" />
                <text x={m.x + 80} y="124" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">{m.svc}</text>
                <line x1={m.x + 80} y1="142" x2={m.x + 80} y2="168" stroke="#64748b" strokeWidth="1.5" />
                <rect x={m.x + 12} y="170" width="136" height="32" rx="6" fill="#020617" stroke="#475569" strokeWidth="1.3" />
                <text x={m.x + 80} y="190" fill="#cbd5e1" textAnchor="middle" fontSize="8.5" fontWeight="600">{m.db}</text>
              </g>
            ))}

            {/* Async Event Bus Arrow */}
            <line x1="195" y1="120" x2="240" y2="120" stroke="#e69138" strokeWidth="1.4" strokeDasharray="4,3" />
            <line x1="400" y1="120" x2="445" y2="120" stroke="#e69138" strokeWidth="1.4" strokeDasharray="4,3" />
            <text x="320" y="222" fill="#94a3b8" textAnchor="middle" fontSize="9">
              Each service owns its data • Sync calls via gRPC/REST • Async events via Kafka/RabbitMQ
            </text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'full-architecture') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase">
            Complete End-to-End Scalable System Architecture
          </span>
          <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            Production Request Flow
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="680" height="275" viewBox="0 0 680 275" className="max-w-full shrink-0">
            {/* Row 1: Client -> CDN -> Load Balancer -> API Gateway */}
            {[
              { x: 16, w: 120, title: 'Client / App', sub: 'Web & Mobile', stroke: '#e69138' },
              { x: 168, w: 120, title: 'CDN Edge', sub: 'Static & Media', stroke: '#38bdf8' },
              { x: 320, w: 130, title: 'Load Balancer', sub: 'L4/L7 + TLS', stroke: '#38bdf8' },
              { x: 484, w: 176, title: 'API Gateway', sub: 'Auth • Rate Limit • Route', stroke: '#e69138' },
            ].map((node, idx) => (
              <g key={node.title}>
                <rect x={node.x} y="16" width={node.w} height="52" rx="8" fill="#0f172a" stroke={node.stroke} strokeWidth="2" />
                <text x={node.x + node.w / 2} y="38" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="700">{node.title}</text>
                <text x={node.x + node.w / 2} y="54" fill="#94a3b8" textAnchor="middle" fontSize="8.5">{node.sub}</text>
                {idx < 3 && (
                  <line x1={node.x + node.w + 2} y1="42" x2={node.x + node.w + 30} y2="42" stroke="#94a3b8" strokeWidth="2" />
                )}
              </g>
            ))}

            {/* Down arrow from API Gateway to Microservices */}
            <line x1="572" y1="68" x2="572" y2="106" stroke="#e69138" strokeWidth="2" />
            <line x1="572" y1="106" x2="340" y2="106" stroke="#e69138" strokeWidth="1.6" />
            <line x1="340" y1="106" x2="340" y2="122" stroke="#e69138" strokeWidth="2" />

            {/* Row 2: Microservices Cluster */}
            <rect x="210" y="122" width="260" height="52" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2.2" />
            <text x="340" y="144" fill="#a7f3d0" textAnchor="middle" fontSize="11.5" fontWeight="800">Backend Microservices</text>
            <text x="340" y="160" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Stateless Horizontally Scaled Nodes</text>

            {/* Connections from Microservices to Data Layer */}
            <line x1="255" y1="174" x2="100" y2="206" stroke="#ef4444" strokeWidth="1.8" />
            <line x1="315" y1="174" x2="265" y2="206" stroke="#10b981" strokeWidth="1.8" />
            <line x1="365" y1="174" x2="425" y2="206" stroke="#38bdf8" strokeWidth="1.8" />
            <line x1="425" y1="174" x2="585" y2="206" stroke="#a855f7" strokeWidth="1.8" />

            {/* Row 3: Redis, Primary DB, Read Replicas, Message Queue */}
            <rect x="20" y="206" width="150" height="54" rx="8" fill="#0f172a" stroke="#ef4444" strokeWidth="1.8" />
            <text x="95" y="229" fill="#fca5a5" textAnchor="middle" fontSize="10.5" fontWeight="700">Redis Cache</text>
            <text x="95" y="245" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Hot Reads &amp; Sessions</text>

            <rect x="190" y="206" width="150" height="54" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
            <text x="265" y="229" fill="#a7f3d0" textAnchor="middle" fontSize="10.5" fontWeight="700">Primary DB</text>
            <text x="265" y="245" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Writes &amp; Shards</text>

            <rect x="360" y="206" width="140" height="54" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="430" y="229" fill="#bae6fd" textAnchor="middle" fontSize="10.5" fontWeight="700">Read Replicas</text>
            <text x="430" y="245" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Scaled Read Queries</text>

            <rect x="520" y="206" width="144" height="54" rx="8" fill="#0f172a" stroke="#a855f7" strokeWidth="1.8" />
            <text x="592" y="229" fill="#e9d5ff" textAnchor="middle" fontSize="10.5" fontWeight="700">Message Queue</text>
            <text x="592" y="245" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Kafka / Async Workers</text>

            {/* Primary DB -> Read Replica Replication Line */}
            <line x1="340" y1="233" x2="360" y2="233" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="3,2" />
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'consistent-hashing') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Consistent Hashing Ring (Clockwise Key Routing)
          </span>
          <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            0 → 2³² − 1 Hash Space
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="235" viewBox="0 0 640 235" className="max-w-full shrink-0">
            {/* Main Hash Ring */}
            <circle cx="200" cy="118" r="82" fill="none" stroke="#334155" strokeWidth="3" />
            <circle cx="200" cy="118" r="82" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="6,4" />

            {/* Center label */}
            <text x="200" y="114" fill="#e2e8f0" textAnchor="middle" fontSize="10.5" fontWeight="700">Hash Ring</text>
            <text x="200" y="129" fill="#94a3b8" textAnchor="middle" fontSize="8.5">Walk clockwise ↻</text>

            {/* Server Nodes on Ring */}
            <circle cx="200" cy="36" r="14" fill="#0f172a" stroke="#10b981" strokeWidth="2.2" />
            <text x="200" y="40" fill="#a7f3d0" textAnchor="middle" fontSize="9.5" fontWeight="800">S1</text>

            <circle cx="271" cy="159" r="14" fill="#0f172a" stroke="#e69138" strokeWidth="2.2" />
            <text x="271" y="163" fill="#ffd699" textAnchor="middle" fontSize="9.5" fontWeight="800">S2</text>

            <circle cx="129" cy="159" r="14" fill="#0f172a" stroke="#a855f7" strokeWidth="2.2" />
            <text x="129" y="163" fill="#e9d5ff" textAnchor="middle" fontSize="9.5" fontWeight="800">S3</text>

            {/* Keys on Ring */}
            <circle cx="264" cy="70" r="7" fill="#38bdf8" />
            <text x="288" y="68" fill="#bae6fd" fontSize="8.5" fontWeight="700">Key A → S2</text>

            <circle cx="200" cy="200" r="7" fill="#38bdf8" />
            <text x="200" y="220" fill="#bae6fd" textAnchor="middle" fontSize="8.5" fontWeight="700">Key B → S3</text>

            <circle cx="136" cy="70" r="7" fill="#38bdf8" />
            <text x="86" y="68" fill="#bae6fd" fontSize="8.5" fontWeight="700">Key C → S1</text>

            {/* Explanation Box on Right */}
            <rect x="355" y="28" width="265" height="176" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
            <text x="372" y="54" fill="#e69138" fontSize="10.5" fontWeight="800">WHY IT BEATS hash(k) % N</text>
            <text x="372" y="76" fill="#cbd5e1" fontSize="9.5">1. Every key walks clockwise to the</text>
            <text x="372" y="90" fill="#cbd5e1" fontSize="9.5">   first server it meets on the ring.</text>
            <text x="372" y="114" fill="#a7f3d0" fontSize="9.5">2. Adding/removing 1 server moves</text>
            <text x="372" y="128" fill="#a7f3d0" fontSize="9.5">   only ~1/N keys (not ~90% of keys!).</text>
            <text x="372" y="152" fill="#e9d5ff" fontSize="9.5">3. Virtual Nodes give each physical</text>
            <text x="372" y="166" fill="#e9d5ff" fontSize="9.5">   server 100+ spots for even balance.</text>
            <text x="372" y="190" fill="#94a3b8" fontSize="8.5">Used by: DynamoDB, Cassandra, Discord, Redis</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'zero-to-millions') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase">
            Scaling Ladder: From 1 User to Millions of Users
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="660" height="190" viewBox="0 0 660 190" className="max-w-full shrink-0">
            {[
              { x: 10, stage: 'Stage 1', users: '1 – 1K', title: 'Single Box', detail: 'App + DB together', color: '#94a3b8' },
              { x: 140, stage: 'Stage 2', users: '1K – 50K', title: 'Split & LB', detail: 'Separate DB + LB', color: '#e69138' },
              { x: 270, stage: 'Stage 3', users: '50K – 500K', title: 'Cache + CDN', detail: 'Redis + Read Replicas', color: '#38bdf8' },
              { x: 400, stage: 'Stage 4', users: '500K – 5M', title: 'Async + Scale', detail: 'Kafka + Stateless Fleet', color: '#a855f7' },
              { x: 530, stage: 'Stage 5', users: '5M+ Global', title: 'Shard + Multi-AZ', detail: 'Shards + Multi-Region', color: '#10b981' },
            ].map((s, idx) => (
              <g key={s.stage}>
                <rect x={s.x} y={115 - idx * 22} width="116" height={64 + idx * 22} rx="8" fill="#0f172a" stroke={s.color} strokeWidth="1.8" />
                <text x={s.x + 58} y={133 - idx * 22} fill={s.color} textAnchor="middle" fontSize="9" fontWeight="800">{s.stage}</text>
                <text x={s.x + 58} y={147 - idx * 22} fill="#f8fafc" textAnchor="middle" fontSize="10" fontWeight="700">{s.title}</text>
                <text x={s.x + 58} y={161 - idx * 22} fill="#cbd5e1" textAnchor="middle" fontSize="8.5">{s.users} users</text>
                <text x={s.x + 58} y={173 - idx * 22} fill="#94a3b8" textAnchor="middle" fontSize="7.8">{s.detail}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  }

  return null;
}
