import React from 'react';

interface ErdViewerProps {
  type:
    | 'basic'
    | 'strong-weak'
    | 'attributes'
    | 'relationships'
    | 'symbols'
    | 'specialization'
    | 'generalization'
    | 'aggregation';
}

export default function ErdViewer({ type }: ErdViewerProps) {
  if (type === 'basic') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/40 rounded-xl p-4 my-6 shadow-2xl flex flex-col items-center">
        <div className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase mb-3 self-start">Entity-Relationship Diagram Example</div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="600" height="220" viewBox="0 0 600 220" className="max-w-full font-sans select-none shrink-0">
            {/* Definitions for Glow/Shadow Effects */}
            <defs>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Connecting Lines */}
            {/* User to Attributes */}
            <line x1="100" y1="55" x2="100" y2="90" stroke="#334155" strokeWidth="1.5" />
            <line x1="40" y1="162" x2="75" y2="112" stroke="#334155" strokeWidth="1.5" />
            <line x1="160" y1="162" x2="125" y2="112" stroke="#334155" strokeWidth="1.5" />
            
            {/* Workout to Attributes */}
            <line x1="500" y1="55" x2="500" y2="90" stroke="#334155" strokeWidth="1.5" />
            <line x1="550" y1="162" x2="515" y2="112" stroke="#334155" strokeWidth="1.5" />

            {/* Main Entity Connections */}
            <line x1="150" y1="112.5" x2="250" y2="112.5" stroke="#1e293b" strokeWidth="3" />
            <line x1="150" y1="112.5" x2="250" y2="112.5" stroke="#3b82f6" strokeWidth="1.5" />
            <line x1="350" y1="112.5" x2="450" y2="112.5" stroke="#1e293b" strokeWidth="3" />
            <line x1="350" y1="112.5" x2="450" y2="112.5" stroke="#3b82f6" strokeWidth="1.5" />

            {/* User Entity */}
            <rect x="50" y="90" width="100" height="45" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" filter="url(#glow)" />
            <text x="100" y="117.5" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">User</text>

            {/* Workout Entity */}
            <rect x="450" y="90" width="100" height="45" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" filter="url(#glow)" />
            <text x="500" y="117.5" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">Workout</text>

            {/* Performs Relationship */}
            <polygon points="300,75 350,112.5 300,150 250,112.5" fill="#0f172a" stroke="#3b82f6" strokeWidth="2" />
            <text x="300" y="116.5" fill="#93c5fd" textAnchor="middle" className="text-[10px] font-bold tracking-wider font-sans">PERFORMS</text>

            {/* User ID Key Attribute (Underlined text) */}
            <ellipse cx="100" cy="35" rx="45" ry="20" fill="#020617" stroke="#0891b2" strokeWidth="1.5" />
            <text x="100" y="38" fill="#22d3ee" textAnchor="middle" className="text-[10px] font-sans font-semibold underline">UserID</text>

            {/* User Name Attribute */}
            <ellipse cx="40" cy="180" rx="35" ry="18" fill="#020617" stroke="#0891b2" strokeWidth="1.5" />
            <text x="40" y="183.5" fill="#e2e8f0" textAnchor="middle" className="text-[10px] font-sans">Name</text>

            {/* User Email Attribute */}
            <ellipse cx="160" cy="180" rx="35" ry="18" fill="#020617" stroke="#0891b2" strokeWidth="1.5" />
            <text x="160" y="183.5" fill="#e2e8f0" textAnchor="middle" className="text-[10px] font-sans">Email</text>

            {/* Workout ID Key Attribute */}
            <ellipse cx="500" cy="35" rx="45" ry="20" fill="#020617" stroke="#0891b2" strokeWidth="1.5" />
            <text x="500" y="38" fill="#22d3ee" textAnchor="middle" className="text-[10px] font-sans font-semibold underline">WorkoutID</text>

            {/* Workout Duration Attribute */}
            <ellipse cx="550" cy="180" rx="40" ry="18" fill="#020617" stroke="#0891b2" strokeWidth="1.5" />
            <text x="550" y="183.5" fill="#e2e8f0" textAnchor="middle" className="text-[10px] font-sans">Duration</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'strong-weak') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/40 rounded-xl p-4 my-6 shadow-2xl flex flex-col items-center">
        <div className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase mb-3 self-start">Strong vs. Weak Entities</div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="600" height="200" viewBox="0 0 600 200" className="max-w-full font-sans select-none shrink-0">
            {/* Connections */}
            <line x1="180" y1="100" x2="250" y2="100" stroke="#334155" strokeWidth="2" />
            
            {/* Double Line connection to weak entity (identifying path) */}
            <line x1="350" y1="97" x2="420" y2="97" stroke="#10b981" strokeWidth="1.5" />
            <line x1="350" y1="103" x2="420" y2="103" stroke="#10b981" strokeWidth="1.5" />

            {/* Labels */}
            <text x="125" y="45" fill="#94a3b8" textAnchor="middle" className="text-[10px] font-sans tracking-wide">Strong Entity</text>
            <text x="125" y="60" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans font-medium">(Exists Independently)</text>
            
            <text x="475" y="45" fill="#94a3b8" textAnchor="middle" className="text-[10px] font-sans tracking-wide">Weak Entity</text>
            <text x="475" y="60" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans font-medium">(Dependent on Strong Entity)</text>

            {/* User (Strong Entity) */}
            <rect x="70" y="77.5" width="110" height="45" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <text x="125" y="105" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">User</text>

            {/* Has (Identifying Relationship) - Double Diamond */}
            <polygon points="300,60 350,100 300,140 250,100" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <polygon points="300,65 344,100 300,135 256,100" fill="none" stroke="#10b981" strokeWidth="1" />
            <text x="300" y="103.5" fill="#a7f3d0" textAnchor="middle" className="text-[9px] font-bold tracking-wider font-sans">HAS</text>

            {/* Goal (Weak Entity) - Double Rectangle */}
            <rect x="420" y="77.5" width="110" height="45" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <rect x="424" y="81.5" width="102" height="37" rx="6" fill="none" stroke="#10b981" strokeWidth="1" />
            <text x="475" y="105" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">Goal</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'attributes') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/40 rounded-xl p-4 my-6 shadow-2xl flex flex-col items-center">
        <div className="text-[10px] text-purple-400 font-bold tracking-wider uppercase mb-3 self-start">ERD Attribute Types & Symbols</div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="600" height="240" viewBox="0 0 600 240" className="max-w-full font-sans select-none shrink-0">
            {/* Attribute lines connecting to Entity */}
            <line x1="95" y1="65" x2="240" y2="120" stroke="#334155" strokeWidth="1.5" />
            <line x1="505" y1="65" x2="360" y2="120" stroke="#334155" strokeWidth="1.5" />
            <line x1="95" y1="175" x2="240" y2="120" stroke="#334155" strokeWidth="1.5" />
            <line x1="505" y1="175" x2="360" y2="120" stroke="#334155" strokeWidth="1.5" />

            {/* Composite sub-branches */}
            <line x1="95" y1="193" x2="50" y2="215" stroke="#475569" strokeWidth="1" />
            <line x1="95" y1="193" x2="140" y2="215" stroke="#475569" strokeWidth="1" />

            {/* Central Entity */}
            <rect x="240" y="97.5" width="120" height="45" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <text x="300" y="125" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">User</text>

            {/* Key Attribute (Underlined) */}
            <ellipse cx="95" cy="45" rx="45" ry="20" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="95" y="48.5" fill="#c084fc" textAnchor="middle" className="text-[10px] font-sans font-semibold underline">UserID</text>
            <text x="95" y="15" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans">Key (Unique)</text>

            {/* Multivalued Attribute (Double Ellipse) */}
            <ellipse cx="505" cy="45" rx="45" ry="20" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <ellipse cx="501" cy="45" rx="41" ry="17" fill="none" stroke="#a855f7" strokeWidth="1" />
            <text x="505" y="48.5" fill="#e2e8f0" textAnchor="middle" className="text-[10px] font-sans">Phones</text>
            <text x="505" y="15" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans">Multivalued (Multiple values)</text>

            {/* Composite Attribute (Branches out) */}
            <ellipse cx="95" cy="175" rx="45" ry="20" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="95" y="178.5" fill="#e2e8f0" textAnchor="middle" className="text-[10px] font-sans">FullName</text>
            <text x="95" y="145" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans">Composite (Has Sub-parts)</text>

            {/* Composite Sub-parts */}
            <ellipse cx="50" cy="223" rx="35" ry="14" fill="#020617" stroke="#475569" strokeWidth="1" />
            <text x="50" y="226" fill="#94a3b8" textAnchor="middle" className="text-[8px] font-sans">First</text>

            <ellipse cx="140" cy="223" rx="35" ry="14" fill="#020617" stroke="#475569" strokeWidth="1" />
            <text x="140" y="226" fill="#94a3b8" textAnchor="middle" className="text-[8px] font-sans">Last</text>

            {/* Derived Attribute (Dashed border) */}
            <ellipse cx="505" cy="175" rx="45" ry="20" fill="#020617" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="4,3" />
            <text x="505" y="178.5" fill="#e2e8f0" textAnchor="middle" className="text-[10px] font-sans">Age</text>
            <text x="505" y="145" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans">Derived (Calculated)</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'relationships') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/40 rounded-xl p-4 my-6 shadow-2xl flex flex-col items-center">
        <div className="text-[10px] text-blue-400 font-bold tracking-wider uppercase mb-3 self-start">Relationship Cardinalities (1:1 & 1:N)</div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="600" height="220" viewBox="0 0 600 220" className="max-w-full font-sans select-none shrink-0">
            {/* Connections */}
            {/* User to Performs */}
            <line x1="140" y1="102" x2="250" y2="52.5" stroke="#334155" strokeWidth="1.5" />
            {/* Performs to Workout */}
            <line x1="350" y1="52.5" x2="460" y2="52.5" stroke="#3b82f6" strokeWidth="1.5" />

            {/* User to Has */}
            <line x1="140" y1="118" x2="250" y2="167.5" stroke="#334155" strokeWidth="1.5" />
            {/* Has to Goal */}
            <line x1="350" y1="167.5" x2="460" y2="167.5" stroke="#3b82f6" strokeWidth="1.5" />

            {/* Cardinality labels */}
            <text x="160" y="85" fill="#38bdf8" className="text-[11px] font-bold font-mono">1</text>
            <text x="440" y="45" fill="#38bdf8" className="text-[11px] font-bold font-mono">N</text>

            <text x="160" y="145" fill="#38bdf8" className="text-[11px] font-bold font-mono">1</text>
            <text x="440" y="160" fill="#38bdf8" className="text-[11px] font-bold font-mono">1</text>

            {/* Entity User */}
            <rect x="40" y="87.5" width="100" height="45" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <text x="90" y="115" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">User</text>

            {/* Entity Workout */}
            <rect x="460" y="30" width="100" height="45" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <text x="510" y="57.5" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">Workout</text>

            {/* Entity Goal */}
            <rect x="460" y="145" width="100" height="45" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <text x="510" y="172.5" fill="#f8fafc" textAnchor="middle" className="text-xs font-bold font-sans">Goal</text>

            {/* Performs Relationship (1:N) */}
            <polygon points="300,22.5 350,52.5 300,82.5 250,52.5" fill="#0f172a" stroke="#3b82f6" strokeWidth="1.5" />
            <text x="300" y="55.5" fill="#93c5fd" textAnchor="middle" className="text-[8px] font-bold tracking-wider font-sans">PERFORMS</text>
            <text x="300" y="105" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans">One-to-Many (1:N)</text>

            {/* Has Relationship (1:1) */}
            <polygon points="300,137.5 350,167.5 300,197.5 250,167.5" fill="#0f172a" stroke="#3b82f6" strokeWidth="1.5" />
            <text x="300" y="170.5" fill="#93c5fd" textAnchor="middle" className="text-[8px] font-bold tracking-wider font-sans">HAS</text>
            <text x="300" y="215" fill="#64748b" textAnchor="middle" className="text-[8px] font-sans">One-to-One (1:1)</text>
          </svg>
        </div>
      </div>
    );
  }

  if (type === 'symbols') {
    const symbolCards = [
      {
        title: 'Strong Entity Set',
        subtitle: 'Rectangle',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <rect x="30" y="14" width="100" height="36" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="80" y="36" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="700">Customer</text>
          </svg>
        ),
      },
      {
        title: 'Weak Entity Set',
        subtitle: 'Double Rectangle',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <rect x="26" y="12" width="108" height="40" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <rect x="31" y="17" width="98" height="30" rx="4" fill="none" stroke="#10b981" strokeWidth="1.2" />
            <text x="80" y="36" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="700">Payment</text>
          </svg>
        ),
      },
      {
        title: 'Relationship Set',
        subtitle: 'Diamond',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <polygon points="80,8 130,32 80,56 30,32" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="80" y="35" fill="#bae6fd" textAnchor="middle" fontSize="9.5" fontWeight="700">BORROWS</text>
          </svg>
        ),
      },
      {
        title: 'Identifying Relationship',
        subtitle: 'Double Diamond',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <polygon points="80,6 134,32 80,58 26,32" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <polygon points="80,12 125,32 80,52 35,32" fill="none" stroke="#10b981" strokeWidth="1.2" />
            <text x="80" y="35" fill="#a7f3d0" textAnchor="middle" fontSize="9.5" fontWeight="700">HAS</text>
          </svg>
        ),
      },
      {
        title: 'Attribute',
        subtitle: 'Oval',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <ellipse cx="80" cy="32" rx="46" ry="18" fill="#0f172a" stroke="#a855f7" strokeWidth="1.8" />
            <text x="80" y="36" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="600">Email</text>
          </svg>
        ),
      },
      {
        title: 'Key Attribute',
        subtitle: 'Underlined Oval',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <ellipse cx="80" cy="32" rx="48" ry="18" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="80" y="35" fill="#bae6fd" textAnchor="middle" fontSize="11" fontWeight="700" textDecoration="underline">Cust_ID</text>
          </svg>
        ),
      },
      {
        title: 'Composite Attribute',
        subtitle: 'Branching Ovals',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <line x1="65" y1="26" x2="42" y2="46" stroke="#64748b" strokeWidth="1.4" />
            <line x1="95" y1="26" x2="118" y2="46" stroke="#64748b" strokeWidth="1.4" />
            <ellipse cx="80" cy="18" rx="32" ry="12" fill="#0f172a" stroke="#a855f7" strokeWidth="1.6" />
            <text x="80" y="21" fill="#f8fafc" textAnchor="middle" fontSize="9.5" fontWeight="600">Name</text>
            <ellipse cx="42" cy="50" rx="26" ry="10" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
            <text x="42" y="53" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">First</text>
            <ellipse cx="118" cy="50" rx="26" ry="10" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
            <text x="118" y="53" fill="#cbd5e1" textAnchor="middle" fontSize="8.5">Last</text>
          </svg>
        ),
      },
      {
        title: 'Multi-valued Attribute',
        subtitle: 'Double Oval',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <ellipse cx="80" cy="32" rx="50" ry="20" fill="#0f172a" stroke="#a855f7" strokeWidth="1.8" />
            <ellipse cx="80" cy="32" rx="44" ry="15" fill="none" stroke="#a855f7" strokeWidth="1.1" />
            <text x="80" y="36" fill="#f8fafc" textAnchor="middle" fontSize="10.5" fontWeight="600">Phones</text>
          </svg>
        ),
      },
      {
        title: 'Derived Attribute',
        subtitle: 'Dashed Oval',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <ellipse cx="80" cy="32" rx="46" ry="18" fill="#0f172a" stroke="#a855f7" strokeWidth="1.8" strokeDasharray="5,4" />
            <text x="80" y="36" fill="#f8fafc" textAnchor="middle" fontSize="11" fontWeight="600">Age</text>
          </svg>
        ),
      },
      {
        title: 'Partial Participation',
        subtitle: 'Single Line (Optional)',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <line x1="58" y1="32" x2="104" y2="32" stroke="#94a3b8" strokeWidth="2" />
            <rect x="10" y="18" width="48" height="28" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="34" y="35" fill="#f8fafc" textAnchor="middle" fontSize="8.5" fontWeight="700">Cust</text>
            <polygon points="126,16 148,32 126,48 104,32" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="126" y="35" fill="#bae6fd" textAnchor="middle" fontSize="8" fontWeight="700">REL</text>
          </svg>
        ),
      },
      {
        title: 'Total Participation',
        subtitle: 'Double Line (Mandatory)',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <line x1="58" y1="29" x2="104" y2="29" stroke="#10b981" strokeWidth="1.8" />
            <line x1="58" y1="35" x2="104" y2="35" stroke="#10b981" strokeWidth="1.8" />
            <rect x="10" y="18" width="48" height="28" rx="4" fill="#0f172a" stroke="#10b981" strokeWidth="1.6" />
            <text x="34" y="35" fill="#f8fafc" textAnchor="middle" fontSize="8.5" fontWeight="700">Loan</text>
            <polygon points="126,16 148,32 126,48 104,32" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="126" y="35" fill="#bae6fd" textAnchor="middle" fontSize="8" fontWeight="700">REL</text>
          </svg>
        ),
      },
      {
        title: 'Mapping Cardinality',
        subtitle: '1 : N Ratio Labels',
        svg: (
          <svg viewBox="0 0 160 64" className="w-full h-16">
            <line x1="48" y1="32" x2="112" y2="32" stroke="#38bdf8" strokeWidth="2" />
            <text x="60" y="24" fill="#38bdf8" fontSize="11" fontWeight="800">1</text>
            <text x="94" y="24" fill="#38bdf8" fontSize="11" fontWeight="800">N</text>
            <rect x="8" y="18" width="40" height="28" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="28" y="35" fill="#f8fafc" textAnchor="middle" fontSize="9" fontWeight="700">A</text>
            <rect x="112" y="18" width="40" height="28" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="132" y="35" fill="#f8fafc" textAnchor="middle" fontSize="9" fontWeight="700">B</text>
          </svg>
        ),
      },
    ];

    return (
      <div className="w-full flex flex-col gap-5 my-6 select-none font-sans">
        {/* Visual Symbol Reference Grid */}
        <div className="border border-slate-800 bg-slate-950/50 rounded-xl p-4 shadow-lg">
          <div className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase mb-3">
            Visual Guide: All 12 ERD Notations &amp; Symbols
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {symbolCards.map((card) => (
              <div
                key={card.title}
                className="bg-slate-900/70 border border-slate-800/90 rounded-lg p-2.5 flex flex-col items-center text-center gap-1"
              >
                {card.svg}
                <div className="text-[11px] font-bold text-slate-200 leading-tight">{card.title}</div>
                <div className="text-[9.5px] text-slate-500">{card.subtitle}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Complete Combined ERD Example */}
        <div className="border border-slate-800 bg-slate-950/50 rounded-xl p-4 shadow-lg flex flex-col items-center">
          <div className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase mb-3 self-start">
            Complete Example Diagram: Putting All Symbols Together (Bank Loan ERD)
          </div>
          <div className="w-full overflow-x-auto flex justify-center">
            <svg width="680" height="270" viewBox="0 0 680 270" className="max-w-full font-sans shrink-0">
              {/* Attribute connectors for Customer */}
              <line x1="95" y1="112" x2="55" y2="54" stroke="#475569" strokeWidth="1.4" />
              <line x1="120" y1="112" x2="155" y2="54" stroke="#475569" strokeWidth="1.4" />
              <line x1="88" y1="154" x2="55" y2="210" stroke="#475569" strokeWidth="1.4" />
              <line x1="125" y1="154" x2="165" y2="210" stroke="#475569" strokeWidth="1.4" />
              {/* Composite sub-branches for Name */}
              <line x1="145" y1="36" x2="122" y2="18" stroke="#475569" strokeWidth="1.1" />
              <line x1="168" y1="36" x2="195" y2="18" stroke="#475569" strokeWidth="1.1" />

              {/* Attribute connectors for Loan */}
              <line x1="370" y1="112" x2="345" y2="58" stroke="#475569" strokeWidth="1.4" />
              <line x1="400" y1="112" x2="430" y2="58" stroke="#475569" strokeWidth="1.4" />

              {/* Attribute connector for Payment */}
              <line x1="615" y1="112" x2="615" y2="58" stroke="#475569" strokeWidth="1.4" />

              {/* Partial Participation (Single Line): Customer -> BORROWS */}
              <line x1="160" y1="133" x2="215" y2="133" stroke="#94a3b8" strokeWidth="2" />
              <text x="184" y="123" fill="#38bdf8" fontSize="11" fontWeight="800">1</text>
              <text x="186" y="150" fill="#64748b" fontSize="8" textAnchor="middle">Partial</text>

              {/* Total Participation (Double Line): BORROWS -> Loan */}
              <line x1="295" y1="130" x2="340" y2="130" stroke="#38bdf8" strokeWidth="1.6" />
              <line x1="295" y1="136" x2="340" y2="136" stroke="#38bdf8" strokeWidth="1.6" />
              <text x="316" y="122" fill="#38bdf8" fontSize="11" fontWeight="800">N</text>
              <text x="318" y="152" fill="#64748b" fontSize="8" textAnchor="middle">Total</text>

              {/* Loan -> HAS (Single Line, 1) */}
              <line x1="430" y1="133" x2="465" y2="133" stroke="#94a3b8" strokeWidth="2" />
              <text x="444" y="123" fill="#10b981" fontSize="11" fontWeight="800">1</text>

              {/* Total Participation (Double Line): HAS -> Payment (Weak Entity, N) */}
              <line x1="535" y1="130" x2="565" y2="130" stroke="#10b981" strokeWidth="1.6" />
              <line x1="535" y1="136" x2="565" y2="136" stroke="#10b981" strokeWidth="1.6" />
              <text x="548" y="122" fill="#10b981" fontSize="11" fontWeight="800">N</text>
              <text x="550" y="152" fill="#64748b" fontSize="8" textAnchor="middle">Total</text>

              {/* Strong Entity: Customer */}
              <rect x="60" y="112" width="100" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="110" y="137" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Customer</text>

              {/* Relationship: BORROWS */}
              <polygon points="255,103 295,133 255,163 215,133" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="255" y="136.5" fill="#bae6fd" textAnchor="middle" fontSize="9" fontWeight="700">BORROWS</text>

              {/* Strong Entity: Loan */}
              <rect x="340" y="112" width="90" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="385" y="137" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Loan</text>

              {/* Identifying Relationship: HAS (Double Diamond) */}
              <polygon points="500,104 535,133 500,162 465,133" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
              <polygon points="500,110 528,133 500,156 472,133" fill="none" stroke="#10b981" strokeWidth="1.1" />
              <text x="500" y="136.5" fill="#a7f3d0" textAnchor="middle" fontSize="9" fontWeight="700">HAS</text>

              {/* Weak Entity: Payment (Double Rectangle) */}
              <rect x="565" y="112" width="100" height="42" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
              <rect x="570" y="117" width="90" height="32" rx="4" fill="none" stroke="#10b981" strokeWidth="1.1" />
              <text x="615" y="137" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Payment</text>

              {/* Customer Attributes */}
              {/* Key: Cust_ID */}
              <ellipse cx="52" cy="48" rx="40" ry="15" fill="#020617" stroke="#38bdf8" strokeWidth="1.6" />
              <text x="52" y="51" fill="#bae6fd" textAnchor="middle" fontSize="9.5" fontWeight="700" textDecoration="underline">Cust_ID</text>

              {/* Composite: Name -> First, Last */}
              <ellipse cx="156" cy="48" rx="34" ry="14" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
              <text x="156" y="51" fill="#f8fafc" textAnchor="middle" fontSize="9.5">Name</text>
              <ellipse cx="118" cy="14" rx="24" ry="10" fill="#020617" stroke="#64748b" strokeWidth="1.1" />
              <text x="118" y="17" fill="#cbd5e1" textAnchor="middle" fontSize="8">First</text>
              <ellipse cx="198" cy="14" rx="24" ry="10" fill="#020617" stroke="#64748b" strokeWidth="1.1" />
              <text x="198" y="17" fill="#cbd5e1" textAnchor="middle" fontSize="8">Last</text>

              {/* Multi-valued: Phones (Double Oval) */}
              <ellipse cx="55" cy="222" rx="44" ry="17" fill="#020617" stroke="#a855f7" strokeWidth="1.6" />
              <ellipse cx="55" cy="222" rx="39" ry="13" fill="none" stroke="#a855f7" strokeWidth="1" />
              <text x="55" y="225" fill="#f8fafc" textAnchor="middle" fontSize="9.5">Phones</text>
              <text x="55" y="252" fill="#64748b" textAnchor="middle" fontSize="8">Multi-valued</text>

              {/* Derived: Age (Dashed Oval) */}
              <ellipse cx="168" cy="222" rx="36" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.6" strokeDasharray="4,3" />
              <text x="168" y="225" fill="#f8fafc" textAnchor="middle" fontSize="9.5">Age</text>
              <text x="168" y="252" fill="#64748b" textAnchor="middle" fontSize="8">Derived</text>

              {/* Loan Attributes */}
              <ellipse cx="340" cy="48" rx="40" ry="15" fill="#020617" stroke="#38bdf8" strokeWidth="1.6" />
              <text x="340" y="51" fill="#bae6fd" textAnchor="middle" fontSize="9.5" fontWeight="700" textDecoration="underline">Loan_No</text>

              <ellipse cx="435" cy="48" rx="38" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
              <text x="435" y="51" fill="#f8fafc" textAnchor="middle" fontSize="9.5">Amount</text>

              {/* Payment Partial Key Attribute (Dashed underline) */}
              <ellipse cx="615" cy="48" rx="44" ry="15" fill="#020617" stroke="#10b981" strokeWidth="1.6" />
              <text x="615" y="50" fill="#a7f3d0" textAnchor="middle" fontSize="9.5" fontWeight="700">Pay_No</text>
              <line x1="594" y1="54" x2="636" y2="54" stroke="#a7f3d0" strokeWidth="1.2" strokeDasharray="3,2" />
              <text x="615" y="24" fill="#64748b" textAnchor="middle" fontSize="8">Partial Key</text>

              {/* Footer caption inside SVG */}
              <text x="470" y="225" fill="#94a3b8" textAnchor="middle" fontSize="9.5">
                1 Customer may borrow N Loans (Partial) • Every Loan needs a Customer (Total)
              </text>
              <text x="470" y="242" fill="#64748b" textAnchor="middle" fontSize="9">
                Payment is a Weak Entity — it cannot exist without its owner Loan (Double Rectangle + Double Diamond)
              </text>
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'specialization') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase">
            Specialization Example — Top-Down Approach
          </span>
          <span className="text-[10px] text-slate-400 font-semibold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            Superclass → Subclasses
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="275" viewBox="0 0 640 275" className="max-w-full font-sans shrink-0">
            <defs>
              <marker id="spec-arrow-down" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
              </marker>
            </defs>

            {/* Top-Down Direction Side Indicator */}
            <line x1="28" y1="52" x2="28" y2="215" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,3" markerEnd="url(#spec-arrow-down)" />
            <text x="16" y="138" fill="#38bdf8" fontSize="9" fontWeight="700" textAnchor="middle" transform="rotate(-90 16 138)">
              TOP-DOWN
            </text>

            {/* Superclass attribute lines */}
            <line x1="255" y1="44" x2="188" y2="44" stroke="#475569" strokeWidth="1.4" />
            <line x1="385" y1="44" x2="452" y2="44" stroke="#475569" strokeWidth="1.4" />

            {/* Superclass -> IS-A Triangle */}
            <line x1="320" y1="68" x2="320" y2="96" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#spec-arrow-down)" />

            {/* IS-A Triangle -> Subclasses */}
            <line x1="296" y1="138" x2="135" y2="176" stroke="#38bdf8" strokeWidth="1.8" />
            <line x1="320" y1="146" x2="320" y2="176" stroke="#38bdf8" strokeWidth="1.8" />
            <line x1="344" y1="138" x2="505" y2="176" stroke="#38bdf8" strokeWidth="1.8" />

            {/* Subclass unique attribute lines */}
            <line x1="135" y1="218" x2="135" y2="238" stroke="#475569" strokeWidth="1.4" />
            <line x1="320" y1="218" x2="320" y2="238" stroke="#475569" strokeWidth="1.4" />
            <line x1="505" y1="218" x2="505" y2="238" stroke="#475569" strokeWidth="1.4" />

            {/* Shared Attributes of Person */}
            <ellipse cx="145" cy="44" rx="44" ry="16" fill="#020617" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="145" y="47.5" fill="#bae6fd" textAnchor="middle" fontSize="9.5" fontWeight="700" textDecoration="underline">Person_ID</text>

            <ellipse cx="495" cy="44" rx="44" ry="16" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="495" y="47.5" fill="#f8fafc" textAnchor="middle" fontSize="9.5">Name</text>

            {/* Superclass: Person */}
            <text x="320" y="16" fill="#94a3b8" textAnchor="middle" fontSize="9" fontWeight="600">Superclass (General Entity)</text>
            <rect x="255" y="24" width="130" height="44" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
            <text x="320" y="50" fill="#f8fafc" textAnchor="middle" fontSize="12.5" fontWeight="700">Person</text>

            {/* IS-A Triangle (Inverted for Top-Down Specialization) */}
            <polygon points="282,102 358,102 320,148" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="320" y="122" fill="#bae6fd" textAnchor="middle" fontSize="10" fontWeight="800">IS-A</text>

            {/* Subclass 1: Customer */}
            <rect x="75" y="176" width="120" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="135" y="201" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Customer</text>
            <ellipse cx="135" cy="253" rx="48" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="135" y="256.5" fill="#e2e8f0" textAnchor="middle" fontSize="9.5">Credit_Limit</text>

            {/* Subclass 2: Student */}
            <rect x="260" y="176" width="120" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="320" y="201" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Student</text>
            <ellipse cx="320" cy="253" rx="42" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="320" y="256.5" fill="#e2e8f0" textAnchor="middle" fontSize="9.5">Grade</text>

            {/* Subclass 3: Employee */}
            <rect x="445" y="176" width="120" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="505" y="201" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Employee</text>
            <ellipse cx="505" cy="253" rx="42" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="505" y="256.5" fill="#e2e8f0" textAnchor="middle" fontSize="9.5">Salary</text>
          </svg>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 text-center">
          Starts with one general entity (<strong className="text-slate-200">Person</strong>) and splits downward into specialized subclasses with their own unique attributes.
        </p>
      </div>
    );
  }

  if (type === 'generalization') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase">
            Generalization Example — Bottom-Up Approach
          </span>
          <span className="text-[10px] text-slate-400 font-semibold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            Subclasses → Superclass
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="275" viewBox="0 0 640 275" className="max-w-full font-sans shrink-0">
            <defs>
              <marker id="gen-arrow-up" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Bottom-Up Direction Side Indicator */}
            <line x1="28" y1="215" x2="28" y2="52" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4,3" markerEnd="url(#gen-arrow-up)" />
            <text x="16" y="138" fill="#10b981" fontSize="9" fontWeight="700" textAnchor="middle" transform="rotate(-90 16 138)">
              BOTTOM-UP
            </text>

            {/* Common attribute lines for Vehicle */}
            <line x1="255" y1="44" x2="190" y2="44" stroke="#475569" strokeWidth="1.4" />
            <line x1="385" y1="44" x2="450" y2="44" stroke="#475569" strokeWidth="1.4" />

            {/* IS-A Triangle -> Superclass (upward arrow) */}
            <line x1="320" y1="100" x2="320" y2="74" stroke="#10b981" strokeWidth="2" markerEnd="url(#gen-arrow-up)" />

            {/* Subclasses -> IS-A Triangle */}
            <line x1="135" y1="176" x2="296" y2="140" stroke="#10b981" strokeWidth="1.8" />
            <line x1="320" y1="176" x2="320" y2="148" stroke="#10b981" strokeWidth="1.8" />
            <line x1="505" y1="176" x2="344" y2="140" stroke="#10b981" strokeWidth="1.8" />

            {/* Subclass unique attribute lines */}
            <line x1="135" y1="218" x2="135" y2="238" stroke="#475569" strokeWidth="1.4" />
            <line x1="320" y1="218" x2="320" y2="238" stroke="#475569" strokeWidth="1.4" />
            <line x1="505" y1="218" x2="505" y2="238" stroke="#475569" strokeWidth="1.4" />

            {/* Shared Attributes moved up to Vehicle */}
            <ellipse cx="145" cy="44" rx="45" ry="16" fill="#020617" stroke="#10b981" strokeWidth="1.6" />
            <text x="145" y="47.5" fill="#a7f3d0" textAnchor="middle" fontSize="9.5" fontWeight="700" textDecoration="underline">Vehicle_ID</text>

            <ellipse cx="495" cy="44" rx="44" ry="16" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="495" y="47.5" fill="#f8fafc" textAnchor="middle" fontSize="9.5">Brand</text>

            {/* Generalized Superclass: Vehicle */}
            <text x="320" y="16" fill="#94a3b8" textAnchor="middle" fontSize="9" fontWeight="600">Generalized Superclass (Shared Attributes)</text>
            <rect x="255" y="24" width="130" height="44" rx="7" fill="#0f172a" stroke="#10b981" strokeWidth="2.2" />
            <text x="320" y="50" fill="#f8fafc" textAnchor="middle" fontSize="12.5" fontWeight="700">Vehicle</text>

            {/* IS-A Triangle (Upward pointing for Bottom-Up Generalization) */}
            <polygon points="320,100 358,146 282,146" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <text x="320" y="134" fill="#a7f3d0" textAnchor="middle" fontSize="10" fontWeight="800">IS-A</text>

            {/* Lower-level Entity 1: Car */}
            <rect x="75" y="176" width="120" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="135" y="201" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Car</text>
            <ellipse cx="135" cy="253" rx="44" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="135" y="256.5" fill="#e2e8f0" textAnchor="middle" fontSize="9.5">Seats</text>

            {/* Lower-level Entity 2: Jeep */}
            <rect x="260" y="176" width="120" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="320" y="201" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Jeep</text>
            <ellipse cx="320" cy="253" rx="46" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="320" y="256.5" fill="#e2e8f0" textAnchor="middle" fontSize="9.5">Drive_4x4</text>

            {/* Lower-level Entity 3: Bus */}
            <rect x="445" y="176" width="120" height="42" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
            <text x="505" y="201" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Bus</text>
            <ellipse cx="505" cy="253" rx="46" ry="15" fill="#020617" stroke="#a855f7" strokeWidth="1.5" />
            <text x="505" y="256.5" fill="#e2e8f0" textAnchor="middle" fontSize="9.5">Route_No</text>
          </svg>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 text-center">
          Combines similar entities (<strong className="text-slate-200">Car</strong>, <strong className="text-slate-200">Jeep</strong>, <strong className="text-slate-200">Bus</strong>) upward into one shared superclass (<strong className="text-slate-200">Vehicle</strong>) to eliminate duplicate attributes.
        </p>
      </div>
    );
  }

  if (type === 'aggregation') {
    return (
      <div className="w-full border border-slate-800 bg-slate-950/50 rounded-xl p-4 my-5 shadow-lg flex flex-col items-center select-none font-sans">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="text-[10px] text-purple-400 font-bold tracking-wider uppercase">
            Aggregation Example — Relationship as a Higher-Level Entity
          </span>
          <span className="text-[10px] text-slate-400 font-semibold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            Abstracted Entity Box
          </span>
        </div>
        <div className="w-full overflow-x-auto flex justify-center">
          <svg width="640" height="275" viewBox="0 0 640 275" className="max-w-full font-sans shrink-0">
            {/* Outer Aggregation Box wrapping Employee — WORKS_ON — Project */}
            <rect
              x="70"
              y="18"
              width="500"
              height="112"
              rx="12"
              fill="#1e1b2e"
              fillOpacity="0.45"
              stroke="#a855f7"
              strokeWidth="2"
              strokeDasharray="7,4"
            />
            <text x="320" y="36" fill="#c084fc" textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="0.6">
              AGGREGATED ENTITY (TREATED AS ONE UNIT)
            </text>

            {/* Inner connections inside aggregated box */}
            <line x1="210" y1="84" x2="270" y2="84" stroke="#38bdf8" strokeWidth="2" />
            <line x1="370" y1="84" x2="430" y2="84" stroke="#38bdf8" strokeWidth="2" />

            {/* Employee Entity */}
            <rect x="100" y="62" width="110" height="44" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="155" y="88" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Employee</text>

            {/* WORKS_ON Relationship Diamond */}
            <polygon points="320,52 370,84 320,116 270,84" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="320" y="87.5" fill="#bae6fd" textAnchor="middle" fontSize="9.5" fontWeight="700">WORKS_ON</text>

            {/* Project Entity */}
            <rect x="430" y="62" width="110" height="44" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="485" y="88" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Project</text>

            {/* Connection from Aggregated Box -> REQUIRES -> Machine / Tool */}
            <line x1="320" y1="130" x2="320" y2="156" stroke="#a855f7" strokeWidth="2.2" />
            <line x1="320" y1="210" x2="320" y2="228" stroke="#10b981" strokeWidth="2" />

            {/* REQUIRES Relationship Diamond */}
            <polygon points="320,156 376,183 320,210 264,183" fill="#0f172a" stroke="#a855f7" strokeWidth="2" />
            <text x="320" y="186.5" fill="#e9d5ff" textAnchor="middle" fontSize="9.5" fontWeight="700">REQUIRES</text>

            {/* Machine / Tool Entity */}
            <rect x="255" y="228" width="130" height="40" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <text x="320" y="252" fill="#f8fafc" textAnchor="middle" fontSize="11.5" fontWeight="700">Machine / Tool</text>

            {/* Helpful side callout note */}
            <text x="415" y="178" fill="#c084fc" fontSize="9.5" fontWeight="700">Connects to the</text>
            <text x="415" y="191" fill="#94a3b8" fontSize="9">aggregated box, not</text>
            <text x="415" y="203" fill="#94a3b8" fontSize="9">directly to WORKS_ON</text>
          </svg>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 text-center">
          Wrapping <strong className="text-slate-200">Employee — WORKS_ON — Project</strong> inside an aggregated entity lets the whole assignment connect to <strong className="text-slate-200">Machine / Tool</strong> via <strong className="text-slate-200">REQUIRES</strong>.
        </p>
      </div>
    );
  }

  return null;
}
