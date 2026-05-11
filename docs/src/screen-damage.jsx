const { useState } = React;
const { TypeBadge, Pill, Card, SectionLabel, DamageBar, HitChip, EffLabel, TabBar, AppHeader } = window.UI;
const T = window.T;
const MOCK = window.MOCK;

function NatureToggle({ value }) {
  const opts = [
    { v:0.9, label:'▼', activeColor:'#5A8FE0' },
    { v:1.0, label:'−', activeColor:T.ink3 },
    { v:1.1, label:'▲', activeColor:T.bad },
  ];
  return (
    <div style={{ display:'flex', gap:2 }}>
      {opts.map(o => (
        <button key={o.v} style={{
          width:26, height:26, border:`1px solid ${T.border}`, borderRadius:T.r1,
          cursor:'pointer', fontSize:12, fontWeight:700,
          background: value===o.v ? (o.v===1.1?T.badSoft: o.v===0.9?'#EAF0FF':T.bgSub) : T.surface,
          color: value===o.v ? o.activeColor : T.muted,
        }}>{o.label}</button>
      ))}
    </div>
  );
}

function EVRow({ label, stat, ev, nat }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:6 }}>
      <div style={{ fontSize:10, color:T.ink3, minWidth:28 }}>{label}</div>
      <div style={{
        fontSize:17, fontWeight:700, fontFamily:T.fontMono, minWidth:32, textAlign:'right',
        color: nat===1.1 ? T.bad : nat===0.9 ? '#5A8FE0' : T.ink,
      }}>{stat}</div>
      <div style={{ flex:1 }} />
      <div style={{
        display:'flex', alignItems:'center', height:28, gap:4,
        border:`1px solid ${T.border}`, borderRadius:T.r2, padding:'0 6px',
      }}>
        <span style={{ fontSize:10, color:T.ink3 }}>能力P</span>
        <span style={{ fontSize:13, fontFamily:T.fontMono, color:T.ink }}>{ev}</span>
      </div>
      {label!=='HP' && <NatureToggle value={nat} />}
    </div>
  );
}

function PokeSideCard({ role, roleColor, poke, stats }) {
  return (
    <Card style={{ padding:'10px 12px' }}>
      <div style={{
        height:3, borderRadius:T.rPill, background:roleColor,
        margin:'-10px -12px 8px', borderRadius:`${T.r3}px ${T.r3}px 0 0`,
      }} />
      <div style={{ fontSize:10, fontWeight:700, color:roleColor, letterSpacing:'0.1em', marginBottom:8 }}>{role}</div>

      {/* Pokemon row */}
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10, padding:'6px 8px', background:T.bgSub, borderRadius:T.r2 }}>
        <img src={poke.img} width={36} height={36} style={{ objectFit:'contain' }} alt="" />
        <div>
          <div style={{ fontSize:13, fontWeight:700 }}>{poke.name}</div>
          <div style={{ display:'flex', gap:3, marginTop:2 }}>
            {poke.types.map(t => <TypeBadge key={t} type={t} size="xs" />)}
          </div>
        </div>
      </div>

      {/* Ability/Item row */}
      <div style={{ display:'flex', gap:6, marginBottom:10 }}>
        <div style={{
          flex:1, padding:'4px 8px', background:T.bgSub, borderRadius:T.r1,
          fontSize:11, color:T.ink2,
        }}>
          <span style={{ fontSize:9, color:T.ink3, display:'block' }}>特性</span>
          {poke.ability || 'てつのこぶし'}
        </div>
        <div style={{
          flex:1, padding:'4px 8px', background:T.bgSub, borderRadius:T.r1,
          fontSize:11, color:poke.item ? T.ink2 : T.ink3,
        }}>
          <span style={{ fontSize:9, color:T.ink3, display:'block' }}>持ち物</span>
          {poke.item || 'なし'}
        </div>
      </div>

      {/* Stats */}
      {stats.map(s => <EVRow key={s.key} label={s.label} stat={s.stat} ev={s.ev} nat={s.nat} />)}

      {/* Rank */}
      <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:4 }}>
        <span style={{ fontSize:10, color:T.ink3 }}>ランク</span>
        <span style={{ fontSize:13, fontWeight:700, fontFamily:T.fontMono, color:T.ink }}>0</span>
      </div>
    </Card>
  );
}

