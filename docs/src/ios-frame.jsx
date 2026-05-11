// iPhone 16 Pro–ish frame (390×844 viewport)
function IosFrame({ children, title }) {
  const W = 390, H = 844;
  const BEZEL = 16;
  const CORNER = 52;

  return (
    <div style={{
      display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
      flexShrink: 0,
    }}>
      {title && (
        <div style={{
          fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
          color: 'rgba(0,0,0,0.4)', marginBottom: 10,
          textTransform: 'uppercase',
        }}>{title}</div>
      )}
      <div style={{
        width: W + BEZEL * 2,
        height: H + BEZEL * 2,
        borderRadius: CORNER + BEZEL,
        background: '#1a1a1c',
        boxShadow: '0 32px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.08) inset',
        padding: BEZEL,
        position: 'relative',
        flexShrink: 0,
      }}>
        {/* Screen area */}
        <div style={{
          width: W, height: H,
          borderRadius: CORNER,
          overflow: 'hidden',
          background: '#fff',
          position: 'relative',
        }}>
          {/* Dynamic Island */}
          <div style={{
            position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
            width: 120, height: 34,
            background: '#000',
            borderRadius: 20,
            zIndex: 100,
          }} />

          {/* Status bar spacer */}
          <div style={{ height: 59, flexShrink: 0 }} />

          {/* Content */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            display: 'flex', flexDirection: 'column',
          }}>
            {children}
          </div>

          {/* Home indicator */}
          <div style={{
            position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
            width: 134, height: 5,
            background: 'rgba(0,0,0,0.2)',
            borderRadius: 3,
            zIndex: 100,
          }} />
        </div>

        {/* Side buttons */}
        {[90, 130, 170].map((top, i) => (
          <div key={i} style={{
            position: 'absolute', left: -4, top: top,
            width: 4, height: i === 0 ? 32 : 56,
            background: '#3a3a3c', borderRadius: '2px 0 0 2px',
          }} />
        ))}
        <div style={{
          position: 'absolute', right: -4, top: 130,
          width: 4, height: 80,
          background: '#3a3a3c', borderRadius: '0 2px 2px 0',
        }} />
      </div>
    </div>
  );
}

window.IosFrame = IosFrame;
