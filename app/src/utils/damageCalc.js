import { getEffectiveness } from '../data/typeChart';

// チャンピオンズ固有の実数値計算式
// EV(能力ポイント)は0〜32、IVは31固定、EVは2倍で効く
export function calcStat(base, ev, level, natureMult, statKey) {
  const inner = Math.floor((base * 2 + ev * 2 + 31) * level / 100);
  if (statKey === 'hp') return inner + level + 10;
  return Math.floor((inner + 5) * (natureMult ?? 1));
}

// パンチ技リスト（てつのこぶし対象）
const PUNCH_MOVES = new Set([
  'ドレインパンチ','マッハパンチ','かみなりパンチ','ほのおのパンチ','こおりのパンチ',
  'メガトンパンチ','ばくれつパンチ','スカイアッパー','バレットパンチ','シャドーパンチ',
  'アイスハンマー','コメットパンチ','ポイズンジャブ','ストームスロー',
]);

// 特性による攻撃補正
export function getAbilityMult(ability, moveName, moveType, movePower, atkTypes) {
  switch (ability) {
    case 'てつのこぶし':
      return PUNCH_MOVES.has(moveName) ? 1.2 : 1;
    case 'テクニシャン':
      return movePower <= 60 ? 1.5 : 1;
    case 'てきおうりょく':
      return atkTypes.includes(moveType) ? 4/3 : 1; // STAB 2x の代わりに×4/3追加
    case 'すてみ':
      return 1.2; // 反動技対象（簡略化）
    case 'ちからもち': case 'ヨガパワー':
      return 1; // 攻撃実数値を2倍にする特性（stat計算側で対応が必要）
    case 'はりきり':
      return 1.5; // 物理の威力1.5倍（命中は0.8倍）
    default:
      return 1;
  }
}

// 持ち物による攻撃補正
const TYPE_ITEMS = {
  'くろおび': 'fighting', 'もくたん': 'fire', 'しんぴのしずく': 'water',
  'きせきのたね': 'grass', 'じしゃく': 'electric', 'とけないこおり': 'ice',
  'どくバリ': 'poison', 'やわらかいすな': 'ground', 'するどいくちばし': 'flying',
  'まがったスプーン': 'psychic', 'シルクのスカーフ': 'normal', 'ぎんのこな': 'bug',
  'かたいいし': 'rock', 'のろいのおふだ': 'ghost', 'りゅうのキバ': 'dragon',
  'くろいめがね': 'dark', 'メタルコート': 'steel', 'ようせいのはね': 'fairy',
  'タイプ強化系': null, // ユーザーが「タイプ強化系」と選んだ場合は moveType で判定
};

export function getItemMult(item, moveType, moveCategory) {
  if (!item) return 1;
  if (item === 'いのちのたま') return 1.3;
  if (item === 'こだわりハチマキ' && moveCategory === 'physical') return 1.5;
  if (item === 'こだわりメガネ' && moveCategory === 'special') return 1.5;
  if (item === 'タイプ強化系') return 1.2; // タイプ一致前提
  const boostType = TYPE_ITEMS[item];
  if (boostType && boostType === moveType) return 1.2;
  return 1;
}

const GRASSY_TERRAIN_HALVED = new Set(['じしん', 'じならし', 'マグニチュード']);

export function calcDamage({
  level = 50,
  atkStat,
  defStat,
  power,
  atkTypes,
  moveType,
  moveName = '',
  moveCategory = 'physical',
  defTypes,
  ability = '',
  item = '',
  isCritical = false,
  isBurned = false,
  weather = null,
  field = null,
}) {
  if (!power || !atkStat || !defStat) return null;

  // 基本ダメージ
  let base = Math.floor(Math.floor(Math.floor(2 * level / 5 + 2) * power * atkStat / defStat) / 50) + 2;

  // 天気
  if (weather === 'rain') {
    if (moveType === 'water') base = Math.floor(base * 1.5);
    if (moveType === 'fire')  base = Math.floor(base * 0.5);
  } else if (weather === 'sun') {
    if (moveType === 'fire')  base = Math.floor(base * 1.5);
    if (moveType === 'water') base = Math.floor(base * 0.5);
  }

  // フィールド
  if (field === 'electric' && moveType === 'electric') base = Math.floor(base * 1.3);
  if (field === 'grassy') {
    if (moveType === 'grass') base = Math.floor(base * 1.3);
    if (GRASSY_TERRAIN_HALVED.has(moveName)) base = Math.floor(base * 0.5);
  }
  if (field === 'psychic' && moveType === 'psychic') base = Math.floor(base * 1.3);
  if (field === 'misty'   && moveType === 'dragon')  base = Math.floor(base * 0.5);

  // 急所・やけど
  if (isCritical) base = Math.floor(base * 1.5);
  if (isBurned && moveCategory === 'physical') base = Math.floor(base * 0.5);

  // Champions方式: 乱数 → 特性 → 持ち物 → STAB → タイプ相性（各ステップでfloor）
  const abilityMult = getAbilityMult(ability, moveName, moveType, power, atkTypes);
  const itemMult    = getItemMult(item, moveType, moveCategory);
  const stabMult    = atkTypes.includes(moveType) ? 1.5 : 1;
  const effectiveness = getEffectiveness(moveType, defTypes);

  function applyChain(b) {
    let d = b;
    if (abilityMult !== 1) d = Math.floor(d * abilityMult);
    if (itemMult    !== 1) d = Math.floor(d * itemMult);
    if (stabMult    !== 1) d = Math.floor(d * stabMult);
    if (effectiveness !== 1) d = Math.floor(d * effectiveness);
    return d;
  }

  const max = applyChain(base);
  const min = applyChain(Math.floor(base * 0.85));

  return { min, max, effectiveness };
}
