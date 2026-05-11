const { useState } = React;
const T = window.T;

// ---- TypeBadge ----
function TypeBadge({ type, size = 'sm' }) {
  const col = T.types[type] || { bg:'#999', text:'#fff' };
  const sizes = { xs:{h:18,fs:10,px:6}, sm:{h:22,fs:11,px:8}, md:{h:26,fs:13,px:10} };
  const s = sizes[size] || sizes.sm;
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', justifyContent:'center',
      height:s.h, padding:`0 ${s.px}px`, fontSize:s.fs, fontWeight:700,
      fontFamily:T.fontJp, letterSpacing:'0.04em', lineHeight:1,
      borderRadius:T.rPill, background:col.bg, color:col.text,
      whiteSpace:'nowrap',
    }}>
      {T.typeJp[type] || type}
    </span>
  );
}

// ---- Pill button ----
function Pill({ children, tone='neutral', size='md', onClick, style:sx={} }) {
  const tones = {
    primary: { bg:T.primary,    color:'#fff',    border:'none' },
    good:    { bg:T.good,       color:'#fff',    border:'none' },
    bad:     { bg:T.bad,        color:'#fff',    border:'none' },
    soft:    { bg:T.primarySoft,color:T.primary, border:'none' },
    neutral: { bg:T.bgSub,      color:T.ink2,    border:`1px solid ${T.border}` },
    outline: { bg:'transparent', color:T.primary, border:`1.5px solid ${T.primary}` },
  };
  const c = tones[tone] || tones.neutral;
  const h = size==='lg'?44:size==='sm'?28:36;
  const fs = size==='lg'?14:size==='sm'?11:13;
  return (
    <button onClick={onClick} style={{
      display:'inline-flex', alignItems:'center', justifyContent:'center',
      height:h, padding:`0 ${h*0.45}px`, fontSize:fs, fontWeight:600,
      fontFamily:T.fontJp, borderRadius:T.rPill, cursor:'pointer',
      whiteSpace:'nowrap', minWidth:h*1.2,
      ...c, ...sx,
    }}>
      {children}
    </button>
  );
}

// ---- NatureChip ----
function NatureChip({ v }) {
  if (v===1.1) return <span style={{color:T.bad,fontWeight:700,fontSize:11}}>▲</span>;
  if (v===0.9) return <span style={{color:'#5A8FE0',fontWeight:700,fontSize:11}}>▼</span>;
  return <span style={{color:T.ink3,fontSize:11}}>−</span>;
}

// ---- StatBar ----
function StatBar({ value, max=180 }) {
  const pct = Math.min(100, value/max*100);
  const color = pct > 80 ? T.bad : pct > 55 ? T.primary : T.good;
  return (
    <div style={{ height:4, background:T.bgSub, borderRadius:T.rPill, overflow:'hidden' }}>
      <div style={{ height:'100%', width:`${pct}%`, background:color, borderRadius:T.rPill }} />
    </div>
  );
}

// ---- Card ----
function Card({ children, selected, style:sx={} }) {
  return (
    <div style={{
      background:T.surface, borderRadius:T.r3,
      border: selected ? `1.5px solid ${T.primary}` : `1px solid ${T.border}`,
      boxShadow: selected ? T.shadow2 : T.shadow1,
      ...sx,
    }}>
      {children}
    </div>
  );
}

// ---- Section label ----
function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize:10, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase',
      color:T.ink3, marginBottom:6,
    }}>
      {children}
    </div>
  );
}

// ---- DamageBar ----
function DamageBar({ minPct, maxPct, color }) {
  return (
    <div style={{ position:'relative', height:10, background:T.bgSub, borderRadius:T.rPill, overflow:'hidden' }}>
      <div style={{
        position:'absolute', left:0, height:'100%', borderRadius:T.rPill,
        width:`${Math.min(100,maxPct)}%`, background:color, opacity:0.3,
      }} />
      <div style={{
        position:'absolute', left:0, height:'100%', borderRadius:T.rPill,
        width:`${Math.min(100,minPct)}%`, background:color,
      }} />
    </div>
  );
}

// ---- HitChip ----
function HitChip({ hits, isOneshot }) {
  const bg = isOneshot ? T.badSoft : T.goodSoft;
  const col = isOneshot ? T.bad : T.good;
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', height:24, padding:'0 10px',
      background:bg, color:col, borderRadius:T.rPill,
      fontSize:12, fontWeight:700, fontFamily:T.fontJp,
    }}>
      {isOneshot ? '乱数1発' : `確定${hits}発`}
    </span>
  );
}

// ---- EffLabel ----
function EffLabel({ effectiveness }) {
  if (effectiveness===0)   return <span style={{color:T.ink3,fontWeight:700,fontSize:13}}>無効</span>;
  if (effectiveness<=0.5)  return <span style={{color:'#5A8FE0',fontWeight:700,fontSize:13}}>今一つ</span>;
  if (effectiveness===2)   return <span style={{color:T.bad,fontWeight:700,fontSize:13}}>抜群！</span>;
  if (effectiveness>=4)    return <span style={{color:T.bad,fontWeight:700,fontSize:13}}>超抜群！</span>;
  return <span style={{color:T.ink3,fontWeight:700,fontSize:13}}>等倍</span>;
}

// ---- TabBar ----
function TabBar({ active, onChange }) {
  const tabs = [
    { id:'party',  icon:'👥', label:'パーティ' },
    { id:'damage', icon:'⚔️', label:'ダメ計' },
    { id:'meta',   icon:'📊', label:'メタ分析' },
  ];
  return (
    <div style={{
      position:'absolute', bottom:0, left:0, right:0, height:56,
      display:'flex', alignItems:'center',
      background:'rgba(255,255,255,0.88)',
      borderTop:`1px solid ${T.border}`,
      backdropFilter:'blur(20px) saturate(160%)',
      WebkitBackdropFilter:'blur(20px) saturate(160%)',
    }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
          gap:2, height:'100%', border:'none', background:'none', cursor:'pointer',
          color: active===t.id ? T.primary : T.ink3,
          fontSize:10, fontWeight: active===t.id ? 700 : 500,
          fontFamily:T.fontJp,
        }}>
          <span style={{fontSize:18,lineHeight:1}}>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ---- AppHeader ----
function AppHeader({ title, subtitle, action }) {
  return (
    <div style={{
      padding:'16px 14px 12px',
      display:'flex', alignItems:'flex-end', justifyContent:'space-between',
      borderBottom:`1px solid ${T.border}`,
      background:T.surface,
    }}>
      <div>
        <div style={{ fontSize:18, fontWeight:900, color:T.ink, lineHeight:1.2 }}>{title}</div>
        {subtitle && <div style={{ fontSize:11, color:T.ink3, marginTop:3 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

window.UI = { TypeBadge, Pill, NatureChip, StatBar, Card, SectionLabel, DamageBar, HitChip, EffLabel, TabBar, AppHeader };
