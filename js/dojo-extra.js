/**
 * 太阁英语立志传 v52 · 太阁六艺道场扩展引擎 (Dojo Extra Games)
 * 4. 辩才道场 (speech) - 开口跟读（4 词 + 2 句，双轨语音识别 + 录音对比/宽松兜底）
 * 5. 剑术斩竹 (bamboo) - 划屏/点屏劈抛物线竹筒（8 根过关，联动装备刀光）
 * 6. 茶道奉茶 (tea)    - 和风茶室接待 4 位名将（前 2 整句奉茶 + 后 2 拼句奉茶）
 */

(function() {
  const BAMBOO_TOTAL = 8;
  const TEA_GUESTS = [
    { id: 'nobunaga', name: '织田信长', title: '尾张霸主', avatar: 'assets/portraits/nobunaga.jpg', emoji: '🔥', praise: '好茶，爽快！' },
    { id: 'tokichiro', name: '木下藤吉郎', title: '筑城巧匠', avatar: 'assets/portraits/tokichiro.jpg', emoji: '🐒', praise: '香得很，再来一碗！' },
    { id: 'toshiie', name: '前田利家', title: '枪之又左', avatar: 'assets/portraits/toshiie.jpg', emoji: '⚔️', praise: '痛快，够味！' },
    { id: 'rikyu', name: '千利休', title: '茶圣宗师', avatar: 'assets/portraits/rikyu.jpg', emoji: '🍵', praise: '好茶！客人笑纳了。' }
  ];

  const extraState = {
    activeGame: null, // 'speech' | 'bamboo' | 'tea' | null
    timerHandle: null,
    rafId: null,
    lastTs: 0,
    locked: false,

    // 辩才道场
    speechQueue: [],
    speechIndex: 0,
    speechPassed: 0,
    speechAttempts: 0,
    speechAutoPasses: 0,
    speechListening: false,
    speechRecognition: null,
    speechRecSupported: false,
    mediaRecorder: null,
    recordedChunks: [],
    recordedUrl: null,

    // 剑术斩竹
    bambooQueue: [],
    bambooIndex: 0,
    bambooSliced: 0,
    bambooMisses: 0,
    bambooItems: [],
    bambooHalves: [],
    bambooTrail: [],
    bambooParticles: [],
    bambooCallouts: [],
    bambooSwiping: false,
    bambooW: 800,
    bambooH: 290,

    // 茶道奉茶
    teaDialogues: [],
    teaIndex: 0,
    teaMistakes: 0,
    teaOptions: [],
    teaBuildChunks: [],
    teaBuildProgress: 0,
    teaRevealCn: false
  };

  let bambooCanvas = null;
  let bambooCtx = null;

  function shared() {
    return window.dojoApp && window.dojoApp._shared ? window.dojoApp._shared : null;
  }

  function clearTimer() {
    if (extraState.timerHandle) {
      clearTimeout(extraState.timerHandle);
      extraState.timerHandle = null;
    }
  }

  function stopBambooLoop() {
    if (extraState.rafId) {
      cancelAnimationFrame(extraState.rafId);
      extraState.rafId = null;
    }
  }

  function stopSpeechCapture() {
    extraState.speechListening = false;
    if (extraState.speechRecognition) {
      try { extraState.speechRecognition.abort(); } catch (e) {}
      extraState.speechRecognition = null;
    }
    if (extraState.mediaRecorder && extraState.mediaRecorder.state !== 'inactive') {
      try { extraState.mediaRecorder.stop(); } catch (e) {}
    }
    const btn = document.getElementById('btn-speech-mic');
    if (btn) {
      btn.classList.remove('is-listening');
      btn.textContent = '🎙️ 点击开口跟读';
    }
  }

  function revokeRecordedUrl() {
    if (extraState.recordedUrl) {
      try { URL.revokeObjectURL(extraState.recordedUrl); } catch (e) {}
      extraState.recordedUrl = null;
    }
  }

  function cleanup() {
    clearTimer();
    stopBambooLoop();
    stopSpeechCapture();
    extraState.activeGame = null;
  }

  // 文本归一化与儿童友好宽松匹配
  function normalizeSpeechText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/’/g, "'")
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\bit's\b/g, 'it is')
      .replace(/\bwhat's\b/g, 'what is')
      .replace(/\bthat's\b/g, 'that is')
      .replace(/\blet's\b/g, 'let us')
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bcan't\b/g, 'cannot')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function editDistance(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  function isSpeechMatch(heardCandidates, targetRaw) {
    const target = normalizeSpeechText(targetRaw);
    if (!target) return false;
    const targetTokens = target.split(' ').filter(Boolean);
    const list = Array.isArray(heardCandidates) ? heardCandidates : [heardCandidates];

    for (const raw of list) {
      const heard = normalizeSpeechText(raw);
      if (!heard) continue;
      if (heard === target) return true;
      if (targetTokens.length === 1) {
        const tWord = targetTokens[0];
        if (tWord.length >= 3 && heard.includes(tWord)) return true;
        const hWords = heard.split(' ').filter(Boolean);
        const maxDist = tWord.length >= 7 ? 2 : 1;
        if (hWords.some(hw => editDistance(hw, tWord) <= maxDist)) return true;
      } else {
        const hSet = new Set(heard.split(' ').filter(Boolean));
        let hits = 0;
        targetTokens.forEach(tok => {
          if (hSet.has(tok)) {
            hits++;
          } else if (tok.length >= 4 && Array.from(hSet).some(hw => editDistance(hw, tok) <= 1)) {
            hits++;
          }
        });
        if (hits / targetTokens.length >= 0.5) return true;
      }
    }
    return false;
  }

  // =========================================================================
  // 4. 辩才道场 (speech) · 4 词 + 2 句（双轨语音识别 + 录音对比/宽松兜底）
  // =========================================================================
  function getSpeechRecCtor() {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function startSpeech() {
    const sh = shared();
    if (!sh) return;
    cleanup();
    sh.sfx('drum');
    sh.showDojoScreen('speech');
    extraState.activeGame = 'speech';

    const store = window.rushStore;
    const words = sh.getUniqueWords(sh.getUnitWords(), 4);
    const dlgs = window.curriculumStore.getStageDialogues(store.getActiveBookId(), store.getActiveUnitIndex(), 2);
    const sentItems = dlgs.slice(0, 2).map(d => ({
      kind: 'sentence',
      en: d.answerEn || d.promptEn.replace('___', ''),
      cn: d.answerCn || d.promptCn,
      ipa: '情景例句',
      emoji: '💬'
    }));
    while (sentItems.length < 2 && words[sentItems.length]) {
      const w = words[sentItems.length];
      sentItems.push({ kind: 'sentence', en: w.sent, cn: w.cn, ipa: '例句跟读', emoji: '💬' });
    }

    extraState.speechQueue = [
      ...words.map(w => ({ kind: 'word', en: w.en, cn: w.cn, ipa: w.ipa || '', emoji: w.emoji || '🗣️' })),
      ...sentItems
    ];
    extraState.speechIndex = 0;
    extraState.speechPassed = 0;
    extraState.speechAutoPasses = 0;
    extraState.speechRecSupported = !!getSpeechRecCtor() && (typeof navigator === 'undefined' || navigator.onLine !== false);
    revokeRecordedUrl();
    loadSpeechItem();
  }

  function updateSpeechModePill() {
    const pill = document.getElementById('speech-mode-pill');
    if (!pill) return;
    if (extraState.speechRecSupported) {
      pill.textContent = '语音识别就绪';
      pill.classList.remove('is-fallback');
    } else {
      pill.textContent = '录音对比模式';
      pill.classList.add('is-fallback');
    }
  }

  function loadSpeechItem() {
    const sh = shared();
    if (!sh) return;
    stopSpeechCapture();
    if (extraState.speechIndex >= extraState.speechQueue.length) {
      finishSpeech();
      return;
    }
    extraState.locked = false;
    extraState.speechAttempts = 0;
    revokeRecordedUrl();

    const item = extraState.speechQueue[extraState.speechIndex];
    sh.setHud('辩才道场', `第 ${extraState.speechIndex + 1}/${extraState.speechQueue.length} 题`, `通过 ${extraState.speechPassed}`, true);
    updateSpeechModePill();

    const kindEl = document.getElementById('speech-kind-tag');
    const enEl = document.getElementById('speech-en');
    const ipaEl = document.getElementById('speech-ipa');
    const cnEl = document.getElementById('speech-cn');
    const fbEl = document.getElementById('speech-feedback');
    const passBtn = document.getElementById('btn-speech-pass');
    const playMineBtn = document.getElementById('btn-speech-play-mine');

    if (kindEl) kindEl.textContent = item.kind === 'word' ? '核心词热身' : '课本句跟读';
    if (enEl) {
      enEl.textContent = item.en;
      enEl.classList.toggle('is-sentence', item.kind === 'sentence');
    }
    if (ipaEl) ipaEl.textContent = item.ipa || '';
    if (cnEl) cnEl.textContent = `${item.emoji} ${item.cn}`;
    if (fbEl) {
      fbEl.textContent = extraState.speechRecSupported
        ? '先听原音，再点下方话筒大声跟读'
        : '点话筒跟读录音，或直接对比原音自检';
      fbEl.className = 'speech-feedback';
    }
    if (passBtn) passBtn.classList.toggle('hidden', extraState.speechRecSupported);
    if (playMineBtn) playMineBtn.classList.add('hidden');
    sh.speak(item.en);
  }

  function unlockSpeechFallback(msg) {
    const fbEl = document.getElementById('speech-feedback');
    if (fbEl && msg) {
      fbEl.textContent = msg;
      fbEl.className = 'speech-feedback is-warn';
    }
    const passBtn = document.getElementById('btn-speech-pass');
    if (passBtn) passBtn.classList.remove('hidden');
  }

  function triggerSpeechMic() {
    const sh = shared();
    if (!sh || extraState.locked) return;
    if (extraState.speechListening) {
      stopSpeechCapture();
      return;
    }
    const item = extraState.speechQueue[extraState.speechIndex];
    if (!item) return;

    const RecCtor = getSpeechRecCtor();
    const canRec = !!RecCtor && (typeof navigator === 'undefined' || navigator.onLine !== false);
    const btn = document.getElementById('btn-speech-mic');
    const fbEl = document.getElementById('speech-feedback');

    if (canRec && extraState.speechRecSupported) {
      try {
        const rec = new RecCtor();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 5;
        extraState.speechRecognition = rec;
        extraState.speechListening = true;
        if (btn) {
          btn.classList.add('is-listening');
          btn.textContent = '倾听中... 再点停止';
        }
        if (fbEl) {
          fbEl.textContent = `请大声朗读：${item.en}`;
          fbEl.className = 'speech-feedback';
        }
        rec.onresult = ev => {
          const alts = [];
          const res0 = ev.results && ev.results[0];
          if (res0) {
            for (let i = 0; i < res0.length; i++) {
              if (res0[i].transcript) alts.push(res0[i].transcript);
            }
          }
          stopSpeechCapture();
          if (isSpeechMatch(alts, item.en)) {
            onSpeechPassed(true, `识别为「${alts[0] || item.en}」· 发音真棒！`);
          } else {
            extraState.speechAttempts++;
            sh.sfx('hit');
            const heard = alts[0] ? `听到「${alts[0]}」` : '没有听清';
            if (extraState.speechAttempts >= 2) {
              unlockSpeechFallback(`${heard}，已连读 2 次，可直接点击通过或再试`);
            } else if (fbEl) {
              fbEl.textContent = `${heard}，再大声读一次吧！`;
              fbEl.className = 'speech-feedback is-warn';
            }
          }
        };
        rec.onerror = () => {
          stopSpeechCapture();
          extraState.speechRecSupported = false;
          updateSpeechModePill();
          unlockSpeechFallback('当前环境暂不支持在线识别，已切为自检/录音模式');
        };
        rec.onend = () => {
          if (extraState.speechListening) stopSpeechCapture();
        };
        rec.start();
        return;
      } catch (e) {
        extraState.speechRecSupported = false;
        updateSpeechModePill();
      }
    }

    // 兜底：尝试 MediaRecorder 录音回放
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
        revokeRecordedUrl();
        extraState.recordedChunks = [];
        const mr = new MediaRecorder(stream);
        extraState.mediaRecorder = mr;
        extraState.speechListening = true;
        if (btn) {
          btn.classList.add('is-listening');
          btn.textContent = '录音中... 点我完成';
        }
        if (fbEl) fbEl.textContent = `正在录制跟读：${item.en}`;
        mr.ondataavailable = ev => { if (ev.data && ev.data.size > 0) extraState.recordedChunks.push(ev.data); };
        mr.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          if (extraState.recordedChunks.length > 0) {
            const blob = new Blob(extraState.recordedChunks, { type: 'audio/webm' });
            extraState.recordedUrl = URL.createObjectURL(blob);
            document.getElementById('btn-speech-play-mine')?.classList.remove('hidden');
          }
          unlockSpeechFallback('录音完成！点「回放我的声音」对比原音后点通过');
        };
        mr.start();
      }).catch(() => {
        unlockSpeechFallback('未开启麦克风权限，可跟着原音朗读后直接点击通过');
      });
    } else {
      unlockSpeechFallback('当前设备为离线自检模式，跟着原音朗读两遍即可通过');
    }
  }

  function playRecordedSpeech() {
    if (!extraState.recordedUrl) return;
    try {
      const audio = new Audio(extraState.recordedUrl);
      audio.play().catch(() => {});
    } catch (e) {}
  }

  function passSpeechManual() {
    if (extraState.locked) return;
    stopSpeechCapture();
    extraState.speechAutoPasses++;
    onSpeechPassed(false, '跟读完成！继续下一题');
  }

  function onSpeechPassed(byVoice, msg) {
    const sh = shared();
    if (!sh) return;
    extraState.locked = true;
    const item = extraState.speechQueue[extraState.speechIndex];
    extraState.speechPassed++;
    if (item && item.kind === 'word') window.rushStore.recordWordResult(item.en, true);
    sh.sfx('shield');
    const fbEl = document.getElementById('speech-feedback');
    if (fbEl) {
      fbEl.textContent = msg;
      fbEl.className = 'speech-feedback is-ok';
    }
    sh.setHud('辩才道场', `第 ${extraState.speechIndex + 1}/${extraState.speechQueue.length} 题`, `通过 ${extraState.speechPassed}`, true);
    clearTimer();
    extraState.timerHandle = setTimeout(() => {
      extraState.speechIndex++;
      loadSpeechItem();
    }, byVoice ? 760 : 520);
  }

  function finishSpeech() {
    const sh = shared();
    const total = extraState.speechQueue.length;
    const score = Math.max(120, extraState.speechPassed * 95 - extraState.speechAutoPasses * 10);
    const grade = extraState.speechAutoPasses <= 1 ? '甲' : (extraState.speechAutoPasses <= 3 ? '乙' : '丙');
    const res = window.rushStore.completeDojo({
      skillId: 'speech',
      score,
      metricVal: extraState.speechPassed,
      lowerIsBetter: false,
      isStoryBeat: !!window.rushStore.isStoryDojoActive?.()
    });
    window.rushApp?.showDojoSummary?.({
      skillId: 'speech',
      skillLabel: '辩才术',
      title: `辩才修业完成 · 评级「${grade}」`,
      sub: `开口跟读 ${extraState.speechPassed}/${total} 题（含 2 句情景表达）`,
      metricLabel: '跟读通过',
      metricVal: `${extraState.speechPassed}/${total}`,
      reward: res
    });
    sh?.toast?.('辩才术修业完成！');
  }

  // =========================================================================
  // 5. 剑术斩竹 (bamboo) · 划屏/点屏劈抛物线竹筒（联动装备刀光）
  // =========================================================================
  function resizeBambooCanvas() {
    if (!bambooCanvas || !bambooCanvas.parentElement) return;
    const rect = bambooCanvas.parentElement.getBoundingClientRect();
    extraState.bambooW = Math.max(300, rect.width || window.innerWidth - 24);
    extraState.bambooH = Math.max(220, rect.height || 300);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bambooCanvas.width = Math.round(extraState.bambooW * dpr);
    bambooCanvas.height = Math.round(extraState.bambooH * dpr);
    if (bambooCtx) bambooCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function startBamboo() {
    const sh = shared();
    if (!sh) return;
    cleanup();
    sh.sfx('drum');
    sh.showDojoScreen('bamboo');
    extraState.activeGame = 'bamboo';
    bambooCanvas = document.getElementById('dojo-bamboo-canvas');
    bambooCtx = bambooCanvas ? bambooCanvas.getContext('2d') : null;
    resizeBambooCanvas();

    const blade = window.rushStore.getActiveBlade();
    const bladePill = document.getElementById('bamboo-blade-pill');
    if (bladePill) bladePill.textContent = `刀光：${blade.name}`;

    extraState.bambooQueue = sh.getUniqueWords(sh.getUnitWords(), BAMBOO_TOTAL);
    extraState.bambooIndex = 0;
    extraState.bambooSliced = 0;
    extraState.bambooMisses = 0;
    extraState.bambooItems = [];
    extraState.bambooHalves = [];
    extraState.bambooTrail = [];
    extraState.bambooParticles = [];
    extraState.bambooCallouts = [];
    extraState.bambooSwiping = false;

    spawnBambooWave();
    extraState.lastTs = performance.now();
    extraState.rafId = requestAnimationFrame(bambooLoop);
  }

  function spawnBambooWave() {
    const sh = shared();
    if (!sh) return;
    if (extraState.bambooIndex >= extraState.bambooQueue.length) {
      finishBamboo();
      return;
    }
    extraState.locked = false;
    const target = extraState.bambooQueue[extraState.bambooIndex];
    const pool = sh.getUnitWords().filter(w => w.en.toLowerCase() !== target.en.toLowerCase());
    const distractors = sh.getUniqueWords(pool, 2);
    const list = sh.shuffle([
      { word: target, isCorrect: true },
      ...distractors.slice(0, 2).map(d => ({ word: d, isCorrect: false }))
    ]);

    const w = extraState.bambooW;
    const h = extraState.bambooH;
    const bw = Math.min(132, Math.max(96, w * 0.18));
    const bh = Math.min(72, Math.max(58, h * 0.24));
    const xs = [w * 0.24, w * 0.50, w * 0.76];

    extraState.bambooItems = list.map((entry, idx) => ({
      x: xs[idx],
      y: h + bh * 0.45,
      vx: (idx === 0 ? 18 : (idx === 2 ? -18 : (Math.random() > 0.5 ? 10 : -10))),
      vy: -(Math.min(430, Math.max(330, h * 1.32)) + idx * 14),
      rot: (Math.random() - 0.5) * 0.22,
      vr: (Math.random() - 0.5) * 0.45,
      w: bw,
      h: bh,
      word: entry.word,
      isCorrect: entry.isCorrect,
      sliced: false,
      wrongFlash: 0
    }));

    const lbl = document.getElementById('bamboo-target-label');
    if (lbl) lbl.textContent = `目标：${target.emoji || '🎋'} ${target.cn}`;
    sh.setHud('剑术斩竹', `第 ${extraState.bambooIndex + 1}/${BAMBOO_TOTAL} 根`, `已斩 ${extraState.bambooSliced}`, true);
    sh.speak(target.en);
  }

  function spawnBambooBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      extraState.bambooParticles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        r: 4 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75
      });
    }
  }

  function sliceBamboo(item) {
    const sh = shared();
    if (!sh || !item || item.sliced || extraState.locked) return;
    const blade = window.rushStore.getActiveBlade();
    if (item.isCorrect) {
      extraState.locked = true;
      item.sliced = true;
      extraState.bambooSliced++;
      sh.sfx('katana');
      window.rushStore.recordWordResult(item.word.en, true);
      extraState.bambooHalves.push(
        { x: item.x - 10, y: item.y, vx: -120, vy: -120, rot: item.rot, vr: -3.2, w: item.w, h: item.h / 2, life: 0.85 },
        { x: item.x + 10, y: item.y + 8, vx: 120, vy: -60, rot: item.rot, vr: 3.4, w: item.w, h: item.h / 2, life: 0.85 }
      );
      spawnBambooBurst(item.x, item.y, '#16A34A', 12);
      spawnBambooBurst(item.x, item.y, blade.mainColor, 10);
      spawnBambooBurst(item.x, item.y, blade.comboColor, 8);
      extraState.bambooCallouts.push({ text: '一刀两断！', x: item.x, y: item.y - 28, color: blade.mainColor, life: 0.78, maxLife: 0.78 });
      sh.setHud('剑术斩竹', `第 ${extraState.bambooIndex + 1}/${BAMBOO_TOTAL} 根`, `已斩 ${extraState.bambooSliced}`, true);
      clearTimer();
      extraState.timerHandle = setTimeout(() => {
        extraState.bambooIndex++;
        spawnBambooWave();
      }, 580);
    } else {
      extraState.bambooMisses++;
      item.wrongFlash = 0.45;
      sh.sfx('hit');
      const curTarget = extraState.bambooQueue[extraState.bambooIndex];
      if (curTarget) window.rushStore.recordWordResult(curTarget.en, false);
      extraState.bambooCallouts.push({ text: '斩偏', x: item.x, y: item.y - 24, color: '#7F1D1D', life: 0.55, maxLife: 0.55 });
    }
  }

  function pointInBamboo(x, y, item) {
    const pad = 12;
    return x >= item.x - item.w / 2 - pad && x <= item.x + item.w / 2 + pad &&
      y >= item.y - item.h / 2 - pad && y <= item.y + item.h / 2 + pad;
  }

  function handleBambooPointerDown(ev) {
    if (extraState.activeGame !== 'bamboo' || !bambooCanvas) return;
    const rect = bambooCanvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    extraState.bambooSwiping = true;
    extraState.bambooTrail.push({ x, y, life: 0.22, maxLife: 0.22 });
    const hit = extraState.bambooItems.find(it => !it.sliced && pointInBamboo(x, y, it));
    if (hit) sliceBamboo(hit);
  }

  function handleBambooPointerMove(ev) {
    if (extraState.activeGame !== 'bamboo' || !extraState.bambooSwiping || !bambooCanvas) return;
    const rect = bambooCanvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    extraState.bambooTrail.push({ x, y, life: 0.22, maxLife: 0.22 });
    const hit = extraState.bambooItems.find(it => !it.sliced && pointInBamboo(x, y, it));
    if (hit) sliceBamboo(hit);
  }

  function handleBambooPointerUp() {
    extraState.bambooSwiping = false;
  }

  function renderBambooCanvas(dt) {
    if (!bambooCtx || extraState.activeGame !== 'bamboo') return;
    const ctx = bambooCtx;
    const w = extraState.bambooW;
    const h = extraState.bambooH;
    const blade = window.rushStore.getActiveBlade();

    // 和风竹林背景
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#E8F3E6');
    bgGrad.addColorStop(1, '#C5DEC1');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 远景翠竹枝干
    for (let x = 44; x < w; x += 92) {
      ctx.fillStyle = 'rgba(22, 101, 52, 0.14)';
      ctx.fillRect(x, 0, 14, h);
      ctx.fillStyle = 'rgba(22, 101, 52, 0.22)';
      for (let y = 52; y < h; y += 64) {
        ctx.fillRect(x - 2, y, 18, 3);
      }
    }

    // 更新抛物线竹筒
    const gravity = 320;
    let anyAlive = false;
    extraState.bambooItems.forEach(it => {
      if (it.sliced) return;
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.vy += gravity * dt;
      it.rot += it.vr * dt;
      it.wrongFlash = Math.max(0, it.wrongFlash - dt);
      if (it.y < h + it.h) anyAlive = true;

      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      ctx.fillStyle = it.wrongFlash > 0 ? '#FEE2E2' : '#15803D';
      ctx.strokeStyle = it.wrongFlash > 0 ? '#C83E2B' : '#14532D';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-it.w / 2, -it.h / 2, it.w, it.h, 14);
      ctx.fill();
      ctx.stroke();

      // 竹节高光线
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(-it.w / 2 + 12, -it.h / 2 + 6, it.w - 24, 6);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 17px "Fredoka", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.word.en, 0, 2);
      ctx.restore();
    });

    if (!anyAlive && !extraState.locked && extraState.bambooIndex < extraState.bambooQueue.length) {
      spawnBambooWave();
    }

    // 劈开的半截竹筒
    extraState.bambooHalves.forEach(hf => {
      hf.x += hf.vx * dt;
      hf.y += hf.vy * dt;
      hf.vy += 460 * dt;
      hf.rot += hf.vr * dt;
      hf.life -= dt;
      ctx.save();
      ctx.translate(hf.x, hf.y);
      ctx.rotate(hf.rot);
      ctx.globalAlpha = Math.max(0, hf.life);
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.roundRect(-hf.w / 2, -hf.h / 2, hf.w, hf.h, 8);
      ctx.fill();
      ctx.restore();
    });
    extraState.bambooHalves = extraState.bambooHalves.filter(hf => hf.life > 0);

    // 划屏刀光轨迹（联动装备刀光色）
    if (extraState.bambooTrail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < extraState.bambooTrail.length; i++) {
        const p0 = extraState.bambooTrail[i - 1];
        const p1 = extraState.bambooTrail[i];
        const a = Math.max(0, p1.life / p1.maxLife);
        ctx.strokeStyle = blade.mainColor;
        ctx.globalAlpha = a * 0.9;
        ctx.lineWidth = 9 * a;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    extraState.bambooTrail.forEach(p => { p.life -= dt; });
    extraState.bambooTrail = extraState.bambooTrail.filter(p => p.life > 0);

    // 粒子
    extraState.bambooParticles.forEach(pt => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    extraState.bambooParticles = extraState.bambooParticles.filter(pt => pt.life > 0);

    // 浮字
    extraState.bambooCallouts.forEach(c => {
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
    extraState.bambooCallouts = extraState.bambooCallouts.filter(c => c.life > 0);
  }

  function bambooLoop(ts) {
    if (extraState.activeGame !== 'bamboo') return;
    const dt = Math.min(0.05, (ts - extraState.lastTs) / 1000);
    extraState.lastTs = ts;
    renderBambooCanvas(dt);
    extraState.rafId = requestAnimationFrame(bambooLoop);
  }

  function finishBamboo() {
    stopBambooLoop();
    const score = Math.max(90, extraState.bambooSliced * 95 - extraState.bambooMisses * 15);
    const grade = extraState.bambooMisses === 0 ? '甲' : (extraState.bambooMisses <= 2 ? '乙' : '丙');
    const res = window.rushStore.completeDojo({
      skillId: 'bamboo',
      score,
      metricVal: extraState.bambooSliced,
      lowerIsBetter: false,
      isStoryBeat: !!window.rushStore.isStoryDojoActive?.()
    });
    window.rushApp?.showDojoSummary?.({
      skillId: 'bamboo',
      skillLabel: '剑术',
      title: `竹林斩竹完成 · 评级「${grade}」`,
      sub: `斩断 ${extraState.bambooSliced} 根竹筒 · 斩偏 ${extraState.bambooMisses} 次`,
      metricLabel: '斩断竹筒',
      metricVal: `${extraState.bambooSliced}/${BAMBOO_TOTAL}`,
      reward: res
    });
  }

  // =========================================================================
  // 6. 茶道奉茶 (tea) · 4 位战国名将宾客（前 2 整句 + 后 2 拼句奉茶）
  // =========================================================================
  function splitSentenceChunks(answerEn) {
    const words = String(answerEn || '').trim().split(/\s+/).filter(Boolean);
    if (words.length < 3 || words.length > 7) return null;
    if (words.length <= 4) return words;
    if (words.length === 5) return [words[0], words[1], words[2] + ' ' + words[3], words[4]];
    if (words.length === 6) return [words[0] + ' ' + words[1], words[2], words[3] + ' ' + words[4], words[5]];
    return [words[0] + ' ' + words[1], words[2] + ' ' + words[3], words[4] + ' ' + words[5], words[6]];
  }

  function startTea() {
    const sh = shared();
    if (!sh) return;
    cleanup();
    sh.sfx('drum');
    sh.showDojoScreen('tea');
    extraState.activeGame = 'tea';

    const store = window.rushStore;
    const dlgs = window.curriculumStore.getStageDialogues(store.getActiveBookId(), store.getActiveUnitIndex(), 4);
    extraState.teaDialogues = dlgs.slice(0, 4);
    extraState.teaIndex = 0;
    extraState.teaMistakes = 0;
    loadTeaGuest();
  }

  function renderTeaGuestBar() {
    const bar = document.getElementById('tea-guest-bar');
    if (!bar) return;
    bar.innerHTML = TEA_GUESTS.map((g, idx) => {
      const cls = idx < extraState.teaIndex ? ' is-done' : (idx === extraState.teaIndex ? ' is-cur' : '');
      return `<div class="tea-guest-chip${cls}">${idx < extraState.teaIndex ? '🍵' : g.emoji} ${g.name}</div>`;
    }).join('');
  }

  function loadTeaGuest() {
    const sh = shared();
    if (!sh) return;
    if (extraState.teaIndex >= TEA_GUESTS.length) {
      finishTea();
      return;
    }
    extraState.locked = false;
    extraState.teaRevealCn = false;
    const guest = TEA_GUESTS[extraState.teaIndex];
    const dlg = extraState.teaDialogues[extraState.teaIndex] || extraState.teaDialogues[0];
    const useBuild = extraState.teaIndex >= 2 ? splitSentenceChunks(dlg.answerEn) : null;

    renderTeaGuestBar();
    sh.setHud('茶道奉茶', `第 ${extraState.teaIndex + 1}/4 席`, `失礼 ${extraState.teaMistakes}`, true);

    const avEl = document.getElementById('tea-guest-avatar');
    if (avEl) {
      avEl.innerHTML = guest.avatar
        ? `<img src="${guest.avatar}" alt="${guest.name}" class="tea-guest-img">`
        : `<span class="tea-guest-emoji">${guest.emoji}</span>`;
    }
    const nameEl = document.getElementById('tea-guest-name');
    if (nameEl) nameEl.textContent = `${guest.name} · ${guest.title}`;
    const pEn = document.getElementById('tea-prompt-en');
    if (pEn) pEn.textContent = dlg.promptEn;
    const pCn = document.getElementById('tea-prompt-cn');
    if (pCn) pCn.textContent = useBuild ? '按茶道顺序点选词块奉茶（点此看中文）' : '请择一句应答奉茶（点此看中文）';

    const slotsEl = document.getElementById('tea-build-slots');
    if (useBuild) {
      extraState.teaBuildChunks = useBuild;
      extraState.teaBuildProgress = 0;
      extraState.teaOptions = sh.shuffle(useBuild.map((txt, targetIdx) => ({
        label: txt, targetIdx, used: false, isBuild: true
      })));
      if (slotsEl) slotsEl.classList.remove('hidden');
    } else {
      extraState.teaBuildChunks = [];
      extraState.teaBuildProgress = 0;
      extraState.teaOptions = sh.shuffle([dlg.answerEn, ...dlg.distractors.slice(0, 3)]).map(txt => ({
        label: txt, isCorrect: txt === dlg.answerEn, used: false, isBuild: false
      }));
      if (slotsEl) slotsEl.classList.add('hidden');
    }
    renderTeaTray();
    sh.speak(dlg.promptEn.replace('___', 'blank'));
  }

  function toggleTeaHint() {
    const sh = shared();
    const dlg = extraState.teaDialogues[extraState.teaIndex];
    if (!dlg) return;
    extraState.teaRevealCn = !extraState.teaRevealCn;
    const pCn = document.getElementById('tea-prompt-cn');
    if (pCn) {
      pCn.textContent = extraState.teaRevealCn
        ? `${dlg.promptCn}（答：${dlg.answerCn}）`
        : (extraState.teaBuildChunks.length > 0 ? '按茶道顺序点选词块奉茶（点此看中文）' : '请择一句应答奉茶（点此看中文）');
    }
    sh?.speak(dlg.promptEn.replace('___', 'blank'));
  }

  function renderTeaTray() {
    const slotsEl = document.getElementById('tea-build-slots');
    if (slotsEl && extraState.teaBuildChunks.length > 0) {
      slotsEl.innerHTML = extraState.teaBuildChunks.map((ch, i) => {
        const filled = i < extraState.teaBuildProgress;
        return `<span class="build-slot${filled ? ' is-filled' : ''}">${filled ? ch : '___'}</span>`;
      }).join('');
    }
    const icons = ['🍵', '🫗', '🍡', '🫖'];
    const grid = document.getElementById('tea-tray-grid');
    if (!grid) return;
    grid.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const opt = extraState.teaOptions[i];
      const btn = document.createElement('button');
      if (!opt) {
        btn.className = 'tea-tray-btn is-hidden-slot';
        btn.disabled = true;
        grid.appendChild(btn);
        continue;
      }
      btn.className = 'tea-tray-btn' + (opt.used ? ' is-used' : '');
      btn.disabled = opt.used || extraState.locked;
      btn.innerHTML = `<span class="tea-icon">${icons[i]}</span><span class="option-text">${opt.label}</span>`;
      btn.onclick = () => pickTeaOption(i, btn);
      grid.appendChild(btn);
    }
  }

  function pickTeaOption(idx, btnEl) {
    const sh = shared();
    if (!sh || extraState.locked) return;
    const opt = extraState.teaOptions[idx];
    if (!opt || opt.used) return;
    const dlg = extraState.teaDialogues[extraState.teaIndex];
    const guest = TEA_GUESTS[extraState.teaIndex];

    if (opt.isBuild) {
      if (opt.targetIdx === extraState.teaBuildProgress) {
        opt.used = true;
        extraState.teaBuildProgress++;
        sh.tone('triangle', 520 + extraState.teaBuildProgress * 110, 720 + extraState.teaBuildProgress * 110, 0.08, 0.08);
        renderTeaTray();
        if (extraState.teaBuildProgress >= extraState.teaBuildChunks.length) {
          onTeaGuestServed(guest, dlg);
        }
      } else {
        extraState.teaMistakes++;
        sh.sfx('hit');
        if (btnEl) {
          btnEl.classList.add('is-wrong');
          setTimeout(() => btnEl.classList.remove('is-wrong'), 350);
        }
        sh.setHud('茶道奉茶', `第 ${extraState.teaIndex + 1}/4 席`, `失礼 ${extraState.teaMistakes}`, true);
      }
      return;
    }

    if (opt.isCorrect) {
      if (btnEl) btnEl.classList.add('is-correct');
      onTeaGuestServed(guest, dlg);
    } else {
      extraState.teaMistakes++;
      sh.sfx('hit');
      if (btnEl) {
        btnEl.classList.add('is-wrong');
        setTimeout(() => btnEl.classList.remove('is-wrong'), 380);
      }
      sh.setHud('茶道奉茶', `第 ${extraState.teaIndex + 1}/4 席`, `失礼 ${extraState.teaMistakes}`, true);
    }
  }

  function onTeaGuestServed(guest, dlg) {
    const sh = shared();
    if (!sh) return;
    extraState.locked = true;
    sh.sfx('shield');
    sh.speak(dlg.answerEn);
    sh.toast(`${guest.name}：${guest.praise}`);
    clearTimer();
    extraState.timerHandle = setTimeout(() => {
      extraState.teaIndex++;
      loadTeaGuest();
    }, 820);
  }

  function finishTea() {
    const score = Math.max(90, 440 - extraState.teaMistakes * 30);
    const grade = extraState.teaMistakes === 0 ? '甲' : (extraState.teaMistakes <= 2 ? '乙' : '丙');
    const res = window.rushStore.completeDojo({
      skillId: 'tea',
      score,
      metricVal: TEA_GUESTS.length,
      lowerIsBetter: false,
      isStoryBeat: !!window.rushStore.isStoryDojoActive?.()
    });
    window.rushApp?.showDojoSummary?.({
      skillId: 'tea',
      skillLabel: '茶道',
      title: `茶席圆满 · 评级「${grade}」`,
      sub: `款待 4 位战国名将 · 失礼 ${extraState.teaMistakes} 次`,
      metricLabel: '接待宾客',
      metricVal: '4/4 席',
      reward: res
    });
  }

  function replayCurrent() {
    const sh = shared();
    if (!sh) return;
    if (extraState.activeGame === 'speech') {
      const it = extraState.speechQueue[extraState.speechIndex];
      if (it) sh.speak(it.en);
    } else if (extraState.activeGame === 'bamboo') {
      const w = extraState.bambooQueue[extraState.bambooIndex];
      if (w) sh.speak(w.en);
    } else if (extraState.activeGame === 'tea') {
      const d = extraState.teaDialogues[extraState.teaIndex];
      if (d) sh.speak(d.promptEn.replace('___', 'blank'));
    }
  }

  window.addEventListener('resize', () => {
    if (extraState.activeGame === 'bamboo') resizeBambooCanvas();
  });

  window.dojoExtra = {
    startSpeech,
    startBamboo,
    startTea,
    triggerSpeechMic,
    playRecordedSpeech,
    passSpeechManual,
    handleBambooPointerDown,
    handleBambooPointerMove,
    handleBambooPointerUp,
    toggleTeaHint,
    replayCurrent,
    cleanup
  };

  window.__v52Dojo = {
    getState: () => extraState,
    isSpeechMatch,
    passCurrentSpeech: () => onSpeechPassed(true, '自动化语音校验通过'),
    sliceCorrectBamboo() {
      const it = extraState.bambooItems.find(x => x.isCorrect && !x.sliced);
      if (it) sliceBamboo(it);
    },
    solveCurrentTeaGuest() {
      if (extraState.teaBuildChunks.length > 0) {
        for (let step = extraState.teaBuildProgress; step < extraState.teaBuildChunks.length; step++) {
          const idx = extraState.teaOptions.findIndex(o => o && o.targetIdx === step);
          if (idx >= 0) pickTeaOption(idx, null);
        }
      } else {
        const idx = extraState.teaOptions.findIndex(o => o && o.isCorrect);
        if (idx >= 0) pickTeaOption(idx, null);
      }
    }
  };
})();
