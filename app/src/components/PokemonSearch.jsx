import { useState } from 'react';
import { matchesQuery } from '../utils/kana';
import { T } from '../tokens';

export function PokemonSearch({ meta, onSelect, placeholder = 'ポケモンを検索...' }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = query.length >= 1
    ? meta.filter(p => matchesQuery(p.name, query)).slice(0, 20)
    : [];

  const handleSelect = (pokemon) => {
    onSelect(pokemon);
    setQuery('');
    setOpen(false);
  };

  return (
    <div style={{ position: 'relative', zIndex: 50 }}>
      <input
        value={query}
        onChange={e => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        style={{
          width: '100%', padding: '8px 12px',
          border: `1px solid ${T.border}`, borderRadius: T.r2,
          fontSize: 13, boxSizing: 'border-box',
          background: T.surface, color: T.ink, outline: 'none',
          fontFamily: T.fontJp,
        }}
      />
      {open && results.length > 0 && (
        <ul style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 200,
          background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.r2,
          margin: '4px 0 0', padding: 0, listStyle: 'none',
          maxHeight: 240, overflowY: 'auto',
          boxShadow: T.shadow2,
        }}>
          {results.map(p => (
            <li
              key={p.id}
              onMouseDown={() => handleSelect(p)}
              onTouchEnd={e => { e.preventDefault(); handleSelect(p); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 12px', cursor: 'pointer',
              }}
              onMouseEnter={e => e.currentTarget.style.background = T.bgSub}
              onMouseLeave={e => e.currentTarget.style.background = ''}
            >
              <img src={p.img} alt={p.name} width={32} height={32} style={{ objectFit: 'contain', flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: T.ink }}>
                <span style={{ color: T.ink3, fontSize: 11, marginRight: 6 }}>{p.rank}位</span>
                {p.name}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
