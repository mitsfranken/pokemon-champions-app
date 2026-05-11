import { useState, useEffect, useMemo } from 'react';
import { getDefenseChart } from '../data/typeChart';
import { TYPE_JP, TYPE_COLORS } from '../constants/types';
import { calcMatchupScore } from '../utils/metaScore';
import { Card, SectionLabel, TypeBadge, AppHeader } from './UI';
import { T } from '../tokens';

// ---- 5段階スコア定義 ----
const MATCH_LEVELS = [
  { score: 2,  bg: '#2a7a4a', color: '#fff', symbol: '◎', label: '大有利' },
  { score: 1,  bg: '#a8d8b0', color: '#1a5a2a', symbol: '○', label: '有利'   },
  { score: 0,  bg: '#f0f0f0', color: '#888',    symbol: '−', label: '互角'   },
  { score: -1, bg: '#f5d0c8', color: '#8a2000', symbol: '△', label: '不利'   },
  { score: -2, bg: '#c83020', color: '#fff',    symbol: '×', label: '大不利' },
];

function matchLevel(score) {
  return MATCH_LEVELS.find(m => m.score === Math.max(-2, Math.min(2, score))) ?? MATCH_LEVELS[2];
}


function MatchCell({ score }) {
  const m = matchLevel(score);
  return (
    <div title={m.label} style={{
      width: 32, height: 32, borderRadius: 6,
      background: m.bg, color: m.color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 13, fontWeight: 700, flexShrink: 0,
    }}>{m.symbol}</div>
  );
}

function ScoreTag({ score }) {
  const color = score > 0 ? '#2a7a4a' : score < 0 ? '#c83020' : '#888';
  return (
    <span style={{ fontWeight: 700, fontSize: 13, color, fontVariantNumeric: 'tabular-nums' }}>
      {score > 0 ? `+${score}` : score}
    </span>
  );
}

export function MetaAnalysis({ party, meta }) {
  const [movesDB, setMovesDB] = useState(null);
  const filledParty = party.filter(p => p.id);
  const topMeta = meta.slice(0, 20);

  useEffect(() => {
    fetch('/moves.json')
      .then(r => r.json())
      .then(setMovesDB)
      .catch(() => setMovesDB({}));
  }, []);

  // マトリクスのスコアを計算（movesDB読み込み後）
  const matrix = useMemo(() => {
    if (!movesDB || filledParty.length === 0) return null;
    return filledParty.map(p =>
      topMeta.map(m => calcMatchupScore(p, m, movesDB))
    );
  }, [movesDB, filledParty, topMeta]);

  // 推奨補完（パーティにいないメタポケで弱点カバー率が高いもの）
  const recommended = useMemo(() => {
    const weakTypes = new Set(
      filledParty.flatMap(p => {
        const chart = getDefenseChart(p.types);
        return Object.entries(chart)
          .filter(([, v]) => v >= 2)
          .map(([t]) => t);
      })
    );
    return meta
      .filter(m => !filledParty.find(p => p.id === m.id))
      .map(m => {
        const chart = getDefenseChart(m.types);
        const cover = [...weakTypes].filter(t => (chart[t] ?? 1) < 1).length;
        return { ...m, cover };
      })
      .filter(m => m.cover > 0)
      .sort((a, b) => b.cover - a.cover)
      .slice(0, 6);
  }, [filledParty, meta]);

  if (filledParty.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', paddingBottom: 70 }}>
        <AppHeader title="メタ分析" subtitle="環境上位ポケモンとの相性" />
        <div style={{ padding: 24, color: T.ink3, fontSize: 13 }}>パーティにポケモンを登録してください。</div>
      </div>
    );
  }

  const loading = !movesDB || !matrix;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', paddingBottom: 70 }}>
      <AppHeader title="メタ分析" subtitle="環境上位ポケモンとの相性" />

      {/* 凡例 */}
      <div style={{ display: 'flex', gap: 8, padding: '12px 16px', flexWrap: 'wrap' }}>
        {MATCH_LEVELS.map(m => (
          <span key={m.score} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#666' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 20, height: 20, borderRadius: 4, background: m.bg, color: m.color, fontSize: 11, fontWeight: 700 }}>{m.symbol}</span>
            {m.label}
          </span>
        ))}
        {loading && <span style={{ fontSize: 11, color: '#aaa' }}>計算中...</span>}
      </div>

      {/* マトリクス */}
      <div style={{ overflowX: 'auto', padding: '0 16px' }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: 4, fontSize: 12 }}>
          <thead>
            <tr>
              <td style={{ width: 32 }} />
              {filledParty.map((p, i) => (
                <th key={i} style={{ width: 32, padding: 0, textAlign: 'center' }}>
                  <img src={p.img} alt={p.name} width={28} height={28}
                    title={p.name}
                    style={{ objectFit: 'contain', display: 'block', margin: '0 auto' }} />
                </th>
              ))}
              <th style={{ padding: '0 6px', color: '#888', fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap' }}>合計</th>
            </tr>
          </thead>
          <tbody>
            {topMeta.map((enemy, mi) => {
              const rowScores = matrix ? filledParty.map((_, pi) => matrix[pi][mi]) : [];
              const rowTotal = rowScores.reduce((s, v) => s + v, 0);
              return (
                <tr key={enemy.id ?? mi}>
                  <td style={{ padding: '2px 4px 2px 0' }}>
                    <img src={enemy.img} alt={enemy.name} width={28} height={28}
                      title={`${enemy.rank}位 ${enemy.name}`}
                      style={{ objectFit: 'contain' }} />
                  </td>
                  {filledParty.map((_, pi) => (
                    <td key={pi} style={{ padding: 2 }}>
                      {matrix
                        ? <MatchCell score={matrix[pi][mi]} />
                        : <div style={{ width: 32, height: 32, borderRadius: 6, background: '#f0f0f0' }} />
                      }
                    </td>
                  ))}
                  <td style={{ padding: '0 6px', textAlign: 'right' }}>
                    {matrix ? <ScoreTag score={rowTotal} /> : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {matrix && (
            <tfoot>
              <tr>
                <td style={{ padding: '4px 0', color: '#888', fontSize: 11 }}>合計</td>
                {filledParty.map((_, pi) => {
                  const colTotal = topMeta.reduce((s, _, mi) => s + matrix[pi][mi], 0);
                  return (
                    <td key={pi} style={{ textAlign: 'center', padding: '4px 2px' }}>
                      <ScoreTag score={colTotal} />
                    </td>
                  );
                })}
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* 補完候補 */}
      {recommended.length > 0 && (
        <section style={{ padding: '16px 16px 0' }}>
          <h3 style={{ fontSize: 14, marginBottom: 10 }}>推奨補完（弱点カバー）</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {recommended.map(p => (
              <div key={p.id} style={{ border: '1px solid #e8e8e8', borderRadius: 10, padding: '8px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <img src={p.img} alt={p.name} width={44} height={44} style={{ objectFit: 'contain' }} />
                <div style={{ fontSize: 11, fontWeight: 700, textAlign: 'center', lineHeight: 1.3, wordBreak: 'break-all' }}>{p.name}</div>
                <div style={{ fontSize: 10, color: '#2a7a4a', fontWeight: 700, whiteSpace: 'nowrap' }}>{p.cover}タイプ対応</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
