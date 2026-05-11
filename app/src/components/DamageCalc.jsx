import { useState, useEffect, useMemo, useCallback } from 'react';
import { Sun, CloudRain, Wind, Snowflake, Zap, Leaf, Sparkles, CloudFog, X, Gauge } from 'lucide-react';
import { matchesQuery } from '../utils/kana';
import { PokemonSearch } from './PokemonSearch';
import { TextSearch } from './TextSearch';
import { calcDamage, calcStat } from '../utils/damageCalc';
import { NATURE_MODIFIERS } from '../data/natures';
import { MEGA_EVOLUTIONS, getMegaData } from '../data/megaEvolutions';
import { TYPE_COLORS, TYPE_JP } from '../constants/types';
import { Card, SectionLabel, TypeBadge, AppHeader, DamageBar, HitChip } from './UI';
import { T } from '../tokens';

function natureNameToMults(name) {
  const mod = NATURE_MODIFIERS[name];
  if (!mod) return {};
  return { [mod.up]: 1.1, [mod.down]: 0.9 };
}

function getActiveBaseStats(pokemon, isMega, megaFormIndex) {
  if (!pokemon?.baseStats) return null;
  if (!isMega) return pokemon.baseStats;
  const mega = getMegaData(pokemon.id, megaFormIndex);
  return mega ? mega.bs : pokemon.baseStats;
}

function getActiveTypes(pokemon, isMega, megaFormIndex) {
  if (!pokemon?.types) return [];
  if (!isMega) return pokemon.types;
  const mega = getMegaData(pokemon.id, megaFormIndex);
  return mega?.types || pokemon.types;
}

function applyRank(stat, rank) {
  if (rank === 0) return stat;
  if (rank > 0) return Math.floor(stat * (2 + rank) / 2);
  return Math.floor(stat * 2 / (2 - rank));
}

function initNatureMults(metaPokemon) {
  const base = { hp: 1, atk: 1, def: 1, spa: 1, spd: 1, spe: 1 };
  if (!metaPokemon?.natures?.length) return base;
  return { ...base, ...natureNameToMults(metaPokemon.natures[0].name) };
}

// ---- サブコンポーネント ----

function NatureToggle({ value, onChange }) {
  const opts = [
    { v: 0.9, label: '▼', bg: '#EAF0FF', color: '#5A8FE0' },
    { v: 1.0, label: '−', bg: T.bgSub,   color: T.ink3 },
    { v: 1.1, label: '▲', bg: T.badSoft, color: T.bad },
  ];
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {opts.map(o => (
        <button key={o.v} onClick={() => onChange(o.v)} style={{
          width: 26, height: 26, border: `1px solid ${T.border}`, borderRadius: T.r1,
          cursor: 'pointer', fontSize: 12, fontWeight: 700,
          background: value === o.v ? o.bg : T.surface,
          color: value === o.v ? o.color : T.muted,
        }}>{o.label}</button>
      ))}
    </div>
  );
}

function EVRow({ label, statKey, ev, onEv, baseStat, natureMult }) {
  const real = useMemo(() => {
    if (!baseStat) return '—';
    return calcStat(baseStat, ev, 50, natureMult, statKey);
  }, [baseStat, ev, natureMult, statKey]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
      <div style={{ minWidth: 28, fontSize: 10, color: T.ink3 }}>{label}</div>
      <div style={{
        fontSize: 18, fontWeight: 700, fontFamily: T.fontMono, minWidth: 34, textAlign: 'right',
        color: natureMult === 1.1 ? T.bad : natureMult === 0.9 ? '#5A8FE0' : T.ink,
      }}>{real}</div>
      <div style={{ flex: 1 }} />
      <div style={{
        display: 'flex', alignItems: 'center', gap: 4, height: 28,
        border: `1px solid ${T.border}`, borderRadius: T.r2, padding: '0 8px',
      }}>
        <span style={{ fontSize: 9, color: T.ink3 }}>能力P</span>
        <input
          type="number" min={0} max={32} value={ev}
          onChange={e => onEv(Math.min(32, Math.max(0, parseInt(e.target.value) || 0)))}
          style={{
            width: 30, border: 'none', outline: 'none', fontSize: 13,
            fontFamily: T.fontMono, color: T.ink, background: 'transparent', textAlign: 'center',
          }}
        />
      </div>
      {statKey !== 'hp' && <NatureToggle value={natureMult} onChange={onEv ? undefined : () => {}} />}
    </div>
  );
}

