import { useState } from 'react';
import { useParty } from './hooks/useParty';
import { useMeta } from './hooks/useMeta';
import { PartyBox } from './components/PartyBox';
import { DamageCalc } from './components/DamageCalc';
import { MetaAnalysis } from './components/MetaAnalysis';
import { TabBar } from './components/UI';
import { T } from './tokens';

export default function App() {
  const [tab, setTab] = useState('party');
  const { party, parties, activeId, setActiveId, addParty, deleteParty, renameParty, setPokemon, updateSlot, clearSlot } = useParty();
  const { meta, loading } = useMeta();

  if (loading) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        height: '100%', gap: 12, color: T.ink3,
      }}>
        <div style={{ fontSize: 13 }}>データ読み込み中...</div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: 430,
      margin: '0 auto',
      height: '100%',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      background: T.bg,
    }}>
      {/* コンテンツ領域 */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {tab === 'party' && (
          <div style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}>
            <PartyBox
              party={party} meta={meta}
              parties={parties} activeId={activeId}
              setActiveId={setActiveId} addParty={addParty}
              deleteParty={deleteParty} renameParty={renameParty}
              setPokemon={setPokemon} updateSlot={updateSlot} clearSlot={clearSlot}
            />
          </div>
        )}
        {tab === 'damage' && (
          <div style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}>
            <DamageCalc party={party} meta={meta} />
          </div>
        )}
        {tab === 'meta' && (
          <div style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}>
            <MetaAnalysis party={party} meta={meta} />
          </div>
        )}
      </div>

      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}
