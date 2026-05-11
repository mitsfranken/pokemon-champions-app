const { TypeBadge, Pill, Card, SectionLabel, TabBar, AppHeader } = window.UI;
const T = window.T;
const MOCK = window.MOCK;

// 5段階相性スコア
const MATCH = [
  { score: 2, bg: T.good,      color:'#fff',   symbol:'◎', label:'大有利' },
  { score: 1, bg:'oklch(0.85 0.07 152)', color:T.good, symbol:'○', label:'有利' },
  { score: 0, bg: T.bgSub,     color:T.ink3,   symbol:'−', label:'互角' },
  { score:-1, bg:'oklch(0.88 0.07 28)', color:T.bad,  symbol:'△', label:'不利' },
  { score:-2, bg: T.bad,       color:'#fff',   symbol:'×', label:'大不利' },
];

function getMatch(score) {
  return MATCH.find(m => m.score === Math.max(-2, Math.min(2, score))) || MATCH[2];
}

const MATRIX = [
  // [party slot index, meta index] -> score
  // rough mock data
  [2, 0,-1, 1, 0, 0],
  [1, 0, 2,-1, 0, 1],
  [-1,0, 2, 0, 1, 0],
  [1, 0, 0,-2, 0, 1],
  [0, 1, 0, 2,-1, 0],
];

function MatchCell({ score }) {
  const m = getMatch(score);
  return (
    <div style={{
      width:34, height:34, borderRadius:T.r1,
      background:m.bg, color:m.color,
      display:'flex', alignItems:'center', justifyContent:'center',
      fontSize:14, fontWeight:700, flexShrink:0,
    }}>
      {m.symbol}
    </div>
  );
}

function ScoreBadge({ score }) {
  const abs = Math.abs(score);
  const color = score > 0 ? T.good : score < 0 ? T.bad : T.ink3;
  return (
    <span style={{ fontSize:13, fontWeight:700, fontFamily:T.fontMono, color }}>
      {score > 0 ? `+${score}` : score}
    </span>
  );
}

function ScreenMeta() {
  const party = MOCK.party.filter(Boolean);
  const meta = MOCK.metaTop;
  const totalScore = 7;

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      <AppHeader title="メタ分析" subtitle="環境上位ポケモンとの相性" />
      <div style={{ flex:1, overflowY:'auto', padding:'12px 12px 70px' }}>

        {/* Summary card */}
        <Card style={{ padding:'12px 14px', marginBottom:10 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
            <div>
              <div style={{ fontSize:10, color:T.ink3, letterSpacing:'0.1em' }}>総合スコア</div>
              <div style={{ fontSize:32, fontWeight:900, fontFamily:T.fontMono, color: totalScore>0?T.good:T.bad, lineHeight:1.1 }}>
                {totalScore > 0 ? `+${totalScore}` : totalScore}
                <span style={{ fontSize:13, fontWeight:400, color:T.ink3, fontFamily:T.fontJp }}> / {party.length * meta.length * 2}</span>
              </div>
            </div>
            <div style={{ flex:1 }} />
            <div style={{ display:'flex', gap:6 }}>
              {[['◎', T.good, '有利'], ['−', T.ink3, '互角'], ['×', T.bad, '不利']].map(([s,c,l]) => (
                <div key={l} style={{ textAlign:'center' }}>
                  <div style={{ fontSize:16, fontWeight:700, color:c }}>{s}</div>
                  <div style={{ fontSize:9, color:T.ink3 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {MATCH.map(m => (
              <span key={m.score} style={{
                display:'inline-flex', alignItems:'center', gap:4,
                fontSize:10, color:T.ink3,
              }}>
                <span style={{
                  display:'inline-flex', alignItems:'center', justifyContent:'center',
                  width:18, height:18, borderRadius:T.r1, background:m.bg, color:m.color,
                  fontSize:10, fontWeight:700,
                }}>{m.symbol}</span>
                {m.label}
              </span>
            ))}
          </div>
        </Card>

        {/* Matrix */}
        <Card style={{ padding:'10px 12px', marginBottom:10 }}>
          <SectionLabel>相性マトリクス（自パーティ × 環境上位）</SectionLabel>
          <div style={{ overflowX:'auto' }}>
            <table style={{ borderCollapse:'separate', borderSpacing:4, minWidth:'100%' }}>
              <thead>
                <tr>
                  <td style={{ width:36 }} />
                  {meta.map((m, i) => (
                    <th key={i} style={{ width:34, padding:0 }}>
                      <img src={m.img} width={28} height={28} style={{ objectFit:'contain', display:'block', margin:'0 auto' }} alt="" />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {party.map((p, pi) => (
                  <tr key={pi}>
                    <td style={{ padding:'2px 4px 2px 0' }}>
                      <img src={p.img} width={28} height={28} style={{ objectFit:'contain' }} alt="" />
                    </td>
                    {meta.map((_, mi) => (
                      <td key={mi} style={{ padding:2 }}>
                        <MatchCell score={MATRIX[pi]?.[mi] ?? 0} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Ranking */}
        <Card style={{ padding:'10px 12px', marginBottom:10 }}>
          <SectionLabel>環境ポケモン別スコア</SectionLabel>
          {meta.map((m, i) => {
            const score = MATRIX.reduce((s, row) => s + (row[i] ?? 0), 0);
            return (
              <div key={i} style={{
                display:'flex', alignItems:'center', gap:8,
                padding:'7px 0', borderBottom: i < meta.length-1 ? `1px solid ${T.border}` : 'none',
              }}>
                <img src={m.img} width={32} height={32} style={{ objectFit:'contain' }} alt="" />
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:700 }}>{m.name}</div>
                  <div style={{ display:'flex', gap:3, marginTop:2 }}>
                    {m.types.map(t => <TypeBadge key={t} type={t} size="xs" />)}
                  </div>
                </div>
                <span style={{ fontSize:10, color:T.ink3, fontFamily:T.fontMono }}>{m.rate}</span>
                <ScoreBadge score={score} />
              </div>
            );
          })}
        </Card>

        {/* Recommended */}
        <Card style={{ padding:'10px 12px' }}>
          <SectionLabel>補完候補</SectionLabel>
          <div style={{ display:'flex', gap:8 }}>
            {[
              { name:'ルカリオ', types:['fighting','steel'], img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/448.png', gain:'+4' },
              { name:'カイリュー', types:['dragon','flying'], img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/149.png', gain:'+3' },
            ].map(r => (
              <div key={r.name} style={{
                flex:1, padding:'8px', background:T.bgSub, borderRadius:T.r2,
                display:'flex', flexDirection:'column', alignItems:'center', gap:4,
              }}>
                <img src={r.img} width={36} height={36} style={{ objectFit:'contain' }} alt="" />
                <div style={{ fontSize:11, fontWeight:700 }}>{r.name}</div>
                <div style={{ display:'flex', gap:3, flexWrap:'wrap', justifyContent:'center' }}>
                  {r.types.map(t => <TypeBadge key={t} type={t} size="xs" />)}
                </div>
                <div style={{ fontSize:12, fontWeight:700, fontFamily:T.fontMono, color:T.good }}>{r.gain}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <TabBar active="meta" onChange={()=>{}} />
    </div>
  );
}

window.ScreenMeta = ScreenMeta;
