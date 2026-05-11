import { useState, useEffect } from 'react';
import { matchesQuery } from '../utils/kana';

export function TextSearch({ options, value, onChange, placeholder = '検索...' }) {
  const [query, setQuery] = useState(value || '');
  const [open, setOpen] = useState(false);

  useEffect(() => { setQuery(value || ''); }, [value]);

  const results = query.length >= 1
    ? options.filter(o => matchesQuery(o, query)).slice(0, 20)
    : [];

  const handleSelect = (item) => {
    setQuery(item);
    onChange(item);
    setOpen(false);
  };

  const handleChange = (e) => {
    setQuery(e.target.value);
    onChange(e.target.value);
    setOpen(true);
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        value={query}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        style={{
          width: '100%', padding: '6px 10px', border: '1px solid #ccc',
          borderRadius: 6, fontSize: 13, boxSizing: 'border-box',
        }}
      />
      {open && results.length > 0 && (
        <ul style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
          background: '#fff', border: '1px solid #ccc', borderRadius: 6,
          margin: 0, padding: 0, listStyle: 'none', maxHeight: 200, overflowY: 'auto',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        }}>
          {results.map(item => (
            <li
              key={item}
              onMouseDown={() => handleSelect(item)}
              style={{ padding: '7px 12px', cursor: 'pointer', fontSize: 13 }}
              onMouseEnter={e => e.currentTarget.style.background = '#f0f0f0'}
              onMouseLeave={e => e.currentTarget.style.background = ''}
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
