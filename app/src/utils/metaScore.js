import { calcDamage, calcStat } from './damageCalc';
import { getNatureMultiplier } from '../data/natures';
import { getEffectiveness } from '../data/typeChart';

const LEVEL = 50;

function nat(name, stat) {
  return getNatureMultiplier(name, stat);
}

// movesDB内のどのカテゴリかを考慮しつつ、防御側タイプへの有効打を最大化する技を選ぶ
function pickBestMove(moveNames, movesDB, defTypes, atkTypes, atkBaseStats) {
  let best = null;
  let bestEffPow = -1;

  for (const name of moveNames) {
    const m = movesDB[name];
    if (!m || m.category === 'status' || !m.power) continue;
    const eff = getEffectiveness(m.type, defTypes);
    if (eff === 0) continue;
    const effPow = m.power * eff;
    if (effPow > bestEffPow) { bestEffPow = effPow; best = { name, ...m }; }
  }

  // 技不明 → STABタイプで推定(威力80)
  if (!best) {
    const usePhys = (atkBaseStats.atk ?? 0) >= (atkBaseStats.spa ?? 0);
    for (const type of atkTypes) {
      const eff = getEffectiveness(type, defTypes);
      if (eff === 0) continue;
      if (80 * eff > bestEffPow) {
        bestEffPow = 80 * eff;
        best = { name: '', type, category: usePhys ? 'physical' : 'special', power: 80 };
      }
    }
  }

  return best;
}

function calcOneDamage(atkBase, atkNature, atkEV, atkAbility, atkItem, atkTypes, move, defBase, defNature, defEV) {
  const isPhys = move.category === 'physical';
  const aKey = isPhys ? 'atk' : 'spa';
  const dKey = isPhys ? 'def' : 'spd';
  const atkStat = calcStat(atkBase[aKey], atkEV[aKey] || 0, LEVEL, nat(atkNature, aKey), aKey);
  const defStat = calcStat(defBase[dKey], defEV[dKey] || 0, LEVEL, nat(defNature, dKey), dKey);
  return calcDamage({
    level: LEVEL, atkStat, defStat,
    power: move.power, atkTypes,
    moveType: move.type, moveName: move.name, moveCategory: move.category,
    defTypes: defBase._types,
    ability: atkAbility, item: atkItem,
  });
}

/**
 * パーティ1体 vs メタ1体の1v1スコアを計算する
 * @returns {number} -2〜+2
 */
export function calcMatchupScore(partyPoke, metaPoke, movesDB) {
  if (!partyPoke?.baseStats?.hp || !metaPoke?.baseStats?.hp) return 0;

  const mEV      = metaPoke.evDistributions?.[0]?.ev   ?? {};
  const mNature  = metaPoke.natures?.[0]?.name          ?? 'まじめ';
  const mAbility = metaPoke.abilities?.[0]?.name         ?? '';
  const mItem    = metaPoke.items?.[0]?.name             ?? '';
  const pEV      = partyPoke.ev                          ?? {};

  // defTypes をbaseStatsに添付（calcOneDamageに渡す）
  const pBase = { ...partyPoke.baseStats, _types: partyPoke.types };
  const mBase = { ...metaPoke.baseStats,  _types: metaPoke.types  };

  // HP / 素早さ
  const pHP  = calcStat(partyPoke.baseStats.hp,  pEV.hp  || 0, LEVEL, 1, 'hp');
  const mHP  = calcStat(metaPoke.baseStats.hp,   mEV.hp  || 0, LEVEL, 1, 'hp');
  const pSpe = calcStat(partyPoke.baseStats.spe, pEV.spe || 0, LEVEL, nat(partyPoke.nature, 'spe'), 'spe');
  const mSpe = calcStat(metaPoke.baseStats.spe,  mEV.spe || 0, LEVEL, nat(mNature, 'spe'), 'spe');
  const pFaster = pSpe >= mSpe;

  // 最適技を選ぶ
  const pMoveNames = partyPoke.moves?.filter(Boolean) ?? [];
  const mMoveNames = (metaPoke.moves ?? []).map(m => m.name);
  const pMove = pickBestMove(pMoveNames, movesDB, metaPoke.types, partyPoke.types, partyPoke.baseStats);
  const mMove = pickBestMove(mMoveNames, movesDB, partyPoke.types, metaPoke.types, metaPoke.baseStats);
  if (!pMove || !mMove) return 0;

  // ダメージ計算
  const dmgPtoM = calcOneDamage(pBase, partyPoke.nature, pEV, partyPoke.ability, partyPoke.item, partyPoke.types, pMove, mBase, mNature, mEV);
  const dmgMtoP = calcOneDamage(mBase, mNature, mEV, mAbility, mItem, metaPoke.types, mMove, pBase, partyPoke.nature, pEV);
  if (!dmgPtoM || !dmgMtoP) return 0;

  // 1v1シミュレーション（最大ダメージで計算）
  let pHP_rem = pHP, mHP_rem = mHP, winner = null;
  for (let i = 0; i < 12; i++) {
    if (pFaster) {
      mHP_rem -= dmgPtoM.max;
      if (mHP_rem <= 0) { winner = 'P'; break; }
      pHP_rem -= dmgMtoP.max;
      if (pHP_rem <= 0) { winner = 'M'; break; }
    } else {
      pHP_rem -= dmgMtoP.max;
      if (pHP_rem <= 0) { winner = 'M'; break; }
      mHP_rem -= dmgPtoM.max;
      if (mHP_rem <= 0) { winner = 'P'; break; }
    }
  }

  if (!winner) return 0; // 膠着 → 互角

  if (winner === 'P') {
    return (pHP_rem / pHP) > 0.5 ? 2 : 1;  // HP半分超残 → ◎、それ以下 → ○
  } else {
    return (mHP_rem / mHP) > 0.5 ? -2 : -1; // 相手HP半分超残 → ×、それ以下 → △
  }
}