function EVRowFull({ label, statKey, ev, onEv, natureMult, onNat, baseStat }) {
  const real = useMemo(() => {
    if (!baseStat) return '—';
    return calcStat(baseStat, ev, 50, natureMult, statKey);
  }, [baseStat, ev, natureMult, statKey]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
      <div style={{ minWidth: 28, fontSize: 10, color: T.ink3 }}>{label}</div>
      <div style={{
        fontSize: 18, fontWeight: 700, fontFamily: T.fontMono, minWidth: 34, textAlign: 'right',
        color: natureMult === 1.1 ? T.bad : natureMult === 0.9 ? '#5A8FE0' : T.ink,
      }}>{real}</div>
      <div style={{ flex: 1 }} />
      <div style={{
        display: 'flex', alignItems: 'center', gap: 4, height: 28,
        border: `1px solid ${T.border}`, borderRadius: T.r2, padding: '0 8px',
      }}>
        <span style={{ fontSize: 9, color: T.ink3 }}>能力P</span>
        <input
          type="number" min={0} max={32} value={ev}
          onChange={e => onEv(Math.min(32, Math.max(0, parseInt(e.target.value) || 0)))}
          style={{
            width: 30, border: 'none', outline: 'none', fontSize: 13,
            fontFamily: T.fontMono, color: T.ink, background: 'transparent', textAlign: 'center',
          }}
        />
      </div>
      {statKey !== 'hp' && <NatureToggle value={natureMult} onChange={onNat} />}
    </div>
  );
}

