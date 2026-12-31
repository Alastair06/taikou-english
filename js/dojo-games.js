/**
 * 太阁英语立志传 v51 · 太阁道场修业三大全新小游戏 (Dojo Games)
 * 1. 铁炮打靶 (gun)    - 听音射击移动木靶（8 靶一局，听音辨形）
 * 2. 墨俣筑城 (castle) - 按顺序点字母砖砌城墙（5 词一局，3~8 字母全拼）
 * 3. 忍术翻牌 (ninja)  - 4x3 和风记忆配对（6 组词义配对，翻开英文自动朗读）
 */

(function() {
  const GUN_TOTAL = 8;
  const CASTLE_TOTAL = 5;
  const NINJA_PAIRS = 6;

  const state = {
    activeGame: null, // 'gun' | 'castle' | 'ninja' | null
    rafId: null,
    lastTs: 0,
    timerHandle: null,
    locked: false,

    // 铁炮打靶
    gunTargets: [],
    gunQueue: [],
    gunIndex: 0,
    gunHits: 0,
    gunMisses: 0,
    gunRevealCn: false,
    gunCurrentWord: null,
    gunParticles: [],
    gunCallouts: [],
    gunFlash: 0,
    gunW: 800,
    gunH: 280,

    // 墨俣筑城
    castleQueue: [],
    castleIndex: 0,
    castleHintsUsed: 0,
    castleMistakes: 0,
    castleBricks: [],
    castlePlaced: [],
    castleCurrentWord: null,

    // 忍术翻牌
    ninjaCards: [],
    ninjaFlipped: [],
    ninjaMatchedCount: 0,
    ninjaFlips: 0
  };

  let gunCanvas = null;
  let gunCtx = null;
  let bgImg = new Image();
  bgImg.src = 'assets/environment/scenic_adventure_bg.jpg';

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function clearPendingTimer() {
    if (state.timerHandle) {
      clearTimeout(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function stopGunLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function speak(txt) {
    if (!txt) return;
    if (window.rushApp && typeof window.rushApp.speakText === 'function') {
      window.rushApp.speakText(txt);
    }
  }

  function sfx(kind) {
    if (window.rushApp && typeof window.rushApp.playSfx === 'function') {
      window.rushApp.playSfx(kind);
    }
  }

  function tone(type, f1, f2, dur, vol) {
    if (window.rushApp && typeof window.rushApp.playTone === 'function') {
      window.rushApp.playTone(type, f1, f2, dur, vol);
    }
  }

  function toast(msg) {
    if (window.rushApp && typeof window.rushApp.showToast === 'function') {
      window.rushApp.showToast(msg);
    }
  }

  function showDojoScreen(gameId) {
    clearPendingTimer();
    stopGunLoop();
    window.dojoExtra?.cleanup?.();
    state.activeGame = gameId;
    state.locked = false;

    window.rushApp?.closeModal?.('modal-dojo');
    window.rushApp?.closeModal?.('modal-summary');
    document.getElementById('screen-home')?.classList.add('hidden');
    document.getElementById('screen-battle')?.classList.add('hidden');
    document.getElementById('screen-dojo')?.classList.remove('hidden');

    ['gun', 'castle', 'ninja', 'speech', 'bamboo', 'tea'].forEach(k => {
      document.getElementById(`dojo-panel-${k}`)?.classList.toggle('hidden', k !== gameId);
    });
  }

  function exitDojo(toHome = true) {
    clearPendingTimer();
    stopGunLoop();
    window.dojoExtra?.cleanup?.();
    state.activeGame = null;
    if (toHome) {
      window.rushStore?.setStoryWordContext?.([], false);
    }
    document.getElementById('screen-dojo')?.classList.add('hidden');
    if (toHome) {
      const retCity = window.taikouTown?.getReturnCityId?.();
      if (retCity && window.taikouTown?.enterCity) {
        window.taikouTown.clearReturnCity();
        window.taikouTown.enterCity(retCity);
      } else {
        window.rushApp?.renderHome?.();
      }
    }
  }

  function getUnitWords() {
    const store = window.rushStore;
    const storyPool = typeof store.getStoryWordPool === 'function' ? store.getStoryWordPool() : null;
    if (storyPool && storyPool.length > 0) return storyPool.slice();
    const unitPool = store.getActiveUnitWordPool();
    if (unitPool && unitPool.length > 0) return unitPool.slice();
    return window.curriculumStore.getFlatWords(store.getActiveBookId());
  }

  function getUniqueWords(pool, count) {
    const unique = [];
    const seen = new Set();
    shuffle(pool).forEach(w => {
      const k = String(w.en || '').toLowerCase();
      if (k && !seen.has(k)) {
        seen.add(k);
        unique.push(w);
      }
    });
    if (unique.length < count) {
      const fullBook = window.curriculumStore.getFlatWords(window.rushStore.getActiveBookId());
      shuffle(fullBook).forEach(w => {
        const k = String(w.en || '').toLowerCase();
        if (unique.length < count && k && !seen.has(k)) {
          seen.add(k);
          unique.push(w);
        }
      });
    }
    const out = [];
    let idx = 0;
    while (out.length < count && unique.length > 0) {
      out.push(unique[idx % unique.length]);
      idx++;
    }
    return out;
  }

  function setHud(title, s1, s2, showReplay = true) {
    const t = document.getElementById('dojo-title');
    const p1 = document.getElementById('dojo-stat-1');
    const p2 = document.getElementById('dojo-stat-2');
    const r = document.getElementById('dojo-btn-replay');
    if (t) t.textContent = title;
    if (p1) p1.textContent = s1;
    if (p2) p2.textContent = s2;
    if (r) r.classList.toggle('hidden', !showReplay);
  }

  function replayPrompt() {
    if (state.activeGame === 'gun' && state.gunCurrentWord) {
      speak(state.gunCurrentWord.en);
    } else if (state.activeGame === 'castle' && state.castleCurrentWord) {
      speak(state.castleCurrentWord.en);
    } else {
      window.dojoExtra?.replayCurrent?.();
    }
  }

  // =========================================================================
  // 1. 铁炮打靶 (gun) · 8 靶一局，听音射击移动木靶
  // =========================================================================
  function resizeGunCanvas() {
    if (!gunCanvas || !gunCanvas.parentElement) return;
    const rect = gunCanvas.parentElement.getBoundingClientRect();
    state.gunW = Math.max(300, rect.width || window.innerWidth - 24);
    state.gunH = Math.max(210, rect.height || 300);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    gunCanvas.width = Math.round(state.gunW * dpr);
    gunCanvas.height = Math.round(state.gunH * dpr);
    if (gunCtx) gunCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function startGun() {
    sfx('drum');
    showDojoScreen('gun');
    gunCanvas = document.getElementById('dojo-gun-canvas');
    gunCtx = gunCanvas ? gunCanvas.getContext('2d') : null;
    resizeGunCanvas();

    const pool = getUnitWords();
    state.gunQueue = getUniqueWords(pool, GUN_TOTAL);
    state.gunIndex = 0;
    state.gunHits = 0;
    state.gunMisses = 0;
    state.gunParticles = [];
    state.gunCallouts = [];
    state.gunFlash = 0;
    loadGunRound();
    state.lastTs = performance.now();
    state.rafId = requestAnimationFrame(gunLoop);
  }

  function loadGunRound() {
    if (state.gunIndex >= state.gunQueue.length) {
      finishGun();
      return;
    }
    state.locked = false;
    state.gunRevealCn = false;
    const targetWord = state.gunQueue[state.gunIndex];
    state.gunCurrentWord = targetWord;

    const pool = getUnitWords().filter(w => w.en.toLowerCase() !== targetWord.en.toLowerCase());
    const distractors = getUniqueWords(pool, 3);
    const choices = shuffle([
      { word: targetWord, isCorrect: true },
      ...distractors.slice(0, 3).map(d => ({ word: d, isCorrect: false }))
    ]);

    const lanes = choices.length === 4 ? [0.22, 0.44, 0.66, 0.86] : [0.26, 0.54, 0.80];
    const targetW = Math.min(182, Math.max(122, state.gunW * 0.25));
    const targetH = Math.min(54, Math.max(44, state.gunH * 0.17));

    state.gunTargets = choices.map((c, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      const spd = 34 + (idx % 3) * 9;
      const minX = targetW / 2 + 16;
      const maxX = Math.max(minX + 10, state.gunW - targetW / 2 - 16);
      const startX = minX + ((idx + 0.5) / choices.length) * (maxX - minX);
      return {
        x: startX,
        y: state.gunH * lanes[idx],
        w: targetW,
        h: targetH,
        vx: dir * spd,
        word: c.word,
        isCorrect: c.isCorrect,
        shake: 0,
        wrongFlash: 0,
        hitDone: false
      };
    });

    const hintBtn = document.getElementById('gun-hint-btn');
    if (hintBtn) hintBtn.textContent = '点看中文提示';
    setHud('铁炮打靶', `第 ${state.gunIndex + 1}/${GUN_TOTAL} 靶`, `命中 ${state.gunHits}`, true);
    speak(targetWord.en);
  }

  function toggleGunHint() {
    if (!state.gunCurrentWord) return;
    state.gunRevealCn = !state.gunRevealCn;
    const hintBtn = document.getElementById('gun-hint-btn');
    if (hintBtn) {
      hintBtn.textContent = state.gunRevealCn
        ? `${state.gunCurrentWord.emoji} ${state.gunCurrentWord.cn}`
        : '点看中文提示';
    }
    speak(state.gunCurrentWord.en);
  }

  function spawnGunSmoke(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      state.gunParticles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 30,
        r: 4 + Math.random() * 9,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function fireGunAt(target) {
    if (state.locked || !target || target.hitDone) return;
    if (target.isCorrect) {
      state.locked = true;
      target.hitDone = true;
      state.gunHits++;
      state.gunFlash = 1.0;
      sfx('musket');
      window.rushStore.recordWordResult(target.word.en, true);
      spawnGunSmoke(target.x, target.y, 'rgba(255,250,240,0.9)', 14);
      spawnGunSmoke(target.x, target.y, '#C83E2B', 8);
      spawnGunSmoke(target.x, target.y, '#D97706', 6);
      state.gunCallouts.push({
        text: '命中！',
        x: target.x,
        y: target.y - 26,
        color: '#C83E2B',
        life: 0.8,
        maxLife: 0.8
      });
      setHud('铁炮打靶', `第 ${state.gunIndex + 1}/${GUN_TOTAL} 靶`, `命中 ${state.gunHits}`, true);
      clearPendingTimer();
      state.timerHandle = setTimeout(() => {
        state.gunIndex++;
        loadGunRound();
      }, 540);
    } else {
      state.gunMisses++;
      target.shake = 0.45;
      target.wrongFlash = 0.5;
      sfx('hit');
      window.rushStore.recordWordResult(state.gunCurrentWord.en, false);
      state.gunCallouts.push({
        text: '偏靶',
        x: target.x,
        y: target.y - 24,
        color: '#7F1D1D',
        life: 0.65,
        maxLife: 0.65
      });
    }
  }

  function handleGunCanvasClick(ev) {
    if (state.activeGame !== 'gun' || !gunCanvas) return;
    const rect = gunCanvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const pad = 10;
    const hit = state.gunTargets.find(t =>
      !t.hitDone &&
      x >= t.x - t.w / 2 - pad &&
      x <= t.x + t.w / 2 + pad &&
      y >= t.y - t.h / 2 - pad &&
      y <= t.y + t.h / 2 + pad
    );
    if (hit) fireGunAt(hit);
  }

  function renderGunCanvas(dt) {
    if (!gunCtx || state.activeGame !== 'gun') return;
    const ctx = gunCtx;
    const w = state.gunW;
    const h = state.gunH;

    ctx.clearRect(0, 0, w, h);
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.drawImage(bgImg, 0, 0, w, h);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(246, 244, 239, 0.36)';
    ctx.fillRect(0, 0, w, h);

    // 靶道横木
    const lanes = state.gunTargets.map(t => t.y);
    lanes.forEach(ly => {
      ctx.fillStyle = 'rgba(92, 64, 42, 0.35)';
      ctx.fillRect(0, ly + 18, w, 6);
    });

    // 移动木靶
    state.gunTargets.forEach(t => {
      if (t.hitDone) return;
      t.x += t.vx * dt;
      const minX = t.w / 2 + 12;
      const maxX = Math.max(minX + 6, w - t.w / 2 - 12);
      if (t.x <= minX) { t.x = minX; t.vx = Math.abs(t.vx); }
      if (t.x >= maxX) { t.x = maxX; t.vx = -Math.abs(t.vx); }
      t.shake = Math.max(0, t.shake - dt);
      t.wrongFlash = Math.max(0, t.wrongFlash - dt);

      const sx = t.shake > 0 ? Math.sin(performance.now() * 0.08) * 6 : 0;
      const cx = t.x + sx;
      const cy = t.y;

      ctx.save();
      // 靶座阴影
      ctx.fillStyle = 'rgba(28, 25, 23, 0.22)';
      ctx.beginPath();
      ctx.roundRect(cx - t.w / 2 + 3, cy - t.h / 2 + 5, t.w, t.h, 14);
      ctx.fill();

      // 桧木靶牌
      ctx.fillStyle = t.wrongFlash > 0 ? '#FEE2E2' : '#FAF3E3';
      ctx.strokeStyle = t.wrongFlash > 0 ? '#C83E2B' : '#78350F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx - t.w / 2, cy - t.h / 2, t.w, t.h, 14);
      ctx.fill();
      ctx.stroke();

      // 左侧朱红准星靶心
      ctx.strokeStyle = '#C83E2B';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx - t.w / 2 + 19, cy, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#C83E2B';
      ctx.beginPath();
      ctx.arc(cx - t.w / 2 + 19, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // 靶面英文词
      ctx.fillStyle = '#1C1917';
      ctx.font = '800 16px "Fredoka", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.word.en, cx + 10, cy + 1);
      ctx.restore();
    });

    // 硝烟与木屑粒子
    state.gunParticles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    state.gunParticles = state.gunParticles.filter(p => p.life > 0);

    // 浮字反馈
    state.gunCallouts.forEach(c => {
      c.y -= 28 * dt;
      c.life -= dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life / c.maxLife);
      ctx.font = '900 22px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(c.text, c.x, c.y);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
    });
    state.gunCallouts = state.gunCallouts.filter(c => c.life > 0);

    if (state.gunFlash > 0) {
      ctx.fillStyle = `rgba(255, 250, 235, ${state.gunFlash * 0.25})`;
      ctx.fillRect(0, 0, w, h);
      state.gunFlash = Math.max(0, state.gunFlash - dt * 5);
    }
  }

  function gunLoop(ts) {
    if (state.activeGame !== 'gun') return;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    renderGunCanvas(dt);
    state.rafId = requestAnimationFrame(gunLoop);
  }

  function finishGun() {
    stopGunLoop();
    const score = Math.max(60, state.gunHits * 95 - state.gunMisses * 15);
    const grade = state.gunMisses === 0 ? '甲' : (state.gunMisses <= 2 ? '乙' : '丙');
    const res = window.rushStore.completeDojo({
      skillId: 'gun',
      score,
      metricVal: state.gunHits,
      lowerIsBetter: false,
      isStoryBeat: !!window.rushStore.isStoryDojoActive?.()
    });
    window.rushApp?.showDojoSummary?.({
      skillId: 'gun',
      skillLabel: '铁炮术',
      title: `铁炮打靶完成 · 评级「${grade}」`,
      sub: `命中 ${state.gunHits} 靶 · 偏靶 ${state.gunMisses} 次`,
      metricLabel: '命中靶数',
      metricVal: `${state.gunHits}/${GUN_TOTAL}`,
      reward: res
    });
  }

  // =========================================================================
  // 2. 墨俣筑城 (castle) · 5 词全拼砌城墙
  // =========================================================================
  function startCastle() {
    sfx('drum');
    showDojoScreen('castle');
    const unitPool = getUnitWords().filter(w => /^[a-zA-Z]{3,8}$/.test(String(w.en || '').trim()));
    const bookPool = window.curriculumStore.getFlatWords(window.rushStore.getActiveBookId())
      .filter(w => /^[a-zA-Z]{3,8}$/.test(String(w.en || '').trim()));
    const source = unitPool.length >= CASTLE_TOTAL ? unitPool : unitPool.concat(bookPool);

    state.castleQueue = getUniqueWords(source, CASTLE_TOTAL);
    state.castleIndex = 0;
    state.castleHintsUsed = 0;
    state.castleMistakes = 0;
    loadCastleWord();
  }

  function renderCastleTower() {
    const bar = document.getElementById('castle-tower-bar');
    if (!bar) return;
    bar.innerHTML = Array.from({ length: CASTLE_TOTAL }, (_, i) => {
      const done = i < state.castleIndex;
      const cur = i === state.castleIndex;
      return `<div class="castle-layer${done ? ' is-done' : (cur ? ' is-cur' : '')}">${done ? '🏯' : `层 ${i + 1}`}</div>`;
    }).join('');
  }

  function loadCastleWord() {
    if (state.castleIndex >= state.castleQueue.length) {
      finishCastle();
      return;
    }
    state.locked = false;
    const word = state.castleQueue[state.castleIndex];
    state.castleCurrentWord = word;
    const chars = String(word.en).trim().toLowerCase().split('');
    state.castlePlaced = chars.map(() => '');
    state.castleBricks = shuffle(chars.map((ch, idx) => ({ id: `${idx}-${ch}`, ch, used: false })));

    setHud('墨俣筑城', `第 ${state.castleIndex + 1}/${CASTLE_TOTAL} 城`, `失误 ${state.castleMistakes}`, true);
    renderCastleTower();
    const emojiEl = document.getElementById('castle-word-emoji');
    const cnEl = document.getElementById('castle-word-cn');
    if (emojiEl) emojiEl.textContent = word.emoji || '🏯';
    if (cnEl) cnEl.textContent = `${word.cn}（${chars.length} 个字母）`;
    renderCastleBoard();
    speak(word.en);
  }

  function renderCastleBoard() {
    const slotsEl = document.getElementById('castle-wall-slots');
    const trayEl = document.getElementById('castle-letter-tray');
    if (slotsEl) {
      slotsEl.innerHTML = state.castlePlaced.map(ch =>
        `<span class="castle-slot${ch ? ' is-filled' : ''}">${ch || '_'}</span>`
      ).join('');
    }
    if (trayEl) {
      trayEl.innerHTML = '';
      state.castleBricks.forEach((b, idx) => {
        const btn = document.createElement('button');
        btn.className = 'castle-brick' + (b.used ? ' is-used' : '');
        btn.textContent = b.ch;
        btn.disabled = b.used || state.locked;
        btn.onclick = () => pickCastleBrick(idx, btn);
        trayEl.appendChild(btn);
      });
    }
  }

  function pickCastleBrick(idx, btnEl) {
    if (state.locked || !state.castleCurrentWord) return;
    const brick = state.castleBricks[idx];
    if (!brick || brick.used) return;
    const targetChars = String(state.castleCurrentWord.en).trim().toLowerCase().split('');
    const nextPos = state.castlePlaced.findIndex(x => !x);
    if (nextPos === -1) return;

    if (brick.ch === targetChars[nextPos]) {
      brick.used = true;
      state.castlePlaced[nextPos] = brick.ch;
      tone('triangle', 460 + nextPos * 75, 620 + nextPos * 75, 0.08, 0.08);
      renderCastleBoard();
      if (nextPos === targetChars.length - 1) {
        onCastleWordSolved();
      }
    } else {
      state.castleMistakes++;
      sfx('hit');
      if (btnEl) {
        btnEl.classList.add('is-wrong');
        setTimeout(() => btnEl.classList.remove('is-wrong'), 340);
      }
      setHud('墨俣筑城', `第 ${state.castleIndex + 1}/${CASTLE_TOTAL} 城`, `失误 ${state.castleMistakes}`, true);
    }
  }

  function useCastleHint() {
    if (state.locked || !state.castleCurrentWord) return;
    const targetChars = String(state.castleCurrentWord.en).trim().toLowerCase().split('');
    const nextPos = state.castlePlaced.findIndex(x => !x);
    if (nextPos === -1) return;
    const matchIdx = state.castleBricks.findIndex(b => !b.used && b.ch === targetChars[nextPos]);
    if (matchIdx === -1) return;
    state.castleHintsUsed++;
    state.castleBricks[matchIdx].used = true;
    state.castlePlaced[nextPos] = targetChars[nextPos];
    tone('sine', 700, 920, 0.09, 0.08);
    renderCastleBoard();
    if (nextPos === targetChars.length - 1) {
      onCastleWordSolved();
    }
  }

  function onCastleWordSolved() {
    state.locked = true;
    sfx('shield');
    window.rushStore.recordWordResult(state.castleCurrentWord.en, true);
    speak(state.castleCurrentWord.en);
    toast(`筑成：${state.castleCurrentWord.en}`);
    clearPendingTimer();
    state.timerHandle = setTimeout(() => {
      state.castleIndex++;
      loadCastleWord();
    }, 680);
  }

  function finishCastle() {
    const score = Math.max(80, CASTLE_TOTAL * 110 - state.castleMistakes * 20 - state.castleHintsUsed * 10);
    const grade = state.castleMistakes === 0 ? '甲' : (state.castleMistakes <= 2 ? '乙' : '丙');
    const res = window.rushStore.completeDojo({
      skillId: 'castle',
      score,
      metricVal: CASTLE_TOTAL,
      lowerIsBetter: false,
      isStoryBeat: !!window.rushStore.isStoryDojoActive?.()
    });
    window.rushApp?.showDojoSummary?.({
      skillId: 'castle',
      skillLabel: '筑城术',
      title: `墨俣一夜城落成 · 评级「${grade}」`,
      sub: `砌成 ${CASTLE_TOTAL} 词 · 失误 ${state.castleMistakes} 次 · 提示 ${state.castleHintsUsed} 次`,
      metricLabel: '筑城层数',
      metricVal: `${CASTLE_TOTAL}/${CASTLE_TOTAL}`,
      reward: res
    });
  }

  // =========================================================================
  // 3. 忍术翻牌 (ninja) · 4x3 共 6 组配对
  // =========================================================================
  function startNinja() {
    sfx('drum');
    showDojoScreen('ninja');
    const words = getUniqueWords(getUnitWords(), NINJA_PAIRS);
    const cards = [];
    words.forEach((w, idx) => {
      const pairKey = `${idx}:${w.en.toLowerCase()}`;
      cards.push({ id: `en-${idx}`, pairKey, kind: 'en', text: w.en, speak: w.en, flipped: false, matched: false, wrong: false });
      cards.push({ id: `cn-${idx}`, pairKey, kind: 'cn', emoji: w.emoji, text: w.cn, speak: w.en, flipped: false, matched: false, wrong: false });
    });
    state.ninjaCards = shuffle(cards);
    state.ninjaFlipped = [];
    state.ninjaMatchedCount = 0;
    state.ninjaFlips = 0;
    setHud('忍术翻牌', `配对 0/${NINJA_PAIRS}`, '步数 0', false);
    renderNinjaGrid();
  }

  function renderNinjaGrid() {
    const grid = document.getElementById('ninja-card-grid');
    if (!grid) return;
    grid.innerHTML = '';
    state.ninjaCards.forEach((c, idx) => {
      const btn = document.createElement('button');
      const cls = ['ninja-card'];
      if (c.flipped || c.matched) cls.push('is-flipped');
      if (c.matched) cls.push('is-matched');
      if (c.wrong) cls.push('is-wrong');
      if (c.kind === 'en' && (c.flipped || c.matched)) cls.push('is-en');
      btn.className = cls.join(' ');
      btn.disabled = c.matched;
      if (c.flipped || c.matched) {
        btn.innerHTML = c.kind === 'en'
          ? `<span class="ninja-face-en">${c.text}</span>`
          : `<span class="ninja-face-emoji">${c.emoji || '📖'}</span><span class="ninja-face-cn">${c.text}</span>`;
      } else {
        btn.innerHTML = `<span class="ninja-back">忍</span>`;
      }
      btn.onclick = () => flipNinjaCard(idx);
      grid.appendChild(btn);
    });
  }

  function flipNinjaCard(idx) {
    if (state.locked) return;
    const card = state.ninjaCards[idx];
    if (!card || card.flipped || card.matched) return;

    card.flipped = true;
    tone('triangle', 620, 740, 0.06, 0.06);
    if (card.kind === 'en') speak(card.speak);
    state.ninjaFlipped.push(idx);
    renderNinjaGrid();

    if (state.ninjaFlipped.length < 2) return;

    state.ninjaFlips++;
    const [i1, i2] = state.ninjaFlipped;
    const c1 = state.ninjaCards[i1];
    const c2 = state.ninjaCards[i2];

    if (c1.pairKey === c2.pairKey) {
      c1.matched = true;
      c2.matched = true;
      state.ninjaFlipped = [];
      state.ninjaMatchedCount++;
      sfx('shuriken');
      window.rushStore.recordWordResult(c1.speak, true);
      setHud('忍术翻牌', `配对 ${state.ninjaMatchedCount}/${NINJA_PAIRS}`, `步数 ${state.ninjaFlips}`, false);
      renderNinjaGrid();
      if (state.ninjaMatchedCount >= NINJA_PAIRS) {
        clearPendingTimer();
        state.timerHandle = setTimeout(finishNinja, 480);
      }
    } else {
      state.locked = true;
      c1.wrong = true;
      c2.wrong = true;
      sfx('hit');
      setHud('忍术翻牌', `配对 ${state.ninjaMatchedCount}/${NINJA_PAIRS}`, `步数 ${state.ninjaFlips}`, false);
      renderNinjaGrid();
      clearPendingTimer();
      state.timerHandle = setTimeout(() => {
        c1.flipped = false; c1.wrong = false;
        c2.flipped = false; c2.wrong = false;
        state.ninjaFlipped = [];
        state.locked = false;
        renderNinjaGrid();
      }, 650);
    }
  }

  function finishNinja() {
    const score = Math.max(80, 620 - Math.max(0, state.ninjaFlips - NINJA_PAIRS) * 35);
    const grade = state.ninjaFlips <= 9 ? '甲' : (state.ninjaFlips <= 13 ? '乙' : '丙');
    const res = window.rushStore.completeDojo({
      skillId: 'ninja',
      score,
      metricVal: state.ninjaFlips,
      lowerIsBetter: true,
      isStoryBeat: !!window.rushStore.isStoryDojoActive?.()
    });
    window.rushApp?.showDojoSummary?.({
      skillId: 'ninja',
      skillLabel: '忍术',
      title: `忍术翻牌过关 · 评级「${grade}」`,
      sub: `共配对 ${NINJA_PAIRS} 组 · 用时 ${state.ninjaFlips} 步`,
      metricLabel: '翻牌步数',
      metricVal: `${state.ninjaFlips} 步`,
      reward: res
    });
  }

  window.addEventListener('resize', () => {
    if (state.activeGame === 'gun') resizeGunCanvas();
  });

  window.dojoApp = {
    startGun,
    startCastle,
    startNinja,
    exitDojo,
    replayPrompt,
    toggleGunHint,
    useCastleHint,
    handleGunCanvasClick,
    _shared: {
      showDojoScreen,
      exitDojo,
      setHud,
      getUnitWords,
      getUniqueWords,
      speak,
      sfx,
      tone,
      toast,
      shuffle
    },
    replaySkill(skillId) {
      if (skillId === 'gun') startGun();
      else if (skillId === 'castle') startCastle();
      else if (skillId === 'ninja') startNinja();
      else if (skillId === 'speech') window.dojoExtra?.startSpeech?.();
      else if (skillId === 'bamboo') window.dojoExtra?.startBamboo?.();
      else if (skillId === 'tea') window.dojoExtra?.startTea?.();
      else if (skillId === 'sword') window.rushApp?.startBlitz?.();
    }
  };

  window.__v51Dojo = {
    getState: () => state,
    hitCorrectGunTarget() {
      const t = state.gunTargets.find(x => x.isCorrect && !x.hitDone);
      if (t) fireGunAt(t);
    },
    solveCurrentCastleWord() {
      if (!state.castleCurrentWord) return;
      const targetChars = String(state.castleCurrentWord.en).trim().toLowerCase().split('');
      for (let i = state.castlePlaced.filter(Boolean).length; i < targetChars.length; i++) {
        const idx = state.castleBricks.findIndex(b => !b.used && b.ch === targetChars[i]);
        if (idx >= 0) pickCastleBrick(idx, null);
      }
    },
    matchOneNinjaPair() {
      const unmatched = state.ninjaCards.findIndex(c => !c.matched);
      if (unmatched === -1) return false;
      const key = state.ninjaCards[unmatched].pairKey;
      const mate = state.ninjaCards.findIndex((c, i) => i !== unmatched && c.pairKey === key);
      if (mate === -1) return false;
      flipNinjaCard(unmatched);
      flipNinjaCard(mate);
      return true;
    }
  };
})();
