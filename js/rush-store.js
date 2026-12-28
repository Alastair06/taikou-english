/**
 * 太阁英语立志传 v44 · 精简存档层、遗忘曲线复习与正统名将名册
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

  window.TAIKOU_GENERALS = [
    {
      id: 'tokichiro',
      name: '木下藤吉郎',
      tierLabel: '一阶 · 足轻',
      school: '草鞋足轻 · 练习太刀',
      perkTitle: '',
      perkDesc: '草鞋起步，无额外战法加成',
      cost: 0,
      timeBonus: 0,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/portraits/tokichiro.jpg',
      sprite: 'assets/characters/tokichiro.png',
      flipHero: true,
      weaponStyle: 'katana',
      calls: ['斩击！', '快斩！', '奋力一击！'],
      desc: '织田家草鞋小厮起步，靠勤练一步步升迁。'
    },
    {
      id: 'toshiie',
      name: '前田利家',
      tierLabel: '二阶 · 侍大将',
      school: '枪之又左 · 朱枪',
      perkTitle: '枪阵回血',
      perkDesc: '答题 +1 秒 · 每 3 连斩回 1 血',
      cost: 180,
      timeBonus: 1.0,
      healEvery: 3,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/portraits/toshiie.jpg',
      sprite: 'assets/characters/tokichiro.png',
      flipHero: true,
      weaponStyle: 'spear',
      calls: ['突刺！', '长枪破！', '枪之又左！'],
      desc: '尾张枪术名将，连斩稳扎稳打回复体力。'
    },
    {
      id: 'koroku',
      name: '蜂须贺小六',
      tierLabel: '三阶 · 忍众',
      school: '川并众 · 忍具',
      perkTitle: '疾行延时',
      perkDesc: '全模式每题倒计时 +2.5 秒',
      cost: 460,
      timeBonus: 2.5,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0,
      portrait: 'assets/characters/ninja.png',
      sprite: 'assets/characters/ninja.png',
      flipHero: true,
      weaponStyle: 'shuriken',
      calls: ['手里剑！', '影斩！', '火遁爆破！'],
      desc: '墨俣奇谋先锋，三连手里剑并宽裕答题时间。'
    },
    {
      id: 'hanbei',
      name: '竹中半兵卫',
      tierLabel: '四阶 · 军师',
      school: '今孔明 · 军扇',
      perkTitle: '十面埋伏',
      perkDesc: '答题 +2 秒 · 每关首次答错免扣血',
      cost: 880,
      timeBonus: 2.0,
      healEvery: 0,
      firstShield: true,
      goldBonusRate: 0,
      portrait: 'assets/portraits/hanbei.jpg',
      sprite: 'assets/characters/tokichiro.png',
      flipHero: true,
      weaponStyle: 'fan',
      calls: ['风刃！', '奇策！', '今孔明！'],
      desc: '战国天才军师，挥军扇挡下每关首次失误。'
    },
    {
      id: 'nobunaga',
      name: '织田信长',
      tierLabel: '五阶 · 大名',
      school: '种子岛 · 铁炮',
      perkTitle: '乐市布武',
      perkDesc: '答题 +1.5 秒 · 通关金判 +25%',
      cost: 1500,
      timeBonus: 1.5,
      healEvery: 0,
      firstShield: false,
      goldBonusRate: 0.25,
      portrait: 'assets/portraits/nobunaga.jpg',
      sprite: 'assets/characters/general.png',
      flipHero: true,
      weaponStyle: 'musket',
      calls: ['狙击！', '三段击！', '天下布武！'],
      desc: '织田家家督，铁炮三段击烈焰破阵并增产金判。'
    }
  ];

  // v54 六阶进阶武器刀光目录（凡品竹木刀 -> 良工 -> 名物 -> 秘传）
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
      desc: '入门练习竹刀，无额外加成。'
    },
    {
      id: 'iron',
      name: '足轻铁刀',
      tierLabel: '良工',
      cost: 90,
      mainColor: '#64748B',
      comboColor: '#94A3B8',
      burstColor: '#CBD5E1',
      fxType: 'classic',
      timeBonus: 0,
      goldFlat: 2,
      desc: '钢刃微光 · 每关结算 +2 贯。'
    },
    {
      id: 'crimson',
      name: '朱印绯斩刀',
      tierLabel: '良工',
      cost: 240,
      mainColor: '#C83E2B',
      comboColor: '#F59E0B',
      burstColor: '#C83E2B',
      fxType: 'classic',
      timeBonus: 0.5,
      goldFlat: 4,
      desc: '答题 +0.5 秒 · 每关 +4 贯。'
    },
    {
      id: 'sakura',
      name: '樱吹雪名刀',
      tierLabel: '名物',
      cost: 520,
      mainColor: '#EC4899',
      comboColor: '#F472B6',
      burstColor: '#F9A8D4',
      fxType: 'sakura',
      timeBonus: 1.0,
      goldFlat: 7,
      desc: '答题 +1 秒 · 每关 +7 贯。'
    },
    {
      id: 'thunder',
      name: '紫电雷切丸',
      tierLabel: '名物',
      cost: 920,
      mainColor: '#2563EB',
      comboColor: '#38BDF8',
      burstColor: '#60A5FA',
      fxType: 'thunder',
      timeBonus: 1.5,
      goldFlat: 10,
      desc: '答题 +1.5 秒 · 每关 +10 贯。'
    },
    {
      id: 'goldflame',
      name: '金焰天翔刀',
      tierLabel: '秘传',
      cost: 1500,
      mainColor: '#D97706',
      comboColor: '#FACC15',
      burstColor: '#F59E0B',
      fxType: 'flame',
      timeBonus: 2.0,
      goldFlat: 15,
      desc: '答题 +2 秒 · 每关 +15 贯。'
    }
  ];

  // v54 六阶进阶跟跑战宠目录（无宠 -> 入门 -> 良伴 -> 珍兽 -> 灵兽 -> 名马）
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
      desc: '独自冲阵，无额外加成。'
    },
    {
      id: 'cat',
      name: '村口小花猫',
      tierLabel: '入门',
      cost: 80,
      emoji: '🐱',
      bgColor: '#FFEDD5',
      timeBonus: 0,
      goldFlat: 2,
      desc: '软萌橘白小猫 · 每关 +2 贯。'
    },
    {
      id: 'shiba',
      name: '忠犬柴丸',
      tierLabel: '良伴',
      cost: 220,
      emoji: '🐕',
      bgColor: '#FDE68A',
      timeBonus: 0.5,
      goldFlat: 4,
      desc: '答题 +0.5 秒 · 每关 +4 贯。'
    },
    {
      id: 'panda',
      name: '团子熊猫',
      tierLabel: '珍兽',
      cost: 480,
      emoji: '🐼',
      bgColor: '#E5E7EB',
      timeBonus: 1.0,
      goldFlat: 7,
      desc: '答题 +1 秒 · 每关 +7 贯。'
    },
    {
      id: 'rabbit',
      name: '玉兔白雪',
      tierLabel: '灵兽',
      cost: 860,
      emoji: '🐰',
      bgColor: '#FCE7F3',
      timeBonus: 1.5,
      goldFlat: 10,
      desc: '答题 +1.5 秒 · 每关 +10 贯。'
    },
    {
      id: 'horse',
      name: '赤兔名驹',
      tierLabel: '名马',
      cost: 1400,
      emoji: '🐎',
      bgColor: '#FED7AA',
      timeBonus: 2.0,
      goldFlat: 14,
      desc: '答题 +2 秒 · 每关 +14 贯。'
    }
  ];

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
      version: 'v54',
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
      dailyOverride: false,
      totalStagesWon: 0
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
    st.version = 'v54';
    const validIds = getValidBookIds();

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
    if (!Array.isArray(st.unlockedBlades) || st.unlockedBlades.length === 0) {
      st.unlockedBlades = ['wood'];
    }
    if (!st.unlockedBlades.includes('wood')) st.unlockedBlades.unshift('wood');
    if (!window.TAIKOU_BLADES.some(b => b.id === st.activeBladeId) || !st.unlockedBlades.includes(st.activeBladeId)) {
      st.activeBladeId = 'wood';
    }
    if (!Array.isArray(st.unlockedPets) || st.unlockedPets.length === 0) {
      st.unlockedPets = ['none'];
    }
    if (!st.unlockedPets.includes('none')) st.unlockedPets.unshift('none');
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

    getActiveGeneral() {
      return window.TAIKOU_GENERALS.find(g => g.id === this.state.activeGeneralId) || window.TAIKOU_GENERALS[0];
    },

    isGeneralUnlocked(id) {
      return this.state.unlockedGenerals.includes(id);
    },

    unlockGeneral(id) {
      const gen = window.TAIKOU_GENERALS.find(g => g.id === id);
      if (!gen) return { ok: false, error: '未找到该名将' };
      if (this.isGeneralUnlocked(id)) return { ok: true, already: true };
      if (this.state.gold < gen.cost) {
        return { ok: false, error: `金判不足，还差 ${gen.cost - this.state.gold} 贯` };
      }
      this.state.gold -= gen.cost;
      this.state.unlockedGenerals.push(id);
      this.state.activeGeneralId = id;
      this.save();
      return { ok: true, general: gen };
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
      if (!blade) return { ok: false, error: '未找到该刀光' };
      if (this.isBladeUnlocked(id)) return { ok: true, already: true };
      if (this.state.gold < blade.cost) {
        return { ok: false, error: `金判不足，还差 ${blade.cost - this.state.gold} 贯` };
      }
      this.state.gold -= blade.cost;
      this.state.unlockedBlades.push(id);
      this.state.activeBladeId = id;
      this.save();
      return { ok: true, blade };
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
      if (!pet) return { ok: false, error: '未找到该战宠' };
      if (this.isPetUnlocked(id)) return { ok: true, already: true };
      if (this.state.gold < pet.cost) {
        return { ok: false, error: `金判不足，还差 ${pet.cost - this.state.gold} 贯` };
      }
      this.state.gold -= pet.cost;
      this.state.unlockedPets.push(id);
      this.state.activePetId = id;
      this.save();
      return { ok: true, pet };
    },

    selectPet(id) {
      if (!this.isPetUnlocked(id)) return false;
      this.state.activePetId = id;
      this.save();
      return true;
    },

    getTotalTimeBonus() {
      const g = this.getActiveGeneral();
      const b = this.getActiveBlade();
      const p = this.getActivePet();
      return Number(g.timeBonus || 0) + Number(b.timeBonus || 0) + Number(p.timeBonus || 0);
    },

    getEquipFlatGoldBonus() {
      const b = this.getActiveBlade();
      const p = this.getActivePet();
      return Number(b.goldFlat || 0) + Number(p.goldFlat || 0);
    },

    hasAffordableArmoryItem() {
      const gold = Number(this.state.gold || 0);
      if (window.TAIKOU_GENERALS.some(g => !this.isGeneralUnlocked(g.id) && g.cost > 0 && gold >= g.cost)) return true;
      if (window.TAIKOU_BLADES.some(b => !this.isBladeUnlocked(b.id) && b.cost > 0 && gold >= b.cost)) return true;
      if (window.TAIKOU_PETS.some(p => !this.isPetUnlocked(p.id) && p.cost > 0 && gold >= p.cost)) return true;
      return false;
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

      const gen = this.getActiveGeneral();
      const baseGold = 5 + Math.min(20, Math.round(k * 1.2)) + Math.round(this.getEquipFlatGoldBonus() * 0.5);
      const goldBonus = gen.goldBonusRate ? Math.round(baseGold * gen.goldBonusRate) : 0;
      const goldEarned = baseGold + goldBonus;
      const meritEarned = 10 + Math.min(25, k * 2);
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

    completeDojo({ skillId, score, metricVal, lowerIsBetter }) {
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

      const gen = this.getActiveGeneral();
      const tierBonusTable = [0, 12, 20, 35, 50];
      const baseGold = 8 + Math.min(10, Math.round((Number(score) || 0) / 60));
      const goldBonus = gen.goldBonusRate ? Math.round(baseGold * gen.goldBonusRate) : 0;
      const newTier = this.getDojoTier(skillId);
      const tierUp = newTier.tierIdx > oldTier.tierIdx;
      const tierBonus = tierUp ? (tierBonusTable[newTier.tierIdx] || 0) : 0;
      const goldEarned = baseGold + goldBonus + tierBonus;
      const meritEarned = 12 + Math.min(14, Math.round((Number(score) || 0) / 60));
      this.state.gold += goldEarned;
      this.state.merit += meritEarned;

      const today = getTodayStr();
      if (!this.state.attendanceDays.includes(today)) {
        this.state.attendanceDays.push(today);
      }
      this.save();
      const newRank = this.getCurrentRank();
      return {
        goldEarned,
        goldBonus: goldBonus + tierBonus,
        tierBonus,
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

    completeStage({ mode, words, score, maxCombo, missedWords }) {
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
              castleBonus = 45;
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

      const gen = this.getActiveGeneral();
      const missCount = Array.isArray(missedWords) ? missedWords.length : 0;
      const gradeBonus = missCount === 0 ? 8 : (missCount <= 2 ? 4 : 1);
      const comboBonus = Math.min(6, Number(maxCombo) || 0);
      const equipGold = this.getEquipFlatGoldBonus();
      const baseGold = 16 + gradeBonus + comboBonus + equipGold;
      const goldBonus = gen.goldBonusRate ? Math.round(baseGold * gen.goldBonusRate) : 0;
      const goldEarned = baseGold + goldBonus + castleBonus;
      const meritEarned = 20 + (missCount === 0 ? 15 : 6) + (conqueredCastle ? 25 : 0);
      this.state.gold += goldEarned;
      this.state.merit += meritEarned;
      this.state.totalStagesWon = (this.state.totalStagesWon || 0) + 1;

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
        castleBonus,
        conqueredCastle,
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
