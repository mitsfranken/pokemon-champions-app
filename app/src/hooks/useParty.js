import { useState, useEffect } from 'react';

const STORAGE_KEY = 'pkch_parties_v2';
const MAX_SLOTS = 6;

const emptySlot = () => ({
  id: null, name: '', types: [], baseStats: {},
  nature: 'まじめ', ev: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
  moves: [], item: '', ability: '', img: '',
  isMega: false, megaFormIndex: 0,
});

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const newParty = (name = 'パーティ1') => ({
  id: uid(),
  name,
  slots: Array.from({ length: MAX_SLOTS }, emptySlot),
});

function loadInitial() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const { parties, activeId } = JSON.parse(saved);
      return { parties, activeId };
    }
    // 旧データ移行
    const old = localStorage.getItem('pkch_party');
    if (old) {
      const slots = JSON.parse(old);
      const p = { id: crypto.randomUUID(), name: 'パーティ1', slots };
      return { parties: [p], activeId: p.id };
    }
  } catch {}
  const p = newParty('パーティ1');
  return { parties: [p], activeId: p.id };
}

export function useParty() {
  const [{ parties, activeId }, setState] = useState(loadInitial);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ parties, activeId }));
  }, [parties, activeId]);

  const active = parties.find(p => p.id === activeId) ?? parties[0];
  const party = active?.slots ?? [];

  const setParties = fn => setState(s => ({ ...s, parties: fn(s.parties) }));
  const setActiveId = id => setState(s => ({ ...s, activeId: id }));

  const updateActive = fn =>
    setParties(ps => ps.map(p => p.id === active.id ? { ...p, slots: fn(p.slots) } : p));

  const setPokemon = (slotIndex, pokemon) =>
    updateActive(slots => slots.map((s, i) => i === slotIndex ? { ...emptySlot(), ...pokemon } : s));

  const updateSlot = (slotIndex, updates) =>
    updateActive(slots => slots.map((s, i) => i === slotIndex ? { ...s, ...updates } : s));

  const clearSlot = (slotIndex) =>
    updateActive(slots => slots.map((s, i) => i === slotIndex ? emptySlot() : s));

  const addParty = () => {
    const p = newParty(`パーティ${parties.length + 1}`);
    setState(s => ({ parties: [...s.parties, p], activeId: p.id }));
  };

  const deleteParty = (id) => {
    if (parties.length <= 1) return;
    const next = parties.find(p => p.id !== id);
    setState(s => ({
      parties: s.parties.filter(p => p.id !== id),
      activeId: s.activeId === id ? next.id : s.activeId,
    }));
  };

  const renameParty = (id, name) =>
    setParties(ps => ps.map(p => p.id === id ? { ...p, name } : p));

  return {
    party, parties, activeId,
    setActiveId, addParty, deleteParty, renameParty,
    setPokemon, updateSlot, clearSlot,
  };
}
