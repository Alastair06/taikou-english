/**
 * 太阁英语立志传 v55 · 精简存档层、正统名将名刀坐骑、道场特权、名将札与现实兑换券
 * 完全向后兼容旧版 taikou_english_progress_v2 / taikou_english_hero_v2 / TAIKOU1: 存档码
 */

(function() {
  window.TAIKOU_RANKS = [
    { id: 'r1', title: '草鞋小厮', reqMerit: 0 },
    { id: 'r2', title: '足轻组头', reqMerit: 100 },
    { id: 'r3', title: '足轻大将', reqMerit: 300 },
    { id: 'r4', title: '侍大将', reqMerit: 600 },
    { id: 'r5', title: '部将', reqMerit: 1100 },
    { id: 'r6', title: '家老', reqMerit: 1800 },
    { id: 'r7', title: '城主', reqMerit: 2800 },
    { id: 'r8', title: '大名', reqMerit: 4200 },
    { id: 'r9', title: '太阁', reqMerit: 6000 }
  ];

  // v55 正统《太阁立志传》五阶名将（去除被动叠秒数，改为主动奥义 + 简洁战国短句）
  window.TAIKOU_GENERALS = [
    {
      id: 'tokichiro',
      name: '木下藤吉郎',
      tierLabel: '一阶 · 足轻',
      school: '草鞋足轻 · 练刀',
      perkTitle: '',
      perkDesc: '草鞋起步，一刀一刀练熟单词',
      ultId: '',
      ultName: '',
      ultDesc: '无大招，一刀一刀练熟单词',
      cost: 0,
      timeBonus: 0,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/portraits/tokichiro.jpg',
      sprite: 'assets/characters/tokichiro.png',
      flipHero: true,
      weaponStyle: 'katana',
      calls: ['斩！', '快斩！', '漂亮！'],
      desc: '草鞋起步，纯练基本功。'
    },
    {
      id: 'toshiie',
      name: '前田利家',
      tierLabel: '二阶 · 侍大将',
      school: '枪之又左 · 赤枪',
      perkTitle: '朱枪扫阵',
      perkDesc: '3连斩蓄满：挑飞 2 个错项',
      ultId: 'spear_sweep',
      ultName: '朱枪扫阵',
      ultDesc: '挑飞 2 个错误选项',
      cost: 160,
      timeBonus: 0,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/portraits/toshiie.jpg',
      sprite: 'assets/characters/tokichiro.png',
      flipHero: true,
      weaponStyle: 'spear',
      calls: ['刺！', '长枪破！', '枪之又左！'],
      desc: '赤枪又左，一枪挑飞两个假选项。'
    },
    {
      id: 'koroku',
      name: '蜂须贺小六',
      tierLabel: '三阶 · 川并众',
      school: '墨俣先锋 · 忍具',
      perkTitle: '忍法烟玉',
      perkDesc: '3连斩蓄满：定住时间 5 秒并慢读',
      ultId: 'smoke_freeze',
      ultName: '忍法烟玉',
      ultDesc: '定住时间 5 秒并慢读提示',
      cost: 380,
      timeBonus: 0,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/portraits/koroku.jpg',
      sprite: 'assets/characters/ninja.png',
      flipHero: true,
      weaponStyle: 'shuriken',
      calls: ['飞镖！', '影斩！', '烟玉！'],
      desc: '川并众首领，扔颗烟玉定住全场。'
    },
    {
      id: 'hanbei',
      name: '竹中半兵卫',
      tierLabel: '四阶 · 军师',
      school: '今孔明 · 军扇',
      perkTitle: '今孔明策',
      perkDesc: '3连斩蓄满：八卦阵挡 1 次错并反击',
      ultId: 'strategy_ward',
      ultName: '今孔明策',
      ultDesc: '护盾挡 1 次答错并自动反击',
      cost: 750,
      timeBonus: 0,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/portraits/hanbei.jpg',
      sprite: 'assets/characters/tokichiro.png',
      flipHero: true,
      weaponStyle: 'fan',
      calls: ['破！', '奇策！', '看穿了！'],
      desc: '天才军师，一张八卦阵挡下失误。'
    },
    {
      id: 'nobunaga',
      name: '织田信长',
      tierLabel: '五阶 · 大名',
      school: '种子岛 · 铁炮',
      perkTitle: '三段铁炮',
      perkDesc: '3连斩蓄满：下 3 题双倍钱且破甲',
      ultId: 'tenka_musket',
      ultName: '三段铁炮',
      ultDesc: '下 3 题双倍金判且无视重甲',
      cost: 1350,
      timeBonus: 0,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/portraits/nobunaga.jpg',
      sprite: 'assets/characters/general.png',
      flipHero: true,
      weaponStyle: 'musket',
      calls: ['开火！', '三段击！', '天下布武！'],
      desc: '尾张大傻瓜，三段铁炮轰穿一切。'
    }
  ];

  // v55 正统《太阁立志传》六把历史名刀（独立战斗机制，零被动加秒数）
  window.TAIKOU_BLADES = [
    {
      id: 'wood',
      name: '竹木练习刀',
      tierLabel: '凡品',
      cost: 0,
      mainColor: '#A16207',
      comboColor: '#CA8A04',
      burstColor: '#D97706',
      fxType: 'wood',
      timeBonus: 0,
      goldFlat: 0,
      desc: '入门练习木刀，无特殊效果。'
    },
    {
      id: 'uchigatana',
      name: '足轻打刀',
      tierLabel: '良工',
      cost: 70,
      mainColor: '#64748B',
      comboColor: '#94A3B8',
      burstColor: '#CBD5E1',
      fxType: 'classic',
      critGold: 1,
      timeBonus: 0,
      goldFlat: 0,
      desc: '3 秒内触发一闪，额外掉 +1 贯。'
    },
    {
      id: 'bizen',
      name: '备前长船',
      tierLabel: '名刀',
      cost: 200,
      mainColor: '#C83E2B',
      comboColor: '#F59E0B',
      burstColor: '#C83E2B',
      fxType: 'classic',
      spellHealOrGold: 3,
      timeBonus: 0,
      goldFlat: 0,
      desc: '补拼答对回 1 血，满血则 +3 贯。'
    },
    {
      id: 'heshikiri',
      name: '压切长谷部',
      tierLabel: '名物',
      cost: 450,
      mainColor: '#2563EB',
      comboColor: '#60A5FA',
      burstColor: '#93C5FD',
      fxType: 'sakura',
      bossDoubleBreak: true,
      timeBonus: 0,
      goldFlat: 0,
      desc: '打城主 3 秒快答，50% 概率一刀碎 2 盾。'
    },
    {
      id: 'muramasa',
      name: '妖刀村正',
      tierLabel: '妖刀',
      cost: 780,
      mainColor: '#991B1B',
      comboColor: '#EF4444',
      burstColor: '#DC2626',
      fxType: 'thunder',
      timePenalty: 1.5,
      goldMultiplier: 1.5,
      timeBonus: 0,
      goldFlat: 0,
      desc: '限时减 1.5 秒，全关金判多赚 50%！'
    },
    {
      id: 'mikazuki',
      name: '三日月宗近',
      tierLabel: '国宝',
      cost: 1300,
      mainColor: '#D97706',
      comboColor: '#FACC15',
      burstColor: '#F59E0B',
      fxType: 'flame',
      moonSlashEvery: 4,
      timeBonus: 0,
      goldFlat: 0,
      desc: '每 4 连斩触发月牙斩，下题双倍得分并破雾破甲。'
    }
  ];

  // v55 六位纯正战国伙伴与名马（去除熊猫/玉兔/三国赤兔）
  window.TAIKOU_PETS = [
    {
      id: 'none',
      name: '单骑出阵',
      tierLabel: '无宠',
      cost: 0,
      emoji: '⚔️',
      bgColor: '#ECE9E0',
      timeBonus: 0,
      goldFlat: 0,
      desc: '独自赶路，全靠自己。'
    },
    {
      id: 'cat',
      name: '尾张三花猫',
      tierLabel: '乡野',
      cost: 60,
      emoji: '🐱',
      bgColor: '#FFEDD5',
      timeBonus: 0,
      goldFlat: 0,
      desc: '爱追钱袋，每关路边顺手扑 2~5 贯。'
    },
    {
      id: 'shiba',
      name: '柴犬小丸',
      tierLabel: '忠犬',
      cost: 180,
      emoji: '🐕',
      bgColor: '#FDE68A',
      timeBonus: 0,
      goldFlat: 0,
      desc: '快超时前冲出咬住敌人，每关救场 +4 秒 1 次。'
    },
    {
      id: 'kuromaru',
      name: '黑丸忍犬',
      tierLabel: '忍犬',
      cost: 420,
      emoji: '🐺',
      bgColor: '#E2E8F0',
      timeBonus: 0,
      goldFlat: 0,
      desc: '遇听音盲斩怪时，自动嗅出首字母提示。'
    },
    {
      id: 'tsukige',
      name: '放生月毛',
      tierLabel: '名马',
      cost: 760,
      emoji: '🐎',
      bgColor: '#FEF3C7',
      timeBonus: 0,
      goldFlat: 0,
      desc: '满 5 连斩上马冲锋，直接撞飞 1 只小怪。'
    },
    {
      id: 'matsukaze',
      name: '名马·松风',
      tierLabel: '天下名马',
      cost: 1250,
      emoji: '🏇',
      bgColor: '#FED7AA',
      timeBonus: 0,
      goldFlat: 0,
      desc: '攻城胜利必掉名将札，武勋额外 +40%。'
    }
  ];

  // v57 战国名将札收藏目录（16 张，含 5 位原著灵魂人物专属立绘）
  window.TAIKOU_CARDS = [
    { id: 'c_tokichiro', name: '木下藤吉郎', title: '草鞋足轻', portrait: 'assets/portraits/tokichiro.jpg', quote: '先把眼前这一步走稳。', unlockHint: '攻克任意名城获取' },
    { id: 'c_nobunaga', name: '织田信长', title: '尾张霸主', portrait: 'assets/portraits/nobunaga.jpg', quote: '慢吞吞的可赢不了我！', unlockHint: '第12幕结缘或攻城掉落' },
    { id: 'c_toshiie', name: '前田利家', title: '枪之又左', portrait: 'assets/portraits/toshiie.jpg', quote: '有我赤枪在，放心往前冲。', unlockHint: '第3幕结缘或攻城掉落' },
    { id: 'c_koroku', name: '蜂须贺小六', title: '川并众首领', portrait: 'assets/portraits/koroku.jpg', quote: '天亮前，圆木寨一定垒好！', unlockHint: '第6幕结缘或攻城掉落' },
    { id: 'c_hanbei', name: '竹中半兵卫', title: '今孔明', portrait: 'assets/portraits/hanbei.jpg', quote: '急什么，先看清破绽。', unlockHint: '第7幕结缘或攻城掉落' },
    { id: 'c_nene', name: '宁宁', title: '北政所', portrait: 'assets/portraits/nene.jpg', quote: '年轻人肯拼，就能成大事！', unlockHint: '第11幕或攻城掉落' },
    { id: 'c_hidenaga', name: '羽柴秀长', title: '大和大纳言', portrait: 'assets/portraits/hidenaga.jpg', quote: '打仗要猛，管账要稳。', unlockHint: '攻克名城或松风掉落' },
    { id: 'c_kanbei', name: '黑田官兵卫', title: '播州奇才', portrait: 'assets/portraits/kanbei.jpg', quote: '城池借你，拿天下说话！', unlockHint: '攻克名城或松风掉落' },
    { id: 'c_ieyasu', name: '德川家康', title: '三河名将', portrait: 'assets/portraits/ieyasu.jpg', quote: '稳住性子，笑到最后。', unlockHint: '攻克名城或松风掉落' },
    { id: 'c_kiyomasa', name: '加藤清正', title: '筑城虎将', portrait: 'assets/portraits/kiyomasa.jpg', quote: '石垣砌得牢，谁也撞不开！', unlockHint: '攻克名城或松风掉落' },
    { id: 'c_rikyu', name: '千利休', title: '天下茶圣', portrait: 'assets/portraits/rikyu.jpg', quote: '好茶一口，神清气爽。', unlockHint: '第27幕结缘或攻城掉落' },
    { id: 'c_sokyu', name: '津田宗及', title: '界港豪商', portrait: 'assets/portraits/sokyu.jpg', quote: '钱要花在刀刃上。', unlockHint: '攻克名城或松风掉落' },
    { id: 'c_shingen', name: '武田信玄', title: '甲斐之虎', portrait: 'assets/portraits/shingen.jpg', quote: '不动如山，疾如风。', unlockHint: '攻克名城或松风掉落' },
    { id: 'c_masamune', name: '伊达政宗', title: '独眼龙', portrait: 'assets/portraits/masamune.jpg', quote: '再来晚点，天下都要被抢光啦。', unlockHint: '攻克名城或松风掉落' },
    { id: 'c_muramasa', name: '妖刀村正札', title: '秘传名物', portrait: '', emoji: '⚡', quote: '快刀斩乱麻，越快越赚！', unlockHint: '攻克名城随机掉落' },
    { id: 'c_mikazuki', name: '三日月宗近札', title: '天下五剑', portrait: '', emoji: '🌙', quote: '刀锋一弯，如新月挂天。', unlockHint: '攻克名城随机掉落' }
  ];

  // v55 32 城专属城主与登场短台词
  window.TAIKOU_CASTLE_LORDS = {
    '清洲城': { lordName: '织田信广', lordTitle: '清洲城主', portrait: 'assets/portraits/nobunaga.jpg', taunt: '想过清洲城，先接我三招！' },
    '墨俣城': { lordName: '蜂须贺小六', lordTitle: '川并众首领', portrait: 'assets/portraits/koroku.jpg', taunt: '一夜造城？看你撑不撑得住！' },
    '岐阜城': { lordName: '斋藤龙兴', lordTitle: '稻叶山城主', portrait: 'assets/portraits/masamune.jpg', taunt: '天险山城，别想轻易破门！' },
    '小谷城': { lordName: '浅井长政', lordTitle: '北近江大名', portrait: 'assets/portraits/toshiie.jpg', taunt: '近江男儿，绝不后退！' },
    '安土城': { lordName: '织田信长', lordTitle: '天下人试炼', portrait: 'assets/portraits/nobunaga.jpg', taunt: '亮出你的真本事吧！' },
    '长浜城': { lordName: '羽柴秀长', lordTitle: '长浜守将', portrait: 'assets/portraits/hidenaga.jpg', taunt: '这关的问答可不简单。' },
    '姬路城': { lordName: '黑田官兵卫', lordTitle: '播州奇才', portrait: 'assets/portraits/kanbei.jpg', taunt: '白鹭城前，动动脑筋再出刀！' },
    '大坂城': { lordName: '丰臣守将', lordTitle: '黄金天守主', portrait: 'assets/portraits/tokichiro.jpg', taunt: '黄金大坂，谁能连破三盾？' },
    '伏见城': { lordName: '伏见奉行', lordTitle: '桃山城主', portrait: 'assets/portraits/sokyu.jpg', taunt: '桃山重地，先过我这关！' },
    '聚乐第': { lordName: '聚乐守将', lordTitle: '京畿大将', portrait: 'assets/portraits/rikyu.jpg', taunt: '话都说不利索，可进不了聚乐第。' },
    '二条城': { lordName: '二条守将', lordTitle: '幕府重臣', portrait: 'assets/portraits/hanbei.jpg', taunt: '二条城门，凭实力敲开！' },
    '彦根城': { lordName: '井伊直政', lordTitle: '赤鬼城主', portrait: 'assets/portraits/shingen.jpg', taunt: '赤鬼守城，准备接招！' },
    '冈山城': { lordName: '宇喜多秀家', lordTitle: '乌城城主', portrait: 'assets/portraits/toshiie.jpg', taunt: '黑乌城前，别手软！' },
    '广岛城': { lordName: '毛利辉元', lordTitle: '安艺大名', portrait: 'assets/portraits/hidenaga.jpg', taunt: '中国霸主在此，放马过来！' },
    '松山城': { lordName: '加藤嘉明', lordTitle: '伊予城主', portrait: 'assets/portraits/toshiie.jpg', taunt: '登山攻城，可没那么容易。' },
    '熊本城': { lordName: '加藤清正', lordTitle: '筑城名将', portrait: 'assets/portraits/kiyomasa.jpg', taunt: '我筑的城墙，你撞得开吗？' },
    '松本城': { lordName: '石川数正', lordTitle: '乌城守将', portrait: 'assets/portraits/hanbei.jpg', taunt: '信浓黑漆天守，严阵以待！' },
    '上田城': { lordName: '真田昌幸', lordTitle: '上田军师', portrait: 'assets/portraits/hanbei.jpg', taunt: '来了上田，小心掉进计策里！' },
    '春日山城': { lordName: '上杉守将', lordTitle: '越后之龙', portrait: 'assets/portraits/toshiie.jpg', taunt: '越后军势，迎战！' },
    '金泽城': { lordName: '前田利家', lordTitle: '加贺百万石', portrait: 'assets/portraits/toshiie.jpg', taunt: '看你枪快还是嘴快！' },
    '小田原城': { lordName: '北条氏政', lordTitle: '相模狮子', portrait: 'assets/portraits/shingen.jpg', taunt: '天下第一坚城，来攻吧！' },
    '江户城': { lordName: '德川家康', lordTitle: '三河大名', portrait: 'assets/portraits/ieyasu.jpg', taunt: '忍得住，才能赢到底！' },
    '骏府城': { lordName: '今川守将', lordTitle: '东海大将', portrait: 'assets/portraits/sokyu.jpg', taunt: '骏府门前，报上名来！' },
    '滨松城': { lordName: '德川老臣', lordTitle: '远江猛将', portrait: 'assets/portraits/shingen.jpg', taunt: '别大意，这三招不好接！' },
    '仙台城': { lordName: '伊达政宗', lordTitle: '奥州独眼龙', portrait: 'assets/portraits/masamune.jpg', taunt: '想赢独眼龙，拿出真功夫！' },
    '会津若松城': { lordName: '蒲生氏乡', lordTitle: '奥州智将', portrait: 'assets/portraits/hanbei.jpg', taunt: '风雪鹤城，准备迎敌！' },
    '盛冈城': { lordName: '南部守将', lordTitle: '北陆城主', portrait: 'assets/portraits/hidenaga.jpg', taunt: '北部名城，休想轻易拿下！' },
    '弘前城': { lordName: '津轻守将', lordTitle: '津轻大将', portrait: 'assets/portraits/masamune.jpg', taunt: '樱花城下，比拼真刀真枪！' },
    '名护屋城': { lordName: '西国守将', lordTitle: '海港大将', portrait: 'assets/portraits/nobunaga.jpg', taunt: '海风呼啸，大军压境！' },
    '福冈城': { lordName: '黑田长政', lordTitle: '筑前城主', portrait: 'assets/portraits/kanbei.jpg', taunt: '舞鹤城前，看你如何应答！' },
    '鹿儿岛城': { lordName: '岛津守将', lordTitle: '萨摩猛虎', portrait: 'assets/portraits/shingen.jpg', taunt: '萨摩隼人，正面硬拼！' },
    '高知城': { lordName: '长宗我部元亲', lordTitle: '土佐霸主', portrait: 'assets/portraits/masamune.jpg', taunt: '南海终战，敢不敢接招！' },
    '界港': { lordName: '津田宗及', lordTitle: '界港豪商', portrait: 'assets/portraits/sokyu.jpg', taunt: '商港重地，算清账再过去！' },
    '京之町': { lordName: '足利守将', lordTitle: '京畿大将', portrait: 'assets/portraits/rikyu.jpg', taunt: '进京赶考，先接我三句！' },
    '甲斐': { lordName: '武田信玄', lordTitle: '甲斐之虎', portrait: 'assets/portraits/shingen.jpg', taunt: '风林火山，稳住阵脚！' }
  };

  const BLADE_LEGACY_MAP = {
    iron: 'uchigatana',
    crimson: 'bizen',
    sakura: 'heshikiri',
    thunder: 'muramasa',
    goldflame: 'mikazuki'
  };

  const PET_LEGACY_MAP = {
    panda: 'kuromaru',
    rabbit: 'tsukige',
    horse: 'matsukaze'
  };

  window.TAIKOU_HOME_CASTLES = [
    { tier: 0, name: '尾张草屋', icon: '🏚️', hint: '筑城初传或破2城升级', bg: 'linear-gradient(135deg, #F3EDE0, #E5DBC8)', border: '#CFC6B4' },
    { tier: 1, name: '墨俣一夜城', icon: '🛖', hint: '筑城中传或破4城升级', bg: 'linear-gradient(135deg, #FDE8C8, #F4C892)', border: '#D97706' },
    { tier: 2, name: '岐阜石垣城', icon: '🏯', hint: '筑城皆传或破6城升级', bg: 'linear-gradient(135deg, #DDE8F2, #BACFE4)', border: '#2B5B84' },
    { tier: 3, name: '安土金天守', icon: '👑', hint: '天下名城已落成！', bg: 'linear-gradient(135deg, #FEF3C7, #F5C542)', border: '#B45309' }
  ];

  function getDefaultParentRewards() {
    return [
      { id: 'rw1', title: '看 20 分钟动画片', cost: 150, redeemed: 0 },
      { id: 'rw2', title: '周末选一家餐厅', cost: 300, redeemed: 0 },
      { id: 'rw3', title: '挑一个小玩具', cost: 600, redeemed: 0 }
    ];
  }

  const STORE_KEY = 'taikou_rush_v44';
  const LEGACY_PROGRESS_KEY = 'taikou_english_progress_v2';
  const LEGACY_HERO_KEY = 'taikou_english_hero_v2';
  const LEGACY_MASTER_KEY = 'taikou_master_save_v42';
  const SRS_DAYS = [0, 1, 3, 7, 15];

  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysStr(dateStr, days) {
    const parts = String(dateStr).split('-').map(Number);
    const dt = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
    dt.setDate(dt.getDate() + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function safeParse(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function safeWrite(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
      return true;
    } catch (e) {
      return false;
    }
  }

  function calcStreak(days) {
    if (!Array.isArray(days) || days.length === 0) return 0;
    const sorted = Array.from(new Set(days)).sort().reverse();
    const today = getTodayStr();
    const yesterday = addDaysStr(today, -1);
    if (sorted[0] !== today && sorted[0] !== yesterday) return 0;
    let streak = 0;
    let cursor = sorted[0];
    for (const d of sorted) {
      if (d === cursor) {
        streak++;
        cursor = addDaysStr(cursor, -1);
      } else {
        break;
      }
    }
    return Math.max(1, streak);
  }

  function getValidBookIds() {
    if (window.curriculumStore && typeof window.curriculumStore.getBooks === 'function') {
      const list = window.curriculumStore.getBooks();
      if (Array.isArray(list) && list.length > 0) return list.map(b => b.id);
    }
    return [
      'minjiao-3a', 'minjiao-3b',
      'minjiao-4a', 'minjiao-4b',
      'minjiao-5a', 'minjiao-5b',
      'minjiao-6a', 'minjiao-6b'
    ];
  }

  function makeEmptyUnitMap() {
    return { 1: 0, 2: 0, 3: 0, 4: 0 };
  }

  // v52 正统《太阁立志传》道场技能段位（六艺 + 30秒极速斩）
  window.TAIKOU_DOJO_TIERS = ['未入门', '初传', '中传', '皆传', '印可'];
  const DOJO_WIN_REQS = [0, 1, 3, 6, 10];
  const SWORD_KILL_REQS = [0, 5, 12, 20, 30];

  function makeEmptyDojoProgress() {
    return {
      speech: { wins: 0, best: 0 },
      gun: { wins: 0, best: 0 },
      castle: { wins: 0, best: 0 },
      ninja: { wins: 0, best: 0 },
      bamboo: { wins: 0, best: 0 },
      tea: { wins: 0, best: 0 },
      sword: { wins: 0, best: 0 }
    };
  }

  function getDefaultState() {
    return {
      version: 'v55',
      activeBookId: 'minjiao-3a',
      activeUnitIndex: 1,
      unitCursorMap: makeEmptyUnitMap(),
      bookActiveUnitMap: { 'minjiao-3a': 1, 'minjiao-3b': 1 },
      bookUnitCursorMap: {
        'minjiao-3a': makeEmptyUnitMap(),
        'minjiao-3b': makeEmptyUnitMap()
      },
      bookCursorMap: { 'minjiao-3a': 0, 'minjiao-3b': 0 },
      conqueredCastles: {},
      collectedCards: {},
      teaDiscountActive: false,
      parentRewards: getDefaultParentRewards(),
      bountyClearedMap: {},
      activeBladeId: 'wood',
      unlockedBlades: ['wood'],
      activePetId: 'none',
      unlockedPets: ['none'],
      blitzBestKills: 0,
      blitzBestCombo: 0,
      dojoProgress: makeEmptyDojoProgress(),
      gold: 20,
      merit: 0,
      attendanceDays: [],
      streakDays: 0,
      activeGeneralId: 'tokichiro',
      unlockedGenerals: ['tokichiro'],
      masteredWords: {},
      srsMap: {},
      speechSpeedIdx: 1,
      dailyLimitEnabled: false,
      dailyMaxStages: 2,
      todayDate: getTodayStr(),
      todayStagesDone: 0,
      todayFreeDojoCount: 0,
      dailyOverride: false,
      totalStagesWon: 0,
      storyChapter: 1,
      storyBeat: 0,
      completedChapters: {},
      currentCityId: 'sakai',
      unlockedDojos: [],
      bondDiscounts: {},
      recentStoryWords: [],
      riddleSolved: {},
      townChatDate: '',
      townChatClaimed: {},
      townChestDate: '',
      townChestClaimed: {},
      oralStoryClaimed: {}
    };
  }

  function migrateFromLegacy() {
    const st = getDefaultState();
    const lp = safeParse(LEGACY_PROGRESS_KEY);
    const lh = safeParse(LEGACY_HERO_KEY);
    if (lp) {
      st.bookCursorMap['minjiao-3a'] = Math.max(0, Number(lp.currentWordIndex) || 0);
      if (Array.isArray(lp.attendanceDays)) {
        st.attendanceDays = lp.attendanceDays.slice();
        st.streakDays = calcStreak(st.attendanceDays);
      }
      if (lp.masteryMap && typeof lp.masteryMap === 'object') {
        Object.entries(lp.masteryMap).forEach(([k, v]) => {
          const enKey = String(k).toLowerCase();
          const right = Number(v.correct || v.right || 0);
          const wrong = Number(v.wrong || 0);
          const box = Math.min(4, Math.max(0, Number(v.level || 0)));
          st.srsMap[enKey] = {
            box,
            nextReviewDate: getTodayStr(),
            right,
            wrong
          };
        });
      }
      if (lp.dailyLimitUnlocked) st.dailyOverride = true;
    }
    if (lh) {
      if (typeof lh.gold === 'number') st.gold = lh.gold;
      if (typeof lh.merit === 'number') st.merit = lh.merit;
      if (typeof lh.totalBattlesWon === 'number') st.totalStagesWon = lh.totalBattlesWon;
    }
    return st;
  }

  function normalizeState(rawState) {
    const st = { ...getDefaultState(), ...(rawState || {}) };
    st.version = 'v66';
    const validIds = getValidBookIds();
    if (!st.riddleSolved || typeof st.riddleSolved !== 'object') st.riddleSolved = {};
    if (!st.oralStoryClaimed || typeof st.oralStoryClaimed !== 'object') st.oralStoryClaimed = {};
    if (!st.townChatClaimed || typeof st.townChatClaimed !== 'object') st.townChatClaimed = {};
    if (!st.townChestClaimed || typeof st.townChestClaimed !== 'object') st.townChestClaimed = {};
    if (st.townChatDate !== getTodayStr()) {
      st.townChatDate = getTodayStr();
      st.townChatClaimed = {};
    }
    if (st.townChestDate !== getTodayStr()) {
      st.townChestDate = getTodayStr();
      st.townChestClaimed = {};
    }

    st.storyChapter = Math.max(1, Math.min(33, Math.floor(Number(st.storyChapter) || 1)));
    st.storyBeat = Math.max(0, Math.min(3, Math.floor(Number(st.storyBeat) || 0)));
    if (!st.completedChapters || typeof st.completedChapters !== 'object') st.completedChapters = {};
    if (!st.currentCityId || typeof st.currentCityId !== 'string') st.currentCityId = 'sakai';
    {
      const cities = window.TAIKOU_MAP_CITIES || [];
      const regions = window.TAIKOU_MAP_REGIONS || [];
      if (cities.length > 0) {
        const isOpenForChapter = (cid) => {
          const c = cities.find(item => item.id === cid);
          if (!c) return false;
          const reg = regions.find(r => r.id === c.region);
          const regOk = !reg || st.storyChapter >= Number(reg.unlockChapter || 1);
          return regOk && st.storyChapter >= Number(c.unlockChapter || 1);
        };
        if (!isOpenForChapter(st.currentCityId)) {
          const chap = (window.TAIKOU_CHRONICLE || []).find(ch => ch.id === st.storyChapter);
          st.currentCityId = (chap && isOpenForChapter(chap.cityId)) ? chap.cityId : 'sakai';
        }
      }
    }
    if (!Array.isArray(st.unlockedDojos)) st.unlockedDojos = [];
    if (!st.bondDiscounts || typeof st.bondDiscounts !== 'object') st.bondDiscounts = {};
    if (!Array.isArray(st.recentStoryWords)) st.recentStoryWords = [];
    st.todayFreeDojoCount = Math.max(0, Math.floor(Number(st.todayFreeDojoCount) || 0));

    // 老存档兼容：已经赢过的道场项目自动保持解锁
    if (st.dojoProgress && typeof st.dojoProgress === 'object') {
      ['speech', 'gun', 'castle', 'ninja', 'bamboo', 'tea'].forEach(sk => {
        if (Number(st.dojoProgress[sk]?.wins || 0) > 0 && !st.unlockedDojos.includes(sk)) {
          st.unlockedDojos.push(sk);
        }
      });
    }

    if (!st.bookCursorMap || typeof st.bookCursorMap !== 'object') {
      st.bookCursorMap = {};
    }
    if (typeof st.bookCursorMap['minjiao-3a'] !== 'number' && typeof st.bookCursorMap['pep-3a'] === 'number') {
      st.bookCursorMap['minjiao-3a'] = st.bookCursorMap['pep-3a'];
    }
    validIds.forEach(id => {
      if (typeof st.bookCursorMap[id] !== 'number') st.bookCursorMap[id] = 0;
    });

    st.activeBookId = validIds.includes(st.activeBookId) ? st.activeBookId : validIds[0];

    const hadBookUnitCursorMap = !!(rawState && rawState.bookUnitCursorMap && typeof rawState.bookUnitCursorMap === 'object');
    if (!hadBookUnitCursorMap) st.bookUnitCursorMap = {};
    if (!rawState || !rawState.bookActiveUnitMap || typeof rawState.bookActiveUnitMap !== 'object') {
      st.bookActiveUnitMap = {};
    }

    // 无损迁移旧版 v47 unitCursorMap / activeUnitIndex 至 minjiao-3a
    if (!hadBookUnitCursorMap) {
      const legacyUnitMap = (st.unitCursorMap && typeof st.unitCursorMap === 'object') ? st.unitCursorMap : null;
      const hasLegacyUnits = legacyUnitMap && Object.keys(legacyUnitMap).length > 0;
      if (hasLegacyUnits) {
        st.bookUnitCursorMap['minjiao-3a'] = {
          1: Math.max(0, Number(legacyUnitMap[1] || 0)),
          2: Math.max(0, Number(legacyUnitMap[2] || 0)),
          3: Math.max(0, Number(legacyUnitMap[3] || 0)),
          4: Math.max(0, Number(legacyUnitMap[4] || 0))
        };
        const legacyActive = Number(st.activeUnitIndex || 1);
        st.bookActiveUnitMap['minjiao-3a'] = (legacyActive >= 1 && legacyActive <= 4) ? legacyActive : 1;
      } else {
        st.bookUnitCursorMap['minjiao-3a'] = makeEmptyUnitMap();
        const gCur = Math.max(0, Number(st.bookCursorMap['minjiao-3a'] || 0));
        const ranges = (window.curriculumStore && window.curriculumStore.getUnitRanges)
          ? window.curriculumStore.getUnitRanges('minjiao-3a')
          : [];
        const hit = ranges.find(r => gCur >= r.start && gCur <= r.end) || ranges[0];
        if (hit) {
          st.bookActiveUnitMap['minjiao-3a'] = hit.unitIndex;
          st.bookUnitCursorMap['minjiao-3a'][hit.unitIndex] = Math.max(0, gCur - hit.start);
        } else {
          st.bookActiveUnitMap['minjiao-3a'] = 1;
        }
      }
    }

    // 为每本书册补齐 1~4 单元游标与当前单元
    validIds.forEach(id => {
      if (!st.bookUnitCursorMap[id] || typeof st.bookUnitCursorMap[id] !== 'object') {
        st.bookUnitCursorMap[id] = makeEmptyUnitMap();
      }
      for (let u = 1; u <= 4; u++) {
        const val = Number(st.bookUnitCursorMap[id][u]);
        st.bookUnitCursorMap[id][u] = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
      }
      const au = Number(st.bookActiveUnitMap[id] || 1);
      st.bookActiveUnitMap[id] = (au >= 1 && au <= 4) ? au : 1;
    });

    // 同步顶层兼容字段，方便外部只读检查
    st.activeUnitIndex = st.bookActiveUnitMap[st.activeBookId] || 1;
    st.unitCursorMap = { ...st.bookUnitCursorMap[st.activeBookId] };

    if (!Array.isArray(st.unlockedGenerals) || st.unlockedGenerals.length === 0) {
      st.unlockedGenerals = ['tokichiro'];
    }
    if (!st.unlockedGenerals.includes('tokichiro')) st.unlockedGenerals.unshift('tokichiro');

    if (!st.conqueredCastles || typeof st.conqueredCastles !== 'object') {
      st.conqueredCastles = {};
    }
    if (!st.collectedCards || typeof st.collectedCards !== 'object') {
      st.collectedCards = {};
    }
    if (!st.bountyClearedMap || typeof st.bountyClearedMap !== 'object') {
      st.bountyClearedMap = {};
    }
    st.teaDiscountActive = !!st.teaDiscountActive;
    if (!Array.isArray(st.parentRewards) || st.parentRewards.length === 0) {
      st.parentRewards = getDefaultParentRewards();
    } else {
      const defRw = getDefaultParentRewards();
      st.parentRewards = defRw.map((d, idx) => {
        const cur = st.parentRewards[idx] || d;
        return {
          id: cur.id || d.id,
          title: String(cur.title || d.title).trim().slice(0, 24) || d.title,
          cost: Math.max(20, Math.min(9999, Math.floor(Number(cur.cost) || d.cost))),
          redeemed: Math.max(0, Math.floor(Number(cur.redeemed) || 0))
        };
      });
    }

    // v55 无损迁移旧武器/战宠 ID
    if (!Array.isArray(st.unlockedBlades) || st.unlockedBlades.length === 0) {
      st.unlockedBlades = ['wood'];
    }
    st.unlockedBlades = Array.from(new Set(st.unlockedBlades.map(id => BLADE_LEGACY_MAP[id] || id)));
    if (!st.unlockedBlades.includes('wood')) st.unlockedBlades.unshift('wood');
    st.activeBladeId = BLADE_LEGACY_MAP[st.activeBladeId] || st.activeBladeId;
    if (!window.TAIKOU_BLADES.some(b => b.id === st.activeBladeId) || !st.unlockedBlades.includes(st.activeBladeId)) {
      st.activeBladeId = 'wood';
    }

    if (!Array.isArray(st.unlockedPets) || st.unlockedPets.length === 0) {
      st.unlockedPets = ['none'];
    }
    st.unlockedPets = Array.from(new Set(st.unlockedPets.map(id => PET_LEGACY_MAP[id] || id)));
    if (!st.unlockedPets.includes('none')) st.unlockedPets.unshift('none');
    st.activePetId = PET_LEGACY_MAP[st.activePetId] || st.activePetId;
    if (!window.TAIKOU_PETS.some(p => p.id === st.activePetId) || !st.unlockedPets.includes(st.activePetId)) {
      st.activePetId = 'none';
    }
    st.blitzBestKills = Math.max(0, Math.floor(Number(st.blitzBestKills) || 0));
    st.blitzBestCombo = Math.max(0, Math.floor(Number(st.blitzBestCombo) || 0));

    const defDojo = makeEmptyDojoProgress();
    if (!st.dojoProgress || typeof st.dojoProgress !== 'object') {
      st.dojoProgress = defDojo;
    } else {
      ['speech', 'gun', 'castle', 'ninja', 'bamboo', 'tea', 'sword'].forEach(k => {
        const cur = st.dojoProgress[k];
        st.dojoProgress[k] = {
          wins: Math.max(0, Math.floor(Number(cur && cur.wins) || 0)),
          best: Math.max(0, Math.floor(Number(cur && cur.best) || 0))
        };
      });
    }

    if (st.todayDate !== getTodayStr()) {
      st.todayDate = getTodayStr();
      st.todayStagesDone = 0;
      st.todayFreeDojoCount = 0;
      st.dailyOverride = false;
    }
    st.streakDays = calcStreak(st.attendanceDays);
    return st;
  }

  function loadInitialState() {
    const saved = safeParse(STORE_KEY);
    return normalizeState(saved || migrateFromLegacy());
  }

  function mirrorToLegacy(st) {
    const lp = safeParse(LEGACY_PROGRESS_KEY) || {};
    lp.currentWordIndex = Number(st.bookCursorMap['minjiao-3a'] || 0);
    lp.attendanceDays = st.attendanceDays;
    lp.dailyLimitUnlocked = !!st.dailyOverride;
    safeWrite(LEGACY_PROGRESS_KEY, lp);

    const lh = safeParse(LEGACY_HERO_KEY) || {};
    lh.gold = st.gold;
    lh.merit = st.merit;
    lh.totalBattlesWon = st.totalStagesWon;
    safeWrite(LEGACY_HERO_KEY, lh);
  }

  const rushStore = {
    state: loadInitialState(),

    save() {
      this.state.streakDays = calcStreak(this.state.attendanceDays);
      safeWrite(STORE_KEY, this.state);
      mirrorToLegacy(this.state);
    },

    ensureBookMaps(bookId) {
      const id = bookId || this.getActiveBookId();
      if (!this.state.bookUnitCursorMap || typeof this.state.bookUnitCursorMap !== 'object') {
        this.state.bookUnitCursorMap = {};
      }
      if (!this.state.bookUnitCursorMap[id] || typeof this.state.bookUnitCursorMap[id] !== 'object') {
        this.state.bookUnitCursorMap[id] = makeEmptyUnitMap();
      }
      if (!this.state.bookActiveUnitMap || typeof this.state.bookActiveUnitMap !== 'object') {
        this.state.bookActiveUnitMap = {};
      }
      if (!this.state.bookActiveUnitMap[id]) {
        this.state.bookActiveUnitMap[id] = 1;
      }
      if (!this.state.bookCursorMap || typeof this.state.bookCursorMap !== 'object') {
        this.state.bookCursorMap = {};
      }
      if (typeof this.state.bookCursorMap[id] !== 'number') {
        this.state.bookCursorMap[id] = 0;
      }
    },

    syncCompatFields() {
      const id = this.getActiveBookId();
      this.ensureBookMaps(id);
      this.state.activeUnitIndex = this.state.bookActiveUnitMap[id];
      this.state.unitCursorMap = { ...this.state.bookUnitCursorMap[id] };
    },

    getActiveBookId() {
      const validIds = getValidBookIds();
      return validIds.includes(this.state.activeBookId) ? this.state.activeBookId : validIds[0];
    },

    setActiveBookId(bookId) {
      const book = window.curriculumStore.getBook(bookId);
      const id = book.id;
      this.state.activeBookId = id;
      this.ensureBookMaps(id);
      const activeUnit = this.getActiveUnitIndex(id);
      const r = this.getUnitRange(activeUnit, id);
      const localCur = this.getUnitCursor(activeUnit, id);
      if (r) this.state.bookCursorMap[id] = r.start + localCur;
      this.syncCompatFields();
      this.save();
    },

    getCursor(bookId) {
      const id = bookId || this.getActiveBookId();
      const total = window.curriculumStore.getFlatWords(id).length;
      const raw = Number((this.state.bookCursorMap && this.state.bookCursorMap[id]) || 0);
      return Math.max(0, Math.min(Math.max(0, total - 1), raw));
    },

    getActiveUnitIndex(bookId) {
      const id = bookId || this.getActiveBookId();
      this.ensureBookMaps(id);
      const raw = Number(this.state.bookActiveUnitMap[id] || 1);
      return raw >= 1 && raw <= 4 ? raw : 1;
    },

    getUnitRange(unitIndex, bookId) {
      const id = bookId || this.getActiveBookId();
      const uIdx = Number(unitIndex || this.getActiveUnitIndex(id));
      const ranges = window.curriculumStore.getUnitRanges(id);
      return ranges.find(r => r.unitIndex === uIdx) || ranges[0];
    },

    getUnitCursor(unitIndex, bookId) {
      const id = bookId || this.getActiveBookId();
      this.ensureBookMaps(id);
      const r = this.getUnitRange(unitIndex, id);
      if (!r) return 0;
      const raw = Number(this.state.bookUnitCursorMap[id][r.unitIndex] || 0);
      return Math.max(0, Math.min(Math.max(0, r.count - 1), raw));
    },

    getCastleKey(bookId, unitIndex) {
      const id = bookId || this.getActiveBookId();
      const u = Number(unitIndex || this.getActiveUnitIndex(id));
      return `${id}:${u}`;
    },

    isCastleConquered(bookId, unitIndex) {
      const key = this.getCastleKey(bookId, unitIndex);
      return !!(this.state.conqueredCastles && this.state.conqueredCastles[key]);
    },

    getConqueredCastleCount() {
      const books = (window.curriculumStore && window.curriculumStore.getBooks) ? window.curriculumStore.getBooks() : [];
      let count = 0;
      books.forEach(b => {
        b.units.forEach(u => {
          if (this.isCastleConquered(b.id, u.unitIndex)) count++;
        });
      });
      return count;
    },

    getTotalCastleCount() {
      const books = (window.curriculumStore && window.curriculumStore.getBooks) ? window.curriculumStore.getBooks() : [];
      return books.reduce((sum, b) => sum + b.units.length, 0) || 8;
    },

    getUnitProgress(unitIndex, bookId) {
      const id = bookId || this.getActiveBookId();
      const r = this.getUnitRange(unitIndex, id);
      if (!r) return { unitIndex: 1, name: 'Unit 1', castleName: '清洲城', cursor: 0, total: 1, pct: 4, start: 0, isConquered: false, isSiegeNext: false };
      const cursor = this.getUnitCursor(r.unitIndex, id);
      const pct = r.count > 0 ? Math.max(4, Math.min(100, Math.round(((cursor + 1) / r.count) * 100))) : 4;
      const stageSize = (window.curriculumStore && window.curriculumStore.getStageSize) ? window.curriculumStore.getStageSize() : 6;
      const isConquered = this.isCastleConquered(id, r.unitIndex);
      const isSiegeNext = r.count > 0 && (cursor + stageSize >= r.count);
      return {
        unitIndex: r.unitIndex,
        name: r.name,
        castleName: r.castleName || `第${r.unitIndex}城`,
        cursor,
        total: r.count,
        pct,
        start: r.start,
        isConquered,
        isSiegeNext
      };
    },

    setActiveUnit(unitIndex) {
      const id = this.getActiveBookId();
      this.ensureBookMaps(id);
      const r = this.getUnitRange(unitIndex, id);
      if (!r) return;
      this.state.bookActiveUnitMap[id] = r.unitIndex;
      const localCur = this.getUnitCursor(r.unitIndex, id);
      this.state.bookUnitCursorMap[id][r.unitIndex] = localCur;
      this.state.bookCursorMap[id] = r.start + localCur;
      this.syncCompatFields();
      this.save();
    },

    setBookCursor(bookId, idx) {
      const id = bookId || this.getActiveBookId();
      this.ensureBookMaps(id);
      const ranges = window.curriculumStore.getUnitRanges(id);
      const total = window.curriculumStore.getFlatWords(id).length;
      const clamped = Math.max(0, Math.min(Math.max(0, total - 1), Math.floor(Number(idx) || 0)));
      const hit = ranges.find(r => clamped >= r.start && clamped <= r.end) || ranges[0];
      this.state.activeBookId = id;
      this.state.bookCursorMap[id] = clamped;
      if (hit) {
        this.state.bookActiveUnitMap[id] = hit.unitIndex;
        this.state.bookUnitCursorMap[id][hit.unitIndex] = Math.max(0, clamped - hit.start);
      }
      this.syncCompatFields();
      this.save();
    },

    getRankByMerit(meritVal) {
      const m = typeof meritVal === 'number' ? meritVal : this.state.merit;
      let cur = window.TAIKOU_RANKS[0];
      for (const r of window.TAIKOU_RANKS) {
        if (m >= r.reqMerit) cur = r;
      }
      return cur;
    },

    getCurrentRank() {
      return this.getRankByMerit(this.state.merit);
    },

    getNextRank() {
      const cur = this.getCurrentRank();
      const idx = window.TAIKOU_RANKS.findIndex(r => r.id === cur.id);
      return idx >= 0 && idx < window.TAIKOU_RANKS.length - 1 ? window.TAIKOU_RANKS[idx + 1] : null;
    },

    getProtagonistStage(chapterNum) {
      const ch = Math.max(1, Number(chapterNum || this.state.storyChapter || 1));
      const stages = window.TAIKOU_LIFE_STAGES || [];
      if (stages.length === 0) return { stageIdx: 0, name: '木下藤吉郎', tierLabel: '草鞋足轻', ultId: '', ultName: '', ultDesc: '' };
      return stages.find(s => ch >= s.startChapter && ch <= s.endChapter) || stages[stages.length - 1];
    },

    getCurrentChapter() {
      const list = window.TAIKOU_CHRONICLE || [];
      const num = Math.max(1, Number(this.state.storyChapter || 1));
      if (num > list.length) return null;
      return list.find(c => c.id === num) || list[0] || null;
    },

    getCurrentBeat() {
      const ch = this.getCurrentChapter();
      if (!ch || !Array.isArray(ch.beats)) return null;
      const idx = Math.max(0, Math.min(ch.beats.length - 1, Number(this.state.storyBeat || 0)));
      return ch.beats[idx] || ch.beats[0];
    },

    isRegionUnlocked(regionId) {
      const reg = (window.TAIKOU_MAP_REGIONS || []).find(r => r.id === regionId);
      if (!reg) return true;
      return Number(this.state.storyChapter || 1) >= reg.unlockChapter;
    },

    isCityUnlocked(cityId) {
      const city = (window.TAIKOU_MAP_CITIES || []).find(c => c.id === cityId);
      if (!city) return false;
      const chapOk = Number(this.state.storyChapter || 1) >= Number(city.unlockChapter || 1);
      return this.isRegionUnlocked(city.region) && chapOk;
    },

    setCurrentCity(cityId) {
      if (!this.isCityUnlocked(cityId)) return false;
      this.state.currentCityId = cityId;
      this.save();
      return true;
    },

    isDojoUnlocked(skillId) {
      if (skillId === 'sword') return true;
      if (Array.isArray(this.state.unlockedDojos) && this.state.unlockedDojos.includes(skillId)) return true;
      return Number(this.state.dojoProgress?.[skillId]?.wins || 0) > 0;
    },

    setStoryWordContext(words, activeDojo = false) {
      this._storyDojoActive = !!activeDojo;
      this._storyDojoWords = Array.isArray(words) ? words.slice() : [];
    },

    isStoryDojoActive() {
      return !!this._storyDojoActive;
    },

    isRiddleSolved(chapterId) {
      return !!(this.state.riddleSolved && this.state.riddleSolved[chapterId]);
    },

    isStoryOralClaimed(chapterId) {
      return !!(this.state.oralStoryClaimed && this.state.oralStoryClaimed[chapterId]);
    },

    claimStoryOralBonus(chapterId) {
      if (!this.state.oralStoryClaimed || typeof this.state.oralStoryClaimed !== 'object') {
        this.state.oralStoryClaimed = {};
      }
      if (this.state.oralStoryClaimed[chapterId]) {
        return { firstTime: false, goldEarned: 0 };
      }
      this.state.oralStoryClaimed[chapterId] = getTodayStr();
      this.state.gold += 1;
      this.save();
      return { firstTime: true, goldEarned: 1 };
    },

    claimStoryRiddle(chapterId) {
      if (!this.state.riddleSolved || typeof this.state.riddleSolved !== 'object') {
        this.state.riddleSolved = {};
      }
      if (this.state.riddleSolved[chapterId]) {
        return { firstTime: false, goldEarned: 0 };
      }
      this.state.riddleSolved[chapterId] = getTodayStr();
      this.state.gold += 3;
      this.save();
      return { firstTime: true, goldEarned: 3 };
    },

    hasTownChatClaimed(cityId) {
      const today = getTodayStr();
      if (this.state.townChatDate !== today) return false;
      return !!(this.state.townChatClaimed && this.state.townChatClaimed[cityId]);
    },

    claimTownChatReward(cityId) {
      const today = getTodayStr();
      if (this.state.townChatDate !== today) {
        this.state.townChatDate = today;
        this.state.townChatClaimed = {};
      }
      if (!this.state.townChatClaimed || typeof this.state.townChatClaimed !== 'object') {
        this.state.townChatClaimed = {};
      }
      if (this.state.townChatClaimed[cityId]) {
        return { firstTime: false, goldEarned: 0 };
      }
      this.state.townChatClaimed[cityId] = today;
      this.state.gold += 2;
      this.save();
      return { firstTime: true, goldEarned: 2 };
    },

    hasTownChestClaimed(cityId) {
      const today = getTodayStr();
      if (this.state.townChestDate !== today) return false;
      return !!(this.state.townChestClaimed && this.state.townChestClaimed[cityId]);
    },

    claimTownChestReward(cityId) {
      const today = getTodayStr();
      if (this.state.townChestDate !== today) {
        this.state.townChestDate = today;
        this.state.townChestClaimed = {};
      }
      if (!this.state.townChestClaimed || typeof this.state.townChestClaimed !== 'object') {
        this.state.townChestClaimed = {};
      }
      if (this.state.townChestClaimed[cityId]) {
        return { firstTime: false, goldEarned: 0 };
      }
      this.state.townChestClaimed[cityId] = today;
      this.state.gold += 1;
      this.save();
      return { firstTime: true, goldEarned: 1 };
    },

    getStoryWordPool() {
      if (!this._storyDojoActive) return null;
      if (Array.isArray(this._storyDojoWords) && this._storyDojoWords.length >= 6) {
        return this._storyDojoWords.slice();
      }
      if (Array.isArray(this.state.recentStoryWords) && this.state.recentStoryWords.length >= 6) {
        return this.state.recentStoryWords.slice();
      }
      return null;
    },

    advanceStoryBeat({ learnedWords, unlockedSkill } = {}) {
      const ch = this.getCurrentChapter();
      if (!ch) return null;
      const beatIdx = Math.max(0, Math.min(3, Number(this.state.storyBeat || 0)));
      const beat = ch.beats[beatIdx];
      let newlyUnlockedDojo = null;
      let completedChapter = null;
      let newLifeStage = null;
      let newRegion = null;
      let bondGranted = null;
      let storyGoldBonus = 0;

      if (beatIdx <= 1 && Array.isArray(learnedWords) && learnedWords.length > 0) {
        const merged = (this.state.recentStoryWords || []).slice();
        const seen = new Set(merged.map(w => String(w.en || '').toLowerCase()));
        learnedWords.forEach(w => {
          const k = String(w && w.en || '').toLowerCase();
          if (k && !seen.has(k)) {
            seen.add(k);
            merged.push(w);
          }
        });
        this.state.recentStoryWords = merged.slice(-12);
      }

      if (unlockedSkill && unlockedSkill !== 'sword' && !this.state.unlockedDojos.includes(unlockedSkill)) {
        this.state.unlockedDojos.push(unlockedSkill);
        newlyUnlockedDojo = unlockedSkill;
      }

      if (beatIdx < 3) {
        this.state.storyBeat = beatIdx + 1;
      } else {
        const prevStage = this.getProtagonistStage(ch.id);
        this.state.completedChapters[ch.id] = getTodayStr();
        completedChapter = ch;
        storyGoldBonus = 15;
        this.state.gold += storyGoldBonus;

        // 结缘名将札 + 招募 7 折
        if (ch.bondReward) {
          if (ch.bondReward.cardId) {
            if (!this.state.collectedCards || typeof this.state.collectedCards !== 'object') {
              this.state.collectedCards = {};
            }
            this.state.collectedCards[ch.bondReward.cardId] = { acquiredAt: getTodayStr(), source: `第${ch.id}幕` };
          }
          if (ch.bondReward.generalId) {
            this.state.bondDiscounts[ch.bondReward.generalId] = 0.7;
          }
          bondGranted = ch.bondReward;
        }

        const nextChNum = Math.min(33, ch.id + 1);
        this.state.storyChapter = nextChNum;
        this.state.storyBeat = 0;
        this.state.recentStoryWords = [];

        const nextStage = this.getProtagonistStage(nextChNum);
        if (nextStage.stageIdx > prevStage.stageIdx) {
          newLifeStage = nextStage;
        }
        const unlockedReg = (window.TAIKOU_MAP_REGIONS || []).find(r => r.unlockChapter === nextChNum);
        if (unlockedReg) newRegion = unlockedReg;
      }

      this.save();
      return {
        chapter: ch,
        beat,
        beatIdx,
        newlyUnlockedDojo,
        completedChapter,
        storyGoldBonus,
        newLifeStage,
        newRegion,
        bondGranted
      };
    },

    getActiveGeneral() {
      const base = window.TAIKOU_GENERALS.find(g => g.id === this.state.activeGeneralId) || window.TAIKOU_GENERALS[0];
      if (base.id !== 'tokichiro') return base;
      const stg = this.getProtagonistStage();
      return {
        ...base,
        name: stg.name,
        tierLabel: stg.tierLabel,
        ultId: stg.ultId || '',
        ultName: stg.ultName || '',
        ultDesc: stg.ultDesc || '无大招，先把基本功练扎实',
        perkTitle: stg.ultName || '',
        perkDesc: stg.ultName ? `3连斩蓄满：${stg.ultDesc}` : '草鞋起步，一刀一刀练熟单词'
      };
    },

    isGeneralUnlocked(id) {
      return this.state.unlockedGenerals.includes(id);
    },

    getDojoPerks() {
      const gunTier = this.getDojoTier('gun').tierIdx;
      const castleTier = this.getDojoTier('castle').tierIdx;
      const ninjaTier = this.getDojoTier('ninja').tierIdx;
      const speechTier = this.getDojoTier('speech').tierIdx;
      const bambooTier = this.getDojoTier('bamboo').tierIdx;
      const teaTier = this.getDojoTier('tea').tierIdx;
      const conquered = this.getConqueredCastleCount();
      const homeCastleTier = Math.min(3, Math.max(Math.min(3, castleTier), Math.floor(conquered / 2)));
      return {
        gunDiscount: gunTier >= 1,
        critWindow: bambooTier >= 1 ? 3.5 : 3.0,
        blindExtraSec: ninjaTier >= 1 ? 1.5 : 0,
        speechBonusGold: speechTier >= 1 ? 1 : 0,
        teaDiscountReady: teaTier >= 1,
        homeCastleTier,
        homeCastleInfo: window.TAIKOU_HOME_CASTLES[homeCastleTier] || window.TAIKOU_HOME_CASTLES[0]
      };
    },

    getCastleLord(castleName, unitIndex) {
      const lords = window.TAIKOU_CASTLE_LORDS || {};
      if (castleName && lords[castleName]) return lords[castleName];
      const fallback = [
        { lordName: '织田守将', lordTitle: '尾张城主', portrait: 'assets/portraits/nobunaga.jpg', taunt: '敢来叩门，先接我三招！' },
        { lordName: '斋藤猛将', lordTitle: '美浓守将', portrait: 'assets/portraits/shingen.jpg', taunt: '破了城门，别想赢我！' },
        { lordName: '近江智将', lordTitle: '山城军师', portrait: 'assets/portraits/hanbei.jpg', taunt: '看清破绽再出刀！' },
        { lordName: '战国大名', lordTitle: '天守霸主', portrait: 'assets/portraits/masamune.jpg', taunt: '亮出你的真本事！' }
      ];
      return fallback[Math.max(0, (Number(unitIndex) || 1) - 1) % fallback.length];
    },

    getEffectiveCost(kind, item) {
      const raw = Math.max(0, Math.floor(Number(item && item.cost) || 0));
      if (raw <= 0) return { finalCost: 0, baseCost: 0, discounted: false, useTeaCoupon: false, reason: '' };
      const perks = this.getDojoPerks();
      const bondRate = (kind === 'general' && this.state.bondDiscounts && this.state.bondDiscounts[item.id])
        ? Number(this.state.bondDiscounts[item.id])
        : 0;
      const gunNobunaga = kind === 'general' && item.id === 'nobunaga' && perks.gunDiscount;
      const teaCoupon = !!this.state.teaDiscountActive;

      let bestFactor = 1.0;
      let reason = '';
      let useTeaCoupon = false;
      if (bondRate > 0 && bondRate < bestFactor) {
        bestFactor = bondRate;
        reason = '结缘7折';
      }
      if (teaCoupon && 0.8 < bestFactor) {
        bestFactor = 0.8;
        reason = '茶室8折';
        useTeaCoupon = true;
      } else if (gunNobunaga && 0.8 < bestFactor) {
        bestFactor = 0.8;
        reason = '铁炮8折';
      }
      if (teaCoupon && bondRate > 0) {
        bestFactor = 0.65;
        reason = '结缘+茶券';
        useTeaCoupon = true;
      } else if (teaCoupon && gunNobunaga) {
        bestFactor = 0.65;
        reason = '茶券+铁炮折';
        useTeaCoupon = true;
      }

      if (bestFactor < 1.0) {
        return {
          finalCost: Math.max(10, Math.round(raw * bestFactor)),
          baseCost: raw,
          discounted: true,
          useTeaCoupon,
          reason
        };
      }
      return { finalCost: raw, baseCost: raw, discounted: false, useTeaCoupon: false, reason: '' };
    },

    unlockGeneral(id) {
      const gen = window.TAIKOU_GENERALS.find(g => g.id === id);
      if (!gen) return { ok: false, error: '未找到该名将' };
      if (this.isGeneralUnlocked(id)) return { ok: true, already: true };
      const price = this.getEffectiveCost('general', gen);
      if (this.state.gold < price.finalCost) {
        return { ok: false, error: `金判不足，还差 ${price.finalCost - this.state.gold} 贯` };
      }
      this.state.gold -= price.finalCost;
      if (price.useTeaCoupon) this.state.teaDiscountActive = false;
      this.state.unlockedGenerals.push(id);
      this.state.activeGeneralId = id;
      this.save();
      return { ok: true, general: gen, paid: price.finalCost, usedCoupon: price.useTeaCoupon };
    },

    selectGeneral(id) {
      if (!this.isGeneralUnlocked(id)) return false;
      this.state.activeGeneralId = id;
      this.save();
      return true;
    },

    getActiveBlade() {
      return window.TAIKOU_BLADES.find(b => b.id === this.state.activeBladeId) || window.TAIKOU_BLADES[0];
    },

    isBladeUnlocked(id) {
      return Array.isArray(this.state.unlockedBlades) && this.state.unlockedBlades.includes(id);
    },

    unlockBlade(id) {
      const blade = window.TAIKOU_BLADES.find(b => b.id === id);
      if (!blade) return { ok: false, error: '未找到该名刀' };
      if (this.isBladeUnlocked(id)) return { ok: true, already: true };
      const price = this.getEffectiveCost('blade', blade);
      if (this.state.gold < price.finalCost) {
        return { ok: false, error: `金判不足，还差 ${price.finalCost - this.state.gold} 贯` };
      }
      this.state.gold -= price.finalCost;
      if (price.useTeaCoupon) this.state.teaDiscountActive = false;
      this.state.unlockedBlades.push(id);
      this.state.activeBladeId = id;
      this.save();
      return { ok: true, blade, paid: price.finalCost, usedCoupon: price.useTeaCoupon };
    },

    selectBlade(id) {
      if (!this.isBladeUnlocked(id)) return false;
      this.state.activeBladeId = id;
      this.save();
      return true;
    },

    getActivePet() {
      return window.TAIKOU_PETS.find(p => p.id === this.state.activePetId) || window.TAIKOU_PETS[0];
    },

    isPetUnlocked(id) {
      return Array.isArray(this.state.unlockedPets) && this.state.unlockedPets.includes(id);
    },

    unlockPet(id) {
      const pet = window.TAIKOU_PETS.find(p => p.id === id);
      if (!pet) return { ok: false, error: '未找到该伙伴' };
      if (this.isPetUnlocked(id)) return { ok: true, already: true };
      const price = this.getEffectiveCost('pet', pet);
      if (this.state.gold < price.finalCost) {
        return { ok: false, error: `金判不足，还差 ${price.finalCost - this.state.gold} 贯` };
      }
      this.state.gold -= price.finalCost;
      if (price.useTeaCoupon) this.state.teaDiscountActive = false;
      this.state.unlockedPets.push(id);
      this.state.activePetId = id;
      this.save();
      return { ok: true, pet, paid: price.finalCost, usedCoupon: price.useTeaCoupon };
    },

    selectPet(id) {
      if (!this.isPetUnlocked(id)) return false;
      this.state.activePetId = id;
      this.save();
      return true;
    },

    getTotalTimeBonus() {
      return 0;
    },

    getEquipFlatGoldBonus() {
      return 0;
    },

    hasAffordableArmoryItem() {
      const gold = Number(this.state.gold || 0);
      if (window.TAIKOU_GENERALS.some(g => !this.isGeneralUnlocked(g.id) && g.cost > 0 && gold >= this.getEffectiveCost('general', g).finalCost)) return true;
      if (window.TAIKOU_BLADES.some(b => !this.isBladeUnlocked(b.id) && b.cost > 0 && gold >= this.getEffectiveCost('blade', b).finalCost)) return true;
      if (window.TAIKOU_PETS.some(p => !this.isPetUnlocked(p.id) && p.cost > 0 && gold >= this.getEffectiveCost('pet', p).finalCost)) return true;
      return false;
    },

    getBountyWords(limit = 1) {
      const bookId = this.getActiveBookId();
      const words = window.curriculumStore.getFlatWords(bookId);
      const out = [];
      for (const w of words) {
        const key = String(w.en || '').trim().toLowerCase();
        if (!key || this.isMastered(key)) continue;
        const srs = this.state.srsMap[key];
        if (srs && (srs.wrong || 0) > 0 && (srs.box || 0) === 0 && !this.state.bountyClearedMap[key]) {
          out.push(w);
        }
      }
      out.sort((a, b) => {
        const sa = this.state.srsMap[String(a.en).toLowerCase()] || {};
        const sb = this.state.srsMap[String(b.en).toLowerCase()] || {};
        return (sb.wrong || 0) - (sa.wrong || 0);
      });
      return out.slice(0, limit);
    },

    claimBountyWord(en) {
      const key = String(en || '').trim().toLowerCase();
      if (!key) return 0;
      const cur = this.state.srsMap[key] || { box: 0, nextReviewDate: getTodayStr(), right: 0, wrong: 0 };
      cur.right = (cur.right || 0) + 1;
      cur.box = Math.max(1, cur.box || 0);
      cur.nextReviewDate = addDaysStr(getTodayStr(), SRS_DAYS[cur.box]);
      this.state.srsMap[key] = cur;
      this.state.bountyClearedMap[key] = getTodayStr();
      this.save();
      return 3;
    },

    getCollectedCardCount() {
      if (!this.state.collectedCards || typeof this.state.collectedCards !== 'object') return 0;
      return Object.keys(this.state.collectedCards).length;
    },

    grantRandomCard(source = 'siege') {
      if (!this.state.collectedCards || typeof this.state.collectedCards !== 'object') {
        this.state.collectedCards = {};
      }
      const unowned = window.TAIKOU_CARDS.filter(c => !this.state.collectedCards[c.id]);
      if (unowned.length === 0) {
        this.state.gold += 15;
        this.save();
        return { alreadyFull: true, bonusGold: 15 };
      }
      const pick = unowned[Math.floor(Math.random() * unowned.length)];
      this.state.collectedCards[pick.id] = { acquiredAt: getTodayStr(), source };
      this.save();
      return { card: pick, alreadyFull: false, bonusGold: 0 };
    },

    getParentRewards() {
      if (!Array.isArray(this.state.parentRewards) || this.state.parentRewards.length === 0) {
        this.state.parentRewards = getDefaultParentRewards();
      }
      return this.state.parentRewards;
    },

    updateParentReward(id, title, cost) {
      const list = this.getParentRewards();
      const target = list.find(r => r.id === id);
      if (!target) return false;
      target.title = String(title || '').trim().slice(0, 24) || target.title;
      target.cost = Math.max(20, Math.min(9999, Math.floor(Number(cost) || target.cost)));
      this.save();
      return true;
    },

    redeemParentReward(id) {
      const list = this.getParentRewards();
      const target = list.find(r => r.id === id);
      if (!target) return { ok: false, error: '未找到该兑换券' };
      if (this.state.gold < target.cost) {
        return { ok: false, error: `金判不足，还差 ${target.cost - this.state.gold} 贯` };
      }
      this.state.gold -= target.cost;
      target.redeemed = (target.redeemed || 0) + 1;
      this.save();
      return { ok: true, reward: target };
    },

    clearParentRewardRedeemed(id) {
      const list = this.getParentRewards();
      const target = list.find(r => r.id === id);
      if (!target) return false;
      target.redeemed = 0;
      this.save();
      return true;
    },

    getBlitzWordPool() {
      const bookId = this.getActiveBookId();
      const words = window.curriculumStore.getFlatWords(bookId);
      const ranges = window.curriculumStore.getUnitRanges(bookId);
      const rangeByUnit = {};
      ranges.forEach(r => { rangeByUnit[r.unitIndex] = r; });
      const learned = words.filter((w, i) => {
        const key = String(w.en).toLowerCase();
        const r = rangeByUnit[w.unitIndex];
        const localIdx = r ? (i - r.start) : i;
        return localIdx < this.getUnitCursor(w.unitIndex, bookId) || !!this.state.srsMap[key];
      });
      if (learned.length >= 6) return learned;
      const activeUnit = this.getActiveUnitIndex(bookId);
      const unitWords = words.filter(w => w.unitIndex === activeUnit);
      return unitWords.length >= 6 ? unitWords : words;
    },

    completeBlitz({ kills, maxCombo, score }) {
      const oldRank = this.getCurrentRank();
      const k = Math.max(0, Math.floor(Number(kills) || 0));
      const mc = Math.max(0, Math.floor(Number(maxCombo) || 0));
      const isNewRecord = k > (this.state.blitzBestKills || 0);
      if (isNewRecord) this.state.blitzBestKills = k;
      if (mc > (this.state.blitzBestCombo || 0)) this.state.blitzBestCombo = mc;

      const baseGold = 2 + Math.min(6, Math.floor(k / 2));
      const goldBonus = 0;
      const goldEarned = baseGold;
      const meritEarned = 8 + Math.min(18, k);
      this.state.gold += goldEarned;
      this.state.merit += meritEarned;

      if (!this.state.dojoProgress) this.state.dojoProgress = makeEmptyDojoProgress();
      if (!this.state.dojoProgress.sword) this.state.dojoProgress.sword = { wins: 0, best: 0 };
      if (k >= 3) this.state.dojoProgress.sword.wins += 1;
      if (k > this.state.dojoProgress.sword.best) this.state.dojoProgress.sword.best = k;

      const today = getTodayStr();
      if (!this.state.attendanceDays.includes(today)) {
        this.state.attendanceDays.push(today);
      }
      this.save();
      const newRank = this.getCurrentRank();
      return {
        goldEarned,
        goldBonus,
        meritEarned,
        isNewRecord,
        promotedRank: newRank.id !== oldRank.id ? newRank : null
      };
    },

    getActiveUnitWordPool() {
      const bookId = this.getActiveBookId();
      const activeUnit = this.getActiveUnitIndex(bookId);
      const allWords = window.curriculumStore.getFlatWords(bookId);
      const unitWords = allWords.filter(w => w.unitIndex === activeUnit);
      return unitWords.length > 0 ? unitWords : allWords;
    },

    getDojoTier(skillId) {
      if (!this.state.dojoProgress) this.state.dojoProgress = makeEmptyDojoProgress();
      const entry = this.state.dojoProgress[skillId] || { wins: 0, best: 0 };
      const wins = Number(entry.wins || 0);
      const best = skillId === 'sword' ? Math.max(Number(entry.best || 0), Number(this.state.blitzBestKills || 0)) : Number(entry.best || 0);
      let tierIdx = 0;
      for (let i = 1; i < DOJO_WIN_REQS.length; i++) {
        if (wins >= DOJO_WIN_REQS[i]) tierIdx = i;
      }
      if (skillId === 'sword') {
        for (let i = 1; i < SWORD_KILL_REQS.length; i++) {
          if (best >= SWORD_KILL_REQS[i] && i > tierIdx) tierIdx = i;
        }
      }
      const nextReq = tierIdx < DOJO_WIN_REQS.length - 1 ? DOJO_WIN_REQS[tierIdx + 1] : null;
      return {
        skillId,
        tierIdx,
        tierName: window.TAIKOU_DOJO_TIERS[tierIdx] || '未入门',
        wins,
        best,
        nextReq
      };
    },

    getDojoSummaryBadge() {
      const sixArts = ['speech', 'gun', 'castle', 'ninja', 'bamboo', 'tea'];
      const tiers = sixArts.map(s => this.getDojoTier(s));
      const inkaCount = tiers.filter(t => t.tierIdx >= 4).length;
      const totalWins = tiers.reduce((sum, t) => sum + t.wins, 0) + Number((this.state.dojoProgress?.sword?.wins) || 0);
      if (inkaCount > 0) return `印可 ${inkaCount}/6`;
      if (totalWins > 0) return `修业 ${totalWins} 局`;
      return '7项小游戏';
    },

    completeDojo({ skillId, score, metricVal, lowerIsBetter, isStoryBeat }) {
      const oldRank = this.getCurrentRank();
      const oldTier = this.getDojoTier(skillId);
      if (!this.state.dojoProgress) this.state.dojoProgress = makeEmptyDojoProgress();
      if (!this.state.dojoProgress[skillId]) this.state.dojoProgress[skillId] = { wins: 0, best: 0 };

      const entry = this.state.dojoProgress[skillId];
      entry.wins += 1;
      const mVal = Math.max(0, Math.floor(Number(metricVal) || 0));
      if (lowerIsBetter) {
        if (entry.best === 0 || (mVal > 0 && mVal < entry.best)) entry.best = mVal;
      } else {
        if (mVal > entry.best) entry.best = mVal;
      }

      const today = getTodayStr();
      if (this.state.todayDate !== today) {
        this.state.todayDate = today;
        this.state.todayStagesDone = 0;
        this.state.todayFreeDojoCount = 0;
        this.state.dailyOverride = false;
      }

      const tierBonusTable = [0, 5, 8, 12, 18];
      let baseGold = 0;
      let freeCapReached = false;
      if (isStoryBeat) {
        baseGold = 6 + Math.min(3, Math.round((Number(score) || 0) / 200));
      } else if ((this.state.todayFreeDojoCount || 0) < 3) {
        baseGold = 3 + Math.min(2, Math.round((Number(score) || 0) / 260));
        this.state.todayFreeDojoCount = (this.state.todayFreeDojoCount || 0) + 1;
      } else {
        freeCapReached = true;
      }

      const newTier = this.getDojoTier(skillId);
      const tierUp = newTier.tierIdx > oldTier.tierIdx;
      const tierBonus = tierUp ? (tierBonusTable[newTier.tierIdx] || 0) : 0;
      const goldEarned = baseGold + tierBonus;
      const meritEarned = 10 + Math.min(12, Math.round((Number(score) || 0) / 80));
      this.state.gold += goldEarned;
      this.state.merit += meritEarned;

      if (!this.state.attendanceDays.includes(today)) {
        this.state.attendanceDays.push(today);
      }
      this.save();
      const newRank = this.getCurrentRank();
      return {
        goldEarned,
        goldBonus: tierBonus,
        tierBonus,
        freeCapReached,
        meritEarned,
        promotedRank: newRank.id !== oldRank.id ? newRank : null,
        oldTier,
        newTier,
        tierUp
      };
    },

    isMastered(en) {
      const key = String(en || '').trim().toLowerCase();
      return !!this.state.masteredWords[key];
    },

    toggleMastered(en) {
      const key = String(en || '').trim().toLowerCase();
      if (!key) return false;
      if (this.state.masteredWords[key]) {
        delete this.state.masteredWords[key];
      } else {
        this.state.masteredWords[key] = true;
      }
      this.save();
      return !!this.state.masteredWords[key];
    },

    setMastered(en, val) {
      const key = String(en || '').trim().toLowerCase();
      if (!key) return;
      if (val) {
        this.state.masteredWords[key] = true;
      } else {
        delete this.state.masteredWords[key];
      }
      this.save();
    },

    getNextNewWords(count = 6) {
      const bookId = this.getActiveBookId();
      const activeUnit = this.getActiveUnitIndex(bookId);
      const allWords = window.curriculumStore.getFlatWords(bookId);
      const unitWords = allWords.filter(w => w.unitIndex === activeUnit);
      const words = unitWords.length > 0 ? unitWords : allWords;
      if (words.length === 0) return [];
      const start = this.getUnitCursor(activeUnit, bookId) % words.length;
      const picked = [];
      let visited = 0;
      let idx = start;
      while (picked.length < count && visited < words.length) {
        const w = words[idx % words.length];
        if (!this.isMastered(w.en)) {
          picked.push(w);
        }
        idx++;
        visited++;
      }
      return picked.length > 0 ? picked : words.slice(start, start + Math.min(count, words.length));
    },

    getDueReviewWords(count = 6) {
      const bookId = this.getActiveBookId();
      const words = window.curriculumStore.getFlatWords(bookId);
      const ranges = window.curriculumStore.getUnitRanges(bookId);
      const rangeByUnit = {};
      ranges.forEach(r => { rangeByUnit[r.unitIndex] = r; });
      const today = getTodayStr();

      // 按各单元独立游标判断已学词，避免切换单元误把未学单元算作已学
      const learned = words.filter((w, i) => {
        if (this.isMastered(w.en)) return false;
        const key = String(w.en).toLowerCase();
        const r = rangeByUnit[w.unitIndex];
        const localIdx = r ? (i - r.start) : i;
        return localIdx < this.getUnitCursor(w.unitIndex, bookId) || !!this.state.srsMap[key];
      });

      if (learned.length === 0) return [];

      const ranked = learned.slice().sort((a, b) => {
        const sa = this.state.srsMap[String(a.en).toLowerCase()] || { box: 0, nextReviewDate: today, wrong: 0 };
        const sb = this.state.srsMap[String(b.en).toLowerCase()] || { box: 0, nextReviewDate: today, wrong: 0 };
        const dueA = sa.nextReviewDate <= today ? 1 : 0;
        const dueB = sb.nextReviewDate <= today ? 1 : 0;
        if (dueA !== dueB) return dueB - dueA;
        if ((sb.wrong || 0) !== (sa.wrong || 0)) return (sb.wrong || 0) - (sa.wrong || 0);
        return (sa.box || 0) - (sb.box || 0);
      });

      return ranked.slice(0, count);
    },

    getDueReviewCount() {
      const bookId = this.getActiveBookId();
      const words = window.curriculumStore.getFlatWords(bookId);
      const ranges = window.curriculumStore.getUnitRanges(bookId);
      const rangeByUnit = {};
      ranges.forEach(r => { rangeByUnit[r.unitIndex] = r; });
      const today = getTodayStr();
      let count = 0;
      words.forEach((w, i) => {
        if (this.isMastered(w.en)) return;
        const key = String(w.en).toLowerCase();
        const srs = this.state.srsMap[key];
        const r = rangeByUnit[w.unitIndex];
        const localIdx = r ? (i - r.start) : i;
        const isLearned = localIdx < this.getUnitCursor(w.unitIndex, bookId) || !!srs;
        if (isLearned && (!srs || srs.nextReviewDate <= today)) {
          count++;
        }
      });
      return count;
    },

    recordWordResult(en, isCorrect) {
      const key = String(en || '').trim().toLowerCase();
      if (!key) return;
      const today = getTodayStr();
      const cur = this.state.srsMap[key] || { box: 0, nextReviewDate: today, right: 0, wrong: 0 };
      if (isCorrect) {
        cur.right = (cur.right || 0) + 1;
        cur.box = Math.min(SRS_DAYS.length - 1, (cur.box || 0) + 1);
        cur.nextReviewDate = addDaysStr(today, SRS_DAYS[cur.box]);
      } else {
        cur.wrong = (cur.wrong || 0) + 1;
        cur.box = 0;
        cur.nextReviewDate = today;
        if (this.state.bountyClearedMap && this.state.bountyClearedMap[key]) {
          delete this.state.bountyClearedMap[key];
        }
      }
      this.state.srsMap[key] = cur;
      this.save();
    },

    isDailyLimited() {
      if (this.state.todayDate !== getTodayStr()) {
        this.state.todayDate = getTodayStr();
        this.state.todayStagesDone = 0;
        this.state.dailyOverride = false;
      }
      if (!this.state.dailyLimitEnabled || this.state.dailyOverride) return false;
      return this.state.todayStagesDone >= (this.state.dailyMaxStages || 2);
    },

    completeStage({ mode, words, score, maxCombo, missedWords, extraGold }) {
      const oldRank = this.getCurrentRank();
      const bookId = this.getActiveBookId();
      const totalWords = window.curriculumStore.getFlatWords(bookId).length;

      let conqueredCastle = null;
      let castleBonus = 0;

      if (mode === 'learn' && Array.isArray(words) && words.length > 0) {
        this.ensureBookMaps(bookId);
        const activeUnit = this.getActiveUnitIndex(bookId);
        const r = this.getUnitRange(activeUnit, bookId);
        if (r && r.count > 0) {
          const curLocal = Number(this.state.bookUnitCursorMap[bookId][activeUnit] || 0);
          if (curLocal + words.length >= r.count) {
            const cKey = this.getCastleKey(bookId, activeUnit);
            if (!this.state.conqueredCastles || typeof this.state.conqueredCastles !== 'object') {
              this.state.conqueredCastles = {};
            }
            if (!this.state.conqueredCastles[cKey]) {
              const cName = r.castleName || `第${activeUnit}城`;
              this.state.conqueredCastles[cKey] = {
                castleName: cName,
                conqueredAt: getTodayStr()
              };
              conqueredCastle = { key: cKey, castleName: cName, unitIndex: activeUnit };
              castleBonus = 15;
            }
          }
          const nextLocal = (curLocal + words.length) % r.count;
          this.state.bookUnitCursorMap[bookId][activeUnit] = nextLocal;
          this.state.bookCursorMap[bookId] = r.start + nextLocal;
          this.syncCompatFields();
        } else {
          const cur = Number(this.state.bookCursorMap[bookId] || 0);
          this.state.bookCursorMap[bookId] = (cur + words.length) % Math.max(1, totalWords);
        }
      }

      const blade = this.getActiveBlade();
      const pet = this.getActivePet();
      const perks = this.getDojoPerks();
      const missCount = Array.isArray(missedWords) ? missedWords.length : 0;
      const gradeBonus = missCount === 0 ? 3 : (missCount <= 2 ? 1 : 0);
      const comboBonus = Math.min(2, Math.floor((Number(maxCombo) || 0) / 3));
      const inStageExtra = Math.min(6, Math.max(0, Math.floor(Number(extraGold) || 0)));
      const baseGold = 5 + gradeBonus + comboBonus + perks.speechBonusGold + inStageExtra;
      const mult = Number(blade.goldMultiplier || 1) * (this.getActiveGeneral().ultId === 'tenka_decree' ? 1.25 : 1);
      const multipliedGold = Math.round(baseGold * mult);
      const goldBonus = Math.max(0, multipliedGold - baseGold) + perks.speechBonusGold;
      const goldEarned = multipliedGold + castleBonus;

      const rawMerit = 20 + (missCount === 0 ? 15 : 6) + (conqueredCastle ? 25 : 0);
      const meritEarned = pet.id === 'matsukaze' ? Math.round(rawMerit * 1.4) : rawMerit;
      this.state.gold += goldEarned;
      this.state.merit += meritEarned;
      this.state.totalStagesWon = (this.state.totalStagesWon || 0) + 1;

      let droppedCard = null;
      let teaCouponGranted = false;
      if (conqueredCastle) {
        if (perks.teaDiscountReady) {
          this.state.teaDiscountActive = true;
          teaCouponGranted = true;
        }
        const drop = this.grantRandomCard(conqueredCastle.castleName);
        if (drop && drop.card) droppedCard = drop.card;
        if (pet.id === 'matsukaze') {
          const bonusDrop = this.grantRandomCard('matsukaze');
          if (bonusDrop && bonusDrop.card && !droppedCard) droppedCard = bonusDrop.card;
        }
      }

      const today = getTodayStr();
      if (this.state.todayDate !== today) {
        this.state.todayDate = today;
        this.state.todayStagesDone = 0;
        this.state.dailyOverride = false;
      }
      this.state.todayStagesDone += 1;
      if (!this.state.attendanceDays.includes(today)) {
        this.state.attendanceDays.push(today);
      }

      this.save();
      const newRank = this.getCurrentRank();
      return {
        goldEarned,
        goldBonus,
        extraGold: inStageExtra,
        castleBonus,
        conqueredCastle,
        droppedCard,
        teaCouponGranted,
        meritEarned,
        promotedRank: newRank.id !== oldRank.id ? newRank : null
      };
    },

    exportSaveCode() {
      this.save();
      const legacyMaster = safeParse(LEGACY_MASTER_KEY);
      const bundle = {
        format: 'TAIKOU_V44',
        savedAt: Date.now(),
        rushV44: this.state,
        modules: (legacyMaster && legacyMaster.modules) ? legacyMaster.modules : {
          progress: safeParse(LEGACY_PROGRESS_KEY),
          hero: safeParse(LEGACY_HERO_KEY)
        }
      };
      const bytes = new TextEncoder().encode(JSON.stringify(bundle));
      let bin = '';
      for (let i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      return 'TAIKOU1:' + btoa(bin);
    },

    importSaveCode(codeStr) {
      if (!codeStr || typeof codeStr !== 'string') {
        return { ok: false, error: '存档码为空' };
      }
      const clean = codeStr.trim();
      if (!clean.startsWith('TAIKOU1:')) {
        return { ok: false, error: '存档码格式不正确（需以 TAIKOU1: 开头）' };
      }
      try {
        const b64 = clean.slice(8);
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const json = new TextDecoder().decode(bytes);
        const bundle = JSON.parse(json);

        if (bundle.rushV44 && typeof bundle.rushV44 === 'object') {
          this.state = normalizeState(bundle.rushV44);
          this.save();
          return { ok: true, source: 'v48' };
        }
        if (bundle.modules && (bundle.modules.progress || bundle.modules.hero)) {
          if (bundle.modules.progress) safeWrite(LEGACY_PROGRESS_KEY, bundle.modules.progress);
          if (bundle.modules.hero) safeWrite(LEGACY_HERO_KEY, bundle.modules.hero);
          this.state = normalizeState(migrateFromLegacy());
          this.save();
          return { ok: true, source: 'legacy' };
        }
        return { ok: false, error: '存档内容缺少有效进度数据' };
      } catch (e) {
        return { ok: false, error: '存档码解析失败，请核对是否复制完整' };
      }
    }
  };

  window.rushStore = rushStore;
})();
