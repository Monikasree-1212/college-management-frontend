import { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const ACCENTS = {
  gold:   { border:'rgba(201,162,39,0.32)', bg:'rgba(201,162,39,0.11)', text:'#ffd54f', glow:'rgba(201,162,39,0.22)' },
  blue:   { border:'rgba(99,102,241,0.35)', bg:'rgba(99,102,241,0.11)', text:'#a5b4fc', glow:'rgba(99,102,241,0.22)' },
  green:  { border:'rgba(16,185,129,0.35)', bg:'rgba(16,185,129,0.11)', text:'#6ee7b7', glow:'rgba(16,185,129,0.22)' },
  purple: { border:'rgba(168,85,247,0.35)', bg:'rgba(168,85,247,0.11)', text:'#d8b4fe', glow:'rgba(168,85,247,0.22)' },
  red:    { border:'rgba(239,68,68,0.35)',  bg:'rgba(239,68,68,0.11)',  text:'#fca5a5', glow:'rgba(239,68,68,0.22)'  },
  orange: { border:'rgba(249,115,22,0.35)', bg:'rgba(249,115,22,0.11)', text:'#fdba74', glow:'rgba(249,115,22,0.22)' },
};

export default function StatCard({ title, value, icon: Icon, color = 'gold', subtitle, trend }) {
  const a = ACCENTS[color] || ACCENTS.gold;
  const [hovered, setHovered] = useState(false);
  const trendUp = trend && !trend.startsWith('-');

  return (
    <div
      className="card relative overflow-hidden cursor-default select-none"
      style={{
        boxShadow: hovered
          ? `0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px ${a.border}, inset 0 1px 0 rgba(255,255,255,0.08)`
          : '0 4px 16px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.06)',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'all 0.3s cubic-bezier(.16,1,.3,1)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Hover accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl transition-opacity duration-300"
        style={{
          background: `linear-gradient(90deg, transparent, ${a.text}, transparent)`,
          opacity: hovered ? 1 : 0,
        }}
      />

      {/* Glow blob */}
      {hovered && (
        <div
          className="absolute -top-6 -right-6 w-24 h-24 rounded-full pointer-events-none"
          style={{ background: a.glow, filter: 'blur(20px)', opacity: 0.6 }}
        />
      )}

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {title}
          </p>
          <p className="text-3xl font-bold text-white mb-1 leading-none">{value}</p>

          {subtitle && <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.32)' }}>{subtitle}</p>}

          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trendUp
                ? <TrendingUp size={11} style={{ color: '#6ee7b7' }} />
                : <TrendingDown size={11} style={{ color: '#fca5a5' }} />
              }
              <span className="text-xs font-semibold" style={{ color: trendUp ? '#6ee7b7' : '#fca5a5' }}>{trend}</span>
            </div>
          )}
        </div>

        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ml-3 transition-all duration-300"
          style={{
            background: a.bg,
            border: `1px solid ${a.border}`,
            boxShadow: hovered ? `0 4px 16px ${a.glow}` : 'none',
            transform: hovered ? 'scale(1.1) rotate(3deg)' : 'scale(1) rotate(0)',
          }}
        >
          <Icon size={21} style={{ color: a.text }} />
        </div>
      </div>
    </div>
  );
}