function EVPreset({ metaPokemon, onApply }) {
  if (!metaPokemon?.evDistributions?.length) return null;
  return (
    <div style={{ marginBottom: 10 }}>
      <SectionLabel>EVプリセット（使用率順）</SectionLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {metaPokemon.evDistributions.slice(0, 4).map((d, i) => {
          const ev = d.ev;
          const parts = [
            ev.hp  && `H${ev.hp}`, ev.atk && `A${ev.atk}`, ev.def && `B${ev.def}`,
            ev.spa && `C${ev.spa}`, ev.spd && `D${ev.spd}`, ev.spe && `S${ev.spe}`,
          ].filter(Boolean).join(' ');
          return (
            <button key={i} onClick={() => onApply(ev)} style={{
              padding: '3px 8px', border: `1px solid ${T.primary}`, borderRadius: T.r1,
              cursor: 'pointer', background: T.primarySoft, color: T.primary, fontSize: 11, fontFamily: T.fontMono,
            }}>
              {parts || '均等'} <span style={{ color: T.ink3 }}>{d.rate}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MoveButton({ move, selected, onClick }) {
  const typeColor = TYPE_COLORS[move.type] || { bg: '#999', text: '#fff' };
  return (
    <button onClick={onClick} style={{
      display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3,
      padding: '8px 10px', border: `1.5px solid ${selected ? T.primary : T.border}`,
      borderRadius: T.r2, cursor: 'pointer', textAlign: 'left',
      background: selected ? T.primarySoft : T.surface,
    }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: selected ? T.primary : T.ink, lineHeight: 1.2 }}>{move.name}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', height: 16, padding: '0 5px',
          borderRadius: 4, background: typeColor.bg, color: typeColor.text,
          fontSize: 10, fontWeight: 700,
        }}>{TYPE_JP[move.type] || move.type}</span>
        <span style={{ fontSize: 10, color: T.ink3, fontFamily: T.fontMono }}>
          {move.power ? `威力${move.power}` : '変化'}
        </span>
      </div>
    </button>
  );
}

function MoveSelect({ partyMoves, allMoves, value, onChange }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const base = query ? allMoves.filter(m => matchesQuery(m.name, query)) : allMoves;
    return [...base].sort((a, b) => {
      const ra = a.rate ? parseFloat(a.rate) : 0;
      const rb = b.rate ? parseFloat(b.rate) : 0;
      return rb - ra;
    });
  }, [allMoves, query]);

  return (
    <div>
      {/* パーティ登録わざ 2×2ボタン */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
        {partyMoves.map(m => (
          <MoveButton key={m.name} move={m} selected={value === m.name} onClick={() => onChange(m.name)} />
        ))}
        {partyMoves.length === 0 && (
          <div style={{ gridColumn: '1/-1', fontSize: 12, color: T.muted, padding: '6px 0' }}>
            パーティのわざが未登録です
          </div>
        )}
      </div>

      {/* 他のわざ検索 */}
      <button onClick={() => setSearchOpen(o => !o)} style={{
        width: '100%', padding: '7px 10px', border: `1px solid ${T.border}`,
        borderRadius: T.r2, background: T.surface, cursor: 'pointer',
        fontSize: 12, color: T.ink2, textAlign: 'left',
      }}>
        {searchOpen ? '▲ 他のわざを閉じる' : '▼ 他のわざから選ぶ'}
      </button>

      {searchOpen && (
        <div style={{
          border: `1px solid ${T.border}`, borderRadius: T.r2,
          background: T.surface, marginTop: 4, overflow: 'hidden',
        }}>
          <input
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder="わざ名で検索..."
            inputMode="search"
            style={{
              width: '100%', padding: '8px 12px', border: 'none',
              borderBottom: `1px solid ${T.border}`, fontSize: 13, outline: 'none',
              fontFamily: T.fontJp, background: T.surface, color: T.ink,
              boxSizing: 'border-box',
            }} />
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', maxHeight: 200, overflowY: 'auto' }}>
            {filtered.map(m => (
              <li key={m.name}
                onMouseDown={() => { onChange(m.name); setSearchOpen(false); setQuery(''); }}
                onTouchEnd={e => { e.preventDefault(); onChange(m.name); setSearchOpen(false); setQuery(''); }}
                style={{
                  padding: '8px 12px', cursor: 'pointer', fontSize: 13,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: m.name === value ? T.primarySoft : '',
                }}
              >
                <span>{m.name}</span>
                <span style={{ color: T.ink3, fontSize: 11, fontFamily: T.fontMono }}>
                  {m.power ? `威力${m.power}` : '変化'} / {TYPE_JP[m.type] || m.type}
                  {m.rate && <span style={{ color: T.good, marginLeft: 6 }}>{m.rate}</span>}
                </span>
              </li>
            ))}
            {filtered.length === 0 && (
              <li style={{ padding: '10px 12px', color: T.ink3, fontSize: 13 }}>該当なし</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function RankInput({ value, onChange }) {
  const color = value > 0 ? T.good : value < 0 ? T.bad : T.ink3;
  const btnStyle = {
    width: 26, height: 26, border: `1px solid ${T.border}`, borderRadius: T.r1,
    cursor: 'pointer', background: T.surface, fontSize: 12, color: T.ink2,
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
      <span style={{ fontSize: 10, color: T.ink3 }}>ランク</span>
      <button onClick={() => onChange(Math.max(-6, value - 1))} style={btnStyle}>▼</button>
      <span style={{ minWidth: 28, textAlign: 'center', fontSize: 14, fontWeight: 700, fontFamily: T.fontMono, color }}>
        {value > 0 ? `+${value}` : value}
      </span>
      <button onClick={() => onChange(Math.min(6, value + 1))} style={btnStyle}>▲</button>
      <button onClick={() => onChange(0)} style={{ ...btnStyle, fontSize: 10, padding: '0 6px', width: 'auto' }}>0</button>
    </div>
  );
}

function PokeSide({ side, party, meta, allItems, state, onChange }) {
  const { pokemon, ev, natureMults, rank, ability, item, isBurned, isMega, megaFormIndex } = state;
  const isAtk = side === 'atk';
  const accent = isAtk ? '#3b82f6' : '#e05555';
  const metaPokemon = pokemon?.id ? meta.find(p => p.id === pokemon.id) : null;
  const activeBS = getActiveBaseStats(pokemon, isMega, megaFormIndex);
  const megaForms = pokemon?.id ? MEGA_EVOLUTIONS[pokemon.id] : null;

  const statRows = isAtk
    ? [{ key: 'atk', label: '攻撃', base: activeBS?.atk }, { key: 'spa', label: '特攻', base: activeBS?.spa }]
    : [{ key: 'hp',  label: 'HP',   base: activeBS?.hp  }, { key: 'def', label: '防御', base: activeBS?.def }, { key: 'spd', label: '特防', base: activeBS?.spd }];

  const handleSelect = (p) => {
    const mp = meta.find(m => m.id === p.id);
    const isParty = p.ev !== undefined;
    onChange({
      pokemon: p,
      ev: isParty ? p.ev : (mp?.evDistributions?.[0]?.ev || { hp:0,atk:0,def:0,spa:0,spd:0,spe:0 }),
      natureMults: isParty
        ? { hp:1,atk:1,def:1,spa:1,spd:1,spe:1, ...natureNameToMults(p.nature) }
        : initNatureMults(mp),
      ability: isParty ? (p.ability || '') : (mp?.abilities?.[0]?.name || ''),
      item: isParty ? (p.item || '') : '',
      isMega: isParty ? (p.isMega || false) : false,
      megaFormIndex: isParty ? (p.megaFormIndex || 0) : 0,
      rank: 0, isBurned: false,
    });
  };

  return (
    <div style={{ borderRadius: T.r3, border: `1.5px solid ${accent}44`, boxShadow: T.shadow1, position: 'relative', zIndex: isAtk ? 2 : 1 }}>
      {/* カラーヘッダー */}
      <div style={{ background: accent, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8, borderRadius: `${T.r3}px ${T.r3}px 0 0` }}>
        <span style={{ fontSize: 12, fontWeight: 800, color: '#fff', letterSpacing: '0.08em' }}>
          {isAtk ? '⚔ 攻撃' : '🛡 受け'}
        </span>
        {/* パーティショートカット */}
        <div style={{ display: 'flex', gap: 3, marginLeft: 4 }}>
          {party.map((p, i) => p.id ? (
            <button key={i} onClick={() => handleSelect(p)} title={p.name} style={{
              background: pokemon?.id === p.id ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.7)',
              border: pokemon?.id === p.id ? `2px solid #fff` : '1px solid rgba(255,255,255,0.5)',
              borderRadius: T.r1, padding: '1px 3px', cursor: 'pointer',
            }}>
              <img src={p.img} alt={p.name} width={22} height={22} style={{ objectFit: 'contain', display: 'block' }} />
            </button>
          ) : null)}
        </div>
      </div>

      <div style={{ padding: '10px 12px', background: T.surface }}>
        <div style={{ marginBottom: 8 }}>
          <PokemonSearch meta={meta} placeholder="ポケモンを検索..." onSelect={handleSelect} />
        </div>

        {pokemon?.id && (
          <>
            {/* ポケモン情報バー */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 10px', background: accent + '0d',
              borderRadius: T.r2, marginBottom: 10,
              border: `1px solid ${accent}22`,
            }}>
              <img src={pokemon.img} alt={pokemon.name} width={40} height={40} style={{ objectFit: 'contain' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: T.ink }}>
                  {isMega ? (getMegaData(pokemon.id, megaFormIndex)?.name || pokemon.name) : pokemon.name}
                </div>
                <div style={{ display: 'flex', gap: 3, marginTop: 3, flexWrap: 'wrap' }}>
                  {getActiveTypes(pokemon, isMega, megaFormIndex).map(t => <TypeBadge key={t} type={t} size="xs" />)}
                </div>
              </div>
              {megaForms && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-end' }}>
                  <button
                    onClick={() => onChange({ isMega: !isMega, megaFormIndex: 0, ability: !isMega ? (getMegaData(pokemon.id, 0)?.ability || ability) : ability })}
                    style={{
                      padding: '3px 8px', border: 'none', borderRadius: T.r1, cursor: 'pointer',
                      fontSize: 10, fontWeight: 700,
                      background: isMega ? accent : T.bgSub,
                      color: isMega ? '#fff' : T.ink2,
                    }}
                  >{isMega ? 'メガ中' : 'メガ'}</button>
                  {isMega && megaForms.length > 1 && (
                    <div style={{ display: 'flex', gap: 2 }}>
                      {megaForms.map((f, idx) => (
                        <button key={idx} onClick={() => onChange({ megaFormIndex: idx, ability: f.ability || ability })}
                          style={{
                            padding: '2px 6px', border: `1px solid ${T.border}`, borderRadius: T.r1,
                            cursor: 'pointer', fontSize: 10,
                            background: megaFormIndex === idx ? accent : T.surface,
                            color: megaFormIndex === idx ? '#fff' : T.ink2,
                          }}
                        >{idx === 0 ? 'X' : 'Y'}</button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 特性 + 持ち物 横並び */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <SectionLabel>特性</SectionLabel>
                <select value={ability} onChange={e => onChange({ ability: e.target.value })}
                  style={{ width: '100%', padding: '6px 8px', border: `1px solid ${T.border}`, borderRadius: T.r2, fontSize: 11, background: T.surface, color: T.ink }}>
                  {metaPokemon?.abilities?.map(a => (
                    <option key={a.name} value={a.name}>{a.name}（{a.rate}）</option>
                  ))}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <SectionLabel>持ち物</SectionLabel>
                <TextSearch options={allItems} value={item} onChange={val => onChange({ item: val })} placeholder="持ち物..." />
              </div>
            </div>

            {/* EVプリセット（受け側） */}
            {!isAtk && <EVPreset metaPokemon={metaPokemon} onApply={ev => onChange({ ev, natureMults: initNatureMults(metaPokemon) })} />}

            {/* 実数値 / 努力値 */}
            <SectionLabel>実数値 / 努力値</SectionLabel>
            {statRows.map(({ key, label, base }) => (
              <EVRowFull key={key} label={label} statKey={key} ev={ev[key]} baseStat={base}
                natureMult={natureMults[key]}
                onEv={v => onChange({ ev: { ...ev, [key]: v } })}
                onNat={v => onChange({ natureMults: { ...natureMults, [key]: v } })}
              />
            ))}

            <RankInput value={rank} onChange={r => onChange({ rank: r })} />

            {isAtk && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer', marginTop: 8, color: T.ink2 }}>
                <input type="checkbox" checked={isBurned} onChange={e => onChange({ isBurned: e.target.checked })} />
                やけど（物理½）
              </label>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ---- 天候・フィールド定数 ----
const WEATHER_OPTIONS = [
  { id: null,   label: 'なし', Icon: null },
  { id: 'sun',  label: 'はれ', Icon: Sun,       color: '#f59e0b' },
  { id: 'rain', label: 'あめ', Icon: CloudRain,  color: '#3b82f6' },
  { id: 'sand', label: 'すな', Icon: Wind,       color: '#a78b5a' },
  { id: 'snow', label: 'ゆき', Icon: Snowflake,  color: '#67e8f9' },
];
const FIELD_OPTIONS = [
  { id: null,       label: 'なし',   Icon: null },
  { id: 'electric', label: 'エレキ', Icon: Zap,      color: '#facc15' },
  { id: 'grassy',   label: 'グラス', Icon: Leaf,     color: '#4ade80' },
  { id: 'psychic',  label: 'サイコ', Icon: Sparkles, color: '#c084fc' },
  { id: 'misty',    label: 'ミスト', Icon: CloudFog, color: '#93c5fd' },
];

function ChipSelector({ options, value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
      {options.map(o => {
        const active = value === o.id;
        return (
          <button key={String(o.id)} onClick={() => onChange(o.id)} style={{
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '5px 10px', border: `1.5px solid ${active ? (o.color || T.primary) : T.border}`,
            borderRadius: T.rPill, cursor: 'pointer', fontSize: 11,
            background: active ? (o.color ? o.color + '22' : T.primarySoft) : T.surface,
            color: active ? (o.color || T.primary) : T.ink2,
            fontWeight: active ? 700 : 400,
            transition: 'all 0.15s',
          }}>
            {o.Icon && <o.Icon size={13} strokeWidth={2} />}
            {!o.Icon && <span style={{ fontSize: 12 }}>−</span>}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// ---- 素早さ比較モーダル ----
function SpeedModal({ atkState, defState, onClose }) {
  const [atkRank, setAtkRank] = useState(0);
  const [defRank, setDefRank] = useState(0);
  const [atkDouble, setAtkDouble] = useState(false);
  const [defDouble, setDefDouble] = useState(false);

  const calcSpeeds = (pokemon, isMega, megaFormIndex, ev, natureMults, rank, double) => {
    const bs = getActiveBaseStats(pokemon, isMega, megaFormIndex)?.spe;
    if (!bs) return null;
    const base = (spe_ev, nm) => applyRank(calcStat(bs, spe_ev, 50, nm, 'spe'), rank) * (double ? 2 : 1);
    return [
      { label: '最速+スカ', val: Math.floor(base(32, 1.1) * 1.5) },
      { label: '準速+スカ', val: Math.floor(base(32, 1.0) * 1.5) },
      { label: '最速',      val: base(32, 1.1) },
      { label: '準速',      val: base(32, 1.0) },
      { label: '現在設定',  val: base(ev?.spe ?? 0, natureMults?.spe ?? 1), isCurrent: true },
      { label: '無振',      val: base(0, 1.0) },
    ];
  };

  const atkRows = calcSpeeds(atkState.pokemon, atkState.isMega, atkState.megaFormIndex, atkState.ev, atkState.natureMults, atkRank, atkDouble);
  const defRows = calcSpeeds(defState.pokemon, defState.isMega, defState.megaFormIndex, defState.ev, defState.natureMults, defRank, defDouble);

  const atkName = atkState.pokemon ? (atkState.isMega ? (getMegaData(atkState.pokemon.id, atkState.megaFormIndex)?.name || atkState.pokemon.name) : atkState.pokemon.name) : '—';
  const defName = defState.pokemon ? (defState.isMega ? (getMegaData(defState.pokemon.id, defState.megaFormIndex)?.name || defState.pokemon.name) : defState.pokemon.name) : '—';

  const SideCol = ({ label, pokemon, rows, rank, setRank, double, setDouble, accent }) => (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ padding: '8px 10px', borderRadius: T.r2, background: accent + '18', marginBottom: 10 }}>
        <div style={{ fontSize: 10, color: accent, fontWeight: 700, marginBottom: 2 }}>種族値 S</div>
        <div style={{ fontSize: 28, fontWeight: 900, fontFamily: T.fontMono, color: accent }}>
          {getActiveBaseStats(pokemon?.pokemon, pokemon?.isMega, pokemon?.megaFormIndex)?.spe ?? '—'}
        </div>
        <div style={{ fontSize: 11, color: '#888', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: T.ink2, cursor: 'pointer' }}>
          <input type="checkbox" checked={double} onChange={e => setDouble(e.target.checked)} />
          特性×2
        </label>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10 }}>
        <span style={{ fontSize: 10, color: T.ink3 }}>ランク</span>
        <button onClick={() => setRank(r => Math.max(-6, r - 1))} style={{ width: 22, height: 22, border: `1px solid ${T.border}`, borderRadius: T.r1, background: T.surface, cursor: 'pointer', fontSize: 11 }}>▼</button>
        <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700, fontSize: 13, fontFamily: T.fontMono, color: rank > 0 ? T.bad : rank < 0 ? '#5A8FE0' : T.ink3 }}>
          {rank > 0 ? `+${rank}` : rank}
        </span>
        <button onClick={() => setRank(r => Math.min(6, r + 1))} style={{ width: 22, height: 22, border: `1px solid ${T.border}`, borderRadius: T.r1, background: T.surface, cursor: 'pointer', fontSize: 11 }}>▲</button>
      </div>

      {rows?.map(({ label: l, val, isCurrent }) => (
        <div key={l} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '5px 8px', borderRadius: T.r1, marginBottom: 3,
          background: isCurrent ? accent + '15' : 'transparent',
          border: isCurrent ? `1px solid ${accent}44` : '1px solid transparent',
        }}>
          <span style={{ fontSize: 11, color: isCurrent ? accent : T.ink3 }}>{l}</span>
          <span style={{ fontSize: 15, fontWeight: 700, fontFamily: T.fontMono, color: isCurrent ? accent : T.ink }}>
            {val}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'flex-end' }}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 430, margin: '0 auto',
        background: T.surface, borderRadius: `${T.r3}px ${T.r3}px 0 0`,
        boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
        maxHeight: '85vh', overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px 10px', borderBottom: `1px solid ${T.border}` }}>
          <span style={{ fontSize: 15, fontWeight: 800 }}>素早さ比較</span>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: T.ink3 }}>
            <X size={20} />
          </button>
        </div>
        <div style={{ display: 'flex', gap: 12, padding: 16 }}>
          <SideCol label={atkName} pokemon={atkState} rows={atkRows} rank={atkRank} setRank={setAtkRank} double={atkDouble} setDouble={setAtkDouble} accent='#3b82f6' />
          <div style={{ width: 1, background: T.border }} />
          <SideCol label={defName} pokemon={defState} rows={defRows} rank={defRank} setRank={setDefRank} double={defDouble} setDouble={setDefDouble} accent='#ef4444' />
        </div>
        <div style={{ padding: '0 16px 16px', fontSize: 10, color: T.ink3, lineHeight: 1.6 }}>
          ※ 最速：能力P32+性格補正 / 準速：能力P32 / 無振：能力P0<br />
          ※ 特性×2：おいかぜ、かるわざ、すなかき、すいすい、ゆきかき、はやあしetc
        </div>
      </div>
    </div>
  );
}

// ---- スティッキー結果パネル ----
function StickyResult({ normal, crit, moveInfo, selectedMove, atkPokemon, defPokemon, onSpeedOpen }) {
  if (!normal && !atkPokemon && !defPokemon) return null;

  const hitLabel = r => {
    if (r.hits === r.hitsMin) return `確定${r.hits}発`;
    if (r.hits === 1) return '乱数1発';
    return `確定${r.hits}発〜乱数${r.hitsMin}発`;
  };
  const barColor = r => r.minPct >= 100 ? '#4ade80' : r.maxPct >= 100 ? '#f87171' : '#60a5fa';

  const rows = [
    { label: '通常', r: normal },
    { label: '急所', r: crit },
  ];

  return (
    <div style={{
      position: 'fixed', bottom: 58, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 430, zIndex: 40,
      background: '#18181b', borderTop: '1px solid #333',
    }}>
      {/* ポケモン表示バー */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '6px 12px 0', gap: 6 }}>
        {atkPokemon?.img && <img src={atkPokemon.img} width={28} height={28} style={{ objectFit: 'contain' }} />}
        <span style={{ fontSize: 11, color: '#aaa', flex: 1, textAlign: 'center' }}>
          {selectedMove ? `${selectedMove}` : normal ? '—' : 'わざを選択してください'}
          {moveInfo && <span style={{ color: '#666', marginLeft: 4 }}>
            ({moveInfo.category === 'physical' ? '物理' : '特殊'} / 威力{moveInfo.power})
          </span>}
        </span>
        <button onClick={onSpeedOpen} style={{
          display: 'flex', alignItems: 'center', gap: 4,
          padding: '4px 8px', background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.15)', borderRadius: T.rPill,
          cursor: 'pointer', fontSize: 10, color: '#aaa',
        }}>
          <Gauge size={12} strokeWidth={2} />素早さ
        </button>
        {defPokemon?.img && <img src={defPokemon.img} width={28} height={28} style={{ objectFit: 'contain' }} />}
      </div>

      {/* 通常・急所行 */}
      {normal ? rows.map(({ label, r }) => {
        const bc = barColor(r);
        const isKO = r.maxPct >= 100;
        return (
          <div key={label} style={{ padding: '5px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 3 }}>
              <span style={{ fontSize: 10, color: '#888', minWidth: 28 }}>{label}</span>
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'monospace', color: isKO ? '#f87171' : '#f4f4f5' }}>
                {r.minPct.toFixed(1)}% 〜 {r.maxPct.toFixed(1)}%
              </span>
              <span style={{ fontSize: 10, color: '#888' }}>({r.min}〜{r.max})</span>
              <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700,
                color: r.minPct >= 100 ? '#4ade80' : isKO ? '#fbbf24' : '#888' }}>
                {hitLabel(r)}
              </span>
            </div>
            <div style={{ height: 6, background: '#333', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ position: 'relative', height: '100%' }}>
                <div style={{ position: 'absolute', left: 0, height: '100%', width: `${Math.min(100, r.maxPct)}%`, background: bc, opacity: 0.35, borderRadius: 3 }} />
                <div style={{ position: 'absolute', left: 0, height: '100%', width: `${Math.min(100, r.minPct)}%`, background: bc, borderRadius: 3 }} />
              </div>
            </div>
          </div>
        );
      }) : (
        <div style={{ padding: '8px 12px', fontSize: 11, color: '#555', textAlign: 'center' }}>
          わざを選択するとダメージが表示されます
        </div>
      )}
      <div style={{ height: 6 }} />
    </div>
  );
}

// ---- メイン ----

export function DamageCalc({ party, meta }) {
  const [movesData, setMovesData] = useState({});
  const [learnsetsData, setLearnsetsData] = useState({});
  const [weather, setWeather] = useState(null);
  const [field, setField] = useState(null);
  const [speedOpen, setSpeedOpen] = useState(false);
  const initState = () => ({
    pokemon: null, ev: { hp:0,atk:0,def:0,spa:0,spd:0,spe:0 },
    natureMults: { hp:1,atk:1,def:1,spa:1,spd:1,spe:1 },
    ability: '', item: '', rank: 0, isBurned: false, isMega: false, megaFormIndex: 0,
  });
  const [atk, setAtkRaw] = useState(initState);
  const [def, setDefRaw] = useState(initState);
  const [selectedMove, setSelectedMove] = useState('');

  const setAtk = useCallback(u => setAtkRaw(p => ({ ...p, ...u })), []);
  const setDef = useCallback(u => setDefRaw(p => ({ ...p, ...u })), []);

  useEffect(() => { fetch('/moves.json').then(r => r.json()).then(setMovesData).catch(() => {}); }, []);
  useEffect(() => { fetch('/learnsets.json').then(r => r.json()).then(setLearnsetsData).catch(() => {}); }, []);
  useEffect(() => { setSelectedMove(''); }, [atk.pokemon?.id]);

  const allItems = useMemo(() => {
    const s = new Set();
    meta.forEach(p => p.items?.forEach(i => s.add(i.name)));
    return [...s].sort();
  }, [meta]);

  const atkMeta = atk.pokemon?.id ? meta.find(p => p.id === atk.pokemon.id) : null;
  const { partyMoveList, allMoveList } = useMemo(() => {
    if (!atk.pokemon?.id) return { partyMoveList: [], allMoveList: [] };
    const partyMoveNames = atk.pokemon?.moves?.filter(Boolean) || [];
    // learnsets.jsonの全技 + フォールバックでmeta使用率技
    const learnNames = learnsetsData[atk.pokemon.id] || atkMeta?.moves?.map(m => m.name) || [];
    const metaRates = Object.fromEntries((atkMeta?.moves || []).map(m => [m.name, m.rate]));
    const full = learnNames
      .map(name => ({ name, rate: metaRates[name] || null, ...(movesData[name] || { power: 0, category: 'status', type: 'normal' }) }))
      .filter(m => m.power > 0);
    const partyMoveList = partyMoveNames
      .map(name => full.find(m => m.name === name))
      .filter(Boolean);
    return { partyMoveList, allMoveList: full };
  }, [atk.pokemon, atkMeta, movesData, learnsetsData]);

  const moveInfo = selectedMove ? movesData[selectedMove] : null;

  const calcResult = useCallback((isCritical) => {
    if (!atk.pokemon?.id || !def.pokemon?.id || !moveInfo?.power) return null;
    const isPhys = moveInfo.category === 'physical';
    const atkBS = getActiveBaseStats(atk.pokemon, atk.isMega, atk.megaFormIndex);
    const defBS = getActiveBaseStats(def.pokemon, def.isMega, def.megaFormIndex);
    if (!atkBS || !defBS) return null;
    const atkKey = isPhys ? 'atk' : 'spa';
    const defKey = isPhys ? 'def' : 'spd';
    if (!atkBS[atkKey] || !defBS[defKey] || !defBS.hp) return null;
    const atkStat = applyRank(calcStat(atkBS[atkKey], atk.ev[atkKey], 50, atk.natureMults[atkKey], atkKey), atk.rank);
    const defStat = applyRank(calcStat(defBS[defKey], def.ev[defKey], 50, def.natureMults[defKey], defKey), def.rank);
    const defHp   = calcStat(defBS.hp, def.ev.hp, 50, 1, 'hp');
    const dmg = calcDamage({
      atkStat, defStat, power: moveInfo.power,
      atkTypes: getActiveTypes(atk.pokemon, atk.isMega, atk.megaFormIndex),
      moveType: moveInfo.type, moveName: selectedMove,
      moveCategory: moveInfo.category,
      defTypes: getActiveTypes(def.pokemon, def.isMega, def.megaFormIndex),
      ability: atk.ability, item: atk.item,
      isCritical, isBurned: atk.isBurned,
      weather, field,
    });
    if (!dmg) return null;
    const minPct = dmg.min / defHp * 100;
    const maxPct = dmg.max / defHp * 100;
    return { ...dmg, defHp, minPct, maxPct, hits: Math.ceil(defHp / dmg.max), hitsMin: Math.ceil(defHp / dmg.min) };
  }, [atk, def, moveInfo, selectedMove, weather, field]);

  const normalResult = useMemo(() => calcResult(false), [calcResult]);
  const critResult   = useMemo(() => calcResult(true),  [calcResult]);

  // スティッキーパネル常時表示
  const stickyH = (atk.pokemon || def.pokemon) ? (normalResult ? 110 : 50) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', paddingBottom: 58 + stickyH }}>
      <AppHeader title="ダメージ計算" />

      <div style={{ padding: '12px 12px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <PokeSide side="atk" party={party} meta={meta} allItems={allItems} state={atk} onChange={setAtk} />
        <PokeSide side="def" party={party} meta={meta} allItems={allItems} state={def} onChange={setDef} />

        {/* 天候・フィールド */}
        <Card style={{ padding: '10px 12px' }}>
          <div style={{ marginBottom: 8 }}>
            <SectionLabel style={{ marginBottom: 4 }}>天候</SectionLabel>
            <ChipSelector options={WEATHER_OPTIONS} value={weather} onChange={setWeather} />
          </div>
          <div>
            <SectionLabel style={{ marginBottom: 4 }}>フィールド</SectionLabel>
            <ChipSelector options={FIELD_OPTIONS} value={field} onChange={setField} />
          </div>
        </Card>

        {/* わざ選択 */}
        {atk.pokemon?.id && (
          <Card style={{ padding: '10px 12px' }}>
            <SectionLabel>わざ</SectionLabel>
            <MoveSelect partyMoves={partyMoveList} allMoves={allMoveList} value={selectedMove} onChange={setSelectedMove} />
          </Card>
        )}
      </div>

      {(atk.pokemon || def.pokemon) && (
        <StickyResult
          normal={normalResult} crit={critResult}
          moveInfo={moveInfo} selectedMove={selectedMove}
          atkPokemon={atk.pokemon} defPokemon={def.pokemon}
          onSpeedOpen={() => setSpeedOpen(true)}
        />
      )}

      {speedOpen && (
        <SpeedModal atkState={atk} defState={def} onClose={() => setSpeedOpen(false)} />
      )}
    </div>
  );
}
