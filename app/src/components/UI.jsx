import { Users, FileText, BarChart2 } from 'lucide-react';
import { T } from '../tokens';
import { TYPE_COLORS, TYPE_JP } from '../constants/types';

export function Card({ children, selected, style: sx = {}, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: T.surface,
      borderRadius: T.r3,
      border: selected ? `1.5px solid ${T.primary}` : `1px solid ${T.border}`,
      boxShadow: selected ? T.shadow2 : T.shadow1,
      ...sx,
    }}>{children}</div>
  );
}

export function SectionLabel({ children, style: sx = {} }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, letterSpacing: '0.12em',
      textTransform: 'uppercase', color: T.ink3, marginBottom: 6, ...sx,
    }}>{children}</div>
  );
}

export function TypeBadge({ type, size = 'sm' }) {
  const c = TYPE_COLORS[type] || { bg: '#999', text: '#fff' };
  const sizes = { xs: { h: 18, fs: 10, px: 6 }, sm: { h: 22, fs: 11, px: 8 } };
  const s = sizes[size] || sizes.sm;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      height: s.h, padding: `0 ${s.px}px`, fontSize: s.fs, fontWeight: 700,
      borderRadius: T.rPill, background: c.bg, color: c.text,
      whiteSpace: 'nowrap', lineHeight: 1, letterSpacing: '0.03em',
    }}>{TYPE_JP[type] || type}</span>
  );
}

export function AppHeader({ title, subtitle, action }) {
  return (
    <div style={{
      padding: '14px 16px 12px',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
      borderBottom: `1px solid ${T.border}`,
      background: T.surface,
      flexShrink: 0,
      position: 'sticky', top: 0, zIndex: 10,
    }}>
      <div>
        <div style={{ fontSize: 18, fontWeight: 900, color: T.ink, lineHeight: 1.2 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: T.ink3, marginTop: 3 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

export function TabBar({ active, onChange }) {
  const tabs = [
    { id: 'party',  label: 'パーティ', Icon: Users },
    { id: 'damage', label: 'ダメ計',   Icon: FileText },
    { id: 'meta',   label: 'メタ分析', Icon: BarChart2 },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0, height: 58,
      display: 'flex', alignItems: 'stretch',
      background: 'rgba(255,255,255,0.9)',
      borderTop: `1px solid ${T.border}`,
      backdropFilter: 'blur(20px) saturate(160%)',
      WebkitBackdropFilter: 'blur(20px) saturate(160%)',
      zIndex: 50,
    }}>
      {tabs.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button key={id} onClick={() => onChange(id)} style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 3,
            border: 'none', background: 'none', cursor: 'pointer',
            color: isActive ? T.primary : T.ink3,
            fontSize: 10, fontWeight: isActive ? 700 : 400,
            fontFamily: T.fontJp,
          }}>
            <Icon size={22} strokeWidth={isActive ? 2.2 : 1.75} />
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function DamageBar({ minPct, maxPct, color }) {
  return (
    <div style={{ position: 'relative', height: 10, background: T.bgSub, borderRadius: T.rPill, overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', left: 0, height: '100%', borderRadius: T.rPill,
        width: `${Math.min(100, maxPct)}%`, background: color, opacity: 0.3,
      }} />
      <div style={{
        position: 'absolute', left: 0, height: '100%', borderRadius: T.rPill,
        width: `${Math.min(100, minPct)}%`, background: color,
      }} />
    </div>
  );
}

export function HitChip({ text, isOneshot }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 10px',
      background: isOneshot ? T.badSoft : T.goodSoft,
      color: isOneshot ? T.bad : T.good,
      borderRadius: T.rPill, fontSize: 12, fontWeight: 700,
    }}>{text}</span>
  );
}
