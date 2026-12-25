/**
 * 太阁英语立志传 v44 · 2.5D 和风疾行斩怪主引擎
 * 四屏闭环：大本营首页 -> 热身词句卡 -> 2.5D 疾行斩怪 + 大将情景问答 -> 一屏结算
 */

(function() {
  const SPEEDS = [
    { rate: 0.75, label: '0.75x 慢速', shortLabel: '0.75x' },
    { rate: 1.0, label: '1.0x 原速', shortLabel: '1.0x' },
    { rate: 1.2, label: '1.2x 快速', shortLabel: '1.2x' }
  ];

  const BOSS_SHIELDS_MAX = 3;

  const UNIT_THEMES = {
    1: {
      name: '尾张晴樱',
      overlay: 'rgba(246, 244, 239, 0.30)',
      roadTop: '#D4C5AA',
      roadMid: '#BFA984',
      roadBot: '#5D4C38',
      petal: 'rgba(244, 178, 194, 0.84)',
      lanternGlow: false
    },
    2: {
      name: '墨俣落日',
      overlay: 'rgba(217, 119, 6, 0.24)',
      roadTop: '#C99B6D',
      roadMid: '#A67247',
      roadBot: '#4A2E1A',
      petal: 'rgba(253, 186, 116, 0.88)',
      lanternGlow: false
    },
    3: {
      name: '岐阜朗空',
      overlay: 'rgba(186, 230, 253, 0.22)',
      roadTop: '#D8D4C8',
      roadMid: '#B8B3A2',
      roadBot: '#4B5563',
      petal: 'rgba(255, 255, 255, 0.88)',
      lanternGlow: false
    },
    4: {
      name: '界港夜灯',
      overlay: 'rgba(15, 23, 42, 0.56)',
      roadTop: '#645E6E',
      roadMid: '#3E394A',
      roadBot: '#1E1B28',
      petal: 'rgba(253, 224, 71, 0.86)',
      lanternGlow: true
    }
  };

  function getUnitTheme() {
    const idx = state.unitThemeIndex >= 4 ? 4 : Math.max(1, state.unitThemeIndex || 1);
    return UNIT_THEMES[idx] || UNIT_THEMES[1];
  }

  function getQuestionDuration() {
    if (state.mode === 'learn') return Infinity;
    return window.rushStore.getActiveGeneral().id === 'koroku' ? 13.0 : 10.0;
  }

  const assetPaths = {
    bg: 'assets/environment/scenic_adventure_bg.jpg',
    tenshu: 'assets/environment/tenshu_castle.png',
    sakura: 'assets/environment/sakura_tree.png',
    torii: 'assets/environment/torii_gate.png',
    lantern: 'assets/environment/stone_lantern.png',
    tokichiro: 'assets/characters/tokichiro.png',
    ninja: 'assets/characters/ninja.png',
    general: 'assets/characters/general.png',
    goblin: 'assets/characters/goblin.png'
  };

  const assets = {};
  Object.entries(assetPaths).forEach(([k, src]) => {
    const img = new Image();
    img.src = src;
    assets[k] = img;
  });

  const state = {
    screen: 'home', // home | battle
    mode: 'idle', // idle | learn | review
    phase: 'idle', // idle | warmup | running | boss | summary
    hp: 5,
    maxHp: 5,
    combo: 0,
    maxCombo: 0,
    score: 0,
    waveWords: [],
    waveDialogues: [],
    queue: [],
    clearedCount: 0,
    missedMap: new Map(),
    missedItems: [],
    bossShields: BOSS_SHIELDS_MAX,
    bossQueue: [],
    currentItem: null, // { kind: 'word'|'qa'|'blank', data, isRetry, isBlindListen }
    options: [],
    revealCn: false,
    revealWord: true,
    locked: false,
    unitThemeIndex: 1,
    questionDuration: Infinity,
    timer: Infinity,
    elapsed: 0,
    warmupList: [],
    warmupIdx: 0,
    parentTab: 'progress',
    parentUnitFilter: 'all',
    scrollX: 0,
    heroDash: 0,
    heroHurt: 0,
    bossLunge: 0,
    bossHurt: 0,
    bossFlash: 0,
    hitStop: 0,
    shake: 0,
    projectiles: [],
    particles: [],
    callouts: [],
    flyingEnemies: [],
    afterimages: [],
    slashMarks: [],
    petals: []
  };

  for (let i = 0; i < 22; i++) {
    state.petals.push({
      x: Math.random() * 1200,
      y: Math.random() * 520,
      r: 3 + Math.random() * 3.5,
      vx: -24 - Math.random() * 32,
      vy: 14 + Math.random() * 22,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 2.2
    });
  }

  let canvas = null;
  let ctx = null;
  let viewW = 844;
  let viewH = 260;
  let lastTs = performance.now();
  let toastTimer = null;
  let nextQuestionTimer = null;

  function shuffle(arr) {
    if (typeof window.shuffleArray === 'function') return window.shuffleArray(arr);
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function showToast(msg) {
    let el = document.getElementById('rush-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rush-toast';
      el.className = 'rush-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  function getSpeedObj() {
    const idx = Math.max(0, Math.min(SPEEDS.length - 1, Number(window.rushStore?.state?.speechSpeedIdx ?? 1)));
    return SPEEDS[idx];
  }

  function speakText(text) {
    if (!text) return;
    const rate = getSpeedObj().rate;
    try {
      if (window.audioEngine && typeof window.audioEngine.speak === 'function') {
        window.audioEngine.speechRate = rate;
        window.audioEngine.unlockAudio?.();
        window.audioEngine.speak(text);
        return;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = rate;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function playSfx(kind) {
    const ae = window.audioEngine;
    try {
      if (ae) ae.unlockAudio?.();
      if (kind === 'drum') {
        ae?.playTaikoDrum?.();
      } else if (kind === 'katana') {
        ae?.playKatanaSlash?.();
      } else if (kind === 'shuriken') {
        playTone('triangle', 980, 420, 0.08, 0.09);
        setTimeout(() => playTone('triangle', 1120, 460, 0.08, 0.08), 55);
      } else if (kind === 'musket') {
        if (ae?.playMusketBoom) ae.playMusketBoom();
        else playTone('sawtooth', 160, 48, 0.22, 0.14);
      } else if (kind === 'shield') {
        playTone('square', 720, 170, 0.22, 0.1);
        playTone('sine', 960, 380, 0.18, 0.08);
      } else if (kind === 'hit') {
        ae?.playMistake?.();
        playTone('sawtooth', 180, 68, 0.2, 0.1);
      } else if (kind === 'victory') {
        if (ae?.playPromotionFanfare) ae.playPromotionFanfare();
        else [523, 659, 784, 1046].forEach((f, idx) => setTimeout(() => playTone('triangle', f, f * 1.03, 0.2, 0.08), idx * 90));
      }
    } catch (e) {}
  }

  function playTone(type, f1, f2, dur, vol) {
    const ctxAudio = window.audioEngine?.ensureAudioContext?.();
    if (!ctxAudio) return;
    try {
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, ctxAudio.currentTime);
      osc.frequency.exponentialRampToValueAtTime(f2, ctxAudio.currentTime + dur);
      gain.gain.setValueAtTime(vol, ctxAudio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctxAudio.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start();
      osc.stop(ctxAudio.currentTime + dur);
    } catch (e) {}
  }

  function initTheme() {
    const saved = localStorage.getItem('taikou_theme');
    if (saved === 'dark') applyTheme('dark');
    else applyTheme('light');
  }

  function applyTheme(theme) {
    const btn = document.getElementById('btn-home-theme');
    if (theme === 'dark') {
      document.body.classList.add('theme-dark');
      localStorage.setItem('taikou_theme', 'dark');
      if (btn) btn.textContent = '和纸';
    } else {
      document.body.classList.remove('theme-dark');
      localStorage.setItem('taikou_theme', 'light');
      if (btn) btn.textContent = '夜色';
    }
  }

  function toggleTheme() {
    const isDark = document.body.classList.contains('theme-dark');
    applyTheme(isDark ? 'light' : 'dark');
    showToast(isDark ? '已切换为和纸朱印（亮色）' : '已切换为玄漆朱砂（暗色）');
  }

  function cycleSpeed() {
    const cur = Number(window.rushStore.state.speechSpeedIdx ?? 1);
    window.rushStore.state.speechSpeedIdx = (cur + 1) % SPEEDS.length;
    window.rushStore.save();
    updateSpeedButton();
    if (state.phase === 'warmup') {
      speakWarmup();
    } else if (state.currentItem) {
      speakCurrentPrompt();
    }
  }

  function updateSpeedButton() {
    const el = document.getElementById('btn-battle-speed');
    if (!el) return;
    const sp = getSpeedObj();
    el.textContent = window.innerWidth <= 480 ? sp.shortLabel : sp.label;
  }

  function resizeCanvas() {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    viewW = Math.max(300, rect.width || window.innerWidth);
    viewH = Math.max(140, rect.height || 240);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateSpeedButton();
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function renderHome() {
    state.screen = 'home';
    state.phase = 'idle';
    if (nextQuestionTimer) {
      clearTimeout(nextQuestionTimer);
      nextQuestionTimer = null;
    }
    document.getElementById('screen-home')?.classList.remove('hidden');
    document.getElementById('screen-battle')?.classList.add('hidden');
    closeModal('modal-warmup');
    closeModal('modal-summary');

    const store = window.rushStore;
    const book = window.curriculumStore.getBook(store.getActiveBookId());
    const up = store.getUnitProgress();
    const rank = store.getCurrentRank();
    const gen = store.getActiveGeneral();
    const dueCount = store.getDueReviewCount();
    const unlockedCount = store.state.unlockedGenerals.length;

    const avatarEl = document.getElementById('home-hero-avatar');
    if (avatarEl) {
      avatarEl.src = gen.portrait;
      avatarEl.alt = gen.name;
    }
    document.getElementById('home-hero-name').textContent = gen.name;
    document.getElementById('home-rank-badge').textContent = rank.title;
    document.getElementById('home-gold-val').textContent = store.state.gold;
    document.getElementById('home-streak-val').textContent = Math.max(1, store.state.streakDays);
    document.getElementById('home-merit-val').textContent = store.state.merit;

    const books = window.curriculumStore.getBooks();
    const bookSwitch = document.getElementById('home-book-switch');
    if (bookSwitch) {
      bookSwitch.innerHTML = books.map(b => {
        const isActive = b.id === book.id;
        const lbl = b.pillLabel || b.shortTitle || b.title;
        return `<button class="home-book-pill${isActive ? ' is-active' : ''}" role="tab" aria-selected="${isActive}" data-book="${b.id}" onclick="window.rushApp.selectHomeBook('${b.id}')">${lbl}</button>`;
      }).join('');
    }
    const legacyBookLabel = document.getElementById('home-book-label');
    if (legacyBookLabel) legacyBookLabel.textContent = book.shortTitle;
    document.getElementById('home-word-pos').textContent = `本单元 ${up.cursor + 1} / ${up.total} 词`;
    document.getElementById('home-unit-title').textContent = up.name;
    document.getElementById('home-progress-fill').style.width = `${up.pct}%`;

    const unitBar = document.getElementById('home-unit-bar');
    if (unitBar) {
      const shortLabels = Array.isArray(book.shortUnitLabels) ? book.shortUnitLabels : [];
      const ranges = window.curriculumStore.getUnitRanges(book.id);
      unitBar.innerHTML = ranges.map((r, idx) => {
        const lbl = shortLabels[idx] || `U${r.unitIndex}`;
        const active = r.unitIndex === up.unitIndex ? ' is-active' : '';
        return `<button class="home-unit-btn${active}" data-unit="${r.unitIndex}" onclick="window.rushApp.selectHomeUnit(${r.unitIndex})">${lbl}</button>`;
      }).join('');
    }

    const dueEl = document.getElementById('home-due-badge');
    if (dueEl) {
      dueEl.textContent = dueCount > 0 ? `${dueCount} 词到期` : '暂无到期';
    }

    const genThumb = document.getElementById('home-gen-thumb');
    if (genThumb) genThumb.src = gen.portrait;
    document.getElementById('home-gen-title').textContent = gen.name;
    const genSubEl = document.getElementById('home-gen-sub');
    if (genSubEl) genSubEl.textContent = gen.perkTitle ? `${gen.school} · ${gen.perkTitle}` : gen.school;
    document.getElementById('home-gen-count').textContent = `切换名将 ${unlockedCount}/${window.TAIKOU_GENERALS.length}`;
  }

  function showBattleScreen() {
    state.screen = 'battle';
    document.getElementById('screen-home')?.classList.add('hidden');
    document.getElementById('screen-battle')?.classList.remove('hidden');
    resizeCanvas();
  }

  function prepareStage(mode) {
    const store = window.rushStore;
    if (store.isDailyLimited()) {
      showToast('今日护眼限额已满，可在家长面板解除限制');
      openParentModal('limit');
      return false;
    }

    const bookId = store.getActiveBookId();
    let words = [];
    if (mode === 'review') {
      words = store.getDueReviewWords(6);
      if (words.length === 0) {
        showToast('暂无可复习词条，先去「出征学新词」吧');
        return false;
      }
    } else {
      words = store.getNextNewWords(6);
    }

    const unitIndex = words[0]?.unitIndex || 1;
    const dialogues = window.curriculumStore.getStageDialogues(bookId, unitIndex, BOSS_SHIELDS_MAX);

    state.mode = mode;
    state.unitThemeIndex = unitIndex;
    state.hp = state.maxHp;
    state.combo = 0;
    state.maxCombo = 0;
    state.score = 0;
    state.waveWords = words;
    state.waveDialogues = dialogues;
    state.queue = words.map((w, idx) => ({
      data: w,
      sprite: idx % 2 === 0 ? 'goblin' : 'ninja',
      isRetry: false,
      isBlindListen: mode === 'review' && (
        words.length >= 5 ? (idx === 2 || idx === 4) : idx === Math.min(1, words.length - 1)
      )
    }));
    state.clearedCount = 0;
    state.missedMap = new Map();
    state.missedItems = [];
    state.bossShields = BOSS_SHIELDS_MAX;
    state.bossQueue = dialogues.slice();
    state.projectiles = [];
    state.particles = [];
    state.callouts = [];
    state.flyingEnemies = [];
    state.afterimages = [];
    state.slashMarks = [];
    state.bossFlash = 0;
    state.currentItem = null;
    return true;
  }

  function startLearn(skipWarmup = false) {
    playSfx('drum');
    if (!prepareStage('learn')) return;
    if (skipWarmup) {
      beginCombatWave();
    } else {
      openWarmup();
    }
  }

  function startReview() {
    playSfx('drum');
    if (!prepareStage('review')) return;
    beginCombatWave();
  }

  function openWarmup() {
    state.phase = 'warmup';
    state.warmupList = [
      ...state.waveWords.map(w => ({ kind: 'word', data: w })),
      ...state.waveDialogues.map(d => ({ kind: d.kind, data: d }))
    ];
    state.warmupIdx = 0;
    openModal('modal-warmup');
    renderWarmupCard();
  }

  function renderWarmupCard() {
    const item = state.warmupList[state.warmupIdx];
    if (!item) {
      beginCombatWave();
      return;
    }
    const card = document.getElementById('warmup-card');
    const isQa = item.kind !== 'word';
    card.classList.toggle('is-qa', isQa);
    document.getElementById('warmup-counter').textContent = `热身 ${state.warmupIdx + 1} / ${state.warmupList.length}`;
    document.getElementById('warmup-kind').textContent = isQa ? (item.kind === 'blank' ? '大将填空句' : '大将情景问答') : '本关新词';
    const enEl = document.getElementById('warmup-en');
    enEl.classList.toggle('is-qa', isQa);

    if (isQa) {
      enEl.textContent = item.data.promptEn;
      document.getElementById('warmup-ipa').textContent = item.data.promptCn;
      document.getElementById('warmup-cn').textContent = `答：${item.data.answerEn}`;
      document.getElementById('warmup-sent').textContent = `🔊 点读应答（${item.data.answerCn}）`;
      speakText(item.data.promptEn);
    } else {
      enEl.textContent = item.data.en;
      document.getElementById('warmup-ipa').textContent = item.data.ipa || item.data.unitName;
      document.getElementById('warmup-cn').textContent = `${item.data.emoji} ${item.data.cn}`;
      document.getElementById('warmup-sent').textContent = `🔊 ${item.data.sent}`;
      speakText(item.data.en);
    }

    document.getElementById('btn-warmup-next').textContent =
      state.warmupIdx >= state.warmupList.length - 1 ? '开始奔跑斩怪' : '下一条';
  }

  function speakWarmup() {
    const item = state.warmupList[state.warmupIdx];
    if (!item) return;
    speakText(item.kind === 'word' ? item.data.en : item.data.promptEn);
  }

  function speakWarmupExtra() {
    const item = state.warmupList[state.warmupIdx];
    if (!item) return;
    speakText(item.kind === 'word' ? item.data.sent : item.data.answerEn);
  }

  function nextWarmup() {
    if (state.warmupIdx >= state.warmupList.length - 1) {
      beginCombatWave();
    } else {
      state.warmupIdx++;
      renderWarmupCard();
    }
  }

  function beginCombatWave() {
    closeModal('modal-warmup');
    showBattleScreen();
    state.phase = 'running';
    loadNextQuestion();
  }

  function enterBossPhase() {
    state.phase = 'boss';
    state.bossShields = BOSS_SHIELDS_MAX;
    if (state.bossQueue.length === 0) {
      state.bossQueue = state.waveDialogues.slice();
    }
    state.callouts.push({
      text: '天守大将登场！',
      x: viewW * 0.48,
      y: viewH * 0.45,
      life: 1.25,
      maxLife: 1.25,
      color: '#C83E2B',
      size: 28
    });
    loadNextQuestion();
  }

  function buildWordOptions(targetWord) {
    const pool = window.curriculumStore.getFlatWords(window.rushStore.getActiveBookId());
    const distractors = shuffle(pool.filter(w => w.en.toLowerCase() !== targetWord.en.toLowerCase())).slice(0, 3);
    return shuffle([
      { label: `${targetWord.emoji} ${targetWord.cn}`, isCorrect: true, speak: targetWord.en },
      ...distractors.map(d => ({ label: `${d.emoji} ${d.cn}`, isCorrect: false, speak: d.en }))
    ]);
  }

  function buildDialogueOptions(dlg) {
    const choices = shuffle([dlg.answerEn, ...dlg.distractors.slice(0, 3)]);
    return choices.map(txt => ({
      label: txt,
      isCorrect: txt === dlg.answerEn,
      speak: txt
    }));
  }

  function loadNextQuestion() {
    state.locked = false;
    state.revealCn = false;
    state.elapsed = 0;
    state.questionDuration = getQuestionDuration();
    state.timer = state.questionDuration;

    if (state.phase === 'running') {
      if (state.queue.length === 0) {
        enterBossPhase();
        return;
      }
      const front = state.queue[0];
      state.revealWord = !front.isBlindListen;
      state.currentItem = {
        kind: 'word',
        data: front.data,
        isRetry: front.isRetry,
        isBlindListen: !!front.isBlindListen
      };
      state.options = buildWordOptions(front.data);
    } else if (state.phase === 'boss') {
      if (state.bossShields <= 0) {
        finishStage(true);
        return;
      }
      state.revealWord = true;
      const dlg = state.bossQueue[0] || state.waveDialogues[0];
      state.currentItem = { kind: dlg.kind, data: dlg, isRetry: false, isBlindListen: false };
      state.options = buildDialogueOptions(dlg);
    } else {
      return;
    }

    renderCommandDock();
    updateBattleHud();
    speakCurrentPrompt();
  }

  function speakCurrentPrompt() {
    if (!state.currentItem) return;
    if (state.currentItem.kind === 'word') {
      speakText(state.currentItem.data.en);
    } else {
      speakText(state.currentItem.data.promptEn.replace('___', 'blank'));
    }
  }

  function handlePromptClick() {
    if (!state.currentItem) return;
    if (state.currentItem.kind !== 'word') {
      state.revealCn = !state.revealCn;
      const subEl = document.getElementById('prompt-sub');
      if (subEl) {
        subEl.textContent = state.revealCn ? state.currentItem.data.promptCn : '点击可听原句并看中文提示';
      }
    } else if (state.currentItem.isBlindListen && !state.revealWord) {
      state.revealWord = true;
      renderCommandDock();
    }
    speakCurrentPrompt();
  }

  function renderCommandDock() {
    const item = state.currentItem;
    if (!item) return;
    const isQa = item.kind !== 'word';
    const isBlindHidden = !isQa && item.isBlindListen && !state.revealWord;
    const card = document.getElementById('prompt-card');
    card.classList.toggle('is-retry', !!item.isRetry);
    card.classList.toggle('is-boss', state.phase === 'boss');
    card.classList.toggle('is-blind', isBlindHidden);

    document.getElementById('prompt-tag').textContent = state.phase === 'boss'
      ? (item.kind === 'blank' ? '大将填空破盾' : '大将问答破盾')
      : (item.isBlindListen ? '听音盲斩' : (item.isRetry ? '错词重战' : '单词斩击'));

    const mainEl = document.getElementById('prompt-main');
    mainEl.classList.toggle('is-qa', isQa || isBlindHidden);
    mainEl.textContent = isQa
      ? item.data.promptEn
      : (isBlindHidden ? '🔊 听音辨义' : item.data.en);

    const subEl = document.getElementById('prompt-sub');
    subEl.textContent = isQa
      ? (state.revealCn ? item.data.promptCn : '点击可听原句并看中文提示')
      : (isBlindHidden ? '点击重播或查看拼写' : (item.data.ipa || item.data.unitName));

    const timerWrap = card.querySelector('.prompt-timer');
    if (timerWrap) {
      const untimed = !Number.isFinite(state.questionDuration);
      timerWrap.classList.toggle('is-untimed', untimed);
      const fill = document.getElementById('prompt-timer-fill');
      if (fill && untimed) {
        fill.style.width = '100%';
        fill.classList.remove('is-warn', 'is-danger');
      }
    }

    const btns = document.querySelectorAll('#options-grid .option-btn');
    btns.forEach((btn, idx) => {
      const opt = state.options[idx];
      btn.classList.remove('is-correct', 'is-wrong');
      btn.classList.toggle('is-qa', isQa);
      btn.disabled = false;
      btn.querySelector('.option-text').textContent = opt ? opt.label : '';
    });
  }

  function updateBattleHud() {
    document.getElementById('hud-hp').textContent = `❤️ ${state.hp}/${state.maxHp}`;
    document.getElementById('hud-combo').textContent = `连斩 x${state.combo}`;
    const total = state.waveWords.length + BOSS_SHIELDS_MAX;
    const done = state.phase === 'boss'
      ? state.waveWords.length + (BOSS_SHIELDS_MAX - state.bossShields)
      : state.clearedCount;

    const progEl = document.getElementById('hud-progress');
    if (state.phase === 'boss') {
      progEl.textContent = '天守大将';
    } else {
      const shown = Math.min(state.waveWords.length, state.clearedCount + 1);
      progEl.textContent = window.innerWidth <= 480 ? `${shown}/${state.waveWords.length}` : `第 ${shown}/${state.waveWords.length} 敌`;
    }

    document.getElementById('stage-progress-fill').style.width = `${Math.round((done / Math.max(1, total)) * 100)}%`;

    const bossBar = document.getElementById('boss-shield-bar');
    bossBar.classList.toggle('hidden', state.phase !== 'boss');
    if (state.phase === 'boss') {
      const pips = document.getElementById('boss-shield-pips');
      pips.innerHTML = '';
      for (let i = 0; i < BOSS_SHIELDS_MAX; i++) {
        const s = document.createElement('span');
        s.className = 'shield-pip' + (i >= state.bossShields ? ' is-broken' : '');
        s.textContent = '盾';
        pips.appendChild(s);
      }
    }
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 230;
      state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 50,
        r: 4 + Math.random() * 5,
        color,
        life: 0.42 + Math.random() * 0.25,
        maxLife: 0.67
      });
    }
  }

  function selectOption(idx) {
    if (state.locked || (state.phase !== 'running' && state.phase !== 'boss')) return;
    const opt = state.options[idx];
    if (!opt || !state.currentItem) return;
    state.locked = true;

    const btns = document.querySelectorAll('#options-grid .option-btn');
    const gen = window.rushStore.getActiveGeneral();
    const isWord = state.currentItem.kind === 'word';

    if (opt.isCorrect) {
      btns[idx].classList.add('is-correct');
      if (isWord) window.rushStore.recordWordResult(state.currentItem.data.en, true);

      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const speedRatio = Number.isFinite(state.questionDuration)
        ? (state.timer / state.questionDuration)
        : Math.max(0, 1 - state.elapsed / 10);
      const speedBonus = Math.round(speedRatio * 40);
      state.score += 100 + speedBonus + state.combo * 20;
      state.heroDash = 1.0;

      const hx = viewW * 0.19;
      const hy = viewH * 0.80;
      const tx = state.phase === 'boss' ? viewW * 0.72 : getFrontMonsterX(viewW);
      const ty = viewH * 0.80;

      // 冲刺残影与刀光斩痕
      for (let g = 0; g < 3; g++) {
        state.afterimages.push({
          x: hx + g * 24,
          y: hy,
          life: 0.28 + g * 0.05,
          maxLife: 0.38
        });
      }
      state.slashMarks.push({
        x: tx,
        y: ty - 48,
        angle: -0.65 + (Math.random() - 0.5) * 0.4,
        color: state.combo >= 3 ? '#F59E0B' : '#C83E2B',
        life: 0.26,
        maxLife: 0.26
      });

      // 藤吉郎战法：每 3 连斩恢复 1 点体力
      if (gen.id === 'tokichiro' && state.combo > 0 && state.combo % 3 === 0 && state.hp < state.maxHp) {
        state.hp += 1;
        spawnBurst(hx, hy - 42, '#1F7A5A', 12);
        state.callouts.push({
          text: '连斩回血 +1',
          x: hx + 16,
          y: hy - 104,
          life: 0.95,
          maxLife: 0.95,
          color: '#1F7A5A',
          size: 22
        });
      }

      // 盲斩答对后揭示拼写
      if (state.currentItem.isBlindListen) {
        state.revealWord = true;
        renderCommandDock();
      }

      // 三系正统名将专属弹道与音效
      const callIdx = Math.min(gen.calls.length - 1, state.combo >= 4 ? 2 : (state.combo >= 2 ? 1 : 0));
      const callText = state.phase === 'boss' ? '破盾斩！' : gen.calls[callIdx];
      playSfx(state.phase === 'boss' ? 'shield' : gen.weaponStyle);

      if (gen.weaponStyle === 'shuriken') {
        for (let k = 0; k < 3; k++) {
          state.projectiles.push({
            style: 'shuriken',
            sx: hx + 26, sy: hy - 44 + (k - 1) * 14,
            tx, ty: ty - 48 + (k - 1) * 10,
            t: -k * 0.04, dur: 0.2, combo: state.combo
          });
        }
      } else if (gen.weaponStyle === 'musket') {
        const shots = state.combo >= 2 ? 3 : 1;
        for (let k = 0; k < shots; k++) {
          state.projectiles.push({
            style: 'musket',
            sx: hx + 32, sy: hy - 46 + (k - (shots - 1) / 2) * 8,
            tx, ty: ty - 46,
            t: -k * 0.045, dur: 0.13, combo: state.combo
          });
        }
      } else {
        state.projectiles.push({
          style: 'katana',
          sx: hx + 28, sy: hy - 42,
          tx, ty: ty - 48,
          t: 0, dur: 0.18, combo: state.combo
        });
      }

      state.callouts.push({
        text: callText,
        x: tx - 8,
        y: ty - 96,
        life: 0.95,
        maxLife: 0.95,
        color: state.combo >= 3 ? '#B47218' : '#C83E2B',
        size: state.combo >= 3 ? 33 : 28
      });

      if (state.phase === 'boss') {
        const replySpeech = state.currentItem.data.answerEn;
        setTimeout(() => speakText(replySpeech), 160);
        state.bossShields = Math.max(0, state.bossShields - 1);
        state.bossHurt = 0.85;
        state.bossFlash = 1.0;
        state.bossQueue.shift();
        state.hitStop = 0.06;
        state.shake = 9;
        spawnBurst(tx, ty - 52, '#2B5B84', 20);
        spawnBurst(tx, ty - 52, '#F59E0B', 14);
        updateBattleHud();
        nextQuestionTimer = setTimeout(() => {
          if (state.bossShields <= 0) finishStage(true);
          else loadNextQuestion();
        }, 1050);
      } else {
        state.hitStop = 0.055;
        state.shake = 7;
        const burstColor = gen.weaponStyle === 'shuriken' && state.combo >= 3 ? '#EA580C' : '#C83E2B';
        spawnBurst(tx, ty - 44, burstColor, 16);
        spawnBurst(tx, ty - 44, '#F59E0B', 10);
        const defeated = state.queue.shift();
        if (defeated) {
          state.flyingEnemies.push({
            sprite: defeated.sprite,
            x: tx, y: ty,
            vx: 380 + Math.random() * 140,
            vy: -310,
            rot: 0, vr: 9.2, life: 0.85
          });
          state.clearedCount++;
        }
        updateBattleHud();
        nextQuestionTimer = setTimeout(loadNextQuestion, 440);
      }
    } else {
      handleWrong(idx);
    }
  }

  function handleWrong(clickedIdx) {
    playSfx('hit');
    state.combo = 0;
    state.hp = Math.max(0, state.hp - 1);
    state.heroHurt = 0.85;
    state.shake = 10;

    const btns = document.querySelectorAll('#options-grid .option-btn');
    if (clickedIdx >= 0 && btns[clickedIdx]) btns[clickedIdx].classList.add('is-wrong');
    state.options.forEach((opt, i) => {
      if (opt && opt.isCorrect && btns[i]) btns[i].classList.add('is-correct');
    });

    if (state.currentItem) {
      if (state.currentItem.kind === 'word') {
        const w = state.currentItem.data;
        window.rushStore.recordWordResult(w.en, false);
        const key = `w:${w.en.toLowerCase()}`;
        if (!state.missedMap.has(key)) {
          state.missedMap.set(key, true);
          state.missedItems.push({ kind: 'word', en: w.en, cn: w.cn, speak: `${w.en}. ${w.sent}` });
        }
      } else {
        const d = state.currentItem.data;
        const key = `q:${d.id}`;
        if (!state.missedMap.has(key)) {
          state.missedMap.set(key, true);
          state.missedItems.push({ kind: 'qa', en: d.promptEn, cn: d.answerEn, speak: `${d.promptEn} ${d.answerEn}` });
        }
      }
    }

    state.callouts.push({
      text: '遭敌反击 -1',
      x: viewW * 0.22,
      y: viewH * 0.80 - 94,
      life: 0.9,
      maxLife: 0.9,
      color: '#991B1B',
      size: 23
    });
    spawnBurst(viewW * 0.19, viewH * 0.72, '#C83E2B', 10);

    if (state.phase === 'running' && state.queue.length > 0) {
      const front = state.queue.shift();
      front.isRetry = true;
      state.queue.push(front);
    } else if (state.phase === 'boss') {
      state.bossLunge = 0.85;
      if (state.bossQueue.length > 1) {
        state.bossQueue.push(state.bossQueue.shift());
      }
    }

    updateBattleHud();
    nextQuestionTimer = setTimeout(() => {
      if (state.hp <= 0) finishStage(false);
      else loadNextQuestion();
    }, 680);
  }

  function finishStage(isWin) {
    state.phase = 'summary';
    if (isWin) playSfx('victory');

    const reward = isWin
      ? window.rushStore.completeStage({
          mode: state.mode,
          words: state.waveWords,
          score: state.score,
          maxCombo: state.maxCombo,
          missedWords: state.missedItems
        })
      : { goldEarned: 15, meritEarned: 10, promotedRank: null };

    if (!isWin) {
      window.rushStore.state.gold += reward.goldEarned;
      window.rushStore.state.merit += reward.meritEarned;
      window.rushStore.save();
    }

    const grade = !isWin ? '丙' : (state.missedItems.length === 0 ? '甲' : (state.missedItems.length <= 2 ? '乙' : '丙'));
    document.getElementById('summary-title').textContent = isWin ? `战役大捷 · 评级「${grade}」` : '暂避锋芒 · 休整再战';
    document.getElementById('summary-sub').textContent = isWin ? '本关单词与大将问答全部通过' : '点击下方错题听清发音后再战';
    document.getElementById('stat-gold').textContent = reward.goldBonus > 0
      ? `+${reward.goldEarned} 贯（含加成）`
      : `+${reward.goldEarned} 贯`;
    document.getElementById('stat-merit').textContent = `+${reward.meritEarned}`;
    document.getElementById('stat-combo').textContent = `x${state.maxCombo}`;

    const rankBanner = document.getElementById('summary-rank-up');
    if (reward.promotedRank) {
      rankBanner.textContent = `官位晋升：${reward.promotedRank.title}`;
      rankBanner.classList.remove('hidden');
    } else {
      rankBanner.classList.add('hidden');
    }

    const listEl = document.getElementById('summary-missed-list');
    const secEl = document.getElementById('summary-missed-section');
    if (state.missedItems.length === 0) {
      secEl.classList.add('hidden');
    } else {
      secEl.classList.remove('hidden');
      listEl.innerHTML = '';
      state.missedItems.forEach(m => {
        const row = document.createElement('div');
        row.className = 'missed-row';
        const main = document.createElement('div');
        main.className = 'missed-main';
        main.innerHTML = `<div class="missed-en">${m.en}</div><div class="missed-cn">${m.cn}（点击听读）</div>`;
        main.onclick = () => speakText(m.speak);
        row.appendChild(main);

        if (m.kind === 'word') {
          const btn = document.createElement('button');
          const syncMasterBtn = () => {
            const mastered = window.rushStore.isMastered(m.en);
            btn.className = 'master-toggle-btn' + (mastered ? ' is-mastered' : '');
            btn.textContent = mastered ? '已掌握' : '标掌握';
          };
          syncMasterBtn();
          btn.onclick = () => {
            window.rushStore.toggleMastered(m.en);
            syncMasterBtn();
          };
          row.appendChild(btn);
        }
        listEl.appendChild(row);
      });
    }

    openModal('modal-summary');
  }

  function retreatToHome() {
    if (nextQuestionTimer) {
      clearTimeout(nextQuestionTimer);
      nextQuestionTimer = null;
    }
    renderHome();
  }

  // 出战名将面板
  function openGeneralsModal() {
    renderGeneralsList();
    openModal('modal-generals');
  }

  function renderGeneralsList() {
    const store = window.rushStore;
    document.getElementById('generals-gold-text').textContent = `当前军资：${store.state.gold} 贯`;
    const list = document.getElementById('generals-list');
    list.innerHTML = '';
    window.TAIKOU_GENERALS.forEach(g => {
      const unlocked = store.isGeneralUnlocked(g.id);
      const isCurrent = store.state.activeGeneralId === g.id;
      const row = document.createElement('div');
      row.className = 'general-row' + (isCurrent ? ' is-active' : '');
      row.innerHTML = `
        <img src="${g.portrait}" class="general-row-avatar" alt="${g.name}">
        <div class="general-row-body">
          <div class="general-row-name">${g.name}</div>
          <div class="general-row-school">${g.school}</div>
          <div class="general-row-desc">${g.desc}</div>
          ${g.perkTitle ? `<div class="general-perk-pill">战法 · ${g.perkTitle}：${g.perkDesc}</div>` : ''}
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'general-row-btn' + (isCurrent ? ' is-current' : (unlocked ? ' is-select' : ''));
      btn.textContent = isCurrent ? '出战中' : (unlocked ? '选为出战' : `${g.cost} 贯解锁`);
      btn.onclick = () => {
        if (isCurrent) return;
        if (unlocked) {
          store.selectGeneral(g.id);
          showToast(`已切换出战名将：${g.name}`);
        } else {
          const res = store.unlockGeneral(g.id);
          if (!res.ok) {
            showToast(res.error);
            return;
          }
          playSfx('victory');
          showToast(`已招募名将：${g.name}`);
        }
        renderGeneralsList();
        renderHome();
      };
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  // 家长 4 件套面板
  function openParentModal(tab) {
    state.parentTab = tab || state.parentTab || 'progress';
    renderParentModal();
    openModal('modal-parent');
  }

  function switchParentTab(tab) {
    state.parentTab = tab;
    renderParentModal();
  }

  function renderParentModal() {
    document.querySelectorAll('.parent-tab').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tab === state.parentTab);
    });
    ['progress', 'mastered', 'limit', 'save'].forEach(t => {
      const pane = document.getElementById(`parent-pane-${t}`);
      if (pane) pane.classList.toggle('hidden', t !== state.parentTab);
    });

    const store = window.rushStore;
    const bookId = store.getActiveBookId();
    const books = window.curriculumStore.getBooks();
    const words = window.curriculumStore.getFlatWords(bookId);
    const ranges = window.curriculumStore.getUnitRanges(bookId);
    const cursor = store.getCursor(bookId);

    // Tab 1: 书册与进度对齐
    if (state.parentTab === 'progress') {
      const sel = document.getElementById('parent-book-select');
      sel.innerHTML = books.map(b => `<option value="${b.id}" ${b.id === bookId ? 'selected' : ''}>${b.title}</option>`).join('');
      sel.onchange = () => {
        store.setActiveBookId(sel.value);
        state.parentUnitFilter = 'all';
        renderParentModal();
        renderHome();
      };

      const chips = document.getElementById('parent-unit-chips');
      chips.innerHTML = ranges.map(r => {
        const isActive = cursor >= r.start && cursor <= r.end;
        return `<button class="unit-chip ${isActive ? 'is-active' : ''}" data-start="${r.start}">${r.name}</button>`;
      }).join('');
      chips.querySelectorAll('.unit-chip').forEach(c => {
        c.onclick = () => {
          slider.value = c.dataset.start;
          updateSliderPreview();
        };
      });

      const slider = document.getElementById('parent-cursor-slider');
      slider.min = 0;
      slider.max = Math.max(0, words.length - 1);
      slider.value = cursor;
      const updateSliderPreview = () => {
        const idx = Number(slider.value);
        const w = words[idx];
        document.getElementById('parent-slider-preview').textContent = w
          ? `第 ${idx + 1} / ${words.length} 词 · ${w.unitName} · ${w.en}（${w.cn}）`
          : '暂无词条';
      };
      slider.oninput = updateSliderPreview;
      updateSliderPreview();
    }

    // Tab 2: 已掌握跳过
    if (state.parentTab === 'mastered') {
      const filterEl = document.getElementById('parent-master-units');
      filterEl.innerHTML = `<button class="unit-chip ${state.parentUnitFilter === 'all' ? 'is-active' : ''}" data-u="all">全部</button>` +
        ranges.map(r => `<button class="unit-chip ${state.parentUnitFilter === String(r.unitIndex) ? 'is-active' : ''}" data-u="${r.unitIndex}">U${r.unitIndex}</button>`).join('');
      filterEl.querySelectorAll('.unit-chip').forEach(c => {
        c.onclick = () => {
          state.parentUnitFilter = c.dataset.u;
          renderParentModal();
        };
      });

      const listEl = document.getElementById('parent-words-list');
      const filtered = state.parentUnitFilter === 'all'
        ? words
        : words.filter(w => String(w.unitIndex) === state.parentUnitFilter);
      listEl.innerHTML = '';
      filtered.forEach(w => {
        const mastered = store.isMastered(w.en);
        const row = document.createElement('div');
        row.className = 'parent-word-row';
        row.innerHTML = `<span><strong>${w.en}</strong> · ${w.cn}</span>`;
        const btn = document.createElement('button');
        btn.className = 'master-toggle-btn' + (mastered ? ' is-mastered' : '');
        btn.textContent = mastered ? '已跳过' : '学习中';
        btn.onclick = () => {
          store.toggleMastered(w.en);
          renderParentModal();
          renderHome();
        };
        row.appendChild(btn);
        listEl.appendChild(row);
      });
    }

    // Tab 3: 每日护眼限额
    if (state.parentTab === 'limit') {
      const enabled = !!store.state.dailyLimitEnabled;
      document.getElementById('parent-limit-status').textContent = enabled
        ? `已开启（今日已完成 ${store.state.todayStagesDone} / ${store.state.dailyMaxStages} 关）`
        : '已关闭（不限制每日关数）';
      document.getElementById('btn-toggle-limit').textContent = enabled ? '关闭限额' : '开启限额';
      document.getElementById('btn-override-today').textContent = store.state.dailyOverride ? '已特许今日继续' : '特许今日多玩';
    }
  }

  function applyParentCursor() {
    const slider = document.getElementById('parent-cursor-slider');
    const bookId = window.rushStore.getActiveBookId();
    window.rushStore.setBookCursor(bookId, Number(slider.value));
    renderHome();
    showToast('已同步学校学习进度');
    closeModal('modal-parent');
  }

  function toggleDailyLimit() {
    window.rushStore.state.dailyLimitEnabled = !window.rushStore.state.dailyLimitEnabled;
    window.rushStore.save();
    renderParentModal();
  }

  function toggleDailyOverride() {
    window.rushStore.state.dailyOverride = !window.rushStore.state.dailyOverride;
    window.rushStore.save();
    renderParentModal();
  }

  function exportSaveVault() {
    const code = window.rushStore.exportSaveCode();
    const box = document.getElementById('parent-save-textarea');
    box.value = code;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => showToast('存档码已复制')).catch(() => showToast('已生成存档码，请长按复制'));
    } else {
      showToast('已生成存档码，请长按复制');
    }
  }

  function importSaveVault() {
    const box = document.getElementById('parent-save-textarea');
    const res = window.rushStore.importSaveCode(box.value);
    if (res.ok) {
      showToast('存档已成功恢复');
      renderParentModal();
      renderHome();
    } else {
      showToast(res.error || '存档码无效');
    }
  }

  // 绘制 2.5D 和风视差舞台
  function drawImageSafe(img, x, y, w, h, alpha = 1, flipX = false) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (flipX) {
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      ctx.drawImage(img, x, y, w, h);
    }
    ctx.restore();
  }

  function getFrontMonsterX(w) {
    if (state.mode === 'review' && state.phase === 'running' && Number.isFinite(state.questionDuration)) {
      const adv = Math.max(0, Math.min(1, 1 - state.timer / state.questionDuration));
      return w * (0.64 - adv * 0.33);
    }
    return w * 0.58;
  }

  function renderCanvas(dt, now) {
    if (!ctx || state.screen !== 'battle') return;
    const w = viewW;
    const h = viewH;
    const groundY = h * 0.80;
    const theme = getUnitTheme();

    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake * 1.3, (Math.random() - 0.5) * state.shake * 0.8);
    }

    // 1. 奇偶镜像无缝城下町远景 + 昼夕夜天色氛围
    const bg = assets.bg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const tileW = Math.max(w, h * (bg.naturalWidth / bg.naturalHeight));
      const shift = state.scrollX * 0.22;
      const firstIdx = Math.floor(shift / tileW);
      const offset = shift - firstIdx * tileW;
      for (let k = 0; k * tileW - offset < w + tileW; k++) {
        const tileIdx = firstIdx + k;
        const x = k * tileW - offset;
        drawImageSafe(bg, x, 0, tileW, h, 1, tileIdx % 2 !== 0);
      }
      ctx.fillStyle = theme.overlay;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. 远景天守阁轮廓
    const castleH = Math.min(180, h * 0.72);
    const castleW = castleH * 1.05;
    const castleGap = Math.max(460, w * 0.78);
    const cOff = (state.scrollX * 0.32) % castleGap;
    for (let x = w - cOff; x > -castleW; x -= castleGap) {
      drawImageSafe(assets.tenshu, x, groundY - castleH + 14, castleW, castleH, theme.lanternGlow ? 0.55 : 0.44);
    }

    // 3. 中景樱树、鸟居、石灯笼（界港夜灯模式带暖光晕）
    const propGap = 250;
    const pOff = (state.scrollX * 0.65) % (propGap * 3);
    for (let x = -propGap; x < w + propGap * 2; x += propGap) {
      const drawX = x - pOff;
      const idx = Math.abs(Math.round(x / propGap)) % 3;
      if (idx === 0) {
        const sh = Math.min(150, h * 0.58);
        drawImageSafe(assets.sakura, drawX, groundY - sh + 12, sh * 0.95, sh, theme.lanternGlow ? 0.58 : 0.78);
      } else if (idx === 1) {
        const th = Math.min(126, h * 0.48);
        drawImageSafe(assets.torii, drawX, groundY - th + 6, th * 0.9, th, theme.lanternGlow ? 0.56 : 0.68);
      } else {
        const lh = Math.min(72, h * 0.28);
        const lx = drawX + 30;
        const ly = groundY - lh + 4;
        if (theme.lanternGlow) {
          const glow = ctx.createRadialGradient(lx + lh * 0.3, ly + lh * 0.35, 2, lx + lh * 0.3, ly + lh * 0.35, lh * 0.95);
          glow.addColorStop(0, 'rgba(253, 224, 71, 0.75)');
          glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lx + lh * 0.3, ly + lh * 0.35, lh * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
        drawImageSafe(assets.lantern, lx, ly, lh * 0.6, lh, 0.88);
      }
    }

    // 4. 石板跑道
    const roadGrad = ctx.createLinearGradient(0, groundY - 8, 0, h);
    roadGrad.addColorStop(0, theme.roadTop);
    roadGrad.addColorStop(0.24, theme.roadMid);
    roadGrad.addColorStop(1, theme.roadBot);
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY - 6, w, h - groundY + 6);
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 5);
    ctx.lineTo(w, groundY - 5);
    ctx.stroke();

    const stoneGap = 76;
    const sOff = (state.scrollX * 1.4) % stoneGap;
    ctx.fillStyle = 'rgba(30, 24, 18, 0.28)';
    for (let x = -sOff; x < w + stoneGap; x += stoneGap) {
      ctx.beginPath();
      ctx.ellipse(x + 26, groundY + (h - groundY) * 0.44, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. 飘落樱花 / 夜灯萤光
    ctx.fillStyle = theme.petal;
    state.petals.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.x < -20) p.x = w + 20;
      if (p.y > h + 20) {
        p.y = -15;
        p.x = Math.random() * (w + 140);
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 6. 当前出战名将（含冲刺残影 + 奔跑前倾与弹性压缩）
    const gen = window.rushStore.getActiveGeneral();
    const heroImg = assets[gen.id === 'koroku' ? 'ninja' : (gen.id === 'nobunaga' ? 'general' : 'tokichiro')];
    const dashOffset = Math.sin(state.heroDash * Math.PI) * 68;
    const hurtOffset = Math.sin(state.heroHurt * Math.PI * 3) * 8;
    const runCycle = Math.sin(now * 0.014);
    const bob = Math.abs(runCycle) * 8;
    const heroSize = Math.min(108, h * 0.42);
    const hx = w * 0.19 + dashOffset - hurtOffset;

    state.afterimages.forEach(ai => {
      drawImageSafe(heroImg, ai.x - heroSize * 0.5, ai.y - heroSize + 8, heroSize, heroSize, Math.max(0, (ai.life / ai.maxLife) * 0.36), gen.flipHero);
    });

    ctx.fillStyle = 'rgba(28, 25, 23, 0.36)';
    ctx.beginPath();
    ctx.ellipse(hx, groundY + 4, heroSize * 0.32, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(hx, groundY - bob + 4);
    ctx.rotate(state.heroDash > 0.1 ? 0.12 : 0.04 + runCycle * 0.03);
    ctx.scale(1 + Math.abs(runCycle) * 0.03, 1 - Math.abs(runCycle) * 0.03);
    drawImageSafe(heroImg, -heroSize * 0.5, -heroSize + 4, heroSize, heroSize, state.heroHurt > 0.2 ? 0.72 : 1, gen.flipHero);
    ctx.restore();

    // 7. 敌军或天守大将
    if (state.phase === 'boss') {
      const bossSize = Math.min(156, h * 0.6);
      const bx = w * 0.72 - Math.sin(state.bossLunge * Math.PI) * 100 + (state.bossHurt > 0 ? Math.sin(now * 0.06) * 8 : 0);
      const by = groundY - Math.abs(Math.sin(now * 0.005)) * 7;

      if (state.bossShields > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 130, 196, 0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(bx, by - bossSize * 0.45, bossSize * 0.48, bossSize * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(43, 91, 132, 0.18)';
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(28, 25, 23, 0.4)';
      ctx.beginPath();
      ctx.ellipse(bx, groundY + 5, bossSize * 0.36, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      if (state.bossFlash > 0.1) ctx.filter = 'brightness(1.9)';
      drawImageSafe(assets.general, bx - bossSize * 0.5, by - bossSize + 10, bossSize, bossSize);
      ctx.restore();
    } else {
      const spacing = Math.min(115, w * 0.16);
      const frontX = getFrontMonsterX(w);
      const adv = (state.mode === 'review' && state.phase === 'running' && Number.isFinite(state.questionDuration))
        ? Math.max(0, Math.min(1, 1 - state.timer / state.questionDuration))
        : 0;
      const visible = state.queue.slice(0, 4);
      for (let i = visible.length - 1; i >= 0; i--) {
        const item = visible[i];
        const eSize = i === 0 ? Math.min(104, h * 0.4) : Math.min(82, h * 0.31);
        const ex = i === 0 ? frontX : Math.max(frontX + i * spacing * 0.86, w * 0.58 + i * spacing * 0.85);
        const eBob = Math.abs(Math.sin(now * 0.009 + i * 1.4)) * 7;

        // 逼近危急赤圈
        if (i === 0 && adv > 0.72) {
          ctx.save();
          ctx.strokeStyle = `rgba(200, 62, 43, ${0.4 + Math.sin(now * 0.02) * 0.35})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(ex, groundY + 4, eSize * 0.46, 13, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = 'rgba(28, 25, 23, 0.32)';
        ctx.beginPath();
        ctx.ellipse(ex, groundY + 4, eSize * 0.32, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        drawImageSafe(assets[item.sprite], ex - eSize * 0.5, groundY - eBob - eSize + 8, eSize, eSize, i === 0 ? 1 : 0.86);

        if (i === 0 && state.currentItem && state.currentItem.kind === 'word') {
          ctx.save();
          ctx.font = '800 14px "PingFang SC", sans-serif';
          const isHidden = state.currentItem.isBlindListen && !state.revealWord;
          const label = isHidden ? '🔊 ???' : (item.isRetry ? `重战 · ${item.data.en}` : item.data.en);
          const tw = ctx.measureText(label).width + 18;
          ctx.fillStyle = isHidden ? '#3B5B92' : (item.isRetry ? '#B47218' : 'rgba(28, 25, 23, 0.86)');
          ctx.beginPath();
          ctx.roundRect(ex - tw / 2, groundY - eBob - eSize - 22, tw, 24, 999);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, ex, groundY - eBob - eSize - 10);
          ctx.restore();
        }
      }
    }

    // 8. 击飞退场妖怪
    state.flyingEnemies.forEach(fe => {
      ctx.save();
      ctx.translate(fe.x, fe.y - 40);
      ctx.rotate(fe.rot);
      ctx.globalAlpha = Math.max(0, fe.life);
      drawImageSafe(assets[fe.sprite], -42, -42, 84, 84);
      ctx.restore();
    });

    // 9. 三系名将弹道
    state.projectiles.forEach(pr => {
      if (pr.t < 0) return;
      const p = Math.min(1, pr.t / pr.dur);
      const px = pr.sx + (pr.tx - pr.sx) * p;
      const py = pr.sy + (pr.ty - pr.sy) * p - Math.sin(p * Math.PI) * (pr.style === 'musket' ? 4 : 22);
      ctx.save();
      if (pr.style === 'shuriken') {
        ctx.translate(px, py);
        ctx.rotate(p * 16);
        ctx.fillStyle = pr.combo >= 3 ? '#EA580C' : '#292524';
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(5, 0);
          ctx.lineTo(0, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (pr.style === 'musket') {
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - 36, py);
        ctx.lineTo(px + 6, py);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px + 6, py, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const grad = ctx.createLinearGradient(pr.sx, pr.sy, px, py);
        grad.addColorStop(0, 'rgba(200, 62, 43, 0)');
        grad.addColorStop(1, pr.combo >= 3 ? '#F59E0B' : '#C83E2B');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 10 + Math.min(pr.combo, 4) * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pr.sx, pr.sy);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.translate(px, py);
        ctx.strokeStyle = pr.combo >= 3 ? '#F59E0B' : '#C83E2B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 15, -0.9, 0.9);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 10. 刀光斩痕与爆裂粒子
    state.slashMarks.forEach(sm => {
      const p = 1 - sm.life / sm.maxLife;
      ctx.save();
      ctx.translate(sm.x, sm.y);
      ctx.rotate(sm.angle);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 10 * (1 - p * 0.6);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-64, 0);
      ctx.lineTo(64, 0);
      ctx.stroke();
      ctx.strokeStyle = sm.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-72, -3);
      ctx.lineTo(72, 3);
      ctx.stroke();
      ctx.restore();
    });

    state.particles.forEach(pt => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 11. 招式大字
    state.callouts.forEach(co => {
      const a = Math.min(1, co.life / (co.maxLife * 0.45));
      ctx.save();
      ctx.translate(co.x, co.y);
      ctx.globalAlpha = a;
      ctx.font = `900 ${co.size}px "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(co.text, 0, 0);
      ctx.fillStyle = co.color;
      ctx.fillText(co.text, 0, 0);
      ctx.restore();
    });

    ctx.restore();
  }

  function loop(ts) {
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (state.hitStop > 0) {
      state.hitStop -= rawDt;
    } else if (state.screen === 'battle') {
      const speed = (state.phase === 'running' || state.phase === 'boss') ? 165 : 80;
      state.scrollX += speed * rawDt;
      state.heroDash = Math.max(0, state.heroDash - rawDt * 3.8);
      state.heroHurt = Math.max(0, state.heroHurt - rawDt * 2.4);
      state.bossLunge = Math.max(0, state.bossLunge - rawDt * 2.5);
      state.bossHurt = Math.max(0, state.bossHurt - rawDt * 2.5);
      state.bossFlash = Math.max(0, state.bossFlash - rawDt * 6.5);
      state.shake = Math.max(0, state.shake - rawDt * 28);

      state.afterimages.forEach(ai => { ai.life -= rawDt; });
      state.afterimages = state.afterimages.filter(ai => ai.life > 0);
      state.slashMarks.forEach(sm => { sm.life -= rawDt; });
      state.slashMarks = state.slashMarks.filter(sm => sm.life > 0);

      state.projectiles.forEach(p => { p.t += rawDt; });
      state.projectiles = state.projectiles.filter(p => p.t < p.dur);

      state.particles.forEach(p => {
        p.x += p.vx * rawDt;
        p.y += p.vy * rawDt;
        p.vy += 450 * rawDt;
        p.life -= rawDt;
      });
      state.particles = state.particles.filter(p => p.life > 0);

      state.callouts.forEach(c => {
        c.y -= 26 * rawDt;
        c.life -= rawDt;
      });
      state.callouts = state.callouts.filter(c => c.life > 0);

      state.flyingEnemies.forEach(fe => {
        fe.x += fe.vx * rawDt;
        fe.y += fe.vy * rawDt;
        fe.vy += 880 * rawDt;
        fe.rot += fe.vr * rawDt;
        fe.life -= rawDt * 1.15;
      });
      state.flyingEnemies = state.flyingEnemies.filter(fe => fe.life > 0);

      if ((state.phase === 'running' || state.phase === 'boss') && !state.locked) {
        state.elapsed += rawDt;
        if (Number.isFinite(state.questionDuration)) {
          state.timer = Math.max(0, state.timer - rawDt);
          const pct = (state.timer / state.questionDuration) * 100;
          const bar = document.getElementById('prompt-timer-fill');
          if (bar) {
            bar.style.width = `${pct}%`;
            bar.classList.toggle('is-warn', pct < 50 && pct >= 25);
            bar.classList.toggle('is-danger', pct < 25);
          }
          if (state.timer <= 0) {
            state.locked = true;
            handleWrong(-1);
          }
        }
      }
    }

    renderCanvas(rawDt, ts);
    requestAnimationFrame(loop);
  }

  function bindEvents() {
    document.querySelectorAll('#options-grid .option-btn').forEach(btn => {
      btn.addEventListener('click', () => selectOption(Number(btn.dataset.idx)));
    });
    document.querySelectorAll('.parent-tab').forEach(btn => {
      btn.addEventListener('click', () => switchParentTab(btn.dataset.tab));
    });
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', e => {
      if (state.phase === 'running' || state.phase === 'boss') {
        if (['1', '2', '3', '4'].includes(e.key)) {
          selectOption(Number(e.key) - 1);
        }
      } else if (state.phase === 'warmup' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextWarmup();
      } else if (e.key === 'Escape') {
        ['modal-generals', 'modal-parent', 'modal-warmup'].forEach(closeModal);
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') window.rushStore.save();
    });
    window.addEventListener('pagehide', () => window.rushStore.save());
  }

  function boot() {
    canvas = document.getElementById('rush-canvas');
    ctx = canvas ? canvas.getContext('2d') : null;
    initTheme();
    bindEvents();
    renderHome();
    if (typeof window.dismissPreloader === 'function') window.dismissPreloader();
    requestAnimationFrame(loop);
  }

  window.rushApp = {
    renderHome,
    selectHomeBook(bookId) {
      window.rushStore.setActiveBookId(bookId);
      state.parentUnitFilter = 'all';
      renderHome();
      const book = window.curriculumStore.getBook(window.rushStore.getActiveBookId());
      showToast(`已切换：${book.title}`);
    },
    selectHomeUnit(unitIndex) {
      window.rushStore.setActiveUnit(unitIndex);
      renderHome();
      const up = window.rushStore.getUnitProgress(unitIndex);
      showToast(`已切换：${up.name}`);
    },
    toggleTheme,
    testAudio() {
      speakText('Hello! Nice to meet you!');
      showToast('已播报试音，如无声请关闭静音键');
    },
    startLearn,
    startReview,
    openWarmup,
    speakWarmup,
    speakWarmupExtra,
    nextWarmup,
    beginCombatWave,
    retreatToHome,
    cycleSpeed,
    handlePromptClick,
    openGeneralsModal,
    openParentModal,
    closeModal,
    applyParentCursor,
    toggleDailyLimit,
    toggleDailyOverride,
    exportSaveVault,
    importSaveVault,
    nextStageFromSummary() {
      closeModal('modal-summary');
      startLearn(false);
    }
  };

  window.__v44App = {
    startLearnInstant: () => startLearn(true),
    startLearnWarmup: () => startLearn(false),
    startReview,
    openGenerals: openGeneralsModal,
    openParent: openParentModal,
    answerCorrect() {
      const idx = state.options.findIndex(o => o && o.isCorrect);
      if (idx >= 0) selectOption(idx);
    },
    answerWrong() {
      const idx = state.options.findIndex(o => o && !o.isCorrect);
      if (idx >= 0) selectOption(idx);
    },
    jumpToBoss() {
      if (state.phase !== 'running' && state.phase !== 'boss') startLearn(true);
      state.queue = [];
      state.clearedCount = state.waveWords.length;
      enterBossPhase();
    },
    openSummary: () => finishStage(true),
    setUnitTheme(idx) {
      state.unitThemeIndex = idx;
    },
    startReviewDirect() {
      if (window.rushStore.getDueReviewWords(6).length === 0) {
        window.rushStore.setBookCursor(window.rushStore.getActiveBookId(), 6);
      }
      startReview();
    },
    setTimerRatio(r) {
      if (Number.isFinite(state.questionDuration)) {
        state.timer = state.questionDuration * Math.max(0, Math.min(1, r));
      }
    },
    loadBlindQuestion() {
      const idx = state.queue.findIndex(q => q.isBlindListen);
      if (idx > 0) {
        const [item] = state.queue.splice(idx, 1);
        state.queue.unshift(item);
      } else if (idx === -1 && state.queue.length > 0) {
        state.queue[0].isBlindListen = true;
      }
      loadNextQuestion();
    },
    getState: () => state
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
