/**
 * 太阁英语立志传 v60 · 2.5D 可走动和风城下町街道引擎
 * 让每一座城池都是活起来的街道：点击地面/方向键/按住左右键自由行走，
 * 与主线历史人物对话推进剧情、与街坊双语寒暄、开启街道宝箱、步入道场与城门。
 */

(function() {
  const WORLD_W = 1560;
  const MIN_X = 110;
  const MAX_X = 1440;
  const HERO_SPEED = 290;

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
      npcName: '界港商客', npcRole: '南蛮船管事', portrait: 'assets/portraits/sokyu.jpg',
      scene: '海船刚靠岸，码头上弥漫着香料和海风。',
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
      scene: '街头铺子摆满新编的草鞋，大伙儿都在赶路。',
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
      npcName: '墨俣木匠', npcRole: '筑城巧匠', portrait: 'assets/portraits/koroku.jpg',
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
      npcName: '岐阜书生', npcRole: '山城学徒', portrait: 'assets/portraits/hanbei.jpg',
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
      npcName: '京之町茶客', npcRole: '茶屋老友', portrait: 'assets/portraits/rikyu.jpg',
      scene: '竹帘茶屋飘出阵阵抹茶清香。',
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
      scene: '和风长街人来人往，灯笼随风轻轻摇晃。',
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

  const THEMES = {
    1: { skyTop: '#9EC5E6', skyBot: '#FCE9D8', sun: '#FFF7D6', mtn: '#6B8CA6', wall: '#F5EFE2', roof: '#334155', lantern: '#DC2626', roadTop: '#BFA98B', roadBot: '#8B7355', petal: '#FBCFE8' },
    2: { skyTop: '#D97B43', skyBot: '#FAD6A5', sun: '#FFE79A', mtn: '#7C4D3B', wall: '#F2E5D0', roof: '#3F2D22', lantern: '#EA580C', roadTop: '#BA9B76', roadBot: '#7B6042', petal: '#FED7AA' },
    3: { skyTop: '#60A5FA', skyBot: '#DBEAFE', sun: '#FFFFFF', mtn: '#475569', wall: '#F8FAFC', roof: '#1E293B', lantern: '#B91C1C', roadTop: '#C2B7A3', roadBot: '#8A806E', petal: '#FFFFFF' },
    4: { skyTop: '#1E293B', skyBot: '#334155', sun: '#FEF08A', mtn: '#0F172A', wall: '#D6D3D1', roof: '#111827', lantern: '#F59E0B', roadTop: '#64748B', roadBot: '#334155', petal: '#FDE68A' }
  };

  const imgs = {};
  function loadImg(key, src) {
    if (imgs[key]) return imgs[key];
    const im = new Image();
    im.src = src;
    imgs[key] = im;
    return im;
  }

  let canvas = null;
  let ctx = null;
  let dpr = 1;
  let viewW = 960;
  let viewH = 480;
  let rafId = null;
  let lastTs = 0;
  let keyBound = false;

  const tState = {
    active: false,
    cityId: 'kiyosu',
    city: null,
    heroX: 240,
    targetX: 240,
    camX: 0,
    facing: 1,
    moving: false,
    holdDir: 0,
    keyLeft: false,
    keyRight: false,
    autoWalkToMain: false,
    pendingHotspotId: null,
    ripple: null,
    nearest: null,
    hotspots: [],
    petals: Array.from({ length: 22 }, (_, i) => ({
      x: (i * 79) % WORLD_W,
      y: (i * 43) % 360,
      vx: -18 - (i % 4) * 7,
      vy: 14 + (i % 3) * 8,
      r: 3 + (i % 3)
    })),
    returnCityId: null
  };

  function ensureAssets() {
    loadImg('tokichiro', 'assets/characters/tokichiro.png');
    loadImg('shiba', 'assets/characters/shiba.png');
    loadImg('chest', 'assets/characters/chest.png');
    loadImg('castle', 'assets/environment/tenshu_castle.png');
    loadImg('sakura', 'assets/environment/sakura_tree.png');
    loadImg('torii', 'assets/environment/torii_gate.png');
    loadImg('lantern', 'assets/environment/stone_lantern.png');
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
        x: 460,
        label: `❗ 第${ch.id}幕·${beat.title}`,
        btnText: `🔥 对话 · ${beat.title}`,
        portrait: beat.portrait || city.hostPortrait,
        speaker: beat.speaker || city.hostName
      });
    }

    const chatData = TOWN_CHATS[city.id] || TOWN_CHATS.default;
    const chatDone = typeof store.hasTownChatClaimed === 'function' && store.hasTownChatClaimed(city.id);
    list.push({
      id: 'chat',
      kind: 'chat',
      x: 760,
      label: chatDone ? `💬 ${chatData.npcName}` : `💬 ${chatData.npcName} +2贯`,
      btnText: chatDone ? `💬 与${chatData.npcName}再聊聊` : `💬 双语寒暄（+2贯）`,
      portrait: chatData.portrait,
      speaker: chatData.npcName
    });

    const dojoInfo = DOJO_LABELS[city.dojoSkill] || { name: '道场修业', icon: '🎮' };
    const dojoOpen = store.isDojoUnlocked(city.dojoSkill);
    const freeLeft = Math.max(0, 3 - (store.state.todayFreeDojoCount || 0));
    list.push({
      id: 'dojo',
      kind: 'dojo',
      x: 1040,
      label: dojoOpen ? `${dojoInfo.icon} ${dojoInfo.name}` : `🔒 ${dojoInfo.name}`,
      btnText: dojoOpen ? `${dojoInfo.icon} 进入${dojoInfo.name}（赏金${freeLeft}/3）` : `🔒 ${dojoInfo.name}（主线解锁）`,
      dojoSkill: city.dojoSkill,
      unlocked: dojoOpen
    });

    const chestDone = typeof store.hasTownChestClaimed === 'function' && store.hasTownChestClaimed(city.id);
    list.push({
      id: 'chest',
      kind: 'chest',
      x: 1240,
      label: chestDone ? '📦 已开启' : '✨ 街角宝箱 +1贯',
      btnText: chestDone ? '📦 宝箱已空（明日再来）' : '🎁 打开街角宝箱（+1贯）',
      opened: chestDone
    });

    list.push({
      id: 'gate',
      kind: 'gate',
      x: 1400,
      label: city.hasMarket ? '🏮 乐市军备' : '⚔️ 出城练词',
      btnText: city.hasMarket ? '🏮 进入界港乐市 · 兑换' : '⚔️ 出城自由练新词'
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
      strip.innerHTML = `<span class="town-quest-badge">🏆 通关巡礼</span><span class="town-quest-text">32 幕已圆满通关，自由漫步各城！</span>`;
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
        window.rushApp?.showToast?.('今日的街角宝箱已经开过了，明天再来逛逛吧');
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

  function bindCanvasAndKeys() {
    if (canvas && !canvas.dataset.bound) {
      canvas.dataset.bound = '1';
      canvas.addEventListener('pointerdown', (e) => {
        if (!tState.active) return;
        const rect = canvas.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        const worldX = Math.max(MIN_X, Math.min(MAX_X, lx + tState.camX));
        tState.autoWalkToMain = false;

        // 判断是否点中了某个热点牌/人物
        const hit = tState.hotspots.find(h => Math.abs(worldX - h.x) <= 56 && ly >= viewH * 0.2 && ly <= viewH * 0.92);
        if (hit) {
          if (Math.abs(tState.heroX - hit.x) <= 95) {
            triggerHotspot(hit);
            return;
          }
          tState.targetX = hit.x + (tState.heroX < hit.x ? -38 : 38);
          tState.pendingHotspotId = hit.id;
        } else {
          tState.targetX = worldX;
          tState.pendingHotspotId = null;
        }
        tState.ripple = { x: worldX, life: 0.5 };
      });
    }

    if (!keyBound) {
      keyBound = true;
      window.addEventListener('keydown', (e) => {
        if (!tState.active) return;
        const openModal = document.querySelector('.modal-overlay:not(.hidden), .modal-mask:not(.hidden)');
        if (openModal) return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          tState.keyLeft = true;
          tState.pendingHotspotId = null;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          tState.keyRight = true;
          tState.pendingHotspotId = null;
        } else if (e.key === 'Enter' || e.key === ' ') {
          if (tState.nearest) {
            e.preventDefault();
            triggerHotspot(tState.nearest);
          }
        }
      });
      window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') tState.keyLeft = false;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') tState.keyRight = false;
      });
      window.addEventListener('resize', () => {
        if (tState.active) resizeCanvas();
      });
    }
  }

  function update(dt) {
    const dirKey = (tState.keyRight || tState.holdDir > 0 ? 1 : 0) - (tState.keyLeft || tState.holdDir < 0 ? 1 : 0);
    if (dirKey !== 0) {
      tState.heroX = Math.max(MIN_X, Math.min(MAX_X, tState.heroX + dirKey * HERO_SPEED * dt));
      tState.targetX = tState.heroX;
      tState.facing = dirKey;
      tState.moving = true;
      tState.pendingHotspotId = null;
      tState.autoWalkToMain = false;
    } else {
      const diff = tState.targetX - tState.heroX;
      if (Math.abs(diff) > 5) {
        const step = Math.sign(diff) * Math.min(Math.abs(diff), HERO_SPEED * dt);
        tState.heroX += step;
        tState.facing = diff > 0 ? 1 : -1;
        tState.moving = true;
      } else {
        tState.heroX = tState.targetX;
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
    }

    // 镜头平滑跟随
    const maxCam = Math.max(0, WORLD_W - viewW);
    const desiredCam = Math.max(0, Math.min(maxCam, tState.heroX - viewW * 0.42));
    tState.camX += (desiredCam - tState.camX) * Math.min(1, dt * 8);

    // 飘落花瓣
    tState.petals.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > viewH * 0.85) { p.y = -10; p.x = Math.random() * WORLD_W; }
      if (p.x < 0) p.x = WORLD_W;
    });

    if (tState.ripple) {
      tState.ripple.life -= dt;
      if (tState.ripple.life <= 0) tState.ripple = null;
    }

    // 计算面前最近热点
    let best = null;
    let bestDist = 115;
    tState.hotspots.forEach(h => {
      const d = Math.abs(tState.heroX - h.x);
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
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 13, w, 26, 999);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  }

  function draw(now) {
    if (!ctx || !tState.city) return;
    const th = THEMES[tState.city.themeIdx] || THEMES[1];
    const groundY = Math.round(viewH * 0.74);

    // 1. 天空与日月
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, th.skyTop);
    sky.addColorStop(1, th.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.fillStyle = th.sun;
    ctx.beginPath();
    ctx.arc(viewW * 0.78, viewH * 0.2, 34, 0, Math.PI * 2);
    ctx.fill();

    // 2. 视差远山与天守剪影
    const mOff = -(tState.camX * 0.18);
    ctx.fillStyle = th.mtn;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = -120; x <= viewW + 240; x += 220) {
      ctx.quadraticCurveTo(x + 110 + (mOff % 220), groundY - 120 - ((x / 220) % 2) * 38, x + 220 + (mOff % 220), groundY);
    }
    ctx.lineTo(viewW, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    if (imgs.castle && imgs.castle.complete && imgs.castle.naturalWidth > 0) {
      ctx.globalAlpha = 0.78;
      ctx.drawImage(imgs.castle, viewW * 0.52 - tState.camX * 0.22, groundY - 220, 175, 195);
      ctx.globalAlpha = 1;
    }

    ctx.save();
    ctx.translate(-tState.camX, 0);

    // 3. 和风长街石板路面
    const road = ctx.createLinearGradient(0, groundY - 36, 0, viewH);
    road.addColorStop(0, th.roadTop);
    road.addColorStop(1, th.roadBot);
    ctx.fillStyle = road;
    ctx.fillRect(0, groundY - 36, WORLD_W, viewH - groundY + 40);

    ctx.strokeStyle = 'rgba(41, 37, 36, 0.22)';
    ctx.lineWidth = 1.5;
    for (let rx = 20; rx < WORLD_W; rx += 76) {
      ctx.beginPath();
      ctx.moveTo(rx, groundY - 22);
      ctx.lineTo(rx - 22, viewH);
      ctx.stroke();
    }
    ctx.fillStyle = '#4A3B2C';
    ctx.fillRect(0, groundY - 38, WORLD_W, 6);

    // 4. 沿街町屋商铺、暖帘与灯笼
    const shopXs = [90, 320, 610, 880, 1140];
    const shopColors = ['#7C2D12', '#1E3A8A', '#14532D', '#92400E', '#4C1D95'];
    shopXs.forEach((sx, i) => {
      const sw = 185;
      const sh = 132;
      const sy = groundY - 36 - sh;
      // 墙面
      ctx.fillStyle = th.wall;
      ctx.strokeStyle = '#3F2D22';
      ctx.lineWidth = 2;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeRect(sx, sy, sw, sh);
      // 木梁与格子门
      ctx.fillStyle = '#5C3D28';
      ctx.fillRect(sx, sy + 56, sw, 8);
      ctx.fillStyle = '#442C1E';
      ctx.fillRect(sx + 26, sy + 72, 64, 60);
      ctx.fillStyle = '#FEF3C7';
      ctx.globalAlpha = 0.65;
      ctx.fillRect(sx + 108, sy + 74, 52, 40);
      ctx.globalAlpha = 1;
      // 暖帘
      ctx.fillStyle = shopColors[i % shopColors.length];
      for (let n = 0; n < 3; n++) {
        ctx.fillRect(sx + 24 + n * 22, sy + 64, 18, 28 + Math.sin(now * 0.004 + n + i) * 2);
      }
      // 屋檐
      ctx.fillStyle = th.roof;
      ctx.beginPath();
      ctx.moveTo(sx - 18, sy + 12);
      ctx.lineTo(sx + 18, sy - 26);
      ctx.lineTo(sx + sw - 18, sy - 26);
      ctx.lineTo(sx + sw + 18, sy + 12);
      ctx.closePath();
      ctx.fill();
      // 红灯笼
      const sway = Math.sin(now * 0.003 + i) * 3;
      ctx.fillStyle = th.lantern;
      ctx.beginPath();
      ctx.ellipse(sx + sw - 20 + sway, sy + 42, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx + sw - 25 + sway, sy + 28, 10, 3);
      ctx.fillRect(sx + sw - 25 + sway, sy + 53, 10, 3);
    });

    // 樱花树点缀
    [25, 540, 1310].forEach(tx => {
      if (imgs.sakura && imgs.sakura.complete && imgs.sakura.naturalWidth > 0) {
        ctx.drawImage(imgs.sakura, tx - 48, groundY - 178, 118, 148);
      }
    });

    // 5. 热点建筑与 NPC
    tState.hotspots.forEach(hs => {
      const bob = Math.sin(now * 0.005 + hs.x * 0.01) * 3;
      if (hs.kind === 'main') {
        // 金色光环
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(hs.x, groundY + 6, 36 + Math.sin(now * 0.008) * 4, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawRoundedPortrait(hs.portrait, hs.x, groundY - 56 + bob, 28, '#C83E2B');
        drawTag(hs.label, hs.x, groundY - 104 + bob, '#C83E2B');
      } else if (hs.kind === 'chat') {
        drawRoundedPortrait(hs.portrait, hs.x, groundY - 50 + bob * 0.5, 24, '#0F766E');
        drawTag(hs.label, hs.x, groundY - 92, '#0F766E');
      } else if (hs.kind === 'dojo') {
        if (imgs.torii && imgs.torii.complete && imgs.torii.naturalWidth > 0) {
          ctx.drawImage(imgs.torii, hs.x - 52, groundY - 122, 104, 122);
        }
        drawTag(hs.label, hs.x, groundY - 134, hs.unlocked ? '#B45309' : '#475569');
      } else if (hs.kind === 'chest') {
        if (imgs.chest && imgs.chest.complete && imgs.chest.naturalWidth > 0) {
          ctx.globalAlpha = hs.opened ? 0.55 : 1;
          ctx.drawImage(imgs.chest, hs.x - 32, groundY - 52, 64, 58);
          ctx.globalAlpha = 1;
        }
        drawTag(hs.label, hs.x, groundY - 70 + (hs.opened ? 0 : bob * 0.6), hs.opened ? '#64748B' : '#D97706');
      } else if (hs.kind === 'gate') {
        // 城门/乐市石灯笼
        if (imgs.lantern && imgs.lantern.complete && imgs.lantern.naturalWidth > 0) {
          ctx.drawImage(imgs.lantern, hs.x - 26, groundY - 78, 52, 78);
        }
        drawTag(hs.label, hs.x, groundY - 96, tState.city.hasMarket ? '#991B1B' : '#1E3A8A');
      }
    });

    // 地面点击涟漪
    if (tState.ripple) {
      const p = 1 - tState.ripple.life / 0.5;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${1 - p})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tState.ripple.x, groundY + 10, 12 + p * 30, 5 + p * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. 随行战宠与主角（藤吉郎）
    const runBob = tState.moving ? Math.abs(Math.sin(now * 0.018)) * 9 : Math.sin(now * 0.004) * 2;
    const pet = window.rushStore?.getActivePet?.();
    if (pet && pet.id !== 'none') {
      const petX = tState.heroX - tState.facing * 52;
      if (imgs.shiba && imgs.shiba.complete && imgs.shiba.naturalWidth > 0) {
        ctx.save();
        ctx.translate(petX, groundY + 10 - runBob * 0.8);
        ctx.scale(tState.facing > 0 ? -1 : 1, 1);
        ctx.drawImage(imgs.shiba, -24, -46, 48, 48);
        ctx.restore();
      }
    }

    ctx.fillStyle = 'rgba(28, 25, 23, 0.32)';
    ctx.beginPath();
    ctx.ellipse(tState.heroX, groundY + 12, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (imgs.tokichiro && imgs.tokichiro.complete && imgs.tokichiro.naturalWidth > 0) {
      ctx.save();
      ctx.translate(tState.heroX, groundY + 12 - runBob);
      ctx.scale(tState.facing < 0 ? -1 : 1, 1);
      ctx.drawImage(imgs.tokichiro, -44, -92, 88, 92);
      ctx.restore();
    }

    // 7. 飘落花瓣
    ctx.fillStyle = th.petal;
    tState.petals.forEach(p => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.3, p.r * 0.7, p.x * 0.02, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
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
    tState.holdDir = 0;
    tState.keyLeft = false;
    tState.keyRight = false;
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
    tState.heroX = 240;
    tState.targetX = 240;
    tState.facing = 1;
    tState.camX = 0;
    tState.pendingHotspotId = null;
    tState.autoWalkToMain = false;
    tState.hotspots = buildHotspots();

    updateTopbar();
    updateQuestStrip();
    resizeCanvas();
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
    tState.targetX = mainHs.x - 46;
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

  function getReturnCityId() {
    return tState.returnCityId;
  }

  function clearReturnCity() {
    tState.returnCityId = null;
  }

  window.taikouTown = {
    enterCity,
    exitToMap,
    stopLoop,
    walkToMainNpc,
    goMainStoryCity,
    setHoldDir(dir) { tState.holdDir = Number(dir) || 0; },
    interactNearest() { if (tState.nearest) triggerHotspot(tState.nearest); },
    isActive() { return tState.active; },
    getHeroX() { return Math.round(tState.heroX); },
    getCurrentCityId() { return tState.cityId; },
    getReturnCityId,
    clearReturnCity,
    refresh() {
      if (!tState.active) return;
      tState.hotspots = buildHotspots();
      updateTopbar();
      updateQuestStrip();
    }
  };
})();