function DamageReadout({ result, move }) {
  const barColor = result.isOneshot ? T.bad : '#5A8FE0';
  return (
    <Card style={{ padding:'16px 16px 14px', position:'relative', overflow:'hidden' }}>
      {/* top accent */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, height:4,
        background:`linear-gradient(90deg,${T.bad},${T.primary})`,
      }} />

      {/* effectiveness + move */}
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
        <EffLabel effectiveness={result.effectiveness} />
        <span style={{ fontSize:12, color:T.ink3 }}>{move.name}（物理）</span>
        <TypeBadge type={move.type} size="xs" />
        <HitChip hits={result.hits} isOneshot={result.isOneshot} style={{ marginLeft:'auto' }} />
      </div>

      {/* Main numbers */}
      <div style={{ marginBottom:6 }}>
        <span style={{
          fontSize:44, fontWeight:700, fontFamily:T.fontMono,
          color: result.isOneshot ? T.bad : T.ink, letterSpacing:'-0.02em',
        }}>
          {result.min}<span style={{ fontSize:24, fontWeight:400, color:T.ink3, margin:'0 6px' }}>〜</span>{result.max}
        </span>
        <span style={{ fontSize:13, color:T.ink3, marginLeft:4 }}>ダメージ</span>
      </div>

      {/* % */}
      <div style={{ fontSize:16, fontWeight:700, fontFamily:T.fontMono, color:T.ink2, marginBottom:12 }}>
        {result.minPct.toFixed(1)}%
        <span style={{ fontWeight:400, color:T.ink3 }}> 〜 </span>
        {result.maxPct.toFixed(1)}%
        <span style={{ fontSize:11, fontWeight:400, color:T.ink3, fontFamily:T.fontJp, marginLeft:6 }}>
          (HP: {result.hp})
        </span>
      </div>

      {/* Bar */}
      <DamageBar minPct={result.minPct} maxPct={result.maxPct} color={barColor} />
    </Card>
  );
}

function ScreenDamage() {
  const d = MOCK.damage;
  const atkStats = [
    { key:'atk', label:'攻撃', stat:211, ev:32, nat:1.1 },
  ];
  const defStats = [
    { key:'hp',  label:'HP',   stat:197, ev:2,  nat:1.0 },
    { key:'def', label:'防御', stat:150, ev:0,  nat:1.0 },
  ];
  const result = { ...d.result, hp:197 };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      <AppHeader title="ダメージ計算" />
      <div style={{ flex:1, overflowY:'auto', padding:'12px 12px 70px', display:'flex', flexDirection:'column', gap:8 }}>
        <PokeSideCard
          role="⚔ 攻撃側" roleColor={T.primary}
          poke={{ ...d.atk, img: MOCK.party[0].img }}
          stats={atkStats}
        />
        <PokeSideCard
          role="🛡 受け側" roleColor={T.ink2}
          poke={{ ...d.def, img: MOCK.party[1].img, ability:'じきゅうりょく' }}
          stats={defStats}
        />

        {/* Move select */}
        <Card style={{ padding:'10px 12px' }}>
          <SectionLabel>わざ</SectionLabel>
          <div style={{
            display:'flex', alignItems:'center', gap:8, padding:'8px 10px',
            border:`1px solid ${T.primary}`, borderRadius:T.r2,
            background:T.primarySoft,
          }}>
            <TypeBadge type={d.move.type} size="sm" />
            <span style={{ fontSize:13, fontWeight:700, flex:1 }}>{d.move.name}</span>
            <span style={{ fontSize:11, color:T.ink3, fontFamily:T.fontMono }}>
              威力{d.move.power}
            </span>
          </div>
        </Card>

        {/* Damage result */}
        <DamageReadout result={result} move={d.move} />
      </div>
      <TabBar active="damage" onChange={()=>{}} />
    </div>
  );
}

window.ScreenDamage = ScreenDamage;
