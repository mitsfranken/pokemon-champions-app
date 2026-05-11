function DesignCanvas() {
  const screens = [
    { id:'party',  label:'パーティ登録',     component: window.ScreenParty },
    { id:'damage', label:'ダメージ計算',     component: window.ScreenDamage },
    { id:'meta',   label:'メタ分析',         component: window.ScreenMeta },
  ];

  return (
    <div style={{
      minHeight:'100vh',
      background:'#eceae5',
      fontFamily:'"Noto Sans JP", system-ui, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        padding:'28px 40px 20px',
        borderBottom:'1px solid rgba(0,0,0,0.1)',
      }}>
        <div style={{ fontSize:22, fontWeight:900, color:'#1a1a1c', marginBottom:3 }}>
          ポケモンチャンピオンズ分析アプリ
        </div>
        <div style={{ fontSize:12, color:'rgba(0,0,0,0.4)' }}>
          Design Canvas — Mobile UI Mock
        </div>
      </div>

      {/* Canvas scroll area */}
      <div style={{
        padding:'40px',
        overflowX:'auto',
        display:'flex',
        gap:48,
        alignItems:'flex-start',
      }}>
        {/* Design system board (no phone frame) */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0 }}>
          <div style={{
            fontSize:11, fontWeight:700, letterSpacing:'0.1em',
            color:'rgba(0,0,0,0.4)', marginBottom:10, textTransform:'uppercase',
          }}>Design System</div>
          <div style={{
            width:340, height:844,
            borderRadius:24,
            overflow:'hidden',
            background:'#f8f7f5',
            border:'1px solid rgba(0,0,0,0.1)',
            boxShadow:'0 8px 32px rgba(0,0,0,0.12)',
          }}>
            <window.SystemBoard />
          </div>
        </div>

        {/* Screens in iPhone frames */}
        {screens.map(({ id, label, component: Screen }) => (
          <window.IosFrame key={id} title={label}>
            <Screen />
          </window.IosFrame>
        ))}
      </div>
    </div>
  );
}

window.DesignCanvas = DesignCanvas;
