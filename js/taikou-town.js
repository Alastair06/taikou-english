/**
 * 太阁英语立志传 v62 · 手绘 HD-2D 俯视城下町 / 南蛮海港双全图引擎
 * 采用《太阁立志传》/《歧路旅人》同款 Parallax Mapping 架构：
 * 高精手绘全景底图（1536×1024） + 逐格校准 24×16 碰撞与 A* 寻路矩阵 +
 * 动态水面微光、暖灯呼吸光晕、飘落花瓣、Y 轴遮挡人物与实景缩略小地图。
 */

(function() {
  const TILE = 64;
  const COLS = 24;
  const ROWS = 16;
  const WORLD_W = COLS * TILE;   // 1536
  const WORLD_H = ROWS * TILE;   // 1024
  const HERO_SPEED = 245;
  const HERO_RADIUS = 14;

  const PORT_CITIES = new Set(['sakai', 'hiroshima', 'kochi', 'edo']);

  // 两套严格对照 grid_castle.jpg / grid_port.jpg 逐格标定的 24×16 通行矩阵
  // '.' 可通行（道路/广场/桥梁/庭院），'X' 阻挡（建筑/城墙/河海/树林）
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
        '.....................XXX', // 9 东西大街 + 道场鸟居前庭（桥面连通）
        'XXXXXXXXXX....XXXXXXXXXX', // 10 中央广场南
        'XXXXXXXXXX....XXXXXXXXXX', // 11 南大道
        'XXXXXX.XXX....XX..XXXXXX', // 12 南大道 + 西南池畔石径 + 东南林荫道
        'XXXXXX.XXX.........XXXXX', // 13 南城门前 ↔ 东南樱花空地连通
        'XXXXXXXXXX..........XXXX', // 14 东南樱花空地
        'XXXXXXXXXXXXXXXXXXXXXXXX'  // 15 南墙
      ],
      spawn: { x: 11.9 * TILE, y: 10.6 * TILE },
      petSpawn: { x: 11.9 * TILE, y: 11.35 * TILE },
      spots: {
        main:  { x: 12.0 * TILE, y: 7.45 * TILE },  // 中央广场北端、朱红北桥正南
        chat:  { x: 5.5 * TILE,  y: 8.65 * TILE },  // 西侧町屋商街正前石板路
        dojo:  { x: 19.6 * TILE, y: 8.85 * TILE },  // 过东桥朱红鸟居前庭（抬高至桥口石板）
        chest: { x: 19.2 * TILE, y: 13.7 * TILE },  // 东南樱花林开阔空地
        gate:  { x: 11.9 * TILE, y: 12.8 * TILE }   // 南大手门正前石板路（不压屋顶）
      },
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
        main:  { x: 12.0 * TILE, y: 5.95 * TILE },  // 奉行所前石板广场（开屏可见）
        chat:  { x: 6.4 * TILE,  y: 7.75 * TILE },  // 西侧灯笼乐市商街前
        dojo:  { x: 19.6 * TILE, y: 8.15 * TILE },  // 过东朱红运河桥神社鸟居前
        chest: { x: 14.3 * TILE, y: 4.55 * TILE },  // 东北仓库畔开阔地（靠河栏）
        gate:  { x: 12.0 * TILE, y: 11.25 * TILE }  // 南海湾石砌码头前
      },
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

  // 确保每行恰好 24 字符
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
    loadImg('tokichiro', 'assets/characters/tokichiro.png');
    loadImg('shiba', 'assets/characters/shiba.png');
    loadImg('chest', 'assets/characters/chest.png');
  }

  function getLayoutForCity(cityId) {
    return PORT_CITIES.has(cityId) ? TOWN_LAYOUTS.port : TOWN_LAYOUTS.castle;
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

  function buildHotspots() {
    const city = tState.city;
    if (!city) return [];
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    const beat = store.getCurrentBeat();
    const sp = tState.layout.spots;
    const list = [];

    if (ch && ch.cityId === city.id && beat) {
      list.push({
        id: 'main',
        kind: 'main',
        x: sp.main.x,
        y: sp.main.y,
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
      x: sp.chat.x,
      y: sp.chat.y,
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

        // 优先检测是否点击右上角小地图
        const mm = getMinimapRect();
        if (lx >= mm.x && lx <= mm.x + mm.w && ly >= mm.y && ly <= mm.y + mm.h) {
          const wx = ((lx - mm.x) / mm.w) * WORLD_W;
          const wy = ((ly - mm.y) / mm.h) * WORLD_H;
          commandWalkTo(wx, wy, null);
          return;
        }

        const worldX = lx + tState.camX;
        const worldY = ly + tState.camY;

        const hit = tState.hotspots.find(h => Math.abs(worldX - h.x) <= 56 && worldY >= h.y - 96 && worldY <= h.y + 38);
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

    // 随行战宠平滑追踪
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
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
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
    // 轻微视口框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(
      mm.x + (tState.camX / WORLD_W) * mm.w,
      mm.y + (tState.camY / WORLD_H) * mm.h,
      Math.min(mm.w, (viewW / WORLD_W) * mm.w),
      Math.min(mm.h, (viewH / WORLD_H) * mm.h)
    );
    ctx.restore();

    // 金色外框
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mm.x, mm.y, mm.w, mm.h, 10);
    ctx.stroke();

    // 热点彩点
    tState.hotspots.forEach(h => {
      ctx.fillStyle = h.mapColor || '#FFFFFF';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(mm.x + (h.x / WORLD_W) * mm.w, mm.y + (h.y / WORLD_H) * mm.h, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 主角定位点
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

    // === 第 1 层：高精手绘俯视全景底图 ===
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.drawImage(bgImg, 0, 0, WORLD_W, WORLD_H);
    }

    // === 第 2 层：水面微光、暖灯呼吸光晕、寻路足迹 ===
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

    // === 第 3 层：Y 轴排序实体层（热点人物 / 宝箱 / 地面光圈 / 战宠 / 主角）===
    const drawables = [];

    tState.hotspots.forEach(hs => {
      const bob = Math.sin(now * 0.005 + hs.x * 0.01) * 2.5;
      drawables.push({
        sortY: hs.y,
        draw: () => {
          if (hs.kind === 'main') {
            ctx.save();
            ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 4, 28 + Math.sin(now * 0.008) * 3, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
            drawRoundedPortrait(hs.portrait, hs.x, hs.y - 32 + bob, 26, '#C83E2B');
          } else if (hs.kind === 'chat') {
            ctx.save();
            ctx.strokeStyle = 'rgba(13, 148, 136, 0.8)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(hs.x, hs.y + 4, 22, 9, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            drawRoundedPortrait(hs.portrait, hs.x, hs.y - 28 + bob * 0.5, 22, '#0F766E');
          } else if (hs.kind === 'chest') {
            if (imgs.chest?.complete && imgs.chest.naturalWidth) {
              ctx.globalAlpha = hs.opened ? 0.52 : 1;
              ctx.drawImage(imgs.chest, hs.x - 28, hs.y - 40, 56, 52);
              ctx.globalAlpha = 1;
            }
          } else {
            // 道场 / 城门 / 码头采用精致地面发光阵圈，完全不遮挡漂亮手绘鸟居和城门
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

    const pet = window.rushStore?.getActivePet?.();
    const runBob = tState.moving ? Math.abs(Math.sin(now * 0.018)) * 7 : Math.sin(now * 0.004) * 1.5;
    if (pet && pet.id !== 'none' && imgs.shiba?.complete && imgs.shiba.naturalWidth) {
      drawables.push({
        sortY: tState.petY,
        draw: () => {
          ctx.fillStyle = 'rgba(28, 25, 23, 0.28)';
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

    drawables.push({
      sortY: tState.heroY,
      draw: () => {
        ctx.fillStyle = 'rgba(28, 25, 23, 0.34)';
        ctx.beginPath();
        ctx.ellipse(tState.heroX, tState.heroY + 4, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        if (imgs.tokichiro?.complete && imgs.tokichiro.naturalWidth) {
          ctx.save();
          ctx.translate(tState.heroX, tState.heroY + 6 - runBob);
          ctx.scale(tState.facing < 0 ? -1 : 1, 1);
          ctx.drawImage(imgs.tokichiro, -36, -76, 72, 76);
          ctx.restore();
        }
      }
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    drawables.forEach(d => d.draw());

    // === 第 4 层：头顶醒目标签与飘落花瓣 ===
    tState.hotspots.forEach(hs => {
      const bob = Math.sin(now * 0.005 + hs.x * 0.01) * 2.5;
      const offsetY = hs.kind === 'main' ? -72 + bob : (hs.kind === 'chat' ? -62 : (hs.kind === 'chest' ? -52 : -22 + bob * 0.6));
      const bg = hs.kind === 'main' ? '#C83E2B'
        : hs.kind === 'chat' ? '#0F766E'
          : hs.kind === 'dojo' ? (hs.unlocked ? '#B45309' : '#475569')
            : hs.kind === 'chest' ? (hs.opened ? '#64748B' : '#D97706')
              : (tState.city.hasMarket ? '#991B1B' : '#1E3A8A');
      drawTag(hs.label, hs.x, hs.y + offsetY, bg);
    });

    ctx.fillStyle = lay.petalColor;
    tState.petals.forEach(p => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.3, p.r * 0.7, p.x * 0.02, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    // === 第 5 层：右上角手绘缩略小地图 ===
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
    tState.petX = tState.layout.petSpawn.x;
    tState.petY = tState.layout.petSpawn.y;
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
