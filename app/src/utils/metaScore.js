import { calcDamage, calcStat } from './damageCalc';
import { getNatureMultiplier } from '../data/natures';
import { getEffectiveness } from '../data/typeChart';
import { getMegaData } from '../data/megaEvolutions';

const LEVEL = 50;
// メガストーン使用率がこの閾値以上ならメガシンカを適用
const MEGA_THRESHOLD = 0.5;

function nat(name, stat) {
  return getNatureMultiplier(name, stat);
}

// メタポケモンのメガシンカ判定：ナイト系アイテムが50%超ならメガ種族値を返す
function getMetaActiveForm(metaPoke) {
  const topItem = metaPoke.items?.[0];
  if (!topItem) return { baseStats: metaPoke.baseStats, types: metaPoke.types };

  const rate = parseFloat(topItem.rate) / 100;
  const isMegaStone = topItem.name.endsWith('ナイト');

  if (rate >= MEGA_THRESHOLD && isMegaStone) {
    const megaData = getMegaData(metaPoke.id, 0);
    if (megaData) {
      return {
        baseStats: megaData.bs,
        types: megaData.types || metaPoke.types,
      };
    }
  }
  return { baseStats: metaPoke.baseStats, types: metaPoke.types };
}

/**
 * 技選択: 使用率加重 × タイプ相性 × STAB × 威力 でスコア化して最善技を返す
 * moveRates: { 技名: "XX.X%" } — メタポケモン側は提供、パーティ側は空オブジェクト
 */
function pickBestMove(moveNames, movesDB, defTypes, atkTypes, atkBaseStats, moveRates = {}) {
  let best = null;
  let bestScore = -1;

  for (const name of moveNames) {
    const m = movesDB[name];
    if (!m || m.category === 'status' || !m.power) continue;
    const eff = getEffectiveness(m.type, defTypes);
    if (eff === 0) continue;
    const stab = atkTypes.includes(m.type) ? 1.5 : 1;
    const usage = moveRates[name] ? parseFloat(moveRates[name]) / 100 : 1.0;
    const score = m.power * eff * stab * usage;
    if (score > bestScore) { bestScore = score; best = { name, ...m }; }
  }

  // 技未登録フォールバック: STABタイプで威力80相当を推定
  if (!best) {
    const usePhys = (atkBaseStats.atk ?? 0) >= (atkBaseStats.spa ?? 0);
    for (const type of atkTypes) {
      const eff = getEffectiveness(type, defTypes);
      if (eff === 0) continue;
      const score = 80 * eff * 1.5;
      if (score > bestScore) {
        bestScore = score;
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

function avgDmg(dmg) {
  return (dmg.min + dmg.max) / 2;
}

/**
 * パーティ1体 vs メタ1体の1v1スコア (-2〜+2)
 */
export function calcMatchupScore(partyPoke, metaPoke, movesDB) {
  if (!partyPoke?.baseStats?.hp || !metaPoke?.baseStats?.hp) return 0;

  // メタポケモン: メガシンカ適用判定
  const metaForm = getMetaActiveForm(metaPoke);

  const mEV      = metaPoke.evDistributions?.[0]?.ev   ?? {};
  const mNature  = metaPoke.natures?.[0]?.name          ?? 'まじめ';
  const mAbility = metaForm.baseStats === metaPoke.baseStats
    ? (metaPoke.abilities?.[0]?.name ?? '')
    : (getMegaData(metaPoke.id, 0)?.ability ?? metaPoke.abilities?.[0]?.name ?? '');
  const mItem    = metaPoke.items?.[0]?.name             ?? '';
  const pEV      = partyPoke.ev                          ?? {};

  const pBase = { ...partyPoke.baseStats, _types: partyPoke.types };
  const mBase = { ...metaForm.baseStats,  _types: metaForm.types  };

  const pHP  = calcStat(partyPoke.baseStats.hp,  pEV.hp  || 0, LEVEL, 1, 'hp');
  const mHP  = calcStat(metaForm.baseStats.hp,   mEV.hp  || 0, LEVEL, 1, 'hp');
  const pSpe = calcStat(partyPoke.baseStats.spe, pEV.spe || 0, LEVEL, nat(partyPoke.nature, 'spe'), 'spe');
  const mSpe = calcStat(metaForm.baseStats.spe,  mEV.spe || 0, LEVEL, nat(mNature, 'spe'), 'spe');
  const pFaster = pSpe >= mSpe;

  // 技選択: パーティは登録技（使用率なし）、メタは使用率加重
  const pMoveNames  = partyPoke.moves?.filter(Boolean) ?? [];
  const mMoveNames  = (metaPoke.moves ?? []).map(m => m.name);
  const mMoveRates  = Object.fromEntries((metaPoke.moves ?? []).map(m => [m.name, m.rate]));

  const pMove = pickBestMove(pMoveNames, movesDB, metaForm.types,    partyPoke.types, partyPoke.baseStats, {});
  const mMove = pickBestMove(mMoveNames, movesDB, partyPoke.types, metaForm.types,    metaForm.baseStats,  mMoveRates);
  if (!pMove || !mMove) return 0;

  // ダメージ計算（平均値を使用）
  const dmgPtoM = calcOneDamage(pBase, partyPoke.nature, pEV, partyPoke.ability, partyPoke.item, partyPoke.types, pMove, mBase, mNature, mEV);
  const dmgMtoP = calcOneDamage(mBase, mNature, mEV, mAbility, mItem, metaForm.types, mMove, pBase, partyPoke.nature, pEV);
  if (!dmgPtoM || !dmgMtoP) return 0;

  const atkDmg = avgDmg(dmgPtoM);
  const defDmg = avgDmg(dmgMtoP);

  // 1v1シミュレーション（平均ダメージ）
  let pHP_rem = pHP, mHP_rem = mHP, winner = null;
  for (let i = 0; i < 12; i++) {
    if (pFaster) {
      mHP_rem -= atkDmg;
      if (mHP_rem <= 0) { winner = 'P'; break; }
      pHP_rem -= defDmg;
      if (pHP_rem <= 0) { winner = 'M'; break; }
    } else {
      pHP_rem -= defDmg;
      if (pHP_rem <= 0) { winner = 'M'; break; }
      mHP_rem -= atkDmg;
      if (mHP_rem <= 0) { winner = 'P'; break; }
    }
  }

  if (!winner) return 0;

  if (winner === 'P') {
    return (pHP_rem / pHP) > 0.5 ? 2 : 1;
  } else {
    return (mHP_rem / mHP) > 0.5 ? -2 : -1;
  }
}
