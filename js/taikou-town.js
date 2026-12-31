/**
 * 太阁英语立志传 v61 · 2D 俯视和风城下町地图建模引擎（24×18 瓦片 = 1536×1152）
 * 支持上下左右八方向自由行走、贴墙滑动碰撞、A* 网格寻路过桥绕屋、
 * Y 轴深度遮挡排序、双轴平滑跟随镜头、温暖灯火夜景与右上角可点击小地图。
 */

(function() {
  const TILE = 64;
  const COLS = 24;
  const ROWS = 18;
  const WORLD_W = COLS * TILE;   // 1536
  const WORLD_H = ROWS * TILE;   // 1152
  const HERO_SPEED = 245;
  const HERO_RADIUS = 16;

  // 地形编码：
  // '.' 草地(可走)  'R' 石板大道/广场(可走)  'B' 南北太鼓桥(可走)  'H' 东西太鼓桥(可走)
  // 'W' 护城河/溪流(阻挡)  'S' 石垣城墙(阻挡)  'M' 町屋建筑占地(阻挡)
  const RAW_GRID = [
    'SSSSSSSSSSSSSSSSSSSSSSSS', // 0 北部石垣围墙
    'S......................S', // 1 本丸高台
    'S......................S', // 2 本丸天守庭院
    'S......................S', // 3 本丸御殿前庭
    'SWWWWWWWWWWBBWWWWWWWWWWS', // 4 护城河 + 中轴南北太鼓桥
    'SWWWWWWWWWWBBWWWWWWWWWWS', // 5 护城河 + 中轴南北太鼓桥
    'S..MM.MM...RR...W......S', // 6 西商街北屋 / 北大道 / 东溪流
    'S..MM.MM.RRRRRR.W..RR..S', // 7 中央广场北侧 / 道场前庭
    'S..RRRR..RRRRRR.HHRRRR.S', // 8 西商街巷道 / 广场 / 东西太鼓桥 / 道场
    'S..RRRR..RRRRRR.HHRRRR.S', // 9 西商街巷道 / 广场 / 东西太鼓桥 / 道场
    'S..MM.MM.RRRRRR.W..RR..S', // 10 西商街南屋 / 广场南侧
    'S..MM.MM...RR...W..RR..S', // 11 南大道中段 / 东侧小路通往宝箱
    'S....RRRRRRRRRRRR..RR..S', // 12 横贯东西大路（连结南城门与东南庭园）
    'S..WW......RR......RR..S', // 13 西南樱花池塘 / 东南樱花步道
    'S..WW......RR....RRRR..S', // 14 东南樱花宝箱空地
    'S..........RR..........S', // 15 南大手门广场
    'S..........RR..........S', // 16 南出口
    'SSSSSSSSSSSSSSSSSSSSSSSS'  // 17 南部边界石垣
  ];

  // 校验长度：若某行不足 24 字符自动补 'S'
  const GRID = RAW_GRID.map(row => row.padEnd(COLS, 'S').slice(0, COLS));

  // 町屋建筑元数据（按左上角瓦片坐标绘制，与 'M' 占位完全吻合）
  const SHOPS = [
    { col: 3, row: 6, wTiles: 2, hTiles: 1, name: '吴服屋', noren: '#1E3A8A' },
    { col: 6, row: 6, wTiles: 2, hTiles: 1, name: '茶屋', noren: '#14532D' },
    { col: 3, row: 10, wTiles: 2, hTiles: 2, name: '锻冶屋', noren: '#7C2D12' },
    { col: 6, row: 10, wTiles: 2, hTiles: 2, name: '乐市铺', noren: '#92400E' }
  ];

  // 造景道具（严格放在可绕行边缘或装饰区，避免阻死主干道）
  const PROPS = [
    { kind: 'sakura', x: 160, y: 185, s: 1.05 },
    { kind: 'sakura', x: 1350, y: 185, s: 1.05 },
    { kind: 'sakura', x: 145, y: 880, s: 0.95 },
    { kind: 'sakura', x: 410, y: 920, s: 0.9 },
    { kind: 'sakura', x: 1390, y: 890, s: 1.0 },
    { kind: 'sakura', x: 1120, y: 990, s: 0.92 },
    { kind: 'sakura', x: 930, y: 990, s: 0.88 },
    { kind: 'sakura', x: 1410, y: 490, s: 0.95 },
    { kind: 'lantern', x: 645, y: 425 },
    { kind: 'lantern', x: 860, y: 425 },
    { kind: 'lantern', x: 645, y: 690 },
    { kind: 'lantern', x: 860, y: 690 },
    { kind: 'lantern', x: 645, y: 1015 },
    { kind: 'lantern', x: 860, y: 1015 },
    { kind: 'lantern', x: 1180, y: 910 },
    { kind: 'lantern', x: 1345, y: 910 },
    { kind: 'bush', x: 250, y: 1020 },
    { kind: 'bush', x: 320, y: 1030 },
    { kind: 'fern', x: 520, y: 960 },
    { kind: 'bush', x: 1000, y: 445 },
    { kind: 'fern', x: 1410, y: 720 },
    { kind: 'bush', x: 1425, y: 760 },
    { kind: 'bush', x: 120, y: 460 },
    { kind: 'fern', x: 140, y: 660 }
  ];

  const DOJO_LABELS = {
    gun: { name: '铁炮打靶', icon: '🔫' },
    castle: { name: '墨俣筑城', icon: '🏯' },
    ninja: { name: '忍术翻牌', icon: '🥷' },
    speech: { name: '辩才跟读', icon: '🗣️' },
    bamboo: { name: '剑术斩竹', icon: '🎋' },
    tea: { name: '茶道奉茶', icon: '🍵' },
    sword: { name: '30秒极速斩', icon: '⚡' }
  };

  // 街坊双语寒暄 NPC（避免与同城主线人物撞脸）
  const TOWN_CHATS = {
    sakai: {
      npcName: '界港茶客', npcRole: '南蛮茶坊', portrait: 'assets/portraits/rikyu.jpg',
      scene: '海船刚靠岸，西街茶坊里飘出阵阵茶香与异国乐声。',
      enText: 'How many ships are in the port?',
      enSpeak: 'How many ships are in the port?',
      options: [
        { label: 'Three ships!', correct: true },
        { label: 'I like apples.', correct: false },
        { label: 'Good morning, cat.', correct: false }
      ],
      praise: '眼光真准！港里正停着三艘商船！'
    },
    kiyosu: {
      npcName: '清洲草鞋匠', npcRole: '尾张手艺人', portrait: 'assets/portraits/toshiie.jpg',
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
      npcName: '长浜侍女', npcRole: '湖畔人家', portrait: 'assets/portraits/hidenaga.jpg',
      scene: '琵琶湖微风拂面，孩子们在竹林边玩耍。',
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

  const THEME_TINTS = {
    1: { overlay: 'rgba(255, 240, 224, 0.08)', petal: '#FBCFE8', waterTint: 'rgba(56, 148, 172, 0.42)', night: false },
    2: { overlay: 'rgba(234, 88, 12, 0.16)', petal: '#FED7AA', waterTint: 'rgba(180, 95, 58, 0.4)', night: false },
    3: { overlay: 'rgba(224, 242, 254, 0.12)', petal: '#FFFFFF', waterTint: 'rgba(59, 130, 246, 0.36)', night: false },
    4: { overlay: 'rgba(15, 23, 42, 0.34)', petal: '#FDE68A', waterTint: 'rgba(30, 58, 95, 0.56)', night: true }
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
    loadImg('grass', 'assets/environment/tile_grass.png');
    loadImg('road', 'assets/environment/tile_road.png');
    loadImg('water', 'assets/environment/tile_water.png');
    loadImg('wall', 'assets/environment/tile_stone_wall.png');
    loadImg('bridgeH', 'assets/environment/bridge_taiko.png');
    loadImg('bridgeNS', 'assets/environment/bridge_taiko_ns.png');
    loadImg('palace', 'assets/environment/palace_wing.png');
    loadImg('castle', 'assets/environment/tenshu_castle.png');
    loadImg('gate', 'assets/environment/castle_gate.png');
    loadImg('sakura', 'assets/environment/sakura_tree.png');
    loadImg('torii', 'assets/environment/torii_gate.png');
    loadImg('lantern', 'assets/environment/stone_lantern.png');
    loadImg('bush', 'assets/environment/garden_bush.png');
    loadImg('fern', 'assets/environment/fern_bush.png');
    loadImg('tokichiro', 'assets/characters/tokichiro.png');
    loadImg('shiba', 'assets/characters/shiba.png');
    loadImg('chest', 'assets/characters/chest.png');
  }

  function tileChar(c, r) {
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return 'S';
    return GRID[r][c];
  }

  function isTileWalkable(c, r) {
    const ch = tileChar(c, r);
    return ch === '.' || ch === 'R' || ch === 'B' || ch === 'H';
  }

  function isWalkable(px, py) {
    const corners = [
      [px - HERO_RADIUS, py - 10],
      [px + HERO_RADIUS, py - 10],
      [px - HERO_RADIUS, py + 10],
      [px + HERO_RADIUS, py + 10]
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
    return [11, 12];
  }

  // 4 方向 A* 网格寻路（确保过桥、绕屋、绕护城河稳健连通）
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
    while (open.length > 0 && guard++ < 900) {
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
        const stepCost = tileChar(nc, nr) === 'R' || tileChar(nc, nr) === 'B' || tileChar(nc, nr) === 'H' ? 1 : 1.05;
        const tentG = curG + stepCost;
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
    heroX: 11.5 * TILE,
    heroY: 12.5 * TILE,
    petX: 11.5 * TILE,
    petY: 13.3 * TILE,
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
    petals: Array.from({ length: 28 }, (_, i) => ({
      x: (i * 97) % WORLD_W,
      y: (i * 61) % WORLD_H,
      vx: -16 - (i % 4) * 5,
      vy: 12 + (i % 3) * 6,
      r: 3 + (i % 3)
    })),
    returnCityId: null
  };

  function getMinimapRect() {
    const w = viewW <= 480 ? 108 : 144;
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

  function buildHotspots() {
    const city = tState.city;
    if (!city) return [];
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    const beat = store.getCurrentBeat();
    const list = [];

    if (ch && ch.cityId === city.id && beat) {
      list.push({
        id: 'main',
        kind: 'main',
        x: 11.5 * TILE,
        y: 7.7 * TILE,
        label: `❗ 第${ch.id}幕·${beat.title}`,
        btnText: `🔥 对话 · ${beat.title}`,
        portrait: beat.portrait || city.hostPortrait,
        speaker: beat.speaker || city.hostName,
        mapColor: '#EF4444'
      });
    }

    const chatData = TOWN_CHATS[city.id] || TOWN_CHATS.default;
    const chatDone = typeof store.hasTownChatClaimed === 'function' && store.hasTownChatClaimed(city.id);
    list.push({
      id: 'chat',
      kind: 'chat',
      x: 5.5 * TILE,
      y: 9.0 * TILE,
      label: chatDone ? `💬 ${chatData.npcName}` : `💬 ${chatData.npcName} +2贯`,
      btnText: chatDone ? `💬 与${chatData.npcName}再聊聊` : `💬 双语寒暄（+2贯）`,
      portrait: chatData.portrait,
      speaker: chatData.npcName,
      mapColor: '#0D9488'
    });

    const dojoInfo = DOJO_LABELS[city.dojoSkill] || { name: '道场修业', icon: '🎮' };
    const dojoOpen = store.isDojoUnlocked(city.dojoSkill);
    const freeLeft = Math.max(0, 3 - (store.state.todayFreeDojoCount || 0));
    list.push({
      id: 'dojo',
      kind: 'dojo',
      x: 19.5 * TILE,
      y: 8.5 * TILE,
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
      x: 19.5 * TILE,
      y: 14.5 * TILE,
      label: chestDone ? '📦 已开启' : '✨ 樱花宝箱 +1贯',
      btnText: chestDone ? '📦 宝箱已空（明日再来）' : '🎁 打开樱花宝箱（+1贯）',
      opened: chestDone,
      mapColor: chestDone ? '#94A3B8' : '#FACC15'
    });

    list.push({
      id: 'gate',
      kind: 'gate',
      x: 11.5 * TILE,
      y: 15.6 * TILE,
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
          const res = store.claimTownChatReward(city.id);
          fb.className = 'riddle-feedback is-ok';
          fb.textContent = res.firstTime
            ? `✅ ${data.praise}（+${res.goldEarned}贯）`
            : `✅ ${data.praise}`;
          if (tagEl) tagEl.textContent = '今日已赏';
          window.rushApp?.playSfx?.('coin');
          window.rushApp?.speakText?.(data.enSpeak);
          tState.hotspots = buildHotspots();
          updateTopbar();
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
        window.rushApp?.showToast?.('今日的樱花宝箱已经开过了，明天再来逛逛吧');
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

        // 优先检测是否点击了右上角小地图
        const mm = getMinimapRect();
        if (lx >= mm.x && lx <= mm.x + mm.w && ly >= mm.y && ly <= mm.y + mm.h) {
          const wx = ((lx - mm.x) / mm.w) * WORLD_W;
          const wy = ((ly - mm.y) / mm.h) * WORLD_H;
          commandWalkTo(wx, wy, null);
          return;
        }

        const worldX = lx + tState.camX;
        const worldY = ly + tState.camY;

        // 判断是否点击了某个热点（宽容点击区域包含头顶标签）
        const hit = tState.hotspots.find(h => Math.abs(worldX - h.x) <= 52 && worldY >= h.y - 108 && worldY <= h.y + 38);
        if (hit) {
          const dist = Math.hypot(tState.heroX - hit.x, tState.heroY - hit.y);
          if (dist <= 95) {
            triggerHotspot(hit);
            return;
          }
          commandWalkTo(hit.x, hit.y + 24, hit.id);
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
    if (Math.abs(dx) > 0.05) tState.facing = dx > 0 ? 1 : -1;
    return moved;
  }

  function update(dt) {
    const ix = (tState.keys.right || tState.holdX > 0 ? 1 : 0) - (tState.keys.left || tState.holdX < 0 ? 1 : 0);
    const iy = (tState.keys.down || tState.holdY > 0 ? 1 : 0) - (tState.keys.up || tState.holdY < 0 ? 1 : 0);

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      const stepX = (ix / len) * HERO_SPEED * dt;
      const stepY = (iy / len) * HERO_SPEED * dt;
      tState.moving = trySlideMove(stepX, stepY);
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

    // 随行战宠二维平滑追踪
    const pdx = tState.heroX - tState.petX;
    const pdy = tState.heroY - tState.petY;
    const pdist = Math.hypot(pdx, pdy);
    if (pdist > 54) {
      const pull = Math.min(pdist - 46, HERO_SPEED * 1.05 * dt);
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

    // 花瓣飘落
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

    // 最近互动热点检测
    let best = null;
    let bestDist = 108;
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

  function drawRoundedPortrait(imgSrc, cx, cy, r, borderColor) {
    const im = loadImg(`p:${imgSrc}`, imgSrc);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF8F5';
    ctx.fill();
    ctx.clip();
    if (im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, cx - r, cy - r, r * 2, r * 2);
    }
    ctx.restore();
    ctx.strokeStyle = borderColor || '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawTag(text, cx, cy, bg, fg = '#FFFFFF') {
    ctx.save();
    ctx.font = '800 13px "PingFang SC", sans-serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 12, w, 24, 999);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  }

  function drawShop(shop, now) {
    const x = shop.col * TILE;
    const y = shop.row * TILE;
    const w = shop.wTiles * TILE;
    const h = shop.hTiles * TILE;
    const roofTop = y - 24;

    // 地面阴影
    ctx.fillStyle = 'rgba(28, 25, 23, 0.28)';
    ctx.fillRect(x + 4, y + h - 8, w + 4, 14);

    // 墙体
    ctx.fillStyle = '#F3EAD8';
    ctx.strokeStyle = '#3F2D22';
    ctx.lineWidth = 2;
    ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
    ctx.strokeRect(x + 2, y + 6, w - 4, h - 8);

    // 屋檐斜瓦顶
    ctx.fillStyle = '#293548';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 18);
    ctx.lineTo(x + 12, roofTop);
    ctx.lineTo(x + w - 12, roofTop);
    ctx.lineTo(x + w + 10, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.stroke();

    // 脊梁高光
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x + 16, roofTop + 2, w - 32, 5);

    // 格子木门 + 暖帘
    const doorX = x + 16;
    const doorY = y + h - 38;
    ctx.fillStyle = '#4A2F1F';
    ctx.fillRect(doorX, doorY, 44, 36);
    ctx.fillStyle = shop.noren;
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(doorX + 2 + i * 14, doorY, 12, 18 + Math.sin(now * 0.004 + i + shop.col) * 1.5);
    }

    // 暖黄格子窗
    ctx.fillStyle = '#FEF08A';
    ctx.globalAlpha = 0.78;
    ctx.fillRect(x + w - 48, y + h - 36, 32, 22);
    ctx.globalAlpha = 1;

    // 店铺招牌
    drawTag(shop.name, x + w / 2, roofTop + 24, 'rgba(28, 25, 23, 0.85)', '#FEF3C7');
  }

  function drawMinimap() {
    const mm = getMinimapRect();
    const tw = mm.w / COLS;
    const th = mm.h / ROWS;

    ctx.save();
    ctx.fillStyle = 'rgba(20, 20, 24, 0.76)';
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mm.x - 2, mm.y - 2, mm.w + 4, mm.h + 4, 10);
    ctx.fill();
    ctx.stroke();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = GRID[r][c];
        if (ch === 'W') ctx.fillStyle = '#38BDF8';
        else if (ch === 'R' || ch === 'B' || ch === 'H') ctx.fillStyle = '#D6C7B2';
        else if (ch === 'S') ctx.fillStyle = '#475569';
        else if (ch === 'M') ctx.fillStyle = '#7C2D12';
        else ctx.fillStyle = '#3F6A43';
        ctx.fillRect(mm.x + c * tw, mm.y + r * th, Math.ceil(tw), Math.ceil(th));
      }
    }

    // 热点彩点
    tState.hotspots.forEach(h => {
      ctx.fillStyle = h.mapColor || '#FFFFFF';
      ctx.beginPath();
      ctx.arc(mm.x + (h.x / WORLD_W) * mm.w, mm.y + (h.y / WORLD_H) * mm.h, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 主角白边金点
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mm.x + (tState.heroX / WORLD_W) * mm.w, mm.y + (tState.heroY / WORLD_H) * mm.h, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function draw(now) {
    if (!ctx || !tState.city) return;
    const tint = THEME_TINTS[tState.city.themeIdx] || THEME_TINTS[1];

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-Math.round(tState.camX), -Math.round(tState.camY));

    // === 第 1 层：地面瓦片层（仅绘制可见区域）===
    const c0 = Math.max(0, Math.floor(tState.camX / TILE) - 1);
    const c1 = Math.min(COLS - 1, Math.ceil((tState.camX + viewW) / TILE) + 1);
    const r0 = Math.max(0, Math.floor(tState.camY / TILE) - 1);
    const r1 = Math.min(ROWS - 1, Math.ceil((tState.camY + viewH) / TILE) + 1);

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const ch = GRID[r][c];
        const px = c * TILE;
        const py = r * TILE;
        if (ch === 'R') {
          if (imgs.road?.complete && imgs.road.naturalWidth) ctx.drawImage(imgs.road, px, py, TILE, TILE);
          else { ctx.fillStyle = '#9C8D78'; ctx.fillRect(px, py, TILE, TILE); }
        } else if (ch === 'W') {
          if (imgs.water?.complete && imgs.water.naturalWidth) ctx.drawImage(imgs.water, px, py, TILE, TILE);
          ctx.fillStyle = tint.waterTint;
          ctx.fillRect(px, py, TILE, TILE);
          // 轻微水波高光
          const waveX = px + ((now * 0.02 + c * 17 + r * 29) % (TILE - 18));
          ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.fillRect(waveX, py + 18 + (r % 2) * 20, 18, 2.5);
        } else if (ch === 'S') {
          if (imgs.wall?.complete && imgs.wall.naturalWidth) ctx.drawImage(imgs.wall, px, py, TILE, TILE);
          else { ctx.fillStyle = '#475569'; ctx.fillRect(px, py, TILE, TILE); }
        } else {
          if (imgs.grass?.complete && imgs.grass.naturalWidth) ctx.drawImage(imgs.grass, px, py, TILE, TILE);
          else { ctx.fillStyle = '#2F5D3A'; ctx.fillRect(px, py, TILE, TILE); }
        }
      }
    }

    // 太鼓桥（程序化绘制精致朱栏木板桥，彻底避免贴图拉伸模糊）
    const drawBridgeV = (x, y, w, h) => {
      ctx.fillStyle = '#92623A';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#5C3A21';
      ctx.lineWidth = 2;
      for (let py = y + 8; py < y + h; py += 14) {
        ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
      }
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(x - 6, y - 4, 8, h + 8);
      ctx.fillRect(x + w - 2, y - 4, 8, h + 8);
      ctx.fillStyle = '#FACC15';
      [y, y + h / 2 - 4, y + h - 8].forEach(ky => {
        ctx.fillRect(x - 7, ky, 10, 8);
        ctx.fillRect(x + w - 3, ky, 10, 8);
      });
    };
    const drawBridgeH = (x, y, w, h) => {
      ctx.fillStyle = '#92623A';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#5C3A21';
      ctx.lineWidth = 2;
      for (let px = x + 8; px < x + w; px += 14) {
        ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
      }
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(x - 4, y - 6, w + 8, 8);
      ctx.fillRect(x - 4, y + h - 2, w + 8, 8);
      ctx.fillStyle = '#FACC15';
      [x, x + w / 2 - 4, x + w - 8].forEach(kx => {
        ctx.fillRect(kx, y - 7, 8, 10);
        ctx.fillRect(kx, y + h - 3, 8, 10);
      });
    };
    drawBridgeV(11 * TILE, 4 * TILE, 2 * TILE, 2 * TILE);
    drawBridgeH(16 * TILE, 8 * TILE, 2 * TILE, 2 * TILE);

    // A* 寻路淡金轨迹点
    if (tState.path.length > 0) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
      tState.path.forEach(wp => {
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 点击地面涟漪
    if (tState.ripple) {
      const p = 1 - tState.ripple.life / 0.55;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${1 - p})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tState.ripple.x, tState.ripple.y, 10 + p * 26, 6 + p * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // === 第 2 层：Y 轴深度排序实体层（建筑/树木/NPC/宠/主角自然遮挡）===
    const drawables = [];

    // 北部天守阁 + 御殿两翼
    drawables.push({
      sortY: 3.8 * TILE,
      draw: () => {
        if (imgs.palace?.complete && imgs.palace.naturalWidth) {
          ctx.drawImage(imgs.palace, 420, 108, 220, 175);
          ctx.drawImage(imgs.palace, 896, 108, 220, 175);
        }
        if (imgs.castle?.complete && imgs.castle.naturalWidth) {
          ctx.drawImage(imgs.castle, 646, 36, 244, 260);
        }
      }
    });

    // 南北两座城门装饰
    drawables.push({
      sortY: 3.45 * TILE,
      draw: () => {
        if (imgs.gate?.complete && imgs.gate.naturalWidth) {
          ctx.drawImage(imgs.gate, 11 * TILE - 6, 3.1 * TILE, 2 * TILE + 12, 54);
        }
      }
    });

    // 町屋商铺
    SHOPS.forEach(s => {
      drawables.push({ sortY: (s.row + s.hTiles) * TILE, draw: () => drawShop(s, now) });
    });

    // 樱花树/石灯笼/灌木
    PROPS.forEach(p => {
      drawables.push({
        sortY: p.y,
        draw: () => {
          if (p.kind === 'sakura' && imgs.sakura?.complete && imgs.sakura.naturalWidth) {
            const w = 132 * (p.s || 1);
            const h = 148 * (p.s || 1);
            ctx.drawImage(imgs.sakura, p.x - w / 2, p.y - h + 18, w, h);
          } else if (p.kind === 'lantern' && imgs.lantern?.complete && imgs.lantern.naturalWidth) {
            if (tint.night) {
              const g = ctx.createRadialGradient(p.x, p.y - 32, 4, p.x, p.y - 32, 68);
              g.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
              g.addColorStop(1, 'rgba(253, 224, 71, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(p.x, p.y - 32, 68, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.drawImage(imgs.lantern, p.x - 16, p.y - 52, 32, 56);
          } else if (p.kind === 'bush' && imgs.bush?.complete && imgs.bush.naturalWidth) {
            ctx.drawImage(imgs.bush, p.x - 28, p.y - 32, 56, 46);
          } else if (p.kind === 'fern' && imgs.fern?.complete && imgs.fern.naturalWidth) {
            ctx.drawImage(imgs.fern, p.x - 26, p.y - 30, 52, 42);
          }
        }
      });
    });

    // 5 类互动热点本体
    tState.hotspots.forEach(hs => {
      const bob = Math.sin(now * 0.005 + hs.x * 0.01) * 2.5;
      drawables.push({
        sortY: hs.y,
        draw: () => {
          if (hs.kind === 'main') {
            ctx.save();
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 6, 30 + Math.sin(now * 0.008) * 3, 12, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            drawRoundedPortrait(hs.portrait, hs.x, hs.y - 34 + bob, 26, '#C83E2B');
          } else if (hs.kind === 'chat') {
            drawRoundedPortrait(hs.portrait, hs.x, hs.y - 30 + bob * 0.5, 22, '#0F766E');
          } else if (hs.kind === 'dojo') {
            if (imgs.torii?.complete && imgs.torii.naturalWidth) {
              ctx.drawImage(imgs.torii, hs.x - 42, hs.y - 84, 84, 96);
            }
          } else if (hs.kind === 'chest') {
            if (imgs.chest?.complete && imgs.chest.naturalWidth) {
              ctx.globalAlpha = hs.opened ? 0.52 : 1;
              ctx.drawImage(imgs.chest, hs.x - 30, hs.y - 42, 60, 54);
              ctx.globalAlpha = 1;
            }
          } else if (hs.kind === 'gate') {
            if (imgs.gate?.complete && imgs.gate.naturalWidth) {
              ctx.drawImage(imgs.gate, hs.x - 66, hs.y - 38, 132, 54);
            }
          }
        }
      });
    });

    // 随行战宠
    const pet = window.rushStore?.getActivePet?.();
    const runBob = tState.moving ? Math.abs(Math.sin(now * 0.018)) * 7 : Math.sin(now * 0.004) * 1.5;
    if (pet && pet.id !== 'none' && imgs.shiba?.complete && imgs.shiba.naturalWidth) {
      drawables.push({
        sortY: tState.petY,
        draw: () => {
          ctx.fillStyle = 'rgba(28, 25, 23, 0.25)';
          ctx.beginPath();
          ctx.ellipse(tState.petX, tState.petY + 4, 15, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(tState.petX, tState.petY + 6 - runBob * 0.7);
          ctx.scale(tState.facing > 0 ? -1 : 1, 1);
          ctx.drawImage(imgs.shiba, -22, -44, 44, 44);
          ctx.restore();
        }
      });
    }

    // 主角藤吉郎
    drawables.push({
      sortY: tState.heroY,
      draw: () => {
        ctx.fillStyle = 'rgba(28, 25, 23, 0.34)';
        ctx.beginPath();
        ctx.ellipse(tState.heroX, tState.heroY + 4, 21, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        if (imgs.tokichiro?.complete && imgs.tokichiro.naturalWidth) {
          ctx.save();
          ctx.translate(tState.heroX, tState.heroY + 6 - runBob);
          ctx.scale(tState.facing < 0 ? -1 : 1, 1);
          ctx.drawImage(imgs.tokichiro, -38, -80, 76, 80);
          ctx.restore();
        }
      }
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    drawables.forEach(d => d.draw());

    // === 第 3 层：热点头顶清晰标签（永不被树木遮挡）===
    tState.hotspots.forEach(hs => {
      const bob = Math.sin(now * 0.005 + hs.x * 0.01) * 2.5;
      const offsetY = hs.kind === 'dojo' ? -96 : (hs.kind === 'main' ? -74 + bob : (hs.kind === 'chat' ? -64 : -56));
      const bg = hs.kind === 'main' ? '#C83E2B'
        : hs.kind === 'chat' ? '#0F766E'
          : hs.kind === 'dojo' ? (hs.unlocked ? '#B45309' : '#475569')
            : hs.kind === 'chest' ? (hs.opened ? '#64748B' : '#D97706')
              : (tState.city.hasMarket ? '#991B1B' : '#1E3A8A');
      drawTag(hs.label, hs.x, hs.y + offsetY, bg);
    });

    // 飘落花瓣
    ctx.fillStyle = tint.petal;
    tState.petals.forEach(p => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.3, p.r * 0.7, p.x * 0.02, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    // 温和环境色调
    ctx.fillStyle = tint.overlay;
    ctx.fillRect(0, 0, viewW, viewH);

    // === 第 4 层：右上角实时小地图 ===
    drawMinimap();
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
    // 南部樱花庭园与南城门
    tState.heroX = 11.5 * TILE;
    tState.heroY = 11.2 * TILE;
    tState.petX = 11.5 * TILE;
    tState.petY = 12.1 * TILE;
    tState.facing = 1;
    tState.path = [];
    tState.pendingHotspotId = null;
    tState.autoWalkToMain = false;
    tState.hotspots = buildHotspots();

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
    tState.path = findPath(tState.heroX, tState.heroY, mainHs.x, mainHs.y + 42);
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
    getHeroPos() { return { x: Math.round(tState.heroX), y: Math.round(tState.heroY) }; },
    getHeroX() { return Math.round(tState.heroX); },
    getHeroY() { return Math.round(tState.heroY); },
    getHotspots() { return tState.hotspots.map(h => ({ id: h.id, x: h.x, y: h.y })); },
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
