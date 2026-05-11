import { useState, useMemo, useEffect, useRef } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { matchesQuery } from '../utils/kana';
import { PokemonSearch } from './PokemonSearch';
import { TextSearch } from './TextSearch';
import { NATURES } from '../data/natures';
import { MEGA_EVOLUTIONS, getMegaData } from '../data/megaEvolutions';
import { TYPE_COLORS, TYPE_JP } from '../constants/types';
import { Card, SectionLabel, TypeBadge, AppHeader } from './UI';
import { T } from '../tokens';

const STAT_LABELS = { hp: 'HP', atk: '攻撃', def: '防御', spa: '特攻', spd: '特防', spe: '素早' };

function MoveSearchSelect({ value, onChange, options, metaRates, placeholder }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  const filtered = useMemo(() => {
    const base = query ? options.filter(n => matchesQuery(n, query)) : options;
    return [...base].sort((a, b) => {
      const ra = metaRates[a] ? parseFloat(metaRates[a]) : 0;
      const rb = metaRates[b] ? parseFloat(metaRates[b]) : 0;
      return rb - ra;
    }).slice(0, 80);
  }, [options, query, metaRates]);

  const handleOpen = () => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50); };
  const handleSelect = (name) => { onChange(name); setOpen(false); setQuery(''); };

  return (
    <div style={{ position: 'relative', marginBottom: 6 }}>
      <div style={{ display: 'flex', gap: 4 }}>
        <button onClick={handleOpen} style={{
          flex: 1, padding: '7px 10px', border: `1px solid ${T.border}`, borderRadius: T.r2,
          background: T.surface, fontSize: 13, color: value ? T.ink : T.muted,
          textAlign: 'left', cursor: 'pointer',
        }}>
          {value || placeholder}
        </button>
        {value && (
          <button onClick={() => onChange('')} style={{
            padding: '0 10px', border: `1px solid ${T.border}`, borderRadius: T.r2,
            background: T.surface, color: T.muted, cursor: 'pointer', fontSize: 13,
          }}>×</button>
        )}
      </div>
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 300,
          background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.r2,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)', marginTop: 2,
        }}>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder="わざ名で検索..."
            style={{
              width: '100%', padding: '8px 12px', border: 'none',
              borderBottom: `1px solid ${T.border}`, fontSize: 13, outline: 'none',
              boxSizing: 'border-box', background: T.surface, color: T.ink,
            }}
          />
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', maxHeight: 220, overflowY: 'auto' }}>
            {filtered.map(name => (
              <li key={name}
                onMouseDown={() => handleSelect(name)}
                onTouchEnd={e => { e.preventDefault(); handleSelect(name); }}
                style={{
                  padding: '8px 12px', cursor: 'pointer', fontSize: 13,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: name === value ? T.primarySoft : '',
                }}
              >
                <span style={{ color: name === value ? T.primary : T.ink }}>{name}</span>
                {metaRates[name] && <span style={{ fontSize: 11, color: T.good, fontFamily: T.fontMono }}>{metaRates[name]}</span>}
              </li>
            ))}
            {filtered.length === 0 && <li style={{ padding: '10px 12px', color: T.muted, fontSize: 13 }}>該当なし</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

export function PartyBox({ party, meta, parties, activeId, setActiveId, addParty, deleteParty, renameParty, setPokemon, updateSlot, clearSlot }) {
  const [editingSlot, setEditingSlot] = useState(null);
  const [learnsetsData, setLearnsetsData] = useState({});
  const [editingName, setEditingName] = useState(null); // partyId being renamed
  const [nameInput, setNameInput] = useState('');
  const editing = editingSlot !== null ? party[editingSlot] : null;

  useEffect(() => { fetch('/learnsets.json').then(r => r.json()).then(setLearnsetsData).catch(() => {}); }, []);

  const handleTabClick = (id) => {
    if (editingName === id) return;
    setActiveId(id);
    setEditingSlot(null);
  };

  const startRename = (e, p) => {
    e.stopPropagation();
    setEditingName(p.id);
    setNameInput(p.name);
  };

  const commitRename = () => {
    if (nameInput.trim()) renameParty(editingName, nameInput.trim());
    setEditingName(null);
  };

  const allItems = useMemo(() => {
    const set = new Set();
    meta.forEach(p => p.items?.forEach(i => set.add(i.name)));
    return [...set].sort();
  }, [meta]);

  const activeTypes = editing
    ? (editing.isMega ? (getMegaData(editing.id, editing.megaFormIndex)?.types || editing.types) : editing.types)
    : [];
  const activeName = editing
    ? (editing.isMega ? (getMegaData(editing.id, editing.megaFormIndex)?.name || editing.name) : editing.name)
    : '';
  const megaForms = editing?.id ? MEGA_EVOLUTIONS[editing.id] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', paddingBottom: 70 }}>
      <AppHeader title="パーティ登録" subtitle="スロットをタップして編集" />

      {/* パーティ切り替えタブ */}
      <div style={{ display: 'flex', alignItems: 'center', borderBottom: `1px solid ${T.border}`, background: T.surface, overflowX: 'auto', flexShrink: 0 }}>
        {parties.map(p => (
          <div key={p.id} onClick={() => handleTabClick(p.id)} style={{
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '8px 12px', cursor: 'pointer', flexShrink: 0,
            borderBottom: p.id === activeId ? `2px solid ${T.primary}` : '2px solid transparent',
            color: p.id === activeId ? T.primary : T.ink3,
            fontWeight: p.id === activeId ? 700 : 400,
            fontSize: 12,
          }}>
            {editingName === p.id ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} onClick={e => e.stopPropagation()}>
                <input
                  autoFocus value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && commitRename()}
                  style={{ width: 80, padding: '2px 4px', border: `1px solid ${T.primary}`, borderRadius: T.r1, fontSize: 12, outline: 'none' }}
                />
                <button onClick={commitRename} style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.primary, padding: 0 }}>
                  <Check size={14} />
                </button>
              </div>
            ) : (
              <>
                <span onDoubleClick={e => startRename(e, p)}>{p.name}</span>
                {p.id === activeId && parties.length > 1 && (
                  <button onClick={e => { e.stopPropagation(); deleteParty(p.id); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.muted, padding: 0, marginLeft: 2 }}>
                    <Trash2 size={11} />
                  </button>
                )}
              </>
            )}
          </div>
        ))}
        <button onClick={addParty} style={{
          display: 'flex', alignItems: 'center', gap: 3,
          padding: '8px 10px', background: 'none', border: 'none',
          cursor: 'pointer', color: T.ink3, fontSize: 11, flexShrink: 0,
        }}>
          <Plus size={14} />
        </button>
      </div>

      <div style={{ padding: '12px 12px 0' }}>
        {/* スロットグリッド */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 12 }}>
          {party.map((slot, i) => (
            <Card
              key={i}
              selected={editingSlot === i}
              onClick={() => setEditingSlot(i)}
              style={{ padding: '10px 10px 8px', cursor: 'pointer', position: 'relative', minHeight: 88 }}
            >
              {slot.id ? (
                <>
                  {slot.isMega && (
                    <span style={{
                      position: 'absolute', top: 6, right: 6,
                      background: T.bad, color: '#fff', fontSize: 8, fontWeight: 700,
                      borderRadius: T.r1, padding: '1px 5px',
                    }}>メガ</span>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <img src={slot.img} alt={slot.name} width={40} height={40} style={{ objectFit: 'contain', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 3 }}>
                        {slot.isMega ? (getMegaData(slot.id, slot.megaFormIndex)?.name || slot.name) : slot.name}
                      </div>
                      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        {(slot.isMega ? (getMegaData(slot.id, slot.megaFormIndex)?.types || slot.types) : slot.types)
                          .map(t => <TypeBadge key={t} type={t} size="xs" />)}
                      </div>
                      <div style={{ fontSize: 10, color: T.ink3, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {slot.nature} / {slot.item || '持ち物なし'}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.muted, fontSize: 12 }}>
                  空き
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* 編集パネル */}
        {editingSlot !== null && (
          <Card style={{ marginBottom: 12 }}>
            {/* ヘッダー */}
            <div style={{
              padding: '10px 12px 8px',
              borderBottom: `1px solid ${T.border}`,
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: T.primary, letterSpacing: '0.08em' }}>
                SLOT {editingSlot + 1}
              </span>
              {editing?.id && (
                <button
                  onClick={() => { clearSlot(editingSlot); }}
                  style={{
                    marginLeft: 'auto', padding: '3px 10px',
                    background: T.badSoft, color: T.bad,
                    border: 'none', borderRadius: T.r1,
                    cursor: 'pointer', fontSize: 11, fontWeight: 700,
                  }}
                >削除</button>
              )}
            </div>

            <div style={{ padding: '10px 12px' }}>
              {/* ポケモン選択 */}
              <SectionLabel>ポケモン</SectionLabel>
              <div style={{ marginBottom: 12 }}>
                <PokemonSearch
                  meta={meta}
                  placeholder="ポケモン名で検索..."
                  onSelect={(p) => setPokemon(editingSlot, {
                    id: p.id, name: p.name, types: p.types, baseStats: p.baseStats,
                    img: p.img, moves: p.moves?.slice(0, 4).map(m => m.name) || [],
                    ability: p.abilities?.[0]?.name || '',
                    nature: p.natures?.[0]?.name || 'まじめ',
                    ev: p.evDistributions?.[0]?.ev || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
                    isMega: false, megaFormIndex: 0,
                  })}
                />
              </div>

              {editing?.id && (
                <>
                  {/* ポケモン表示 */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 10px', background: T.bgSub, borderRadius: T.r2, marginBottom: 12,
                  }}>
                    <img src={editing.img} alt={editing.name} width={52} height={52} style={{ objectFit: 'contain' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 900 }}>{activeName}</div>
                      <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                        {activeTypes.map(t => <TypeBadge key={t} type={t} />)}
                      </div>
                    </div>
                    {/* メガシンカ */}
                    {megaForms && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                        <button
                          onClick={() => updateSlot(editingSlot, { isMega: !editing.isMega, megaFormIndex: 0 })}
                          style={{
                            padding: '5px 12px', border: 'none', borderRadius: T.r1,
                            cursor: 'pointer', fontSize: 11, fontWeight: 700,
                            background: editing.isMega ? T.bad : T.bgSub,
                            color: editing.isMega ? '#fff' : T.ink2,
                          }}
                        >{editing.isMega ? 'メガ中' : 'メガシンカ'}</button>
                        {editing.isMega && megaForms.length > 1 && (
                          <div style={{ display: 'flex', gap: 4 }}>
                            {megaForms.map((_, idx) => (
                              <button key={idx}
                                onClick={() => updateSlot(editingSlot, { megaFormIndex: idx })}
                                style={{
                                  padding: '3px 10px', border: `1px solid ${T.border}`,
                                  borderRadius: T.r1, cursor: 'pointer', fontSize: 11,
                                  background: editing.megaFormIndex === idx ? T.primary : T.surface,
                                  color: editing.megaFormIndex === idx ? '#fff' : T.ink2,
                                }}
                              >{idx === 0 ? 'X' : 'Y'}</button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 性格 + 持ち物 */}
                  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                    <div style={{ flex: 1 }}>
                      <SectionLabel>性格</SectionLabel>
                      <select
                        value={editing.nature}
                        onChange={e => updateSlot(editingSlot, { nature: e.target.value })}
                        style={{
                          width: '100%', padding: '7px 8px',
                          border: `1px solid ${T.border}`, borderRadius: T.r2,
                          fontSize: 13, background: T.surface, color: T.ink,
                        }}
                      >
                        {NATURES.map(n => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: 2 }}>
                      <SectionLabel>持ち物</SectionLabel>
                      <TextSearch
                        options={allItems} value={editing.item}
                        onChange={val => updateSlot(editingSlot, { item: val })}
                        placeholder="持ち物を検索..."
                      />
                    </div>
                  </div>

                  {/* 努力値 */}
                  <SectionLabel>
                    努力値（合計: {Object.values(editing.ev).reduce((a, b) => a + b, 0)} / 66）
                  </SectionLabel>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px 10px', marginBottom: 12 }}>
                    {Object.entries(STAT_LABELS).map(([key, label]) => {
                      const val = editing.ev[key];
                      const otherTotal = Object.entries(editing.ev).reduce((s, [k, v]) => k === key ? s : s + v, 0);
                      const setVal = v => updateSlot(editingSlot, { ev: { ...editing.ev, [key]: Math.min(32, Math.min(66 - otherTotal, Math.max(0, v))) } });
                      return (
                        <div key={key}>
                          <div style={{ fontSize: 10, color: T.ink3, marginBottom: 3 }}>{label}</div>
                          <div style={{ display: 'flex', gap: 2, marginBottom: 3 }}>
                            <button onClick={() => setVal(0)} style={{
                              flex: 1, padding: '3px 0', fontSize: 11, fontWeight: 700,
                              border: `1px solid ${T.border}`, borderRadius: T.r1,
                              background: val === 0 ? T.bgSub : T.surface,
                              color: val === 0 ? T.ink2 : T.muted, cursor: 'pointer',
                            }}>0</button>
                            <button onClick={() => setVal(32)} style={{
                              flex: 1, padding: '3px 0', fontSize: 11, fontWeight: 700,
                              border: `1px solid ${val === 32 ? T.primary : T.border}`, borderRadius: T.r1,
                              background: val === 32 ? T.primary : T.surface,
                              color: val === 32 ? '#fff' : T.muted, cursor: 'pointer',
                            }}>32</button>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <button onClick={() => setVal(val - 1)} style={{
                              width: 24, height: 28, border: `1px solid ${T.border}`, borderRadius: T.r1,
                              background: T.surface, cursor: 'pointer', fontSize: 15, color: T.ink2, flexShrink: 0,
                            }}>−</button>
                            <input
                              type="number" min={0} max={32}
                              value={val}
                              onChange={e => setVal(parseInt(e.target.value) || 0)}
                              style={{
                                flex: 1, minWidth: 0, padding: '5px 0',
                                border: `1px solid ${T.border}`, borderRadius: T.r1,
                                fontSize: 13, fontFamily: T.fontMono,
                                background: T.surface, color: T.ink,
                                textAlign: 'center',
                              }}
                            />
                            <button onClick={() => setVal(val + 1)} style={{
                              width: 24, height: 28, border: `1px solid ${T.border}`, borderRadius: T.r1,
                              background: T.surface, cursor: 'pointer', fontSize: 15, color: T.ink2, flexShrink: 0,
                            }}>＋</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* わざ */}
                  <SectionLabel>わざ（最大4つ）</SectionLabel>
                  {(() => {
                    const metaPokemon = meta.find(p => p.id === editing.id);
                    const metaRates = Object.fromEntries((metaPokemon?.moves || []).map(m => [m.name, m.rate]));
                    const learnNames = learnsetsData[editing.id] || metaPokemon?.moves?.map(m => m.name) || [];
                    return [0, 1, 2, 3].map(mi => (
                      <MoveSearchSelect
                        key={mi}
                        value={editing.moves[mi] || ''}
                        onChange={v => {
                          const newMoves = [...editing.moves];
                          newMoves[mi] = v;
                          updateSlot(editingSlot, { moves: newMoves });
                        }}
                        options={learnNames}
                        metaRates={metaRates}
                        placeholder={`── わざ ${mi + 1} ──`}
                      />
                    ));
                  })()}
                </>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
