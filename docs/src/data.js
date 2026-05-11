// Sample data for design mock
window.MOCK = {
  party: [
    { name:'ローブシン',  types:['fighting'],        img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/534.png',  nature:'いじっぱり', item:'くろおび',     isMega:false },
    { name:'ブリジュラス', types:['steel','dragon'],  img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/1018.png', nature:'ひかえめ',   item:'とつげきチョッキ', isMega:false },
    { name:'ガブリアス',  types:['dragon','ground'],  img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/445.png',  nature:'ようき',     item:'',            isMega:true  },
    { name:'ミミッキュ',  types:['ghost','fairy'],    img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/778.png',  nature:'ようき',     item:'のろいのおふだ', isMega:false },
    { name:'ゲッコウガ',  types:['water','dark'],     img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/658.png',  nature:'おくびょう', item:'',            isMega:false },
    null,
  ],

  metaTop: [
    { name:'ガブリアス',  types:['dragon','ground'],  img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/445.png',  rate:'18.2%', score: 3 },
    { name:'ブリジュラス', types:['steel','dragon'],  img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/1018.png', rate:'15.7%', score: 1 },
    { name:'ローブシン',  types:['fighting'],          img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/534.png',  rate:'13.4%', score: 2 },
    { name:'ミミッキュ',  types:['ghost','fairy'],    img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/778.png',  rate:'11.2%', score:-1 },
    { name:'ウーラオス', types:['fighting','water'],   img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/892.png',  rate:'9.8%',  score:-2 },
    { name:'ゲッコウガ',  types:['water','dark'],     img:'https://img.gamewith.jp/article_tools/pokemon-champions/gacha/658.png',  rate:'8.1%',  score: 0 },
  ],

  damage: {
    atk: { name:'ローブシン', types:['fighting'], nature:'いじっぱり', atk:211, item:'くろおび', ability:'てつのこぶし' },
    def: { name:'ブリジュラス', types:['steel','dragon'], nature:'ひかえめ', def:150, hp:197, item:'' },
    move: { name:'ドレインパンチ', type:'fighting', category:'physical', power:75 },
    result: { min:170, max:204, minPct:86.3, maxPct:103.6, hits:1, isOneshot:true, effectiveness:2 },
  },
};
