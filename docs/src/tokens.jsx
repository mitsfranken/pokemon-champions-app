// Design tokens — exposed as window.T
window.T = {
  // Foundation colors
  bg:          'oklch(0.975 0.006 80)',
  bgSub:       'oklch(0.945 0.008 80)',
  surface:     '#FFFFFF',
  surface2:    'oklch(0.985 0.004 80)',
  border:      'oklch(0.90 0.01 80)',
  borderStrong:'oklch(0.82 0.012 80)',
  ink:         'oklch(0.20 0.012 250)',
  ink2:        'oklch(0.42 0.012 250)',
  ink3:        'oklch(0.60 0.012 250)',
  muted:       'oklch(0.74 0.008 80)',

  // Semantic colors
  primary:     'oklch(0.52 0.18 25)',
  primarySoft: 'oklch(0.93 0.045 25)',
  primaryText: '#fff',
  good:        'oklch(0.48 0.13 152)',
  goodSoft:    'oklch(0.93 0.05 152)',
  bad:         'oklch(0.52 0.17 28)',
  badSoft:     'oklch(0.93 0.05 28)',
  warn:        'oklch(0.60 0.13 80)',
  warnSoft:    'oklch(0.94 0.05 80)',

  // Type palette
  types: {
    normal:   { bg:'#9FA39A', text:'#fff' },
    fire:     { bg:'#E8732E', text:'#fff' },
    water:    { bg:'#5A8FE0', text:'#fff' },
    grass:    { bg:'#65B348', text:'#fff' },
    electric: { bg:'#D4AE00', text:'#3a2a00' },
    ice:      { bg:'#7BC4C2', text:'#fff' },
    fighting: { bg:'#B62B25', text:'#fff' },
    poison:   { bg:'#9A3D98', text:'#fff' },
    ground:   { bg:'#CFA855', text:'#3a2a00' },
    flying:   { bg:'#9684E3', text:'#fff' },
    psychic:  { bg:'#E54B7E', text:'#fff' },
    bug:      { bg:'#97A91A', text:'#fff' },
    rock:     { bg:'#A8932F', text:'#fff' },
    ghost:    { bg:'#665087', text:'#fff' },
    dragon:   { bg:'#5A2DD8', text:'#fff' },
    dark:     { bg:'#5A4438', text:'#fff' },
    steel:    { bg:'#9C9CB0', text:'#fff' },
    fairy:    { bg:'#C77BA0', text:'#fff' },
  },

  typeJp: {
    normal:'ノーマル',fire:'ほのお',water:'みず',grass:'くさ',electric:'でんき',
    ice:'こおり',fighting:'かくとう',poison:'どく',ground:'じめん',flying:'ひこう',
    psychic:'エスパー',bug:'むし',rock:'いわ',ghost:'ゴースト',dragon:'ドラゴン',
    dark:'あく',steel:'はがね',fairy:'フェアリー',
  },

  // Fonts
  fontJp:   '"Noto Sans JP", -apple-system, system-ui, sans-serif',
  fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',

  // Radii
  r1: 6, r2: 10, r3: 14, r4: 20, rPill: 9999,

  // Shadows
  shadow1: '0 1px 2px rgba(20,18,15,0.05),0 1px 1px rgba(20,18,15,0.04)',
  shadow2: '0 4px 14px rgba(20,18,15,0.08),0 1px 3px rgba(20,18,15,0.05)',
  shadow3: '0 12px 28px rgba(20,18,15,0.12),0 4px 10px rgba(20,18,15,0.07)',
};

// CSS custom properties injection
const style = document.createElement('style');
style.textContent = `
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --bg: ${window.T.bg};
    --bg-sub: ${window.T.bgSub};
    --surface: ${window.T.surface};
    --border: ${window.T.border};
    --ink: ${window.T.ink};
    --ink-2: ${window.T.ink2};
    --ink-3: ${window.T.ink3};
    --primary: ${window.T.primary};
    --good: ${window.T.good};
    --bad: ${window.T.bad};
    --font-jp: ${window.T.fontJp};
    --font-mono: ${window.T.fontMono};
  }
  body { color: var(--ink); font-family: var(--font-jp); }
  input, select, button { font-family: var(--font-jp); }
`;
document.head.appendChild(style);
