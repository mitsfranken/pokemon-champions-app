const { useState } = React;
const { TypeBadge, Pill, Card, SectionLabel, TabBar, AppHeader } = window.UI;
const T = window.T;
const MOCK = window.MOCK;

function SlotCard({ slot, selected, onClick }) {
  if (!slot) return (
    <div onClick={onClick} style={{
      height:88, borderRadius:T.r3, border:`1.5px dashed ${T.border}`,
      display:'flex', alignItems:'center', justifyContent:'center',
      cursor:'pointer', color:T.muted, fontSize:12,
    }}>空き</div>
  );
  return (
    <Card selected={selected} style={{ padding:'10px 10px 8px', cursor:'pointer', position:'relative' }}
      onClick={onClick}>
      {slot.isMega && (
        <span style={{
          position:'absolute', top:6, right:6,
          background:'#E8732E', color:'#fff', fontSize:8, fontWeight:700,
          borderRadius:T.r1, padding:'1px 5px',
        }}>メガ</span>
      )}
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <img src={slot.img} width={40} height={40} style={{ objectFit:'contain', flexShrink:0 }} alt="" />
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:12, fontWeight:700, marginBottom:3 }}>{slot.name}</div>
          <div style={{ display:'flex', gap:3, flexWrap:'wrap' }}>
            {slot.types.map(t => <TypeBadge key={t} type={t} size="xs" />)}
          </div>
          <div style={{ fontSize:10, color:T.ink3, marginTop:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {slot.nature} / {slot.item || '持ち物なし'}
          </div>
        </div>
      </div>
    </Card>
  );
}

function EditPanel({ slot }) {
  const stats = [
    { key:'atk', label:'攻撃', value:211, ev:32, nat:1.1 },
    { key:'def', label:'防御', value:116, ev:0,  nat:1.0 },
    { key:'spa', label:'特攻', value:77,  ev:0,  nat:0.9 },
    { key:'spd', label:'特防', value:95,  ev:0,  nat:1.0 },
    { key:'spe', label:'素早', value:68,  ev:0,  nat:1.0 },
    { key:'hp',  label:'HP',   value:175, ev:0,  nat:1.0 },
  ];

  return (
    <Card style={{ margin:'0 0 8px' }}>
      {/* Pokemon header */}
      <div style={{ padding:'12px 12px 8px', borderBottom:`1px solid ${T.border}`, display:'flex', alignItems:'center', gap:10 }}>
        <img src={slot.img} width={52} height={52} style={{ objectFit:'contain' }} alt="" />
        <div>
          <div style={{ fontSize:16, fontWeight:900 }}>{slot.name}</div>
          <div style={{ display:'flex', gap:4, marginTop:4 }}>
            {slot.types.map(t => <TypeBadge key={t} type={t} size="sm" />)}
          </div>
        </div>
        <Pill tone="soft" size="sm" style={{ marginLeft:'auto' }}>メガシンカ</Pill>
      </div>

      <div style={{ padding:'10px 12px' }}>
        {/* Nature & Item row */}
        <div style={{ display:'flex', gap:8, marginBottom:12 }}>
          <div style={{ flex:1 }}>
            <SectionLabel>性格</SectionLabel>
            <div style={{
              padding:'6px 10px', border:`1px solid ${T.border}`, borderRadius:T.r2,
              fontSize:13, color:T.ink,
            }}>{slot.nature}</div>
          </div>
          <div style={{ flex:2 }}>
            <SectionLabel>持ち物</SectionLabel>
            <div style={{
              padding:'6px 10px', border:`1px solid ${T.border}`, borderRadius:T.r2,
              fontSize:13, color: slot.item ? T.ink : T.ink3,
            }}>{slot.item || '持ち物を検索...'}</div>
          </div>
        </div>

        {/* Stats */}
        <SectionLabel>実数値 / 能力P</SectionLabel>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px 16px' }}>
          {stats.map(s => (
            <div key={s.key} style={{ display:'flex', alignItems:'center', gap:6 }}>
              <div style={{ minWidth:28, fontSize:10, color:T.ink3 }}>{s.label}</div>
              <div style={{
                fontSize:16, fontWeight:700, fontFamily:T.fontMono, minWidth:30,
                color: s.nat===1.1 ? T.bad : s.nat===0.9 ? '#5A8FE0' : T.ink,
              }}>{s.value}</div>
              <div style={{
                display:'flex', alignItems:'center', gap:2,
                border:`1px solid ${T.border}`, borderRadius:T.r2, padding:'2px 6px', flex:1,
              }}>
                <span style={{ fontSize:11, color:T.ink3, fontFamily:T.fontMono }}>{s.ev}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function ScreenParty() {
  const [sel, setSel] = useState(0);
  const party = MOCK.party;
  const slot = party[sel];

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      <AppHeader title="パーティ登録" subtitle="タップして編集" />
      <div style={{ flex:1, overflowY:'auto', padding:'12px 12px 70px' }}>
        {/* Slot grid */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:14 }}>
          {party.map((s, i) => <SlotCard key={i} slot={s} selected={sel===i} onClick={() => setSel(i)} />)}
        </div>
        {/* Edit panel */}
        {slot && <EditPanel slot={slot} />}
      </div>
      <TabBar active="party" onChange={()=>{}} />
    </div>
  );
}

window.ScreenParty = ScreenParty;
