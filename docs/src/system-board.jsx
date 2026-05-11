const { TypeBadge, Pill, NatureChip, StatBar, Card, SectionLabel, DamageBar, HitChip, EffLabel } = window.UI;
const T = window.T;

function Swatch({ label, bg, text }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:4, alignItems:'center' }}>
      <div style={{
        width:48, height:48, borderRadius:T.r2, background:bg,
        border:`1px solid rgba(0,0,0,0.08)`,
      }} />
      <div style={{ fontSize:9, color:'rgba(0,0,0,0.5)', textAlign:'center', maxWidth:56 }}>{label}</div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom:28 }}>
      <div style={{
        fontSize:11, fontWeight:700, letterSpacing:'0.12em',
        color:'rgba(0,0,0,0.4)', textTransform:'uppercase', marginBottom:12,
      }}>{title}</div>
      {children}
    </div>
  );
}

function SystemBoard() {
  return (
    <div style={{
      width:340, padding:'20px 16px', background:'#f8f7f5',
      fontFamily:T.fontJp, overflowY:'auto', height:'100%',
    }}>
      <div style={{ fontSize:18, fontWeight:900, marginBottom:4 }}>Design System</div>
      <div style={{ fontSize:11, color:'rgba(0,0,0,0.4)', marginBottom:24 }}>ポケモンチャンピオンズ分析アプリ</div>

      <Section title="Colors — Brand">
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          <Swatch label="primary" bg={T.primary} />
          <Swatch label="primarySoft" bg={T.primarySoft} />
          <Swatch label="good" bg={T.good} />
          <Swatch label="goodSoft" bg={T.goodSoft} />
          <Swatch label="bad" bg={T.bad} />
          <Swatch label="badSoft" bg={T.badSoft} />
        </div>
      </Section>

      <Section title="Colors — Surface">
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          <Swatch label="surface" bg={T.surface} />
          <Swatch label="bgSub" bg={T.bgSub} />
          <Swatch label="bg" bg={T.bg} />
          <Swatch label="border" bg={T.border} />
          <Swatch label="ink" bg={T.ink} />
          <Swatch label="ink2" bg={T.ink2} />
          <Swatch label="ink3" bg={T.ink3} />
          <Swatch label="muted" bg={T.muted} />
        </div>
      </Section>

      <Section title="Typography">
        <Card style={{ padding:'12px 14px' }}>
          <div style={{ fontSize:24, fontWeight:900, marginBottom:4 }}>見出し / H1</div>
          <div style={{ fontSize:18, fontWeight:700, marginBottom:4, color:T.ink2 }}>サブタイトル H2</div>
          <div style={{ fontSize:13, marginBottom:4 }}>本文テキスト — Noto Sans JP Regular</div>
          <div style={{ fontSize:11, color:T.ink3, marginBottom:8 }}>キャプション / ラベル</div>
          <div style={{ fontFamily:T.fontMono, fontSize:32, fontWeight:700, color:T.bad }}>86.3%</div>
          <div style={{ fontFamily:T.fontMono, fontSize:13, color:T.ink3 }}>JetBrains Mono 500</div>
        </Card>
      </Section>

      <Section title="Type Badges">
        <Card style={{ padding:'10px 12px' }}>
          <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:8 }}>
            {['fire','water','grass','electric','ice','fighting','poison','ground'].map(t =>
              <TypeBadge key={t} type={t} size="sm" />
            )}
          </div>
          <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
            {['flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy','normal'].map(t =>
              <TypeBadge key={t} type={t} size="sm" />
            )}
          </div>
        </Card>
      </Section>

      <Section title="Pill Buttons">
        <Card style={{ padding:'10px 12px' }}>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
            <Pill tone="primary" size="sm">primary</Pill>
            <Pill tone="good" size="sm">good</Pill>
            <Pill tone="bad" size="sm">bad</Pill>
            <Pill tone="soft" size="sm">soft</Pill>
            <Pill tone="neutral" size="sm">neutral</Pill>
            <Pill tone="outline" size="sm">outline</Pill>
          </div>
          <div style={{ display:'flex', gap:6 }}>
            <Pill tone="primary" size="md">中ボタン</Pill>
            <Pill tone="outline" size="md">中ボタン</Pill>
          </div>
        </Card>
      </Section>

      <Section title="Nature Chips">
        <Card style={{ padding:'10px 12px' }}>
          <div style={{ display:'flex', gap:12, alignItems:'center' }}>
            <div style={{ display:'flex', gap:4, alignItems:'center' }}>
              <NatureChip v={1.1} />
              <span style={{ fontSize:11, color:T.ink2 }}>上昇補正</span>
            </div>
            <div style={{ display:'flex', gap:4, alignItems:'center' }}>
              <NatureChip v={1.0} />
              <span style={{ fontSize:11, color:T.ink2 }}>補正なし</span>
            </div>
            <div style={{ display:'flex', gap:4, alignItems:'center' }}>
              <NatureChip v={0.9} />
              <span style={{ fontSize:11, color:T.ink2 }}>下降補正</span>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Damage Components">
        <Card style={{ padding:'10px 12px' }}>
          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:11, color:T.ink3, marginBottom:4 }}>DamageBar</div>
            <DamageBar minPct={68} maxPct={82} color={T.primary} />
            <div style={{ marginTop:6 }}>
              <DamageBar minPct={92} maxPct={110} color={T.bad} />
            </div>
          </div>
          <div style={{ display:'flex', gap:8, marginBottom:10 }}>
            <HitChip hits={2} isOneshot={false} />
            <HitChip hits={1} isOneshot={true} />
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <EffLabel effectiveness={2} />
            <EffLabel effectiveness={0.5} />
            <EffLabel effectiveness={1} />
            <EffLabel effectiveness={0} />
          </div>
        </Card>
      </Section>

      <Section title="Stat Bar">
        <Card style={{ padding:'10px 12px' }}>
          {[['攻撃', 150], ['特攻', 95], ['素早', 120], ['防御', 65]].map(([l, v]) => (
            <div key={l} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
              <div style={{ minWidth:28, fontSize:10, color:T.ink3 }}>{l}</div>
              <div style={{ fontFamily:T.fontMono, fontSize:13, fontWeight:700, minWidth:32 }}>{v}</div>
              <div style={{ flex:1 }}><StatBar value={v} /></div>
            </div>
          ))}
        </Card>
      </Section>

      <Section title="Shadows & Radius">
        <div style={{ display:'flex', gap:10 }}>
          {[
            { label:'r1 / shadow1', r:T.r1, sh:T.shadow1 },
            { label:'r2 / shadow1', r:T.r2, sh:T.shadow1 },
            { label:'r3 / shadow2', r:T.r3, sh:T.shadow2 },
          ].map(({ label, r, sh }) => (
            <div key={label} style={{
              flex:1, height:56, background:T.surface,
              borderRadius:r, boxShadow:sh,
              border:`1px solid ${T.border}`,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <span style={{ fontSize:9, color:T.ink3, textAlign:'center' }}>{label}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

window.SystemBoard = SystemBoard;
