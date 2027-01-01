/**
 * 太阁英语立志传 v63 · 手绘 HD-2D 俯视城下町 / 南蛮海港双全图 + 全员手绘 Q 版人物引擎
 * 采用《太阁立志传》/《歧路旅人》同款 Parallax Mapping 架构：
 * - 高精手绘全景底图（1536×1024） + 逐格校准 24×16 碰撞与 A* 寻路矩阵
 * - 主角 3 阶成长换装（藤吉郎 → 羽柴 → 丰臣）+ 四方向迈步帧 + 名马骑乘态
 * - 9 位核心历史 NPC 全身站立小人（告别圆头像棋子）
 * - 3 位漫步町民（货郎/打伞姑娘/巡街足轻）路过自动冒泡点读短英文
 */

(function() {
  const TILE = 64;
  const COLS = 24;
  const ROWS = 16;
  const WORLD_W = COLS * TILE;   // 1536
  const WORLD_H = ROWS * TILE;   // 1024
  const HERO_SPEED = 245;
  const HERO_RADIUS = 14;
  const V63 = 'assets/characters/v63/';

  const PORT_CITIES = new Set(['sakai', 'hiroshima', 'kochi', 'edo']);

  const PORTRAIT_TO_SPRITE = {
    'assets/portraits/nobunaga.jpg': `${V63}gen_nobunaga.png`,
    'assets/portraits/toshiie.jpg': `${V63}gen_toshiie.png`,
    'assets/portraits/koroku.jpg': `${V63}gen_koroku.png`,
    'assets/portraits/hanbei.jpg': `${V63}gen_hanbei.png`,
    'assets/portraits/sokyu.jpg': `${V63}npc_sokyu.png`,
    'assets/portraits/nene.jpg': `${V63}npc_nene.png`,
    'assets/portraits/hidenaga.jpg': `${V63}npc_hidenaga.png`,
    'assets/portraits/rikyu.jpg': `${V63}npc_rikyu.png`,
    'assets/portraits/ieyasu.jpg': `${V63}npc_ieyasu.png`,
    'assets/portraits/kanbei.jpg': `${V63}npc_kanbei.png`,
    'assets/portraits/kiyomasa.jpg': `${V63}npc_kiyomasa.png`,
    'assets/portraits/shingen.jpg': `${V63}npc_shingen.png`,
    'assets/portraits/masamune.jpg': `${V63}npc_masamune.png`,
    'assets/portraits/tokichiro.jpg': `${V63}hero_hashiba_down_0.png`,
    'assets/portraits/sandalmaker.jpg': `${V63}npc_sandalmaker.png`
  };

  const PET_TO_SPRITE = {
    shiba: `${V63}pet_shiba.png`,
    cat: `${V63}pet_cat.png`,
    kuromaru: `${V63}pet_kuromaru.png`
  };

  const RIDE_TO_SPRITE = {
    tsukige: `${V63}ride_tsukige.png`,
    matsukaze: `${V63}ride_matsukaze.png`
  };

  const GEN_TO_SPRITE = {
    nobunaga: `${V63}gen_nobunaga.png`,
    toshiie: `${V63}gen_toshiie.png`,
    koroku: `${V63}gen_koroku.png`,
    hanbei: `${V63}gen_hanbei.png`
  };

  const TOWN_LAYOUTS = {
    castle: {
      bgSrc: 'assets/environment/town_castle_map.jpg',
      grid: [
        'XXXXXXXXXXXXXXXXXXXXXXXX', // 0
        'XXXXXXXXXXXXXXXXXXXXXXXX', // 1
        'XXXXXXXXXXXXXXXXXXXXXXXX', // 2
        'XXXXXXXXXXX..XXXXXXXXXXX', // 3 城门前庭
        'XXXXXXXXXXX..XXXXXXXXXXX', // 4 朱红北桥
        'XXXXXXXXXXX..XXXXXXXXXXX', // 5 朱红北桥
        'XXXXXXXXXXX..XXXXXXXXXXX', // 6 北桥南口
        'XXXXXXXXXX....XXXXXXXXXX', // 7 中央广场北
        '................XXXX.XXX', // 8 东西石板大街 + 东朱红桥
        '.....................XXX', // 9 东西大街 + 道场鸟居前庭
        'XXXXXXXXXX....XXXXXXXXXX', // 10 中央广场南
        'XXXXXXXXXX....XXXXXXXXXX', // 11 南大道
        'XXXXXX.XXX....XX..XXXXXX', // 12 南大道 + 西南池畔 + 东南林荫道
        'XXXXXX.XXX.........XXXXX', // 13 南城门前 ↔ 东南樱花空地
        'XXXXXXXXXX..........XXXX', // 14 东南樱花空地
        'XXXXXXXXXXXXXXXXXXXXXXXX'  // 15 南墙
      ],
      spawn: { x: 11.9 * TILE, y: 10.6 * TILE },
      petSpawn: { x: 11.9 * TILE, y: 11.35 * TILE },
      spots: {
        main:  { x: 12.0 * TILE, y: 7.45 * TILE },
        chat:  { x: 5.5 * TILE,  y: 8.65 * TILE },
        dojo:  { x: 19.6 * TILE, y: 8.85 * TILE },
        chest: { x: 19.2 * TILE, y: 13.7 * TILE },
        gate:  { x: 11.9 * TILE, y: 12.8 * TILE }
      },
      townsfolk: [
        {
          id: 'peddler', sprite: `${V63}folk_peddler.png`, speed: 46,
          en: 'Fresh goods!', cn: '新鲜好货',
          pts: [{ x: 3.5 * TILE, y: 8.7 * TILE }, { x: 10.2 * TILE, y: 8.7 * TILE }]
        },
        {
          id: 'maiden', sprite: `${V63}folk_maiden.png`, speed: 42,
          en: 'Nice blossoms!', cn: '樱花真美',
          pts: [{ x: 11.5 * TILE, y: 11.4 * TILE }, { x: 13.0 * TILE, y: 9.2 * TILE }, { x: 11.2 * TILE, y: 9.2 * TILE }]
        },
        {
          id: 'guard', sprite: `${V63}folk_guard.png`, speed: 50,
          en: 'Stay safe!', cn: '一路平安',
          pts: [{ x: 13.0 * TILE, y: 8.5 * TILE }, { x: 16.8 * TILE, y: 9.2 * TILE }]
        }
      ],
      glows: [
        { x: 10.8 * TILE, y: 7.2 * TILE, r: 44, c: 'rgba(253, 224, 71, 0.22)' },
        { x: 13.2 * TILE, y: 7.2 * TILE, r: 44, c: 'rgba(253, 224, 71, 0.22)' },
        { x: 10.8 * TILE, y: 10.4 * TILE, r: 40, c: 'rgba(253, 224, 71, 0.2)' },
        { x: 13.2 * TILE, y: 10.4 * TILE, r: 40, c: 'rgba(253, 224, 71, 0.2)' },
        { x: 18.0 * TILE, y: 13.7 * TILE, r: 36, c: 'rgba(253, 224, 71, 0.18)' }
      ],
      ripples: [
        { x: 8.4 * TILE, y: 4.5 * TILE },
        { x: 15.6 * TILE, y: 4.8 * TILE },
        { x: 16.5 * TILE, y: 10.5 * TILE },
        { x: 3.1 * TILE, y: 13.6 * TILE }
      ],
      petalColor: '#FBCFE8'
    },
    port: {
      bgSrc: 'assets/environment/town_port_map.jpg',
      grid: [
        'XXXXXXXXXXX..XXXXXXXXXXX', // 0
        'XXXXXXXXXXX..XXXXXXXXXXX', // 1 北大道
        'XXXXXXXXXXX..XXXXXXXXXXX', // 2 奉行所与仓库间大道
        'XXXXXXXXXXX..XXXXXXXXXXX', // 3
        'XXXXXXXXX......XXXXXXXXX', // 4 奉行所前宽阔广场
        'XXXXXXXXX......XXXXXXXXX', // 5 乐市摊位前
        'XXXXXXXXX......XXXXXXXXX', // 6
        '................XXXX.XXX', // 7 东西商街与十字圆广场
        '.....................XXX', // 8 东朱红运河桥 + 神社前
        'XXXXXXXXX......XXXXX.XXX', // 9 广场南侧
        'XXXXXXXXX......XXXXXXXXX', // 10 码头前广场
        'XXXXXXXXX......XXXXXXXXX', // 11 石砌码头阶梯上
        'XXXXXXXXXXXXXXXXXXXXXXXX', // 12 海湾水域
        'XXXXXXXXXXXXXXXXXXXXXXXX', // 13
        'XXXXXXXXXXXXXXXXXXXXXXXX', // 14
        'XXXXXXXXXXXXXXXXXXXXXXXX'  // 15
      ],
      spawn: { x: 11.9 * TILE, y: 8.3 * TILE },
      petSpawn: { x: 11.9 * TILE, y: 9.05 * TILE },
      spots: {
        main:  { x: 12.0 * TILE, y: 5.95 * TILE },
        chat:  { x: 6.4 * TILE,  y: 7.75 * TILE },
        dojo:  { x: 19.6 * TILE, y: 8.15 * TILE },
        chest: { x: 14.3 * TILE, y: 4.55 * TILE },
        gate:  { x: 12.0 * TILE, y: 11.25 * TILE }
      },
      townsfolk: [
        {
          id: 'peddler', sprite: `${V63}folk_peddler.png`, speed: 46,
          en: 'Fresh tea!', cn: '上等新茶',
          pts: [{ x: 3.5 * TILE, y: 7.8 * TILE }, { x: 10.6 * TILE, y: 7.8 * TILE }]
        },
        {
          id: 'maiden', sprite: `${V63}folk_maiden.png`, speed: 40,
          en: 'Welcome to port!', cn: '欢迎来界港',
          pts: [{ x: 10.4 * TILE, y: 9.8 * TILE }, { x: 13.6 * TILE, y: 9.8 * TILE }]
        },
        {
          id: 'guard', sprite: `${V63}folk_guard.png`, speed: 48,
          en: 'Big ships today!', cn: '大船靠岸啦',
          pts: [{ x: 13.4 * TILE, y: 8.1 * TILE }, { x: 17.6 * TILE, y: 8.2 * TILE }]
        }
      ],
      glows: [
        { x: 5.2 * TILE, y: 6.7 * TILE, r: 46, c: 'rgba(251, 191, 36, 0.34)' },
        { x: 6.8 * TILE, y: 6.7 * TILE, r: 46, c: 'rgba(251, 191, 36, 0.34)' },
        { x: 8.4 * TILE, y: 6.7 * TILE, r: 46, c: 'rgba(251, 191, 36, 0.34)' },
        { x: 2.2 * TILE, y: 6.4 * TILE, r: 42, c: 'rgba(251, 191, 36, 0.3)' },
        { x: 10.6 * TILE, y: 11.1 * TILE, r: 38, c: 'rgba(251, 191, 36, 0.28)' },
        { x: 13.4 * TILE, y: 11.1 * TILE, r: 38, c: 'rgba(251, 191, 36, 0.28)' }
      ],
      ripples: [
        { x: 5.8 * TILE, y: 13.4 * TILE },
        { x: 11.9 * TILE, y: 13.2 * TILE },
        { x: 17.5 * TILE, y: 11.2 * TILE },
        { x: 17.5 * TILE, y: 6.2 * TILE }
      ],
      petalColor: '#FDE68A'
    }
  };

  Object.values(TOWN_LAYOUTS).forEach(lay => {
    lay.grid = lay.grid.map(row => row.padEnd(COLS, 'X').slice(0, COLS));
  });

  const DOJO_LABELS = {
    gun: { name: '铁炮打靶', icon: '🔫' },
    castle: { name: '墨俣筑城', icon: '🏯' },
    ninja: { name: '忍术翻牌', icon: '🥷' },
    speech: { name: '辩才跟读', icon: '🗣️' },
    bamboo: { name: '剑术斩竹', icon: '🎋' },
    tea: { name: '茶道奉茶', icon: '🍵' },
    sword: { name: '30秒极速斩', icon: '⚡' }
  };

  const TOWN_CHATS = {
    sakai: {
      npcName: '界港茶客', npcRole: '南蛮茶坊', portrait: 'assets/portraits/rikyu.jpg',
      scene: '海船刚靠岸，西街灯笼下飘出阵阵茶香与异国乐声。',
      enText: 'How many ships are in the port?',
      enSpeak: 'How many ships are in the port?',
      options: [
        { label: 'Three ships!', correct: true },
        { label: 'I like apples.', correct: false },
        { label: 'Good morning, cat.', correct: false }
      ],
      praise: '眼光真准！港里正停着商船！'
    },
    kiyosu: {
      npcName: '清洲草鞋匠', npcRole: '尾张手艺人', portrait: 'assets/portraits/sandalmaker.jpg',
      scene: '西市铺子摆满新编的草鞋，大伙儿都在赶路。',
      enText: 'These shoes are very nice.',
      enSpeak: 'These shoes are very nice.',
      options: [
        { label: 'Thank you! I want one pair.', correct: true },
        { label: 'It is raining fish.', correct: false },
        { label: 'My hat is a boat.', correct: false }
      ],
      praise: '客官会说英文！这双暖和又耐穿！'
    },
    sunomata: {
      npcName: '墨俣木匠', npcRole: '筑城巧匠', portrait: 'assets/portraits/hidenaga.jpg',
      sprite: `${V63}folk_peddler.png`,
      scene: '河岸边堆着圆木，木屑飞舞一片繁忙。',
      enText: 'Pass me the wood, please.',
      enSpeak: 'Pass me the wood, please.',
      options: [
        { label: 'Here you are!', correct: true },
        { label: 'See you next year!', correct: false },
        { label: 'I am sleepy.', correct: false }
      ],
      praise: '配合默契！天亮前城墙准能立起来！'
    },
    gifu: {
      npcName: '岐阜书生', npcRole: '山城学徒', portrait: 'assets/portraits/hidenaga.jpg',
      scene: '石阶旁风清气爽，传来朗朗的诵读声。',
      enText: 'Read it loudly, please.',
      enSpeak: 'Read it loudly, please.',
      options: [
        { label: 'OK! Let me try.', correct: true },
        { label: 'No, I am a tree.', correct: false },
        { label: 'Eat the book!', correct: false }
      ],
      praise: '吐字清晰！这便是辩才的第一步。'
    },
    kyoto: {
      npcName: '京之町商旅', npcRole: '古都街坊', portrait: 'assets/portraits/sokyu.jpg',
      scene: '西街暖帘轻晃，茶屋飘出阵阵抹茶清香。',
      enText: 'Would you like some tea?',
      enSpeak: 'Would you like some tea?',
      options: [
        { label: 'Yes, please!', correct: true },
        { label: 'Run fast!', correct: false },
        { label: 'Under the desk.', correct: false }
      ],
      praise: '请慢用，一碗热茶最解旅途疲惫。'
    },
    nagahama: {
      npcName: '长浜侍女', npcRole: '湖畔人家', portrait: 'assets/portraits/nene.jpg',
      sprite: `${V63}folk_maiden.png`,
      scene: '琵琶湖微风拂面，孩子们在樱树下玩耍。',
      enText: 'Look at the blue lake!',
      enSpeak: 'Look at the blue lake!',
      options: [
        { label: 'It is so beautiful!', correct: true },
        { label: 'Close the window.', correct: false },
        { label: 'Where is my pen?', correct: false }
      ],
      praise: '是呀，这片湖水在晴天像宝石一样亮！'
    },
    default: {
      npcName: '町内旅人', npcRole: '游历行者', portrait: 'assets/portraits/hidenaga.jpg',
      scene: '四通八达的石板巷里人来人往，灯笼随风轻摇。',
      enText: 'Nice to meet you!',
      enSpeak: 'Nice to meet you!',
      options: [
        { label: 'Nice to meet you, too!', correct: true },
        { label: 'It is ten o’clock.', correct: false },
        { label: 'A red apple.', correct: false }
      ],
      praise: '路上多保重，祝你旗开得胜！'
    }
  };

  const imgs = {};
  function loadImg(key, src) {
    if (imgs[key]) return imgs[key];
    const im = new Image();
    im.src = src;
    imgs[key] = im;
    return im;
  }

  function ensureAssets() {
    loadImg('bg:castle', TOWN_LAYOUTS.castle.bgSrc);
    loadImg('bg:port', TOWN_LAYOUTS.port.bgSrc);
    loadImg('chest', `${V63}prop_chest.png`);
    ['tokichiro', 'hashiba', 'toyotomi'].forEach(tier => {
      ['down', 'up', 'side'].forEach(dir => {
        [0, 1].forEach(fr => {
          const src = `${V63}hero_${tier}_${dir}_${fr}.png`;
          loadImg(src, src);
        });
      });
    });
    Object.values(PORTRAIT_TO_SPRITE).forEach(src => loadImg(src, src));
    Object.values(PET_TO_SPRITE).forEach(src => loadImg(src, src));
    Object.values(RIDE_TO_SPRITE).forEach(src => loadImg(src, src));
    ['folk_peddler.png', 'folk_maiden.png', 'folk_guard.png'].forEach(f => {
      loadImg(`${V63}${f}`, `${V63}${f}`);
    });
  }

  function getLayoutForCity(cityId) {
    return PORT_CITIES.has(cityId) ? TOWN_LAYOUTS.port : TOWN_LAYOUTS.castle;
  }

  function getHeroTierKey() {
    const ls = window.rushStore?.getProtagonistStage?.();
    const idx = ls ? Number(ls.stageIdx || 0) : 0;
    if (idx >= 3) return 'toyotomi';
    if (idx >= 1) return 'hashiba';
    return 'tokichiro';
  }

  function getHeroSpriteInfo() {
    const store = window.rushStore;
    const gen = store?.getActiveGeneral?.() || { id: 'tokichiro' };
    const pet = store?.getActivePet?.() || { id: 'none' };
    const frame = tState.moving ? (Math.floor(tState.walkAnimTime / 0.18) % 2) : 0;

    if (gen.id === 'tokichiro' && RIDE_TO_SPRITE[pet.id]) {
      return {
        src: RIDE_TO_SPRITE[pet.id],
        flipX: tState.facing < 0,
        mounted: true,
        drawSize: 100
      };
    }

    if (GEN_TO_SPRITE[gen.id]) {
      return {
        src: GEN_TO_SPRITE[gen.id],
        flipX: tState.facing < 0,
        mounted: false,
        drawSize: 84
      };
    }

    const tier = getHeroTierKey();
    const isSide = tState.heroDir === 'left' || tState.heroDir === 'right';
    const dirFile = isSide ? 'side' : tState.heroDir;
    return {
      src: `${V63}hero_${tier}_${dirFile}_${frame}.png`,
      flipX: tState.heroDir === 'left',
      mounted: false,
      drawSize: tier === 'toyotomi' ? 92 : 84
    };
  }

  function tileChar(c, r) {
    const grid = tState.layout.grid;
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return 'X';
    return grid[r][c];
  }

  function isTileWalkable(c, r) {
    return tileChar(c, r) === '.';
  }

  function isWalkable(px, py) {
    const corners = [
      [px - HERO_RADIUS, py - 8],
      [px + HERO_RADIUS, py - 8],
      [px - HERO_RADIUS, py + 8],
      [px + HERO_RADIUS, py + 8]
    ];
    return corners.every(([cx, cy]) => isTileWalkable(Math.floor(cx / TILE), Math.floor(cy / TILE)));
  }

  function findNearestWalkableTile(tc, tr) {
    const sc = Math.max(0, Math.min(COLS - 1, tc));
    const sr = Math.max(0, Math.min(ROWS - 1, tr));
    if (isTileWalkable(sc, sr)) return [sc, sr];
    for (let rad = 1; rad <= 6; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const nc = sc + dc;
          const nr = sr + dr;
          if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && isTileWalkable(nc, nr)) {
            return [nc, nr];
          }
        }
      }
    }
    return [11, 8];
  }

  function findPath(sx, sy, tx, ty) {
    const start = findNearestWalkableTile(Math.floor(sx / TILE), Math.floor(sy / TILE));
    const goal = findNearestWalkableTile(Math.floor(tx / TILE), Math.floor(ty / TILE));
    const key = (c, r) => `${c},${r}`;
    const startKey = key(start[0], start[1]);
    const goalKey = key(goal[0], goal[1]);
    if (startKey === goalKey) return [{ x: goal[0] * TILE + TILE / 2, y: goal[1] * TILE + TILE / 2 }];

    const open = [start];
    const openSet = new Set([startKey]);
    const cameFrom = new Map();
    const gScore = new Map([[startKey, 0]]);
    const fScore = new Map([[startKey, Math.abs(goal[0] - start[0]) + Math.abs(goal[1] - start[1])]]);
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let guard = 0;

    while (open.length > 0 && guard++ < 800) {
      let bestIdx = 0;
      let bestF = Infinity;
      for (let i = 0; i < open.length; i++) {
        const f = fScore.get(key(open[i][0], open[i][1])) ?? Infinity;
        if (f < bestF) {
          bestF = f;
          bestIdx = i;
        }
      }
      const cur = open.splice(bestIdx, 1)[0];
      const curKey = key(cur[0], cur[1]);
      openSet.delete(curKey);

      if (curKey === goalKey) {
        const path = [];
        let ck = curKey;
        let cc = cur;
        while (ck && ck !== startKey) {
          path.unshift({ x: cc[0] * TILE + TILE / 2, y: cc[1] * TILE + TILE / 2 });
          const prev = cameFrom.get(ck);
          if (!prev) break;
          cc = prev;
          ck = key(prev[0], prev[1]);
        }
        return path;
      }

      const curG = gScore.get(curKey) ?? Infinity;
      for (const [dc, dr] of dirs) {
        const nc = cur[0] + dc;
        const nr = cur[1] + dr;
        if (!isTileWalkable(nc, nr)) continue;
        const nk = key(nc, nr);
        const tentG = curG + 1;
        if (tentG < (gScore.get(nk) ?? Infinity)) {
          cameFrom.set(nk, cur);
          gScore.set(nk, tentG);
          fScore.set(nk, tentG + Math.abs(goal[0] - nc) + Math.abs(goal[1] - nr));
          if (!openSet.has(nk)) {
            open.push([nc, nr]);
            openSet.add(nk);
          }
        }
      }
    }
    return [];
  }

  let canvas = null;
  let ctx = null;
  let dpr = 1;
  let viewW = 960;
  let viewH = 540;
  let rafId = null;
  let lastTs = 0;
  let keyBound = false;

  const tState = {
    active: false,
    cityId: 'kiyosu',
    city: null,
    layoutKey: 'castle',
    layout: TOWN_LAYOUTS.castle,
    heroX: 11.9 * TILE,
    heroY: 10.6 * TILE,
    heroDir: 'down',
    walkAnimTime: 0,
    petX: 11.9 * TILE,
    petY: 11.35 * TILE,
    camX: 0,
    camY: 0,
    facing: 1,
    moving: false,
    holdX: 0,
    holdY: 0,
    keys: { up: false, down: false, left: false, right: false },
    path: [],
    pendingHotspotId: null,
    autoWalkToMain: false,
    ripple: null,
    nearest: null,
    hotspots: [],
    townsfolk: [],
    petals: Array.from({ length: 24 }, (_, i) => ({
      x: (i * 89) % WORLD_W,
      y: (i * 57) % WORLD_H,
      vx: -18 - (i % 4) * 5,
      vy: 14 + (i % 3) * 6,
      r: 3 + (i % 3)
    })),
    returnCityId: null
  };

  function getMinimapRect() {
    const w = viewW <= 480 ? 112 : 156;
    const h = Math.round(w * (ROWS / COLS));
    return { x: viewW - w - 12, y: 12, w, h };
  }

  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    viewW = Math.max(300, Math.round(rect.width));
    viewH = Math.max(240, Math.round(rect.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function snapCamera() {
    const maxX = Math.max(0, WORLD_W - viewW);
    const maxY = Math.max(0, WORLD_H - viewH);
    tState.camX = Math.max(0, Math.min(maxX, tState.heroX - viewW / 2));
    tState.camY = Math.max(0, Math.min(maxY, tState.heroY - viewH / 2));
  }

  function initTownsfolk() {
    const list = tState.layout.townsfolk || [];
    tState.townsfolk = list.map((cfg, idx) => ({
      ...cfg,
      x: cfg.pts[0].x,
      y: cfg.pts[0].y,
      ptIdx: 1 % cfg.pts.length,
      facing: 1,
      hopTimer: 0,
      bubbleAlpha: 0,
      phaseOffset: idx * 1.4
    }));
  }

  function buildHotspots() {
    const city = tState.city;
    if (!city) return [];
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    const beat = store.getCurrentBeat();
    const sp = tState.layout.spots;
    const list = [];

    if (ch && ch.cityId === city.id && beat) {
      const p = beat.portrait || city.hostPortrait;
      list.push({
        id: 'main',
        kind: 'main',
        x: sp.main.x,
        y: sp.main.y,
        label: `❗ 第${ch.id}幕·${beat.title}`,
        btnText: `🔥 对话 · ${beat.title}`,
        portrait: p,
        sprite: PORTRAIT_TO_SPRITE[p] || `${V63}gen_nobunaga.png`,
        speaker: beat.speaker || city.hostName,
        mapColor: '#EF4444'
      });
    }

    const chatData = TOWN_CHATS[city.id] || TOWN_CHATS.default;
    const chatDone = typeof store.hasTownChatClaimed === 'function' && store.hasTownChatClaimed(city.id);
    list.push({
      id: 'chat',
      kind: 'chat',
      x: sp.chat.x,
      y: sp.chat.y,
      label: chatDone ? `💬 ${chatData.npcName}` : `💬 ${chatData.npcName} +2贯`,
      btnText: chatDone ? `💬 与${chatData.npcName}再聊聊` : `💬 双语寒暄（+2贯）`,
      portrait: chatData.portrait,
      sprite: chatData.sprite || PORTRAIT_TO_SPRITE[chatData.portrait] || `${V63}npc_hidenaga.png`,
      speaker: chatData.npcName,
      mapColor: '#0D9488'
    });

    const dojoInfo = DOJO_LABELS[city.dojoSkill] || { name: '道场修业', icon: '🎮' };
    const dojoOpen = store.isDojoUnlocked(city.dojoSkill);
    const freeLeft = Math.max(0, 3 - (store.state.todayFreeDojoCount || 0));
    list.push({
      id: 'dojo',
      kind: 'dojo',
      x: sp.dojo.x,
      y: sp.dojo.y,
      label: dojoOpen ? `${dojoInfo.icon} ${dojoInfo.name}` : `🔒 ${dojoInfo.name}`,
      btnText: dojoOpen ? `${dojoInfo.icon} 进入${dojoInfo.name}（赏金${freeLeft}/3）` : `🔒 ${dojoInfo.name}（主线解锁）`,
      dojoSkill: city.dojoSkill,
      unlocked: dojoOpen,
      mapColor: dojoOpen ? '#D97706' : '#64748B'
    });

    const chestDone = typeof store.hasTownChestClaimed === 'function' && store.hasTownChestClaimed(city.id);
    list.push({
      id: 'chest',
      kind: 'chest',
      x: sp.chest.x,
      y: sp.chest.y,
      label: chestDone ? '📦 已开启' : '✨ 宝箱 +1贯',
      btnText: chestDone ? '📦 宝箱已空（明日再来）' : '🎁 打开宝箱（+1贯）',
      opened: chestDone,
      mapColor: chestDone ? '#94A3B8' : '#FACC15'
    });

    list.push({
      id: 'gate',
      kind: 'gate',
      x: sp.gate.x,
      y: sp.gate.y,
      label: city.hasMarket ? '🏮 乐市军备' : '⚔️ 出城练词',
      btnText: city.hasMarket ? '🏮 进入界港乐市 · 兑换' : '⚔️ 出城自由练新词',
      mapColor: city.hasMarket ? '#B91C1C' : '#2563EB'
    });

    return list;
  }

  function updateQuestStrip() {
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    const city = tState.city;
    const strip = document.getElementById('town-quest-strip');
    const mainBtn = document.getElementById('town-main-btn');
    if (!strip) return;
    if (!ch) {
      strip.innerHTML = `<span class="town-quest-badge">🏆 通关巡礼</span><span class="town-quest-text">32 幕已圆满通关，自由漫步全城！</span>`;
      if (mainBtn) mainBtn.classList.add('hidden');
      return;
    }
    const beatIdx = Number(store.state.storyBeat || 0);
    const beat = ch.beats[beatIdx];
    const isHere = city && ch.cityId === city.id;
    const routeText = ch.beats.map((b, i) => (i === beatIdx ? `【${b.title}】` : b.title)).join(' → ');
    if (isHere && beat) {
      strip.innerHTML = `
        <span class="town-quest-badge">📜 第${ch.id}幕·${ch.title}</span>
        <span class="town-quest-text">${routeText}</span>
        <button type="button" class="town-nav-btn" onclick="window.taikouTown.walkToMainNpc()">🧭 走向主线</button>
      `;
      if (mainBtn) {
        mainBtn.classList.remove('hidden');
        mainBtn.textContent = `🔥 第${ch.id}幕`;
      }
    } else {
      const targetCity = window.taikouMap?.getCityById?.(ch.cityId);
      strip.innerHTML = `
        <span class="town-quest-badge">🗺️ 自由逛街</span>
        <span class="town-quest-text">当前主线在「${targetCity ? targetCity.name : ''}」：第${ch.id}幕·${ch.title}</span>
        <button type="button" class="town-nav-btn" onclick="window.taikouTown.goMainStoryCity()">🧭 前往主线</button>
      `;
      if (mainBtn) {
        mainBtn.classList.remove('hidden');
        mainBtn.textContent = `🔥 去${targetCity ? targetCity.name : '主线'}`;
      }
    }
  }

  function updateTopbar() {
    const store = window.rushStore;
    const city = tState.city;
    if (!city) return;
    const gen = store.getActiveGeneral();
    const nameEl = document.getElementById('town-city-name');
    const subEl = document.getElementById('town-city-sub');
    const goldEl = document.getElementById('town-gold-val');
    const heroEl = document.getElementById('town-hero-name');
    if (nameEl) nameEl.textContent = city.name;
    if (subEl) subEl.textContent = `${city.sceneLabel} · ${city.hostName}`;
    if (goldEl) goldEl.textContent = `金判 ${store.state.gold} 贯`;
    if (heroEl) heroEl.textContent = gen.name;
  }

  function openTownChat() {
    const city = tState.city;
    if (!city) return;
    const data = TOWN_CHATS[city.id] || TOWN_CHATS.default;
    const store = window.rushStore;
    const claimed = typeof store.hasTownChatClaimed === 'function' && store.hasTownChatClaimed(city.id);
    const rightOpt = data.options.find(o => o.correct) || data.options[0];

    document.getElementById('town-chat-avatar').src = data.portrait;
    document.getElementById('town-chat-name').textContent = data.npcName;
    document.getElementById('town-chat-role').textContent = `${city.name} · ${data.npcRole}`;
    document.getElementById('town-chat-scene').textContent = data.scene;
    const enBtn = document.getElementById('town-chat-en-btn');
    enBtn.textContent = `🔊 ${data.enText}`;
    enBtn.onclick = () => window.rushApp?.speakText?.(data.enSpeak);
    const tagEl = document.getElementById('town-chat-tag');
    if (tagEl) tagEl.textContent = claimed ? '今日已赏' : '今日首答 +2贯';

    const fb = document.getElementById('town-chat-feedback');
    fb.className = 'riddle-feedback hidden';
    fb.textContent = '';

    const oralStep = document.getElementById('town-chat-oral-step');
    const oralTargetEl = document.getElementById('town-chat-oral-target');
    const oralMicBtn = document.getElementById('town-chat-oral-mic');
    const oralSkipBtn = document.getElementById('town-chat-oral-skip');
    const oralFb = document.getElementById('town-chat-oral-fb');
    if (oralStep) oralStep.classList.add('hidden');
    if (oralSkipBtn) oralSkipBtn.classList.add('hidden');
    if (oralFb) { oralFb.className = 'oral-feedback hidden'; oralFb.textContent = ''; }

    const completeDeal = () => {
      const res = store.claimTownChatReward(city.id);
      fb.className = 'riddle-feedback is-ok';
      fb.textContent = res.firstTime
        ? `✅ 成交！${data.praise}（+${res.goldEarned}贯）`
        : `✅ ${data.praise}`;
      if (tagEl) tagEl.textContent = '今日已赏';
      window.rushApp?.playSfx?.('coin');
      tState.hotspots = buildHotspots();
      updateTopbar();
    };

    if (oralTargetEl) {
      oralTargetEl.textContent = `🔊 ${rightOpt.label}`;
      oralTargetEl.onclick = () => window.rushApp?.speakText?.(rightOpt.label);
    }
    if (oralSkipBtn) {
      oralSkipBtn.onclick = () => {
        window.rushApp?.speakText?.(rightOpt.label);
        if (oralFb) {
          oralFb.className = 'oral-feedback is-ok';
          oralFb.textContent = '✅ 已听原音跟读完成！';
        }
        completeDeal();
      };
    }
    if (oralMicBtn) {
      oralMicBtn.onclick = () => {
        window.taikouOral?.startPractice?.({
          targetText: rightOpt.label,
          btnEl: oralMicBtn,
          feedbackEl: oralFb,
          onPass: completeDeal,
          onFallbackReady: () => oralSkipBtn?.classList.remove('hidden')
        });
      };
    }

    const optBox = document.getElementById('town-chat-options');
    optBox.innerHTML = data.options.map((o, idx) =>
      `<button type="button" class="riddle-opt-btn" data-idx="${idx}">${o.label}</button>`
    ).join('');

    const btns = optBox.querySelectorAll('.riddle-opt-btn');
    btns.forEach(btn => {
      btn.onclick = () => {
        const opt = data.options[Number(btn.dataset.idx)];
        if (!opt) return;
        btns.forEach(b => b.classList.remove('is-wrong'));
        if (opt.correct) {
          btns.forEach(b => { b.disabled = true; });
          btn.classList.add('is-right');
          window.rushApp?.speakText?.(rightOpt.label);
          if (oralStep) {
            oralStep.classList.remove('hidden');
            fb.className = 'riddle-feedback is-ok';
            fb.textContent = '👍 选对了！再点下方「开口说」读一遍即可成交领赏！';
          } else {
            completeDeal();
          }
        } else {
          btn.classList.add('is-wrong');
          fb.className = 'riddle-feedback is-bad';
          fb.textContent = '再听一遍试试，哪一句回答最自然？';
          window.rushApp?.playSfx?.('hit');
        }
      };
    });

    window.rushApp?.openModal?.('modal-town-chat');
    setTimeout(() => window.rushApp?.speakText?.(data.enSpeak), 160);
  }

  function triggerHotspot(hs) {
    if (!hs || !tState.city) return;
    const store = window.rushStore;
    const city = tState.city;
    if (hs.kind === 'main') {
      window.taikouMap?.openStoryDispatch?.();
    } else if (hs.kind === 'chat') {
      openTownChat();
    } else if (hs.kind === 'dojo') {
      if (!hs.unlocked) {
        window.rushApp?.showToast?.('继续推进主线剧情，即可解锁此项自由修业！');
        return;
      }
      tState.returnCityId = city.id;
      stopLoop();
      document.getElementById('screen-town')?.classList.add('hidden');
      store.setStoryWordContext([], false);
      if (hs.dojoSkill === 'sword') window.rushApp?.startBlitz?.();
      else window.dojoApp?.replaySkill?.(hs.dojoSkill);
    } else if (hs.kind === 'chest') {
      if (hs.opened) {
        window.rushApp?.showToast?.('今日的宝箱已经开过了，明天再来逛逛吧');
        return;
      }
      const res = store.claimTownChestReward(city.id);
      const pool = store.getActiveUnitWordPool();
      const pick = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : null;
      if (pick) {
        window.rushApp?.speakText?.(pick.en);
        window.rushApp?.showToast?.(`🎁 宝箱拾得 +${res.goldEarned}贯 · 顺便记词：${pick.en}（${pick.cn}）`);
      } else {
        window.rushApp?.showToast?.(`🎁 宝箱拾得 +${res.goldEarned}贯铜钱！`);
      }
      window.rushApp?.playSfx?.('coin');
      tState.hotspots = buildHotspots();
      updateTopbar();
    } else if (hs.kind === 'gate') {
      if (city.hasMarket) {
        window.rushApp?.openGeneralsModal?.('blades');
      } else {
        tState.returnCityId = city.id;
        window.rushApp?.startCityFreeRush?.(city.id);
      }
    }
  }

  function commandWalkTo(worldX, worldY, hotspotId = null) {
    const clampedX = Math.max(TILE, Math.min(WORLD_W - TILE, worldX));
    const clampedY = Math.max(TILE, Math.min(WORLD_H - TILE, worldY));
    tState.path = findPath(tState.heroX, tState.heroY, clampedX, clampedY);
    tState.pendingHotspotId = hotspotId;
    tState.autoWalkToMain = false;
    tState.ripple = { x: clampedX, y: clampedY, life: 0.55 };
  }

  function bindCanvasAndKeys() {
    if (canvas && !canvas.dataset.bound) {
      canvas.dataset.bound = '1';
      canvas.addEventListener('pointerdown', (e) => {
        if (!tState.active) return;
        const rect = canvas.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;

        const mm = getMinimapRect();
        if (lx >= mm.x && lx <= mm.x + mm.w && ly >= mm.y && ly <= mm.y + mm.h) {
          const wx = ((lx - mm.x) / mm.w) * WORLD_W;
          const wy = ((ly - mm.y) / mm.h) * WORLD_H;
          commandWalkTo(wx, wy, null);
          return;
        }

        const worldX = lx + tState.camX;
        const worldY = ly + tState.camY;

        // 点中漫步町民或其英语冒泡 -> 朗读短英文，不打断走路
        const clickedFolk = tState.townsfolk.find(f =>
          Math.abs(worldX - f.x) <= 68 && worldY >= f.y - 120 && worldY <= f.y + 18
        );
        if (clickedFolk && clickedFolk.bubbleAlpha > 0.2) {
          window.rushApp?.speakText?.(clickedFolk.en);
          clickedFolk.hopTimer = 0.35;
          return;
        }

        const hit = tState.hotspots.find(h => Math.abs(worldX - h.x) <= 56 && worldY >= h.y - 102 && worldY <= h.y + 38);
        if (hit) {
          const dist = Math.hypot(tState.heroX - hit.x, tState.heroY - hit.y);
          if (dist <= 102) {
            triggerHotspot(hit);
            return;
          }
          commandWalkTo(hit.x, hit.y, hit.id);
        } else {
          commandWalkTo(worldX, worldY, null);
        }
      });
    }

    if (!keyBound) {
      keyBound = true;
      window.addEventListener('keydown', (e) => {
        if (!tState.active) return;
        const openModal = document.querySelector('.modal-overlay:not(.hidden), .modal-mask:not(.hidden)');
        if (openModal) return;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); tState.keys.up = true; tState.path = []; tState.pendingHotspotId = null; tState.autoWalkToMain = false; }
        else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); tState.keys.down = true; tState.path = []; tState.pendingHotspotId = null; tState.autoWalkToMain = false; }
        else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); tState.keys.left = true; tState.path = []; tState.pendingHotspotId = null; tState.autoWalkToMain = false; }
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); tState.keys.right = true; tState.path = []; tState.pendingHotspotId = null; tState.autoWalkToMain = false; }
        else if (e.key === 'Enter' || e.key === ' ') {
          if (tState.nearest) {
            e.preventDefault();
            triggerHotspot(tState.nearest);
          }
        }
      });
      window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') tState.keys.up = false;
        else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') tState.keys.down = false;
        else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') tState.keys.left = false;
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') tState.keys.right = false;
      });
      window.addEventListener('resize', () => {
        if (tState.active) resizeCanvas();
      });
    }
  }

  function updateDirectionFromVec(dx, dy) {
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) return;
    if (Math.abs(dx) >= Math.abs(dy)) {
      tState.heroDir = dx >= 0 ? 'right' : 'left';
      tState.facing = dx >= 0 ? 1 : -1;
    } else {
      tState.heroDir = dy >= 0 ? 'down' : 'up';
    }
  }

  function trySlideMove(dx, dy) {
    let moved = false;
    if (dx !== 0 && isWalkable(tState.heroX + dx, tState.heroY)) {
      tState.heroX += dx;
      moved = true;
    }
    if (dy !== 0 && isWalkable(tState.heroX, tState.heroY + dy)) {
      tState.heroY += dy;
      moved = true;
    }
    updateDirectionFromVec(dx, dy);
    return moved;
  }

  function update(dt) {
    const ix = (tState.keys.right || tState.holdX > 0 ? 1 : 0) - (tState.keys.left || tState.holdX < 0 ? 1 : 0);
    const iy = (tState.keys.down || tState.holdY > 0 ? 1 : 0) - (tState.keys.up || tState.holdY < 0 ? 1 : 0);

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      tState.moving = trySlideMove((ix / len) * HERO_SPEED * dt, (iy / len) * HERO_SPEED * dt);
      tState.path = [];
      tState.pendingHotspotId = null;
      tState.autoWalkToMain = false;
    } else if (tState.path.length > 0) {
      const wp = tState.path[0];
      const dx = wp.x - tState.heroX;
      const dy = wp.y - tState.heroY;
      const dist = Math.hypot(dx, dy);
      if (dist <= 8) {
        tState.path.shift();
        if (tState.path.length === 0) {
          tState.moving = false;
          if (tState.pendingHotspotId) {
            const hs = tState.hotspots.find(h => h.id === tState.pendingHotspotId);
            tState.pendingHotspotId = null;
            if (hs) triggerHotspot(hs);
          } else if (tState.autoWalkToMain) {
            tState.autoWalkToMain = false;
            const mainHs = tState.hotspots.find(h => h.id === 'main');
            if (mainHs) triggerHotspot(mainHs);
          }
        }
      } else {
        const move = Math.min(dist, HERO_SPEED * dt);
        const ok = trySlideMove((dx / dist) * move, (dy / dist) * move);
        tState.moving = ok;
        if (!ok) tState.path.shift();
      }
    } else {
      tState.moving = false;
    }

    if (tState.moving) tState.walkAnimTime += dt;
    else tState.walkAnimTime = 0;

    // 漫步町民沿路悠闲巡游 & 路过冒泡短英文
    tState.townsfolk.forEach(f => {
      const target = f.pts[f.ptIdx];
      const dx = target.x - f.x;
      const dy = target.y - f.y;
      const d = Math.hypot(dx, dy);
      if (d <= 6) {
        f.ptIdx = (f.ptIdx + 1) % f.pts.length;
      } else {
        const step = Math.min(d, f.speed * dt);
        f.x += (dx / d) * step;
        f.y += (dy / d) * step;
        if (Math.abs(dx) > 0.2) f.facing = dx > 0 ? 1 : -1;
      }
      if (f.hopTimer > 0) f.hopTimer = Math.max(0, f.hopTimer - dt);
      const distHero = Math.hypot(tState.heroX - f.x, tState.heroY - f.y);
      const wantBubble = distHero <= 165 ? 1 : 0;
      f.bubbleAlpha += (wantBubble - f.bubbleAlpha) * Math.min(1, dt * 8);
    });

    // 随行战宠平滑追踪（仅非骑马态使用）
    const pdx = tState.heroX - tState.petX;
    const pdy = tState.heroY - tState.petY;
    const pdist = Math.hypot(pdx, pdy);
    if (pdist > 56) {
      const pull = Math.min(pdist - 48, HERO_SPEED * 1.08 * dt);
      tState.petX += (pdx / pdist) * pull;
      tState.petY += (pdy / pdist) * pull;
    }

    // 双轴镜头平滑跟随
    const maxCamX = Math.max(0, WORLD_W - viewW);
    const maxCamY = Math.max(0, WORLD_H - viewH);
    const desiredX = Math.max(0, Math.min(maxCamX, tState.heroX - viewW / 2));
    const desiredY = Math.max(0, Math.min(maxCamY, tState.heroY - viewH / 2));
    tState.camX += (desiredX - tState.camX) * Math.min(1, dt * 7);
    tState.camY += (desiredY - tState.camY) * Math.min(1, dt * 7);

    tState.petals.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > WORLD_H) { p.y = 0; p.x = Math.random() * WORLD_W; }
      if (p.x < 0) p.x = WORLD_W;
    });

    if (tState.ripple) {
      tState.ripple.life -= dt;
      if (tState.ripple.life <= 0) tState.ripple = null;
    }

    let best = null;
    let bestDist = 112;
    tState.hotspots.forEach(h => {
      const d = Math.hypot(tState.heroX - h.x, tState.heroY - h.y);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    });
    tState.nearest = best;

    const pill = document.getElementById('town-interact-pill');
    if (pill) {
      if (best) {
        pill.textContent = best.btnText;
        pill.classList.remove('hidden');
      } else {
        pill.classList.add('hidden');
      }
    }
  }

  function drawTag(text, cx, cy, bg, fg = '#FFFFFF') {
    ctx.save();
    ctx.font = '800 13px "PingFang SC", sans-serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 12, w, 24, 999);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  }

  function drawSpeechBubble(enText, cnText, cx, cy, alpha) {
    if (alpha <= 0.05) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = '800 13px "PingFang SC", sans-serif';
    const line1 = `🔊 ${enText}`;
    const w = Math.max(ctx.measureText(line1).width, ctx.measureText(cnText).width) + 20;
    const h = 42;
    const x = cx - w / 2;
    const y = cy - h;

    ctx.fillStyle = 'rgba(255, 252, 245, 0.96)';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();

    // 气泡小尖角
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy);
    ctx.lineTo(cx, cy + 7);
    ctx.lineTo(cx + 6, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#9A3412';
    ctx.fillText(line1, cx, y + 14);
    ctx.fillStyle = '#57534E';
    ctx.fillText(cnText, cx, y + 30);
    ctx.restore();
  }

  function drawSpriteBottom(src, cx, footY, size, flipX = false, alpha = 1, breathe = 0) {
    const im = loadImg(src, src);
    if (!im || !im.complete || im.naturalWidth === 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, footY);
    const sx = (flipX ? -1 : 1) * (1 - breathe * 0.015);
    const sy = 1 + breathe * 0.025;
    ctx.scale(sx, sy);
    ctx.drawImage(im, -size / 2, -size + 6, size, size);
    ctx.restore();
  }

  function drawMinimap(bgImg) {
    const mm = getMinimapRect();
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(mm.x, mm.y, mm.w, mm.h, 10);
    ctx.fillStyle = '#1E293B';
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mm.x, mm.y, mm.w, mm.h, 10);
    ctx.clip();
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, mm.x, mm.y, mm.w, mm.h);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(
      mm.x + (tState.camX / WORLD_W) * mm.w,
      mm.y + (tState.camY / WORLD_H) * mm.h,
      Math.min(mm.w, (viewW / WORLD_W) * mm.w),
      Math.min(mm.h, (viewH / WORLD_H) * mm.h)
    );
    ctx.restore();

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mm.x, mm.y, mm.w, mm.h, 10);
    ctx.stroke();

    tState.hotspots.forEach(h => {
      ctx.fillStyle = h.mapColor || '#FFFFFF';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(mm.x + (h.x / WORLD_W) * mm.w, mm.y + (h.y / WORLD_H) * mm.h, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(mm.x + (tState.heroX / WORLD_W) * mm.w, mm.y + (tState.heroY / WORLD_H) * mm.h, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function draw(now) {
    if (!ctx || !tState.city) return;
    const lay = tState.layout;
    const bgImg = imgs[`bg:${tState.layoutKey}`];

    ctx.fillStyle = '#263238';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-Math.round(tState.camX), -Math.round(tState.camY));

    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, WORLD_W, WORLD_H);
    }

    lay.ripples.forEach((rp, idx) => {
      const w = 22 + Math.sin(now * 0.003 + idx) * 8;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.ellipse(rp.x + Math.sin(now * 0.001 + idx) * 6, rp.y, w, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    lay.glows.forEach((g, idx) => {
      const pulse = 0.85 + Math.sin(now * 0.004 + idx * 1.3) * 0.15;
      const rad = ctx.createRadialGradient(g.x, g.y, 4, g.x, g.y, g.r * pulse);
      rad.addColorStop(0, g.c);
      rad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    if (tState.path.length > 0) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.72)';
      ctx.lineWidth = 1.5;
      tState.path.forEach(wp => {
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    if (tState.ripple) {
      const p = 1 - tState.ripple.life / 0.55;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${1 - p})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tState.ripple.x, tState.ripple.y, 12 + p * 28, 7 + p * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // === Y 轴深度排序：全身 NPC + 宝箱 + 漫步町民 + 战宠 + 主角 ===
    const drawables = [];

    tState.hotspots.forEach(hs => {
      const breathe = Math.sin(now * 0.0038 + hs.x * 0.01);
      drawables.push({
        sortY: hs.y,
        draw: () => {
          if (hs.kind === 'main') {
            ctx.save();
            ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 2, 28 + Math.sin(now * 0.008) * 3, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            ctx.fillStyle = 'rgba(28, 25, 23, 0.3)';
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 2, 20, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            drawSpriteBottom(hs.sprite, hs.x, hs.y, 88, false, 1, breathe);
          } else if (hs.kind === 'chat') {
            ctx.fillStyle = 'rgba(28, 25, 23, 0.28)';
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 2, 19, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();
            drawSpriteBottom(hs.sprite, hs.x, hs.y, 82, false, 1, breathe);
          } else if (hs.kind === 'chest') {
            ctx.fillStyle = 'rgba(28, 25, 23, 0.28)';
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 2, 24, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            drawSpriteBottom(`${V63}prop_chest.png`, hs.x, hs.y + 4, 62, false, hs.opened ? 0.55 : 1, 0);
          } else {
            const ringColor = hs.kind === 'dojo' ? (hs.unlocked ? 'rgba(217, 119, 6, 0.9)' : 'rgba(100, 116, 139, 0.85)') : 'rgba(37, 99, 235, 0.9)';
            ctx.save();
            ctx.fillStyle = hs.kind === 'dojo' ? 'rgba(251, 191, 36, 0.16)' : 'rgba(96, 165, 250, 0.16)';
            ctx.strokeStyle = ringColor;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 4, 26 + Math.sin(now * 0.006) * 3, 11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
      });
    });

    // 漫步町民
    tState.townsfolk.forEach(f => {
      const bob = Math.abs(Math.sin(now * 0.009 + f.phaseOffset)) * 3.5 + (f.hopTimer > 0 ? Math.sin(f.hopTimer * Math.PI * 5) * 8 : 0);
      drawables.push({
        sortY: f.y,
        draw: () => {
          ctx.fillStyle = 'rgba(28, 25, 23, 0.26)';
          ctx.beginPath();
          ctx.ellipse(f.x, f.y + 2, 16, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          drawSpriteBottom(f.sprite, f.x, f.y - bob, 72, f.facing < 0, 1, 0);
        }
      });
    });

    // 主角与随行战宠
    const heroInfo = getHeroSpriteInfo();
    const pet = window.rushStore?.getActivePet?.();
    const runBob = tState.moving ? Math.abs(Math.sin(now * 0.018)) * (heroInfo.mounted ? 5 : 4) : 0;

    if (!heroInfo.mounted && pet && pet.id !== 'none' && PET_TO_SPRITE[pet.id]) {
      drawables.push({
        sortY: tState.petY,
        draw: () => {
          ctx.fillStyle = 'rgba(28, 25, 23, 0.26)';
          ctx.beginPath();
          ctx.ellipse(tState.petX, tState.petY + 2, 15, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          drawSpriteBottom(PET_TO_SPRITE[pet.id], tState.petX, tState.petY - runBob * 0.6, 52, tState.facing < 0, 1, 0);
        }
      });
    }

    drawables.push({
      sortY: tState.heroY,
      draw: () => {
        ctx.fillStyle = 'rgba(28, 25, 23, 0.34)';
        ctx.beginPath();
        ctx.ellipse(tState.heroX, tState.heroY + 2, heroInfo.mounted ? 28 : 20, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        drawSpriteBottom(heroInfo.src, tState.heroX, tState.heroY - runBob, heroInfo.drawSize, heroInfo.flipX, 1, tState.moving ? 0 : Math.sin(now * 0.004) * 0.4);
      }
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    drawables.forEach(d => d.draw());

    // === 头顶标签与町民双语冒泡 ===
    tState.hotspots.forEach(hs => {
      const bob = Math.sin(now * 0.005 + hs.x * 0.01) * 2.5;
      const offsetY = hs.kind === 'main' ? -92 + bob : (hs.kind === 'chat' ? -84 : (hs.kind === 'chest' ? -60 : -22 + bob * 0.6));
      const bg = hs.kind === 'main' ? '#C83E2B'
        : hs.kind === 'chat' ? '#0F766E'
          : hs.kind === 'dojo' ? (hs.unlocked ? '#B45309' : '#475569')
            : hs.kind === 'chest' ? (hs.opened ? '#64748B' : '#D97706')
              : (tState.city.hasMarket ? '#991B1B' : '#1E3A8A');
      drawTag(hs.label, hs.x, hs.y + offsetY, bg);
    });

    tState.townsfolk.forEach(f => {
      if (f.bubbleAlpha > 0.05) {
        drawSpeechBubble(f.en, f.cn, f.x, f.y - 76, f.bubbleAlpha);
      }
    });

    ctx.fillStyle = lay.petalColor;
    tState.petals.forEach(p => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.3, p.r * 0.7, p.x * 0.02, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    drawMinimap(bgImg);
  }

  function loop(ts) {
    if (!tState.active) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw(ts);
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    tState.active = false;
    tState.holdX = 0;
    tState.holdY = 0;
    tState.keys = { up: false, down: false, left: false, right: false };
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function enterCity(cityId, opts = {}) {
    const city = window.taikouMap?.getCityById?.(cityId) || window.TAIKOU_MAP_CITIES?.[0];
    if (!city) return;
    if (window.rushStore && typeof window.rushStore.isCityUnlocked === 'function' && !window.rushStore.isCityUnlocked(city.id)) {
      window.rushApp?.showToast?.(`🔒 ${city.name}将于第 ${city.unlockChapter || '?'} 幕解锁，先推进主线剧情吧！`);
      return;
    }
    window.rushStore?.setCurrentCity?.(city.id);

    ensureAssets();
    canvas = document.getElementById('town-canvas');
    ctx = canvas ? canvas.getContext('2d') : null;

    document.getElementById('screen-home')?.classList.add('hidden');
    document.getElementById('screen-battle')?.classList.add('hidden');
    document.getElementById('screen-dojo')?.classList.add('hidden');
    document.getElementById('screen-town')?.classList.remove('hidden');

    tState.cityId = city.id;
    tState.city = city;
    tState.layoutKey = PORT_CITIES.has(city.id) ? 'port' : 'castle';
    tState.layout = getLayoutForCity(city.id);
    tState.heroX = tState.layout.spawn.x;
    tState.heroY = tState.layout.spawn.y;
    tState.heroDir = 'down';
    tState.walkAnimTime = 0;
    tState.petX = tState.layout.petSpawn.x;
    tState.petY = tState.layout.petSpawn.y;
    tState.facing = 1;
    tState.path = [];
    tState.pendingHotspotId = null;
    tState.autoWalkToMain = false;
    tState.hotspots = buildHotspots();
    initTownsfolk();

    updateTopbar();
    updateQuestStrip();
    resizeCanvas();
    snapCamera();
    bindCanvasAndKeys();

    tState.active = true;
    lastTs = 0;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);

    if (opts.autoWalkToMain) {
      walkToMainNpc();
    }
  }

  function walkToMainNpc() {
    const mainHs = tState.hotspots.find(h => h.id === 'main');
    if (!mainHs) {
      goMainStoryCity();
      return;
    }
    tState.path = findPath(tState.heroX, tState.heroY, mainHs.x, mainHs.y + 32);
    tState.autoWalkToMain = true;
    tState.pendingHotspotId = null;
  }

  function goMainStoryCity() {
    const ch = window.rushStore?.getCurrentChapter?.();
    if (!ch) return;
    enterCity(ch.cityId, { autoWalkToMain: true });
  }

  function exitToMap() {
    stopLoop();
    tState.returnCityId = null;
    document.getElementById('screen-town')?.classList.add('hidden');
    window.rushApp?.renderHome?.();
  }

  window.taikouTown = {
    enterCity,
    exitToMap,
    stopLoop,
    walkToMainNpc,
    goMainStoryCity,
    commandWalkTo,
    setHoldVec(dx, dy) {
      tState.holdX = Number(dx) || 0;
      tState.holdY = Number(dy) || 0;
    },
    setHoldDir(dir) {
      tState.holdX = Number(dir) || 0;
      tState.holdY = 0;
    },
    interactNearest() { if (tState.nearest) triggerHotspot(tState.nearest); },
    isActive() { return tState.active; },
    getLayoutKey() { return tState.layoutKey; },
    getHeroPos() { return { x: Math.round(tState.heroX), y: Math.round(tState.heroY) }; },
    getHeroX() { return Math.round(tState.heroX); },
    getHeroY() { return Math.round(tState.heroY); },
    getHeroRenderInfo() { return { dir: tState.heroDir, ...getHeroSpriteInfo() }; },
    getTownsfolk() { return tState.townsfolk.map(f => ({ id: f.id, x: Math.round(f.x), y: Math.round(f.y), bubbleAlpha: +f.bubbleAlpha.toFixed(2), en: f.en })); },
    getHotspots() { return tState.hotspots.map(h => ({ id: h.id, x: h.x, y: h.y, sprite: h.sprite || null })); },
    isPathReachable(tx, ty) { return findPath(tState.heroX, tState.heroY, tx, ty).length > 0; },
    getCurrentCityId() { return tState.cityId; },
    getReturnCityId() { return tState.returnCityId; },
    clearReturnCity() { tState.returnCityId = null; },
    refresh() {
      if (!tState.active) return;
      tState.hotspots = buildHotspots();
      updateTopbar();
      updateQuestStrip();
    }
  };
})();
