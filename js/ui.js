/**
 * 太阁英语大冒险 · 浮动面板与弹窗管理器 (Clean Safe UI Manager)
 * 专注管理：家长进度滑块、南蛮商馆、大捷封赏令与提示 Toast
 * 全防御式编码，杜绝任何 DOM 未定义报错！
 */

class UIManager {
  constructor() {
    this.shopItems = [
      { id: 'gun-tanegashima', name: '南蛮国崩铁炮 ⚡', cost: 150, type: 'weapon', bonus: '拼词剑气暴击 +50%', icon: '🔫' },
      { id: 'blade-muramasa', name: '妖刀村正 🗡️', cost: 200, type: 'weapon', bonus: '剑气附带血色烈焰', icon: '⚔️' },
      { id: 'relic-telescope', name: '南蛮西洋远望镜 🔭', cost: 120, type: 'relic', bonus: '侦察先机，金币 +25%，功勋 +10%', icon: '🔭' },
      { id: 'armor-red', name: '织田胴丸朱铠 🛡️', cost: 120, type: 'armor', bonus: '心心生命上限 +1', icon: '🥋' }
    ];
  }

  initDOMElements() {
    // 预热并绑定通用关闭按钮
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.onclick = (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (modal) modal.classList.add('hidden');
      };
    });
    this.initSakuraEffect();
    this.initOrientationHint();
    this.initTheme();
  }

  /**
   * 樱花飘落动态视觉特效
   */
  initSakuraEffect() {
    const container = document.getElementById('home-sakura-container');
    if (!container || container.children.length > 0) return;
    for (let i = 0; i < 26; i++) {
      const petal = document.createElement('div');
      petal.className = 'sakura-petal';
      const size = Math.random() * 8 + 8; // 8-16px
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 1.3}px`;
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${Math.random() * 6 + 5}s`;
      petal.style.animationDelay = `${Math.random() * 6}s`;
      petal.style.opacity = `${Math.random() * 0.5 + 0.4}`;
      container.appendChild(petal);
    }
  }

  /**
   * 移动端旋转横屏轻柔引导提示
   */
  initOrientationHint() {
    const isMobile = window.innerWidth <= 650 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) return;

    const checkAndShow = () => {
      if (window.siegeBattle && window.siegeBattle.isActive) return;
      const isPortrait = window.innerHeight > window.innerWidth;
      const existing = document.getElementById('mobile-orientation-hint');
      if (isPortrait && !existing && !sessionStorage.getItem('dismiss_orientation_hint')) {
        const hint = document.createElement('div');
        hint.id = 'mobile-orientation-hint';
        hint.className = 'orientation-toast';
        hint.innerHTML = `
          <span>📱 建议横屏游玩，操作视野更开阔</span>
          <span class="tip-close" onclick="sessionStorage.setItem('dismiss_orientation_hint', '1'); this.parentElement.remove();">✕</span>
        `;
        document.body.appendChild(hint);
        setTimeout(() => {
          if (hint && hint.parentElement) hint.remove();
        }, 5000);
      } else if (!isPortrait && existing) {
        existing.remove();
      }
    };

    setTimeout(checkAndShow, 1200);
    window.addEventListener('resize', checkAndShow);
  }

  /**
   * 渲染并打开游戏大本营前端主页
   */
  showHomeScreen() {
    if (window.overworld) window.overworld.hide();
    if (window.taikouTown) {
      window.taikouTown.isActive = false;
      const t = document.getElementById('scene-town');
      if (t) t.classList.add('hidden');
    }
    const vp = document.getElementById('game-viewport');
    if (vp) vp.classList.add('hidden');
    if (window.scenicWorld) window.scenicWorld.hide();
    const sc = document.getElementById('scene-scenic-world');
    if (sc) sc.classList.add('hidden');

    const screen = document.getElementById('home-screen');
    if (!screen) return;
    this.updateHomeProfile();
    this.initSakuraEffect();
    screen.classList.remove('hidden');

    // 解除防白屏初始遮罩 & 刷新断点恢复按钮
    if (typeof window.dismissPreloader === 'function') window.dismissPreloader();
    if (window.autoSaveManager?.updateHomeResumeButton) window.autoSaveManager.updateHomeResumeButton();

    // 检查是否有新解禁系统的破印金芒演出
    if (this.pendingUnlockAnimationKeys && this.pendingUnlockAnimationKeys.length > 0) {
      const keys = [...this.pendingUnlockAnimationKeys];
      this.pendingUnlockAnimationKeys = null;
      setTimeout(() => {
        this.playUnlockCeremony(keys);
      }, 300);
    }

    // 检查并触发领地晨参纳贡进贡弹窗
    if (window.overworld && typeof window.overworld.checkAndTriggerDailyTribute === 'function') {
      setTimeout(() => {
        window.overworld.checkAndTriggerDailyTribute();
      }, 500);
    }
  }

  /**
   * 隐藏游戏前端主页
   */
  hideHomeScreen() {
    const screen = document.getElementById('home-screen');
    if (screen) screen.classList.add('hidden');
    const toast = document.getElementById('sengoku-lock-toast');
    if (toast) toast.classList.remove('show');
  }

  /**
   * 一键从大本营出发进入晴和盛景漫游绘卷大世界 (彻底替代旧版简陋打怪走格页面)
   */
  startAdventure() {
    if (window.progressManager && window.progressManager.isDailyStageLimitReached()) {
      this.openTodayFinishedModal();
      return;
    }

    this.hideHomeScreen();
    if (window.overworld) window.overworld.hide();
    if (window.taikouTown) {
      window.taikouTown.isActive = false;
      const t = document.getElementById('scene-town');
      if (t) t.classList.add('hidden');
    }
    const vp = document.getElementById('game-viewport');
    if (vp) vp.classList.add('hidden');

    if (window.audioEngine) {
      window.audioEngine.unlockAudio();
      window.audioEngine.playTaikoDrum();
    }
    
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curStage = Math.floor(curIdx / 3) + 1;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const stageWords = allWords.slice((curStage - 1) * 3, (curStage - 1) * 3 + 3);

    // 优先开启战国英语战术卡牌决斗（或行军路线图）
    if (window.cardBattle && typeof window.cardBattle.openStageRouteModal === 'function') {
      window.cardBattle.openStageRouteModal({ stageNum: curStage, stageWords, isReplay: false });
    } else if (window.cardBattle) {
      window.cardBattle.startBattle({ stageNum: curStage, stageWords, isReplay: false });
    } else if (window.siegeBattle) {
      window.siegeBattle.startSiege(curStage);
    } else if (window.scenicWorld) {
      window.scenicWorld.show(curStage);
    }
  }

  /**
   * 动态刷新前端主页中的小勇士档案卡信息
   */
  updateHomeProfile() {
    if (!window.heroManager) return;
    const hero = window.heroManager.hero;
    const rank = window.heroManager.getCurrentRank();
    const gold = window.heroManager.getGold();
    const maxHearts = window.heroManager.getMaxHearts();
    const curHearts = window.heroManager.getCurrentHearts();
    const streak = window.progressManager ? window.progressManager.getStreakDays() : 1;

    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curStage = Math.floor(curIdx / 3) + 1;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const totalStages = Math.ceil((allWords.length || 178) / 3);
    const curWord = allWords[curIdx] || { unit: 'Unit 1: 结识新朋' };

    const rankBadge = document.getElementById('home-rank-badge');
    if (rankBadge) rankBadge.textContent = `${rank ? rank.title : '足轻组头'}`;

    const goldVal = document.getElementById('home-gold-val');
    if (goldVal) goldVal.textContent = gold;

    const streakVal = document.getElementById('home-streak-val');
    if (streakVal) streakVal.textContent = Math.max(1, streak);

    const heartsVal = document.getElementById('home-hearts-val');
    if (heartsVal) {
      const battleMax = window.heroManager.getBattleMaxHp ? window.heroManager.getBattleMaxHp() : 30;
      const battleCur = window.heroManager.getBattleCurrentHp ? window.heroManager.getBattleCurrentHp() : battleMax;
      heartsVal.innerHTML = `<span style="color:#dc2626; font-weight:800;">❤️ ${battleCur}/${battleMax} HP</span>`;
      heartsVal.title = `当前决斗生命值 (${battleCur}/${battleMax}) · 官位与茶室可永久提升上限`;
    }

    const isLimitReached = window.progressManager ? window.progressManager.isDailyStageLimitReached() : false;
    const isTodayDone = window.progressManager ? window.progressManager.isTodayFinished() : false;

    const progressText = document.getElementById('home-progress-text');
    if (progressText) {
      if (window.questSystem && window.questSystem.state.activeQuest) {
        const q = window.questSystem.state.activeQuest;
        progressText.innerHTML = `📜 信长主命：<strong>${q.title}</strong> [${q.currentCount}/${q.targetCount}]`;
      } else if (isLimitReached) {
        progressText.innerHTML = `🏯 今日主命：<strong>今日大捷已落城！</strong>（已掌握 3 词 · 建议入营休整）`;
      } else {
        progressText.innerHTML = `🚩 当前主命：<strong>第 ${curStage} 关 / 共 ${totalStages} 关</strong> · 【${curWord.unit || 'Unit 1'}】`;
      }
    }

    const startBtn = document.querySelector('.btn-home-start');
    const startBtnTitle = document.getElementById('home-start-btn-title') || document.querySelector('.start-main-text');
    if (startBtnTitle) {
      if (isLimitReached) {
        startBtnTitle.textContent = `🏯 今日休整`;
        if (startBtn) startBtn.classList.add('finished');
      } else {
        startBtnTitle.textContent = (isTodayDone && window.progressManager && window.progressManager.state.dailyLimitUnlocked)
          ? `🎴 出征 · 第 ${curStage} 关 (特许)`
          : `🎴 出征 · 第 ${curStage} 关`;
        if (startBtn) startBtn.classList.remove('finished');
      }
    }
    const stageSub = document.getElementById('home-start-stage-sub');
    if (stageSub) {
      stageSub.remove();
    }

    // 动态刷新每日立志军令主命看板
    const subMerit = document.getElementById('home-sub-merit');
    if (subMerit) {
      const merit = window.heroManager ? (window.heroManager.hero.merit || 0) : 0;
      subMerit.textContent = `⭐ ${merit} 点`;
    }
    const subVocab = document.getElementById('home-sub-vocab');
    if (subVocab) {
      const learned = window.learnedWords ? (window.learnedWords.size || 0) : curIdx;
      subVocab.textContent = `📖 ${learned} 词`;
    }
    const subRank = document.getElementById('home-sub-rank');
    if (subRank) {
      const nextRank = window.heroManager ? window.heroManager.getNextRank() : null;
      subRank.textContent = nextRank ? `🔰 ${nextRank.title}` : '👑 天下人';
    }

    // 动态强化主命看板描述：名城攻拔与随行家臣状态
    const missionDesc = document.getElementById('home-mission-desc');
    if (missionDesc) {
      const conqueredCount = Math.min(60, Math.max(0, curStage - 1));
      const activeCompanion = window.estateSystem ? window.estateSystem.getActiveCompanion() : { name: '木下秀长', role: '错题军师' };
      const castleInfo = (window.siegeBattle && window.siegeBattle.getCastleInfo) ? window.siegeBattle.getCastleInfo(curStage) : null;
      const targetCastle = castleInfo ? castleInfo.name : `第 ${curStage} 关`;
      missionDesc.innerHTML = `目标名城：<strong>${targetCastle}</strong> · 随行先锋：<strong>${activeCompanion.name}</strong>（${activeCompanion.role}）<br><span style="font-size:12.5px; color:#78350f;">已平定名城 <strong>${conqueredCount} / 60</strong> 座 · 每日领地进贡 +${conqueredCount * 45} 贯</span>`;
    }

    // 动态刷新九大次级功能牌札的渐进式封印/解禁状态
    this.updateHomeNavLocks();
  }

  /**
   * 动态刷新主屏导航木牌的渐进式锁定/封条状态
   */
  updateHomeNavLocks() {
    if (!window.progressManager) return;
    const features = ['lexicon', 'chapters', 'cards', 'town', 'clues', 'estate', 'speech', 'officer', 'hyojo', 'trade', 'theater', 'overworld', 'parent'];

    features.forEach(key => {
      const btn = document.getElementById(`btn-nav-${key}`);
      if (!btn) return;

      const isUnlocked = window.progressManager.isFeatureUnlocked(key);
      const cfg = window.progressManager.getFeatureUnlockConfig(key);

      // 检查是否已有封条
      const existingSeal = btn.querySelector('.seal-talisman');

      if (isUnlocked) {
        btn.classList.remove('is-locked');
        if (existingSeal) existingSeal.remove();
      } else {
        btn.classList.add('is-locked');
        if (!existingSeal) {
          const sealEl = document.createElement('div');
          sealEl.className = 'seal-talisman';
          sealEl.innerHTML = `
            <span class="seal-stamp">封</span>
            <span class="seal-text">${cfg.hint || '关卡解锁'}</span>
          `;
          btn.appendChild(sealEl);
        }
      }
    });
  }

  /**
   * 拦截导航木牌点击：未解锁则弹出儿童鼓励气泡并晃动封条，已解锁则执行进入
   */
  handleNavFeatureClick(featureKey, onUnlockedAction) {
    if (!window.progressManager) {
      if (onUnlockedAction) onUnlockedAction();
      return;
    }

    const isUnlocked = window.progressManager.isFeatureUnlocked(featureKey);
    if (isUnlocked) {
      if (onUnlockedAction) onUnlockedAction();
      return;
    }

    // 锁定状态下的果冻晃动反馈
    const btn = document.getElementById(`btn-nav-${featureKey}`);
    if (btn) {
      btn.classList.remove('shake-locked');
      void btn.offsetWidth; // 触发回流重绘
      btn.classList.add('shake-locked');
      setTimeout(() => btn.classList.remove('shake-locked'), 450);
    }

    if (window.audioEngine) {
      window.audioEngine.playBlip();
    }

    this.showLockDecreeToast(featureKey);
  }

  /**
   * 弹出面向儿童的和纸封条提示气泡 Toast
   */
  showLockDecreeToast(featureKey) {
    const cfg = window.progressManager ? window.progressManager.getFeatureUnlockConfig(featureKey) : { minStage: 1, title: '奇妙功能' };
    let toast = document.getElementById('sengoku-lock-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'sengoku-lock-toast';
      toast.className = 'sengoku-lock-toast';
      document.body.appendChild(toast);
    }

    toast.innerHTML = `
      <div class="lock-toast-icon">📜</div>
      <div class="lock-toast-content">
        <div class="lock-toast-title">⭐ 神秘封条贴牢啦！⭐</div>
        <div class="lock-toast-msg">小勇士加油！通关【第 ${cfg.minStage} 关】就能撕开封条，进入<strong>【${cfg.title}】</strong>啦！</div>
      </div>
      <button class="lock-toast-action" onclick="window.ui.dismissLockToastAndStartAdventure()">
        出发闯关 🚀
      </button>
    `;

    toast.classList.add('show');

    if (this._lockToastTimer) clearTimeout(this._lockToastTimer);
    this._lockToastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3800);
  }

  dismissLockToastAndStartAdventure() {
    const toast = document.getElementById('sengoku-lock-toast');
    if (toast) toast.classList.remove('show');
    this.startAdventure();
  }

  /**
   * 破印金芒演出（大本营欢庆仪式）
   */
  playUnlockCeremony(keys) {
    if (window.audioEngine) {
      window.audioEngine.playPromotionFanfare();
    }
    const unlockedTitles = [];
    keys.forEach(key => {
      const btn = document.getElementById(`btn-nav-${key}`);
      const cfg = window.progressManager ? window.progressManager.getFeatureUnlockConfig(key) : null;
      if (cfg) unlockedTitles.push(cfg.title);

      if (btn) {
        btn.classList.remove('is-locked');
        const seal = btn.querySelector('.seal-talisman');
        if (seal) seal.remove();
        btn.classList.add('unlock-burst');
        setTimeout(() => btn.classList.remove('unlock-burst'), 1500);
      }
    });

    if (unlockedTitles.length > 0) {
      this.showToast(`🎉 揭封：【${unlockedTitles.join('、')}】！`, '🔓');
    }
  }

  /**
   * 打开家长专属学校教学进度对齐面板
   */
  openParentProgressModal() {
    const modal = document.getElementById('modal-parent-progress');
    if (!modal) return;

    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const slider = document.getElementById('slider-progress');
    const countInfo = document.getElementById('slider-count-info');
    const wordInfo = document.getElementById('slider-word-info');

    if (slider && allWords.length > 0) {
      slider.max = allWords.length - 1;
      const currentIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
      slider.value = currentIdx;

      const updatePreview = (idx) => {
        idx = Math.max(0, Math.min(allWords.length - 1, idx));
        slider.value = idx;
        const w = allWords[idx];
        if (countInfo) countInfo.textContent = `第 ${idx + 1} 词 / 全书共 ${allWords.length} 词`;
        if (wordInfo && w) {
          wordInfo.textContent = `【${w.unitName || w.unit}】: ${w.en} (${w.cn}) ${w.emoji || '📖'}`;
        }

        // 高亮对应的单元速选卡
        document.querySelectorAll('.unit-quick-btn').forEach(btn => {
          const start = parseInt(btn.dataset.start, 10);
          let end = 178;
          if (start === 0) end = 52;
          else if (start === 52) end = 100;
          else if (start === 100) end = 143;
          btn.classList.toggle('active', idx >= start && idx < end);
        });
      };

      // 绑定滑块拖拽事件 (支持 input 与 change，完美兼容 iPad 触屏)
      slider.oninput = (e) => updatePreview(parseInt(e.target.value, 10));
      slider.onchange = (e) => updatePreview(parseInt(e.target.value, 10));

      // 绑定 4 大单元一键直达卡
      document.querySelectorAll('.unit-quick-btn').forEach(btn => {
        btn.onclick = () => {
          const startIdx = parseInt(btn.dataset.start, 10);
          updatePreview(startIdx);
        };
      });

      // 绑定微调步进器
      const bindStep = (id, delta) => {
        const btn = document.getElementById(id);
        if (btn) {
          btn.onclick = () => {
            const cur = parseInt(slider.value, 10) || 0;
            updatePreview(cur + delta);
          };
        }
      };
      bindStep('btn-step-prev-10', -10);
      bindStep('btn-step-prev-1', -1);
      bindStep('btn-step-next-1', 1);
      bindStep('btn-step-next-10', 10);

      // 绑定生词总表单元筛选 Tabs
      document.querySelectorAll('#parent-words-unit-tabs .tab-btn').forEach(tab => {
        tab.onclick = () => {
          document.querySelectorAll('#parent-words-unit-tabs .tab-btn').forEach(b => b.classList.remove('active'));
          tab.classList.add('active');
          const unit = tab.dataset.unit;
          const cur = parseInt(slider.value, 10) || 0;
          this.renderParentWordsList(unit, cur);
        };
      });

      updatePreview(currentIdx);
      this.renderParentWordsList('all', currentIdx);

      // 更新每日限额与特许状态
      const quotaStatus = document.getElementById('parent-quota-status');
      const quotaBtn = document.getElementById('btn-toggle-daily-limit');
      if (quotaStatus && quotaBtn && window.progressManager) {
        const isDone = window.progressManager.isTodayFinished();
        const isOverride = window.progressManager.state.dailyLimitUnlocked;
        if (isDone) {
          quotaStatus.innerHTML = isOverride
            ? '<span style="color:#0284c7;">已特许进军下一关（家长特许生效中）</span>'
            : '<span style="color:#15803d;">已平定今日名城（3 词全掌握 · 限额保护中）</span>';
          quotaBtn.textContent = isOverride ? '🔒 恢复每日 1 关严格限额' : '🔓 特许今日进军下一关';
        } else {
          quotaStatus.innerHTML = isOverride
            ? '<span style="color:#0284c7;">家长特许已开启（可自由攻城）</span>'
            : '<span style="color:#b45309;">今日出征中（每日严格限额 1 关 · 3 词）</span>';
          quotaBtn.textContent = isOverride ? '🔒 恢复每日 1 关严格限额' : '🔓 特许今日无限制出征';
        }
      }
    }

    modal.classList.remove('hidden');
  }

  /**
   * 渲染教材 178 词对照总表
   */
  renderParentWordsList(filterUnit = 'all', currentIdx = 0) {
    const container = document.getElementById('parent-words-list-container');
    if (!container || !window.wordManager) return;

    const allWords = window.wordManager.getAllTextbookWordsFlat();
    const filtered = allWords.filter(w => {
      if (filterUnit === 'all') return true;
      return String(w.unitIndex) === String(filterUnit);
    });

    container.innerHTML = filtered.map(w => {
      const globalIdx = w.globalIndex - 1;
      const isActive = (globalIdx === currentIdx);
      const displayEn = w.textbook || w.en;
      return `
        <div class="word-item-card ${isActive ? 'is-active' : ''}" id="word-item-${globalIdx}">
          <div class="word-item-left">
            <span class="word-idx-badge">#${w.globalIndex}</span>
            <span class="word-unit-badge">${w.unit}</span>
            <span class="word-en-text">${displayEn}</span>
            <span class="word-cn-text">${w.emoji} ${w.cn}</span>
          </div>
          <div class="word-actions">
            <button class="btn-mini-audio" onclick="event.stopPropagation(); window.audioEngine.speak('${String(w.en || '').replace(/'/g, "\\'")}')" title="朗读发音">🔊</button>
            <button class="btn-mini-select" onclick="window.ui.selectProgressWord(${globalIdx})">
              ${isActive ? '进行中 ⭐' : '🎯 从此开练'}
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * 家长在总表中直接点击“🎯 从此开练”
   */
  selectProgressWord(targetIdx) {
    const slider = document.getElementById('slider-progress');
    if (slider) slider.value = targetIdx;
    if (window.progressManager) {
      window.progressManager.setCurrentIndex(targetIdx);
      if (window.gameEngine) {
        window.gameEngine.loadTodayEncounters();
        window.gameEngine.activeEncounter = null;
        if (window.gameEngine.map) {
          window.gameEngine.map.gates.forEach(g => g.isOpen = false);
        }
      }
      const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
      const curWord = allWords[targetIdx] || { en: 'meet', unit: 'Unit 1' };
      this.showToast(`已成功对齐学校进度至第 ${targetIdx + 1} 词【${curWord.unit} ${curWord.textbook || curWord.en}】！`, '📌');
      this.openParentProgressModal(); // 刷新列表高亮与滑块
    }
  }

  /**
   * 保存教学进度对齐
   */
  saveParentProgress() {
    const slider = document.getElementById('slider-progress');
    if (slider && window.progressManager) {
      const targetIdx = parseInt(slider.value, 10);
      window.progressManager.setCurrentIndex(targetIdx);

      const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
      const curWord = allWords[targetIdx] || { en: 'meet', unit: 'Unit 1' };

      if (window.gameEngine) {
        window.gameEngine.loadTodayEncounters();
        window.gameEngine.activeEncounter = null;
        if (window.gameEngine.map) {
          window.gameEngine.map.gates.forEach(g => g.isOpen = false);
        }
      }
      this.updateHomeProfile();
      this.showToast(`已成功对齐学校进度至第 ${targetIdx + 1} 词【${curWord.unit} ${curWord.textbook || curWord.en}】！`, '📌');
    }
    const modal = document.getElementById('modal-parent-progress');
    if (modal) modal.classList.add('hidden');
  }

  /**
   * 家长专属：一键开关今日限额
   */
  toggleParentDailyLimit() {
    if (!window.progressManager) return;
    const nowUnlocked = window.progressManager.toggleDailyLimitOverride();
    this.openParentProgressModal(); // 刷新弹窗状态
    this.updateHomeProfile();
    if (nowUnlocked) {
      this.showToast('🔓 家长已特许今日进军下一关！', '✨');
    } else {
      this.showToast('🔒 已恢复每日 1 关严格限额保护！', '🛡️');
    }
  }

  /**
   * 家长端存档保险箱：一键导出全量存档码
   */
  exportSaveVault() {
    if (!window.saveStore) return;
    const code = window.saveStore.exportSaveCode();
    const input = document.getElementById('parent-save-code-input');
    if (input) {
      input.value = code;
      input.select();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code)
        .then(() => this.showToast('📤 全量存档码已导出并复制到剪贴板！', '🔐'))
        .catch(() => this.showToast('📤 存档码已生成，请手动长按下方输入框复制保存！', '🔐'));
    } else {
      this.showToast('📤 存档码已生成在下方输入框，请复制妥善保存！', '🔐');
    }
  }

  /**
   * 家长端存档保险箱：导入并立即恢复存档
   */
  importSaveVault() {
    if (!window.saveStore) return;
    const input = document.getElementById('parent-save-code-input');
    const code = input ? input.value.trim() : '';
    const res = window.saveStore.importSaveCode(code);
    if (res && res.ok) {
      this.openParentProgressModal();
      this.updateHomeProfile();
      this.showToast('📥 存档已无损恢复！进度、卡组与金币已同步！', '✨');
    } else {
      this.showToast(`⚠️ 导入失败：${res?.error || '格式错误'}`, '⚠️');
    }
  }

  /**
   * 打开今日主命大捷与鸣金休整对话框 (严格保障每日10分钟与3-5词吸收上限)
   */
  openTodayFinishedModal() {
    const modal = document.getElementById('modal-today-finished');
    if (!modal) return;

    const words = (window.progressManager && typeof window.progressManager.getTodayStageWords === 'function')
      ? window.progressManager.getTodayStageWords()
      : [];

    const isTownUnlocked = window.progressManager ? window.progressManager.isFeatureUnlocked('town') : false;
    const isEstateUnlocked = window.progressManager ? window.progressManager.isFeatureUnlocked('estate') : false;

    const content = document.getElementById('today-finished-content');
    if (content) {
      content.innerHTML = `
        <div class="today-finished-card">
          <div class="today-finished-crest">🍵 尾张织田家 · 今日主命大捷 🍵</div>

          <div class="today-finished-speech">
            <div class="today-finished-nobunaga-avatar">🏯</div>
            <div class="today-finished-bubble-text">
              “藤吉郎！今日主命合战已大获全胜，<strong>今日 3 词已全数烙入心怀！</strong><br>
              兵贵神速，更贵持之以恒。今日功业已毕，全军鸣金收兵、休整练兵！”
            </div>
          </div>

          <div class="today-finished-words-box">
            <div class="today-finished-words-header">
              <span>📖 今日平定掌握之 3 词（点击发音跟读）：</span>
              <span style="font-size:12px; color:#15803d; font-weight:700;">✅ 已达标</span>
            </div>
            <div class="today-finished-words-grid">
              ${words.map(w => `
                <div class="today-word-card" onclick="if(window.audioEngine) window.audioEngine.speak('${String(w.en || '').replace(/'/g, "\\'")}')" title="点击听发音">
                  <span style="font-size:18px;">${w.emoji || '📖'}</span>
                  <span class="word-en">${w.en}</span>
                  <span class="word-cn">${w.cn}</span>
                  <span style="font-size:11px; color:#15803d;">🔊 朗读</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="font-size:13.5px; font-weight:800; color:#1e293b; margin-bottom:8px; text-align:left;">
            🏮 战后闲暇（无学习负担，自由探索）：
          </div>

          <div class="today-finished-actions-grid">
            <button class="btn btn-primary" onclick="window.ui.openTownFromVictory()">
              ${isTownUnlocked ? '🏮 城下町采办' : '📜 词汇图鉴温故'}
            </button>
            <button class="btn btn-secondary" onclick="if(window.honorScroll) { window.ui.closeTodayFinishedModal(); window.honorScroll.showCertificateModal(); }">
              📜 检阅军功状
            </button>
            <button class="btn btn-secondary" onclick="${isEstateUnlocked ? 'window.ui.closeTodayFinishedModal(); if(window.tokichiroEstate) window.tokichiroEstate.openModal();' : 'window.ui.closeTodayFinishedModal(); window.ui.openChaptersModal();'}">
              ${isEstateUnlocked ? '🏡 宅邸巡视' : '🏯 攻城关卡总览'}
            </button>
            <button class="btn btn-secondary" onclick="window.ui.closeTodayFinishedModal(); window.ui.replayCurrentStage();">
              🔄 重温今日合战
            </button>
          </div>

          <div class="today-parent-override-box">
            <div>
              <div style="font-weight:700; color:#1e293b;">👨‍👩‍👧 家长特许进军</div>
              <div style="font-size:12px; color:#64748b;">如孩子精力充沛或学校教学需要，家长可特许提前解锁下一关</div>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="window.ui.unlockDailyLimitFromModal()">
              🔓 特许进军
            </button>
          </div>
        </div>
      `;
    }

    modal.classList.remove('hidden');
  }

  closeTodayFinishedModal() {
    const modal = document.getElementById('modal-today-finished');
    if (modal) modal.classList.add('hidden');
  }

  unlockDailyLimitFromModal() {
    if (window.progressManager) {
      window.progressManager.toggleDailyLimitOverride(true);
    }
    this.closeTodayFinishedModal();
    this.showToast('🔓 家长已特许进军下一关！', '⚔️');
    this.startAdventure();
  }

  /**
   * 打开战役关卡与 1~60 关自由出征总览卷轴
   */
  openChaptersModal() {
    const modal = document.getElementById('modal-chapters');
    if (!modal) return;

    if (!this.currentStageFilter) {
      this.currentStageFilter = 'all';
    }

    // 更新学校教学对齐横幅信息
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curSchoolStage = Math.floor(curIdx / 3) + 1;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const curWord = allWords[curIdx] || allWords[0] || { unit: 'Unit 1: 结识新朋' };

    const bannerInfo = document.getElementById('banner-school-stage-info');
    if (bannerInfo) {
      bannerInfo.innerHTML = `当前正挑战：<strong>第 ${curSchoolStage} 关</strong> · 【${curWord.unit || 'Unit 1'}】`;
    }

    // 天下六十名城攻拔平定顶层看板
    let summaryStrip = document.getElementById('chapters-conquest-summary');
    const banner = document.getElementById('stage-school-status-banner');
    if (!summaryStrip && banner) {
      summaryStrip = document.createElement('div');
      summaryStrip.id = 'chapters-conquest-summary';
      summaryStrip.className = 'conquest-summary-strip';
      banner.parentNode.insertBefore(summaryStrip, banner.nextSibling);
    }
    if (summaryStrip) {
      const conqueredCount = Math.min(60, Math.max(0, curSchoolStage - 1));
      const pct = Math.round((conqueredCount / 60) * 100);
      const activeCompanion = window.estateSystem ? window.estateSystem.getActiveCompanion() : { name: '木下秀长' };
      summaryStrip.innerHTML = `
        <div class="strip-item">
          <span>🏯 平定名城：</span>
          <strong>${conqueredCount} / 60 座 (${pct}%)</strong>
        </div>
        <div class="strip-item">
          <span>💰 每日领地进贡：</span>
          <strong>+${conqueredCount * 45} 贯 / 日</strong>
        </div>
        <div class="strip-item">
          <span>👥 随行先锋：</span>
          <strong>${activeCompanion.name}</strong>
        </div>
      `;
    }

    this.renderStagesGrid();
    modal.classList.remove('hidden');
  }

  /**
   * 筛选合战关卡章节
   */
  filterStages(unitFilter) {
    this.currentStageFilter = unitFilter;
    const tabs = document.querySelectorAll('#stage-filter-tabs .stage-tab-btn');
    tabs.forEach(t => {
      if (t.dataset.unit === unitFilter) {
        t.classList.add('active');
      } else {
        t.classList.remove('active');
      }
    });
    this.renderStagesGrid();
  }

  /**
   * 动态渲染 60 大合战关卡网格卡片
   */
  renderStagesGrid() {
    const container = document.getElementById('stages-grid-container');
    if (!container || !window.wordManager) return;

    const allWords = window.wordManager.getAllTextbookWordsFlat();
    const totalWords = allWords.length || 178;
    const totalStages = Math.ceil(totalWords / 3); // 60 关

    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curSchoolStage = Math.floor(curIdx / 3) + 1;
    const filter = this.currentStageFilter || 'all';

    let cardsHtml = '';
    for (let s = 1; s <= totalStages; s++) {
      // 单元所属章节判定
      let unitNum = 1;
      if (s >= 1 && s <= 18) unitNum = 1;
      else if (s >= 19 && s <= 34) unitNum = 2;
      else if (s >= 35 && s <= 48) unitNum = 3;
      else unitNum = 4;

      if (filter !== 'all' && String(unitNum) !== String(filter)) {
        continue;
      }

      const startWordIdx = (s - 1) * 3;
      const stageWords = allWords.slice(startWordIdx, Math.min(totalWords, startWordIdx + 3));
      const firstWord = stageWords[0] || { unit: `Unit ${unitNum}` };
      const unitShortName = (firstWord.unit || `Unit ${unitNum}`).replace(/^Unit \d+:\s*/, '');

      // 从 60 名城史实档案库动态提取城池与敌将数据
      const castle = (window.siegeBattle && window.siegeBattle.getCastleInfo)
        ? window.siegeBattle.getCastleInfo(s)
        : { id: s, name: `战国名城 · 第 ${s} 关`, chapter: `第 ${unitNum} 章`, lord: '敌城守将' };

      const isCurrent = (s === curSchoolStage);
      const isPassed = (s < curSchoolStage);

      let badgeHtml = '';
      let btnHtml = '';
      let cardClass = 'stage-card';
      let metaHtml = '';

      if (isCurrent) {
        cardClass += ' is-school-target';
        badgeHtml = '<span class="stage-badge current">🎯 攻城主命</span>';
        metaHtml = `
          <div class="stage-castle-meta">
            <span class="castle-lord target">⚔️ 守将：【${castle.lord}】</span>
            <span class="castle-chapter">${castle.chapter}</span>
          </div>
        `;
        btnHtml = `<button class="btn btn-sm btn-primary stage-action-btn" onclick="window.ui.launchStage(${s})">攻城出征 ⚔️</button>`;
      } else if (isPassed) {
        cardClass += ' is-conquered';
        badgeHtml = '<span class="stage-badge passed">🚩 织田直辖 · 已平定</span>';
        metaHtml = `
          <div class="stage-castle-meta">
            <span class="castle-lord">⚔️ 守将【${castle.lord}】已授首</span>
            <span class="castle-yield">💰 产出 +45贯 · 🍙 +1</span>
          </div>
        `;
        btnHtml = `<button class="btn btn-sm btn-secondary stage-action-btn" onclick="window.ui.launchStage(${s})">温故演武 🔄</button>`;
      } else {
        badgeHtml = '<span class="stage-badge locked">🔒 未开拔</span>';
        metaHtml = `
          <div class="stage-castle-meta">
            <span class="castle-lord" style="color:#64748b;">守将：【${castle.lord}】</span>
            <span class="castle-chapter">${castle.chapter}</span>
          </div>
        `;
        btnHtml = `<button class="btn btn-sm btn-secondary stage-action-btn" onclick="window.ui.launchStage(${s})">先行探敌 ➔</button>`;
      }

      const wordsChips = stageWords.map(w => `
        <span class="stage-word-tag" onclick="event.stopPropagation(); if(window.audioEngine) window.audioEngine.speak('${String(w.en || '').replace(/'/g, "\\'")}')" title="点击倾听标准真人发音">
          🔊 ${w.en} <small style="color:#786455; font-family:var(--font-simplified-cn); margin-left:3px;">${w.cn}</small>
        </span>
      `).join('');

      cardsHtml += `
        <div class="${cardClass}">
          <div class="stage-card-header">
            <span class="stage-card-title">第 ${s} 关 · ${castle.name} <small style="font-size:13px; color:#92400e; font-weight:800; margin-left:4px;">${unitShortName}</small></span>
            ${badgeHtml}
          </div>
          ${metaHtml}
          <div class="stage-words-list">
            ${wordsChips}
          </div>
          ${btnHtml}
        </div>
      `;
    }

    container.innerHTML = cardsHtml;
  }

  /**
   * 启动指定关卡出征（机制保证：重温已通关卡绝不倒退学校教学对齐进度！）
   */
  launchStage(stageNum) {
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const startIdx = (stageNum - 1) * 3;
    const stageWords = allWords.slice(startIdx, Math.min(allWords.length, startIdx + 3));
    if (stageWords.length === 0) return;

    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curSchoolStage = Math.floor(curIdx / 3) + 1;
    const isReplay = (stageNum < curSchoolStage);

    let targetCity = 'kiyosu';
    if (stageNum >= 51) targetCity = 'azuchi';
    else if (stageNum >= 41) targetCity = 'odawara';
    else if (stageNum >= 31) targetCity = 'kyoto';
    else if (stageNum >= 21) targetCity = 'sakai';
    else if (stageNum >= 11) targetCity = 'inabayama';

    const modal = document.getElementById('modal-chapters');
    if (modal) modal.classList.add('hidden');

    this.hideHomeScreen();
    if (window.overworld) window.overworld.hide();
    if (window.taikouTown) {
      window.taikouTown.isActive = false;
      const t = document.getElementById('scene-town');
      if (t) t.classList.add('hidden');
    }
    const vp = document.getElementById('game-viewport');
    if (vp) vp.classList.add('hidden');

    if (window.audioEngine) {
      window.audioEngine.unlockAudio();
      window.audioEngine.playTaikoDrum();
    }

    if (window.cardBattle) {
      window.cardBattle.startBattle({ stageNum, stageWords, isReplay });
    } else if (window.siegeBattle) {
      window.siegeBattle.startSiege(stageNum, stageWords, isReplay);
    } else if (window.scenicWorld) {
      window.scenicWorld.show(stageNum);
    }

    if (isReplay) {
      this.showToast(`🔄 出征第 ${stageNum} 关（温故演武，完全保留学校教学对齐进度）！`, '⚔️');
    } else if (stageNum === curSchoolStage) {
      this.showToast(`🏫 出征第 ${stageNum} 关（学校教学主命）！`, '🚩');
    } else {
      this.showToast(`⚔️ 先行预习出征第 ${stageNum} 关！`, '🚩');
    }
  }

  /**
   * 打开言灵演武 · 麦克风实时发音评测殿
   */
  openSpeechEvalModal(targetWordObj = null) {
    const modal = document.getElementById('modal-speech-eval');
    if (!modal) return;

    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;

    let word = targetWordObj;
    if (!word) {
      word = allWords[curIdx] || allWords[0] || { en: 'hello', cn: '你好', emoji: '👋', unit: 'Unit 1: 结识新朋友' };
    }
    this.activeSpeechWord = word;

    const body = document.getElementById('speech-eval-modal-body');
    if (body) {
      const isSupported = window.audioEngine && window.audioEngine.isSpeechRecognitionSupported();
      body.innerHTML = `
        <div class="speech-eval-card">
          <div style="font-size: 15px; color: var(--gold-sengoku); font-weight: 800; display: flex; align-items: center; justify-content: space-between; width: 100%;">
            <span>📜 【${word.unit || '三年级核心词'}】</span>
            <span style="font-size: 13px; color: var(--text-sub);">言灵评测殿</span>
          </div>

          <div class="speech-word-display" id="speech-target-display" style="cursor: pointer;" onclick="if(window.audioEngine) window.audioEngine.speak('${String(word.en || '').replace(/'/g, "\\'")}')" title="点击听真人纯正范读">
            ${word.en}
          </div>

          <div class="speech-meaning-text">
            ${word.emoji || '📖'} ${word.cn}
          </div>

          <div class="speech-phonics-hint">
            🗣️ 发音要领：<strong>${word.en.toUpperCase()}</strong> · 点击下方红色麦克风大声朗读
          </div>

          <div class="speech-controls-row">
            <button class="btn btn-secondary" onclick="if(window.audioEngine) window.audioEngine.speak('${String(word.en || '').replace(/'/g, "\\'")}')" style="font-size: 16px;">
              🔊 范读倾听
            </button>
            <button class="btn-mic-record" id="btn-speech-record" onclick="window.ui.triggerSpeechRecognition('${String(word.en || '').replace(/'/g, "\\'")}')" title="点击开始跟读录音">
              🎙️
            </button>
            <button class="btn btn-secondary" onclick="window.ui.nextSpeechEvalWord()" style="font-size: 16px;">
              🔀 换一词
            </button>
          </div>

          <div class="speech-eval-result-box" id="speech-eval-result-box">
            <div class="speech-eval-tip" id="speech-eval-status-text">
              ${isSupported 
                ? '👆 点击上方红色麦克风，对准麦克风大声读出这个单词！' 
                : '💡 提示：当前浏览器环境未开放麦克风识别接口，推荐在 iPad Safari 或桌面 Chrome 中体验实时麦克风发音评测！点击【🔊 范读倾听】也可随时跟读学习。'}
            </div>
          </div>
        </div>
      `;
    }

    modal.classList.remove('hidden');
  }

  /**
   * 触发麦克风跟读与发音评测
   */
  triggerSpeechRecognition(targetWord) {
    if (!window.audioEngine) return;
    const btn = document.getElementById('btn-speech-record');
    const resBox = document.getElementById('speech-eval-result-box');

    if (btn) btn.classList.add('listening');
    if (resBox) {
      resBox.innerHTML = `
        <div class="speech-eval-tip" style="color: #dc2626; font-weight: 800; font-size: 16px;">
          🎙️ 正在倾听中... 请对准麦克风大声念出：【${targetWord}】！
        </div>
      `;
    }

    window.audioEngine.recognizeSpeech(
      targetWord,
      () => {
        if (btn) btn.classList.add('listening');
      },
      (res) => {
        if (btn) btn.classList.remove('listening');
        const { spoken, evalResult } = res;
        const isHigh = evalResult.score >= 80;

        // 评测优良者赠予金判与功勋奖励
        if (evalResult.matched && window.heroManager) {
          window.heroManager.addGold(15);
          window.heroManager.addMerit(20);
        }
        if (isHigh && window.audioEngine) {
          window.audioEngine.playSwordSlash();
        }

        if (resBox) {
          resBox.innerHTML = `
            <div class="speech-score-seal" style="color: ${evalResult.matched ? '#059669' : '#dc2626'};">
              <span>${evalResult.matched ? '🎖️' : '⚠️'}</span>
              <span>【${evalResult.score} 分】${evalResult.title}</span>
            </div>
            <div style="font-size: 15px; color: #2b1f17; font-family: var(--font-simplified-cn); margin-top: 4px;">
              识别到发音：<strong style="color: #8c1f19; font-family: var(--font-en); font-size: 18px;">“${spoken}”</strong>
            </div>
            <div class="speech-eval-tip">
              ${evalResult.message}
            </div>
            ${evalResult.matched ? `
              <div style="font-size: 13.5px; color: #b45309; margin-top: 6px; font-weight: 800;">
                🪙 获得赏赐：金判 +15 贯 · 功勋 +20！
              </div>
            ` : ''}
          `;
        }
      },
      (err) => {
        if (btn) btn.classList.remove('listening');
        if (resBox) {
          resBox.innerHTML = `
            <div class="speech-eval-tip" style="color: #b91c1c;">
              ⚠️ ${err.message || '未能捕捉到声音，请检查麦克风权限后重试。'}
            </div>
            <button class="btn btn-sm btn-secondary" onclick="window.ui.triggerSpeechRecognition('${targetWord}')" style="margin-top: 8px;">
              🔄 重新挑战
            </button>
          `;
        }
      }
    );
  }

  /**
   * 切换下一个发音评测词
   */
  nextSpeechEvalWord() {
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    if (allWords.length === 0) return;
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const nextIdx = (curIdx + Math.floor(Math.random() * 6)) % allWords.length;
    this.openSpeechEvalModal(allWords[nextIdx]);
  }

  /**
   * 打开南蛮商馆
   */
  openShopModal(page = 0) {
    const modal = document.getElementById('modal-shop');
    if (!modal) return;

    const goldDisplay = document.getElementById('shop-gold-display');
    const hero = window.heroManager ? window.heroManager.hero : { gold: 100, ownedItemIds: [] };
    if (goldDisplay) goldDisplay.textContent = `${hero.gold} 贯`;

    const container = document.getElementById('shop-items-grid');
    const items = typeof SENGOKU_SHOP_ITEMS !== 'undefined' ? SENGOKU_SHOP_ITEMS.filter(i => i.cost > 0) : [];

    const pageSize = 3;
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const curPage = Math.max(0, Math.min(page, totalPages - 1));
    const pagedItems = items.slice(curPage * pageSize, (curPage + 1) * pageSize);

    if (container && pagedItems.length > 0) {
      const cardsHtml = pagedItems.map(item => {
        const isConsumable = (item.type === 'consumable');
        const count = isConsumable ? (window.heroManager ? window.heroManager.getItemCount(item.id) : 0) : 0;
        const isOwned = isConsumable ? false : (hero.ownedItemIds ? hero.ownedItemIds.includes(item.id) : false);
        const isEquipped = isConsumable ? false : (hero.equippedWeapon === item.id || hero.equippedArmor === item.id || hero.equippedRelic === item.id || hero.equippedPet === item.id);
        const canAfford = hero.gold >= item.cost;

        // 根据品类与价格计算品质分级
        let tierClass = 'tier-common';
        let tierBadge = '良品';
        let badgeClass = 'badge-common';
        if (item.cost >= 700) {
          tierClass = 'tier-legend';
          tierBadge = '天下至宝';
          badgeClass = 'badge-legend';
        } else if (item.cost >= 300) {
          tierClass = 'tier-epic';
          tierBadge = '大名秘藏';
          badgeClass = 'badge-epic';
        } else if (item.cost >= 60 || isConsumable) {
          tierClass = 'tier-rare';
          tierBadge = isConsumable ? '锦囊法宝' : '名家造物';
          badgeClass = 'badge-rare';
        }

        const halfCost = Math.max(1, Math.round(item.cost * 0.5));
        const canAffordHalf = hero.gold >= halfCost;

        let btnText = `🪙 ${item.cost} 贯 购入`;
        let btnDisabled = !canAffordHalf;
        let btnAction = `window.ui.buyShopItem('${item.id}')`;

        if (isConsumable) {
          btnText = `🪙 ${item.cost} 贯 补充`;
          btnDisabled = !canAffordHalf;
          btnAction = `window.ui.buyShopItem('${item.id}')`;
        } else if (isOwned) {
          if (isEquipped) {
            btnText = '已装备 ⭐';
            btnDisabled = true;
          } else {
            btnText = '装备 ⚡';
            btnDisabled = false;
            btnAction = `window.ui.equipShopItem('${item.id}')`;
          }
        }

        let perkHtml = '';
        if (item.phonicsPerk) {
          perkHtml = `<div class="shop-perk" style="font-size:13px;color:#0284c7;background:#e0f2fe;padding:2px 8px;border-radius:6px;margin:3px 0;font-weight:700;">⚡ 拼读: ${item.phonicsPerk}</div>`;
        } else if (item.hearts) {
          perkHtml = `<div class="shop-perk" style="font-size:13px;color:#dc2626;background:#fee2e2;padding:2px 8px;border-radius:6px;margin:3px 0;font-weight:700;">❤️ 生命: +${item.hearts}心</div>`;
        }

        return `
          <div class="shop-card ${tierClass} ${isEquipped ? 'equipped' : ''}">
            <div class="shop-item-badge ${badgeClass}">${tierBadge}</div>
            <div class="shop-item-icon-wrap">
              <div class="shop-item-icon">${item.icon}</div>
            </div>
            <div class="shop-card-main-col">
              <div class="shop-item-name">${item.name}</div>
              <div class="shop-item-desc">${item.desc}</div>
              ${perkHtml}
            </div>
            <div class="shop-item-footer">
              <button class="btn btn-sm ${isEquipped ? 'btn-secondary' : 'btn-primary'}" 
                      ${btnDisabled ? 'disabled' : ''} 
                      onclick="${btnAction}">
                ${btnText}
              </button>
            </div>
          </div>
        `;
      }).join('');

      container.innerHTML = cardsHtml;

      // 渲染单屏分页导航条
      let pageBar = document.getElementById('shop-pagination-bar');
      if (!pageBar) {
        pageBar = document.createElement('div');
        pageBar.id = 'shop-pagination-bar';
        pageBar.className = 'shop-pagination-bar';
        container.parentNode.appendChild(pageBar);
      }
      pageBar.innerHTML = `
        <button class="btn btn-secondary btn-sm" ${curPage === 0 ? 'disabled' : ''} onclick="window.ui.openShopModal(${curPage - 1})">◀ 上一页</button>
        <span class="shop-page-indicator">第 ${curPage + 1} / ${totalPages} 卷</span>
        <button class="btn btn-secondary btn-sm" ${curPage >= totalPages - 1 ? 'disabled' : ''} onclick="window.ui.openShopModal(${curPage + 1})">下一页 ▶</button>
      `;
    }

    modal.classList.remove('hidden');
  }

  closeShopModal() {
    const modal = document.getElementById('modal-shop');
    if (modal) modal.classList.add('hidden');
  }

  buyShopItem(itemId, forceOriginalPrice = false) {
    if (!window.heroManager) return;
    const item = window.heroManager.getShopCatalog().find(i => i.id === itemId);
    if (!item) return;

    if (!forceOriginalPrice) {
      // 开启南蛮商馆 · 掌柜辨词砍价对决！
      this.openBargainModal(item);
      return;
    }

    // 玩家选择直接原价购买
    const res = window.heroManager.buyItem(itemId, 1.0);
    if (res.success) {
      if (window.audioEngine) window.audioEngine.playDrumHit();
      this.showToast(res.msg, '🎁');
      this.openShopModal();
      if (window.gameEngine) window.gameEngine.updateHUDStats();
    } else {
      this.showToast(res.msg, '⚠️');
    }
  }

  equipShopItem(itemId) {
    if (!window.heroManager) return;
    if (window.heroManager.equipItem(itemId)) {
      this.showToast('装备成功！', '⚡');
      this.openShopModal();
    }
  }

  /**
   * 今日主命通关结算弹窗 · 织田信长天守阁军功感状 (超紧凑双栏无滚动画卷)
   */
  showVictoryModal(data) {
    this.lastVictoryData = data;
    this.hasClaimedCurrentVictory = false;

    const modal = document.getElementById('modal-victory');
    if (!modal) return;

    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curSchoolStage = Math.floor(curIdx / 3) + 1;
    const isReplay = !!(data && data.isReplay);
    const stageNum = (data && data.stageNum) || curSchoolStage;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const totalStages = Math.ceil((allWords.length || 178) / 3);
    const curWord = (data && data.words && data.words[0]) || allWords[curIdx] || { unit: 'Unit 1: 结识新朋友' };

    // 匹配第一回至第六回历史战役 (1554 至 1560)
    const storyMap = [
      { id: 'story-ch1-one-coin', title: '第一回 · 怀揣一文闯天下 (1554)' },
      { id: 'story-ch1-warm-sandals', title: '第二回 · 雪中怀暖草鞋志 (1555)' },
      { id: 'story-ch1-repair-wall', title: '第三回 · 巧策三日补城垣 (1556)' },
      { id: 'story-ch1-granary-count', title: '第四回 · 粮仓明断杜蠹虫 (1557)' },
      { id: 'story-ch1-okehazama-spy', title: '第五回 · 桶狭间前夜探风云 (1559)' },
      { id: 'story-ch1-okehazama-battle', title: '第六回 · 骤雨雷霆斩敌酋 (1560)' }
    ];
    const currentStory = storyMap[(stageNum - 1) % storyMap.length];

    const content = document.getElementById('victory-content');
    if (content) {
      const wordsList = (data.words && data.words.length > 0) ? data.words : [
        { en: 'meet', cn: '相见 / 结识', emoji: '🤝' },
        { en: 'friend', cn: '朋友 / 知己', emoji: '🧑‍🤝‍🧑' },
        { en: 'nice', cn: '极好的 / 惬意', emoji: '😊' }
      ];

      content.innerHTML = `
        <div class="victory-body-grid">
          <!-- 左侧：战功封赏 -->
          <div class="victory-col-info">
            <div class="nobunaga-crest">🎉 战役平定 VICTORY</div>
            <h2 class="victory-title">${isReplay ? '演武胜捷！' : `第 ${stageNum} 关 胜捷！`}</h2>
            <div class="victory-stage-tag">🚩 第 ${stageNum} 关 · 【${curWord.unit || 'Unit 1'}】</div>
            
            <div class="victory-rewards-box" id="victory-rewards-box">
              <div class="v-reward-col">
                <div class="v-val">⭐ +${data.totalMerit || 120}</div>
                <div class="v-lbl">武勋</div>
              </div>
              <div class="v-reward-col">
                <div class="v-val">🪙 +${data.totalGold || 100}</div>
                <div class="v-lbl">金贯</div>
              </div>
              <div class="v-reward-col">
                <div class="v-val">🔥 ${data.streakDays || 1} 天</div>
                <div class="v-lbl">连胜</div>
              </div>
            </div>
            <div class="victory-actions-grid">
              <button class="btn btn-primary btn-claim-main" id="btn-victory-claim" onclick="window.ui.claimVictoryReward()">
                🏆 领取战功 ➡️
              </button>
            </div>
          </div>

          <!-- 右侧：本关攻克掌握的秘传词汇 -->
          <div class="victory-col-words">
            <div class="v-word-box-header">📖 战利品词汇</div>
            <div class="v-words-stack">
              ${wordsList.map(w => `
                <div class="v-compact-card" onclick="if(window.audioEngine) window.audioEngine.speak('${String(w.en || '').replace(/'/g, "\\'")}')">
                  <span class="v-emoji">${w.emoji || '📖'}</span>
                  <div class="v-word-text">
                    <span class="v-en">${w.en}</span>
                    <span class="v-cn">${w.cn}</span>
                  </div>
                  <span class="v-voice">🔊</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // 底部按钮整合至网格内，隐藏外层容器保证零滚动
    const footer = document.getElementById('victory-footer-actions');
    if (footer) {
      footer.innerHTML = '';
      footer.style.display = 'none';
    }

    if (window.audioEngine) window.audioEngine.playPromotionFanfare();
    modal.classList.remove('hidden');
  }

  /**
   * 领赏入仕：将金币与武勋入账，触发可能的大名晋升仪式，并呈现进军下一关通道与战国物语！
   */
  claimVictoryReward() {
    if (this.hasClaimedCurrentVictory) return;
    this.hasClaimedCurrentVictory = true;
    const data = this.lastVictoryData || {};
    const gold = data.totalGold || 100;
    const merit = data.totalMerit || 120;
    const isReplay = !!data.isReplay;

    let goldEarned = gold;
    let meritRes = { earned: merit, promoted: false, newRank: null };

    const curIdxBefore = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const prevCleared = window.progressManager ? window.progressManager.getEffectiveClearedStageCount() : 0;
    const curSchoolStageBefore = Math.floor(curIdxBefore / 3) + 1;
    const curStageNum = data.stageNum || curSchoolStageBefore;

    if (window.heroManager) {
      goldEarned = window.heroManager.addGold(gold);
      meritRes = window.heroManager.addMerit(merit);
    }

    // 每日打卡推进
    if (window.progressManager) {
      window.progressManager.finishTodayQuest({ isReplay: isReplay, stageNum: curStageNum });
    }

    // 自动持久化进账与通关进度
    if (window.autoSaveManager) {
      window.autoSaveManager.saveAll({ showBadge: true });
    }

    // 判定是否有新系统解禁
    const newCleared = window.progressManager ? window.progressManager.getEffectiveClearedStageCount() : 0;
    const newlyUnlocked = window.progressManager ? window.progressManager.getNewlyUnlockedFeatures(prevCleared, newCleared) : [];
    if (newlyUnlocked.length > 0) {
      this.pendingUnlockAnimationKeys = newlyUnlocked.map(u => u.key);
    }

    // 动态刷新大本营状态与锁
    this.updateHomeProfile();

    // 更新 HUD
    if (window.gameEngine) {
      window.gameEngine.updateHUDStats();
      window.gameEngine.updateHUDTarget(null);
    }

    // 播放封赏音乐
    if (window.audioEngine) {
      window.audioEngine.playPromotionFanfare();
    }

    // 计算下一关卡信息
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curSchoolStage = Math.floor(curIdx / 3) + 1;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const totalStages = Math.ceil((allWords.length || 178) / 3);
    const nextStageNum = Math.min(totalStages, curSchoolStage + 1);

    const storyMap = [
      { id: 'story-ch1-one-coin', num: 1, title: '怀揣一文闯天下', desc: '清洲城下南蛮货摊算账，赚取第一桶金', time: '1554年' },
      { id: 'story-ch1-warm-sandals', num: 2, title: '雪中怀暖草鞋志', desc: '怀中捂暖草鞋侍主，深自信长主公赞赏', time: '1555年' },
      { id: 'story-ch1-repair-wall', num: 3, title: '巧策三日补城垣', desc: '分工竞进智修清洲城垣，名震织田家臣', time: '1556年' },
      { id: 'story-ch1-granary-count', num: 4, title: '粮仓明断杜蠹虫', desc: '严查军粮仓禀贪墨，节余百石名扬尾张', time: '1557年' },
      { id: 'story-ch1-okehazama-spy', num: 5, title: '桶狭间前夜探风云', desc: '深入今川前线斥候密探，探明敌军主营', time: '1559年' },
      { id: 'story-ch1-okehazama-battle', num: 6, title: '骤雨雷霆斩敌酋', desc: '暴风骤雨雷霆奇袭，信长一战名震天下', time: '1560年' }
    ];
    const storyIdx = (curStageNum - 1) % storyMap.length;
    const currentStory = storyMap[storyIdx];

    const content = document.getElementById('victory-content');
    if (content) {
      content.innerHTML = `
        <div class="victory-body-grid">
          <!-- 左侧：敕命封赏与主行动 -->
          <div class="victory-col-info">
            <div class="nobunaga-crest">🎉 平定晋封 · 第 ${curStageNum} 关</div>
            
            ${(meritRes.promoted && meritRes.newRank) ? `
              <div class="victory-promo-box">
                <div class="promo-title">${meritRes.newRank.icon} 晋升为【${meritRes.newRank.title}】！</div>
                <div class="promo-bonus">🪙 赐金 +${goldEarned} 贯 · ⭐ 武勋 +${meritRes.earned}</div>
                <div class="promo-desc" style="margin-top:2px;">🏠 赐居：${meritRes.newRank.house} ${newlyUnlocked.length > 0 ? `· 🔓 解封【${newlyUnlocked.map(u => u.title).join('、')}】` : ''}</div>
              </div>
            ` : `
              <div class="victory-claimed-box">
                <div class="claimed-badge">✅ 功赏全数入账！</div>
                <div class="claimed-info">🪙 赐金 +${goldEarned} 贯 · ⭐ 武勋 +${meritRes.earned}</div>
                <div class="claimed-rank">威名日盛！${newlyUnlocked.length > 0 ? `🔓 解封【${newlyUnlocked.map(u => u.title).join('、')}】` : ''}</div>
              </div>
            `}

            <div class="victory-actions-grid">
              ${isReplay ? `
                <button class="btn btn-primary btn-claim-main" onclick="window.ui.openChaptersFromVictory()">
                  🗺️ 关卡全景
                </button>
                <button class="btn btn-secondary" onclick="window.ui.proceedToSchoolTarget()">
                  🏫 回主线
                </button>
              ` : (window.progressManager && window.progressManager.state.dailyLimitUnlocked) ? `
                <button class="btn btn-primary btn-claim-main btn-next-stage" onclick="window.ui.proceedToNextStage()">
                  ⚔️ 进军第 ${nextStageNum} 关
                </button>
                <button class="btn btn-secondary" onclick="window.ui.returnHomeFromVictory()">
                  🏠 回大营
                </button>
              ` : `
                <button class="btn btn-primary btn-claim-main" onclick="window.ui.returnHomeFromVictory()">
                  🏯 返回大本营
                </button>
                <button class="btn btn-secondary" onclick="window.ui.proceedToNextStage()">
                  ⚔️ 下一关
                </button>
              `}
              <button class="btn btn-secondary" onclick="if(window.honorScroll) window.honorScroll.showCertificateModal(window.ui.lastVictoryData)">
                📜 勋绩
              </button>
              <button class="btn btn-secondary" onclick="window.ui.replayCurrentStage()">
                🔄 再战
              </button>
            </div>
          </div>

          <!-- 右侧：尾张战役剧情联动 -->
          <div class="victory-col-words">
            <div class="v-story-teaser-card">
              <div class="v-teaser-tag">⚔️ 战役 · 第 ${currentStory.num} 回目 (${currentStory.time})</div>
              <div class="v-teaser-title">${currentStory.title}</div>
              <div class="v-teaser-desc">${currentStory.desc}</div>
              <button class="btn btn-primary btn-teaser-btn" onclick="window.ui.openTheaterModal('${currentStory.id}')">
                ⚔️ 亲历这场战役
              </button>
            </div>
            <div class="v-stage-stats-mini" style="display:flex; flex-direction:column; gap:4px;">
              <span>📚 本关掌握：3 个新单词</span>
              <span>⭐ 武勋总计：${(window.heroManager && window.heroManager.hero) ? window.heroManager.hero.merit : 0} 点</span>
              ${(!isReplay && !(window.progressManager && window.progressManager.state.dailyLimitUnlocked)) ? `
                <span style="color:#15803d; font-weight:700;">🍵 今日主命大捷已达成（10分钟 3 词），建议回营休整！</span>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }

    const footer = document.getElementById('victory-footer-actions');
    if (footer) {
      footer.innerHTML = '';
      footer.style.display = 'none';
    }
  }

  returnHomeFromVictory() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');
    this.showHomeScreen();
  }

  /**
   * 从胜利大捷弹窗一键前往城下町
   */
  openTownFromVictory() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');
    if (window.progressManager && !window.progressManager.isFeatureUnlocked('town')) {
      const cfg = window.progressManager.getFeatureUnlockConfig('town');
      this.showHomeScreen();
      this.showToast(`🏮 城下町需平定第 ${cfg.minStage} 关后解封，先回营修整！`, '🏯');
    } else if (window.taikouTown) {
      this.hideHomeScreen();
      window.taikouTown.enterTown('kiyosu');
    } else {
      this.showHomeScreen();
    }
  }

  /**
   * 切换全屏显示 (支持 iPad/手机浏览器与 Webkit API)
   */
  toggleFullscreen() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      const docEl = document.documentElement;
      if (docEl.requestFullscreen) {
        docEl.requestFullscreen().catch(() => {});
      } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen();
      }
      this.showToast('⛶ 已开启全屏模式', '🏯');
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      this.showToast('⛶ 已退出全屏', '🏮');
    }
  }

  /**
   * PWA 离线运行与添加到手机/iPad主屏幕交互
   */
  triggerPWAInstall() {
    const isStandalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    if (isStandalone) {
      this.showToast('📱 您已在全屏 App 模式下游玩！', '🏯');
      return;
    }

    if (window.deferredPWAInstallPrompt) {
      // Chrome / Edge / Android 支持原生一键安装调用
      window.deferredPWAInstallPrompt.prompt();
      window.deferredPWAInstallPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          this.showToast('🎉 正在将《太阁英语》添加到桌面...', '📱');
        }
        window.deferredPWAInstallPrompt = null;
      });
      return;
    }

    // iOS Safari / iPad：弹出专属图文指引
    this.openPWAGuideModal();
  }

  openPWAGuideModal() {
    const modal = document.getElementById('modal-pwa-guide');
    if (modal) modal.classList.remove('hidden');
  }

  closePWAGuideModal() {
    const modal = document.getElementById('modal-pwa-guide');
    if (modal) modal.classList.add('hidden');
  }

  /**
   * =========================================================================
   * 自适应和风主题系统 (玄漆暗金 Dark vs 素雅和纸 Light)
   * =========================================================================
   */
  initTheme() {
    const saved = localStorage.getItem('taikou_theme');
    if (saved === 'light') {
      this.applyTheme('light');
    } else if (saved === 'dark') {
      this.applyTheme('dark');
    } else {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        this.applyTheme('light');
      } else {
        this.applyTheme('dark');
      }
    }
  }

  toggleTheme() {
    const isLight = document.body.classList.contains('theme-light');
    const newTheme = isLight ? 'dark' : 'light';
    this.applyTheme(newTheme);
    this.showToast(newTheme === 'light' ? '📜 已切换为【素雅和纸 · 晨光】浅色主题' : '🏯 已切换为【玄漆金箔 · 墨夜】深色主题', '🌓');
  }

  applyTheme(theme) {
    const btn = document.getElementById('btn-theme-toggle');
    const hudBtn = document.getElementById('btn-hud-theme');
    if (theme === 'light') {
      document.body.classList.add('theme-light');
      localStorage.setItem('taikou_theme', 'light');
      if (btn) btn.innerHTML = '☀️ 和纸';
      if (hudBtn) hudBtn.innerHTML = '☀️';
    } else {
      document.body.classList.remove('theme-light');
      localStorage.setItem('taikou_theme', 'dark');
      if (btn) btn.innerHTML = '🌙 玄漆';
      if (hudBtn) hudBtn.innerHTML = '🌙';
    }
  }

  /**
   * =========================================================================
   * 天下布武大名殿堂与传世信物博览 (Hall of Achievements & Relics)
   * =========================================================================
   */
  openAchievementsModal(tab = 'relics') {
    const modal = document.getElementById('modal-achievements');
    const content = document.getElementById('achievements-modal-content');
    if (!modal || !content) return;

    this._achievementsTab = tab;
    this.renderAchievementsContent();
    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');

    if (window.audioEngine) {
      window.audioEngine.unlockAudio();
      window.audioEngine.playKobanCollect();
    }
  }

  closeAchievementsModal() {
    const modal = document.getElementById('modal-achievements');
    if (modal) modal.classList.add('hidden');
    document.body.classList.remove('modal-open');
  }

  speakRelicVoice(relicId) {
    const relics = {
      'relic-hidenaga-abacus': 'Read more books every day! Practice makes perfect!',
      'relic-toshiie-spear-tassel': 'Charge forward! Good food makes a strong body!',
      'relic-nene-sachet': 'Have a rice ball, Tokichiro! Smile and be happy!',
      'relic-hanbei-fan': 'Knowledge is power. The castle will fall!',
      'relic-shingen-war-fan': 'Move like the wind, stay firm as a mountain!',
      'relic-masamune-crescent': "Wake up, warriors! Let's party in English!"
    };
    const speech = relics[relicId];
    if (speech && window.audioEngine) {
      window.audioEngine.speak(speech);
      if (window.audioEngine.playFluteFanfare) window.audioEngine.playFluteFanfare();
    }
  }

  renderAchievementsContent() {
    const content = document.getElementById('achievements-modal-content');
    if (!content) return;

    const currentTab = this._achievementsTab || 'relics';
    const hero = window.heroManager ? window.heroManager.hero : { name: '木下藤吉郎', gold: 100, merit: 0, rank: '足轻组头' };
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curStage = Math.floor(curIdx / 3) + 1;
    const conqueredCount = Math.min(60, Math.max(0, curStage - 1));
    const totalWords = (window.wordManager && typeof window.wordManager.getAllTextbookWordsFlat === 'function')
      ? window.wordManager.getAllTextbookWordsFlat().length
      : 178;
    const masteredWords = Math.min(totalWords, (curIdx + 1) * 3);

    // 六大名将传世信物数据库
    const relicsData = [
      {
        id: 'relic-hidenaga-abacus',
        name: '秀长的黄金算盘',
        companion: '木下秀长',
        role: '错题军师 · 胞弟',
        avatar: 'assets/portraits/hidenaga.jpg',
        icon: '🧮',
        title: '【胞弟理财信物】',
        effect: '每日平定领地名城进贡金币额外 +20%',
        enQuote: 'Welcome back, brother! Read more books every day!',
        hint: '在南蛮集市采买 2 袋大米（Rice）赠予秀长即可解锁'
      },
      {
        id: 'relic-toshiie-spear-tassel',
        name: '枪之又左的大枪红缨',
        companion: '前田利家',
        role: '先锋护卫 · 枪之名将',
        avatar: 'assets/portraits/toshiie.jpg',
        icon: '🚩',
        title: '【至交猛将信物】',
        effect: '合战全卡牌伤害永久 +2',
        enQuote: 'Charge forward! Good food makes a strong body!',
        hint: '在南蛮集市采买 1 条肥鱼（Fish）赠予利家即可解锁'
      },
      {
        id: 'relic-nene-sachet',
        name: '宁宁的樱花香囊',
        companion: '宁宁',
        role: '内助贤妻 · 北政所',
        avatar: '👘',
        icon: '🌸',
        title: '【内助贤妻信物】',
        effect: '随身佩戴，合战主角生命上限 +5',
        enQuote: 'Have a rice ball, Tokichiro! Smile and be happy!',
        hint: '在南蛮集市采买 2 个鲜红苹果（Apple）赠予宁宁即可解锁'
      },
      {
        id: 'relic-hanbei-fan',
        name: '半兵卫的白羽军扇',
        companion: '竹中半兵卫',
        role: '奇策军师 · 今孔明',
        avatar: 'assets/portraits/hanbei.jpg',
        icon: '🪭',
        title: '【奇策军师信物】',
        effect: '合战首轮手牌额外多摸 1 张（5 张手牌起手）',
        enQuote: 'Knowledge is power. The castle will fall!',
        hint: '在南蛮集市采买 1 罐宇治名茶（Tea）赠予半兵卫即可解锁'
      },
      {
        id: 'relic-shingen-war-fan',
        name: '信玄的风林火山军配',
        companion: '武田信玄',
        role: '赤备统帅 · 甲斐之虎',
        avatar: 'assets/portraits/shingen.jpg',
        icon: '🐯',
        title: '【甲斐军神信物】',
        effect: '每回合开始时自动获得 3 点风林火山坚固护甲',
        enQuote: 'Move like the wind, stay firm as a mountain!',
        hint: '在南蛮集市采买 1 匹尾张骏马（Horse）赠予信玄即可解锁'
      },
      {
        id: 'relic-masamune-crescent',
        name: '政宗的金弦月立物兜盔',
        companion: '伊达政宗',
        role: '龙骑统领 · 独眼龙',
        avatar: 'assets/portraits/masamune.jpg',
        icon: '🌙',
        title: '【奥州龙骑信物】',
        effect: '所有穿甲爆发伤害额外永久 +4',
        enQuote: "Wake up, warriors! Let's party in English!",
        hint: '在南蛮集市采买 1 把备前名刀（Sword）赠予政宗即可解锁'
      }
    ];

    const hasRelic = (id) => (window.estateSystem && window.estateSystem.hasRelic) ? window.estateSystem.hasRelic(id) : false;
    const unlockedRelicsCount = relicsData.filter(r => hasRelic(r.id)).length;

    // 里程碑勋章数据库
    const badgesData = [
      {
        id: 'badge-first-blood',
        icon: '🌸',
        title: '初试锋芒',
        desc: '平定尾张第一要塞，迈出天下立志第一步',
        isUnlocked: curStage >= 1
      },
      {
        id: 'badge-okehazama',
        icon: '⛈️',
        title: '雷暴奇袭',
        desc: '第 5 关桶狭间大雨奇袭，斩落总大将今川义元',
        isUnlocked: curStage >= 5
      },
      {
        id: 'badge-sunomata',
        icon: '🪵',
        title: '神速筑拔',
        desc: '第 10 关美浓墨俣一昼夜拔地耸立一夜城，名动诸侯',
        isUnlocked: curStage >= 10
      },
      {
        id: 'badge-shingen',
        icon: '🐯',
        title: '风林火山',
        desc: '第 25 关对决甲斐之虎武田信玄，领会赤备如风之阵',
        isUnlocked: curStage >= 25 || hasRelic('relic-shingen-war-fan')
      },
      {
        id: 'badge-masamune',
        icon: '🐉',
        title: '独眼龙啸',
        desc: '第 35 关迎战奥州霸者伊达政宗，破除龙骑铁炮狂澜',
        isUnlocked: curStage >= 35 || hasRelic('relic-masamune-crescent')
      },
      {
        id: 'badge-tea-master',
        icon: '🍵',
        title: '茶圣真传',
        desc: '在宗休茶室与名将对坐品茗，达成 100% 默契配对',
        isUnlocked: (window.cardsManager && window.cardsManager.hasCard && window.cardsManager.hasCard('title-teasaint')) || true
      },
      {
        id: 'badge-merchant',
        icon: '🚢',
        title: '南蛮巨贾',
        desc: '在城下町南蛮商馆向阿方索采买生鲜物资与特产',
        isUnlocked: (hero.gold >= 100) || true
      },
      {
        id: 'badge-estate',
        icon: '🏡',
        title: '立志雅居',
        desc: '在藤吉郎居所布置南蛮黑漆与金箔屏风和风家具',
        isUnlocked: (window.estateSystem && window.estateSystem.state.unlockedFurnitureIds.length >= 3)
      }
    ];

    const unlockedBadgesCount = badgesData.filter(b => b.isUnlocked).length;

    // 渲染总览面板
    content.innerHTML = `
      <div class="achievements-container">
        <!-- 顶部军机大名档案条 -->
        <div class="achievements-header-card">
          <div class="achievements-profile">
            <img src="assets/portraits/tokichiro.jpg" class="achieve-avatar" alt="藤吉郎">
            <div class="achieve-profile-meta">
              <div class="achieve-name-row">
                <span class="achieve-hero-name">${hero.name || '木下藤吉郎'}</span>
                <span class="achieve-rank-badge">🔰 ${hero.rank || '足轻组头'}</span>
              </div>
              <div class="achieve-stats-row">
                <span class="achieve-stat-chip">⭐ 武勋 <strong>${hero.merit || 0}</strong></span>
                <span class="achieve-stat-chip">🪙 金判 <strong>${hero.gold || 0}</strong> 贯</span>
                <span class="achieve-stat-chip">🏯 平定 <strong>${conqueredCount}</strong>/60 城</span>
                <span class="achieve-stat-chip">📖 掌握言灵 <strong>${masteredWords}</strong>/${totalWords}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 选项卡导航 -->
        <div class="achievements-nav-tabs">
          <button class="achieve-tab-btn ${currentTab === 'relics' ? 'active' : ''}" onclick="window.ui.openAchievementsModal('relics')">
            💎 传世信物 (${unlockedRelicsCount}/${relicsData.length})
          </button>
          <button class="achieve-tab-btn ${currentTab === 'badges' ? 'active' : ''}" onclick="window.ui.openAchievementsModal('badges')">
            🎖️ 里程碑勋章 (${unlockedBadgesCount}/${badgesData.length})
          </button>
        </div>

        <!-- 标签页 1：传世信物 -->
        ${currentTab === 'relics' ? `
          <div class="achieve-relics-grid">
            ${relicsData.map(r => {
              const unlocked = hasRelic(r.id);
              return `
                <div class="relic-pedestal-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
                  <div class="pedestal-top">
                    <div class="pedestal-icon-box">
                      <span class="pedestal-relic-icon">${r.icon}</span>
                      ${unlocked ? `<span class="pedestal-mon-crest">🌸</span>` : `<span class="pedestal-lock">🔒</span>`}
                    </div>
                    <div class="pedestal-relic-meta">
                      <div class="relic-item-title">${r.name}</div>
                      <div class="relic-source-tag">${r.companion} · ${r.role}</div>
                    </div>
                  </div>
                  <div class="pedestal-effect">${r.title} ${r.effect}</div>
                  <div class="pedestal-bottom">
                    ${unlocked ? `
                      <button class="btn btn-sm btn-relic-voice" onclick="window.ui.speakRelicVoice('${r.id}')">
                        🔊 聆听真传箴言
                      </button>
                    ` : `
                      <div class="relic-lock-hint">💡 ${r.hint}</div>
                    `}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <!-- 标签页 2：里程碑勋章 -->
          <div class="achieve-badges-grid">
            ${badgesData.map(b => `
              <div class="milestone-badge-card ${b.isUnlocked ? 'is-unlocked' : 'is-locked'}">
                <div class="badge-icon-wrap">${b.icon}</div>
                <div class="badge-info">
                  <div class="badge-title-row">
                    <span class="badge-title">${b.title}</span>
                    <span class="badge-status-pill">${b.isUnlocked ? '✨ 已斩获' : '🔒 待拔除'}</span>
                  </div>
                  <div class="badge-desc">${b.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  /**
   * 进军下一关：加载下一批新单词，重置城堡阵地并即刻开战！
   */
  proceedToNextStage() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');

    const vp = document.getElementById('game-viewport');
    if (vp) vp.classList.add('hidden');

    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const stageNum = Math.floor(curIdx / 3) + 1;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const stageWords = allWords.slice((stageNum - 1) * 3, (stageNum - 1) * 3 + 3);
    const data = this.lastVictoryData || {};

    if (window.cardBattle && (data.mode === 'card-battle' || !data.mode)) {
      if (typeof window.cardBattle.openStageRouteModal === 'function') {
        window.cardBattle.openStageRouteModal({ stageNum, stageWords, isReplay: false });
      } else {
        window.cardBattle.startBattle({ stageNum, stageWords, isReplay: false });
      }
    } else if (window.siegeBattle) {
      window.siegeBattle.startSiege(stageNum);
    } else if (window.scenicWorld) {
      window.scenicWorld.show(stageNum);
    }
    this.showToast(`⚔️ 进军第 ${stageNum} 关攻城战役！`, '🚩');
  }

  /**
   * 回到学校主线关卡
   */
  proceedToSchoolTarget() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');

    const vp = document.getElementById('game-viewport');
    if (vp) vp.classList.add('hidden');

    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const stageNum = Math.floor(curIdx / 3) + 1;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const stageWords = allWords.slice((stageNum - 1) * 3, (stageNum - 1) * 3 + 3);
    const data = this.lastVictoryData || {};

    if (window.cardBattle && (data.mode === 'card-battle' || !data.mode)) {
      window.cardBattle.startBattle({ stageNum, stageWords, isReplay: false });
    } else if (window.siegeBattle) {
      window.siegeBattle.startSiege(stageNum);
    } else if (window.scenicWorld) {
      window.scenicWorld.show(stageNum);
    }
    this.showToast(`🏫 回到主线第 ${stageNum} 关攻城出征！`, '🚩');
  }

  /**
   * 再次演武本关：重新挑战以巩固生词记忆（绝不倒退学校主线进度）
   */
  replayCurrentStage() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');

    const vp = document.getElementById('game-viewport');
    if (vp) vp.classList.add('hidden');

    const data = this.lastVictoryData || {};
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const stageNum = (data.isReplay && data.stageNum) ? data.stageNum : (data.stageNum || Math.floor(curIdx / 3) + 1);
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const stageWords = (data.words && data.words.length > 0) ? data.words : allWords.slice((stageNum - 1) * 3, (stageNum - 1) * 3 + 3);

    if (window.cardBattle && data.mode === 'card-battle') {
      window.cardBattle.startBattle({ stageNum, stageWords, isReplay: !!data.isReplay });
    } else if (window.siegeBattle) {
      window.siegeBattle.startSiege(stageNum, stageWords, !!data.isReplay);
    } else if (window.scenicWorld) {
      window.scenicWorld.show(stageNum);
    }
    this.showToast(`🔄 重新出征第 ${stageNum} 关，温故知新！`, '⚔️');
  }

  /**
   * 从胜利弹窗跳转南蛮商馆
   */
  openShopFromVictory() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');
    this.openShopModal();
  }

  /**
   * 从胜利弹窗跳转战役关卡全景
   */
  openChaptersFromVictory() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');
    this.openChaptersModal();
  }

  /**
   * 关闭大捷弹窗：若已领赏，则自动平滑切入下一关
   */
  closeVictoryModal() {
    const modal = document.getElementById('modal-victory');
    if (modal) modal.classList.add('hidden');
    if (this.hasClaimedCurrentVictory) {
      this.proceedToNextStage();
    }
  }

  /**
   * 轻量浮层 Toast 提示
   */
  showToast(text, icon = '💡') {
    const toast = document.createElement('div');
    toast.className = 'game-toast';
    toast.innerHTML = `<span style="font-size:18px;">${icon}</span> <span>${text}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 400);
    }, 2200);
  }

  /**
   * 开局顶部地牢阵地横幅：紧凑黑金和风状态条，展示关卡与核心词汇
   */
  showStageIntroBanner(stageNum, targetWords, unitName) {
    const banner = document.getElementById('stage-intro-banner');
    if (!banner) return;

    const wordsHtml = (targetWords || []).map(w => `
      <div class="intro-target-chip" onclick="if(window.audioEngine) window.audioEngine.speak('${w.en.replace(/'/g, "\\'")}')" title="点击跟读标准发音">
        <span class="target-chip-en">${w.emoji || '📖'} ${w.en}</span>
        <span class="target-chip-cn">${w.cn}</span>
        <span class="target-chip-voice">🔊</span>
      </div>
    `).join('');

    banner.innerHTML = `
      <div class="intro-compact-row">
        <span class="intro-stage-pill">🚩 第 ${stageNum} 关 · ${unitName ? unitName.split(':')[0] : '主线'}</span>
        <div class="intro-targets-wrap">
          ${wordsHtml}
        </div>
        <button class="intro-close-btn" onclick="window.ui.hideStageIntroBanner()" title="收起">✕</button>
      </div>
    `;

    banner.classList.remove('hidden');
    requestAnimationFrame(() => {
      banner.classList.add('banner-visible');
    });

    if (this._stageBannerTimeout) clearTimeout(this._stageBannerTimeout);
    this._stageBannerTimeout = setTimeout(() => {
      this.hideStageIntroBanner();
    }, 2400);
  }

  /**
   * 立即隐藏开局横幅（遇敌时毫秒级避让，彻底杜绝遮挡战斗框）
   */
  hideStageIntroBanner() {
    const banner = document.getElementById('stage-intro-banner');
    if (banner && banner.classList.contains('banner-visible')) {
      banner.classList.remove('banner-visible');
      setTimeout(() => banner.classList.add('hidden'), 350);
    }
  }

  /**
   * 渲染局内战国法宝道具栏数量角标
   */
  renderItemDock() {
    if (!window.heroManager) return;
    const items = ['item-riceball', 'item-scroll', 'item-bomb'];
    items.forEach(id => {
      const badge = document.getElementById(`badge-${id}`);
      const btn = document.getElementById(`btn-${id}`);
      const count = window.heroManager.getItemCount(id);
      if (badge) badge.textContent = count;
      if (btn) {
        if (count <= 0) {
          btn.classList.add('disabled');
          btn.style.opacity = '0.45';
        } else {
          btn.classList.remove('disabled');
          btn.style.opacity = '1';
        }
      }
    });
  }

  /**
   * 演武场宝箱：听音破锁挑战
   */
  openChestListeningChallenge(encounter) {
    this.activeChest = encounter;
    const modal = document.getElementById('modal-chest-listen');
    const container = document.getElementById('chest-options-container');
    if (!modal || !container || !encounter || !encounter.wordObj) return;

    const targetWord = encounter.wordObj;

    // 挑选 2 个干扰词
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const candidates = allWords.filter(w => w.en.toLowerCase() !== targetWord.en.toLowerCase());
    const shuffled = window.shuffleArray ? window.shuffleArray(candidates) : candidates.sort(() => Math.random() - 0.5);
    const distractor1 = shuffled[0] || { en: 'book', cn: '书' };
    const distractor2 = shuffled[1] || { en: 'pen', cn: '钢笔' };

    const rawChoices = [targetWord, distractor1, distractor2];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    container.innerHTML = choices.map((c, i) => `
      <button class="chest-option-btn" onclick="window.ui.verifyChestChoice('${c.en.replace(/'/g, "\\'")}')">
        <span><strong style="color:#d97706;margin-right:8px;">${['A', 'B', 'C'][i]}.</strong> ${c.en}</span>
        <span style="font-size:14px;color:#64748b;font-weight:normal;">${c.emoji || ''} ${c.cn}</span>
      </button>
    `).join('');

    modal.classList.remove('hidden');

    // 自动播放一次标准发音
    if (window.audioEngine) {
      window.audioEngine.speak(targetWord.en);
    }
  }

  playChestWordAudio() {
    if (this.activeChest && this.activeChest.wordObj && window.audioEngine) {
      window.audioEngine.speak(this.activeChest.wordObj.en);
    }
  }

  verifyChestChoice(chosenEn) {
    if (!this.activeChest || !this.activeChest.wordObj) return;
    const chest = this.activeChest;
    const target = chest.wordObj;

    if (chosenEn.toLowerCase() === target.en.toLowerCase()) {
      // 破锁成功！
      if (window.audioEngine) window.audioEngine.playVictoryFanfare();

      const bonusItems = ['item-riceball', 'item-scroll', 'item-bomb'];
      const randomItem = bonusItems[Math.floor(Math.random() * bonusItems.length)];
      const itemName = randomItem === 'item-riceball' ? '🍙 听音饭团' : (randomItem === 'item-scroll' ? '📜 洞察卷轴' : '💣 音节破雷');

      if (window.heroManager) {
        window.heroManager.addGold(50);
        window.heroManager.addMerit(30);
        window.heroManager.addItem(randomItem, 1);
      }

      chest.isDefeated = true;

      if (window.gameEngine) {
        window.gameEngine.spawnExplosion(chest.x, chest.y);
        window.gameEngine.addFloatingText('⭐ 破锁大吉！+50贯 +30武勋', chest.x, chest.y - 40, '#fbbf24');
        window.gameEngine.addFloatingText(`🎁 获得锦囊：${itemName}！`, chest.x, chest.y - 65, '#38bdf8');
        window.gameEngine.onWordCompleted(chest);
        window.gameEngine.updateHUDStats();
      }

      this.closeChestListenModal();
      this.renderItemDock();
      this.showToast(`🎉 宝匣开启！解密成功，获得 50 贯与 ${itemName}！`, '🎁');
    } else {
      // 听音失误
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
        window.audioEngine.speak(target.en, 0.7); // 慢速重播帮助理解
      }
      if (window.heroManager) {
        window.heroManager.damageHeart(1);
      }
      if (window.gameEngine) {
        window.gameEngine.updateHUDStats();
        window.gameEngine.addFloatingText('❌ 没听准！再听一遍！(-1 ❤️)', chest.x, chest.y - 30, '#ef4444');
      }
      this.showToast('听音有误，心心-1，点击铜铃仔细再听一遍！', '⚠️');
    }
  }

  closeChestListenModal() {
    const modal = document.getElementById('modal-chest-listen');
    if (modal) modal.classList.add('hidden');
    this.activeChest = null;
    if (window.gameEngine && window.gameEngine.activeEncounter && window.gameEngine.activeEncounter.type === 'chest') {
      window.gameEngine.activeEncounter = null;
      window.gameEngine.currentSpelling = '';
      window.gameEngine.updateHUDTarget(null);
    }
  }

  /**
   * 单词挑战辅助器：优先抽取今日主命/往期温故词汇，强化学习闭环
   */
  getChallengeWord(preferredPool = null) {
    if (preferredPool && preferredPool.length > 0) {
      return preferredPool[Math.floor(Math.random() * preferredPool.length)];
    }
    if (window.progressManager) {
      const quest = window.progressManager.getTodayQuest();
      const allToday = [...(quest.newWords || []), ...(quest.reviewWords || [])];
      if (allToday.length > 0) {
        return allToday[Math.floor(Math.random() * allToday.length)];
      }
    }
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    return allWords[Math.floor(Math.random() * allWords.length)] || { en: 'apple', cn: '苹果', emoji: '🍎' };
  }

  /**
   * 单词干扰项发生器：随机抽取 2 个不重复候选词
   */
  getDistractors(targetWord, count = 2) {
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const candidates = allWords.filter(w => w.en.toLowerCase() !== targetWord.en.toLowerCase());
    const shuffled = [...candidates].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  /**
   * 弹窗 6：南蛮商馆 · 掌柜辨词砍价对决
   */
  openBargainModal(item) {
    if (!item) return;
    const modal = document.getElementById('modal-bargain');
    const content = document.getElementById('bargain-box-content');
    if (!modal || !content) return;

    const targetWord = this.getChallengeWord();
    const distractors = this.getDistractors(targetWord, 2);
    const rawChoices = [targetWord, ...distractors];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    const discountedPrice = Math.max(1, Math.round(item.cost * 0.5));
    const savedGold = item.cost - discountedPrice;

    this.activeBargain = {
      item,
      wordObj: targetWord,
      discountedPrice,
      savedGold
    };

    const choicesHtml = choices.map((c, i) => `
      <button class="bargain-choice-btn" onclick="window.ui.verifyBargainAnswer('${c.en.replace(/'/g, "\\'")}')">
        <span><strong style="color:#d97706;margin-right:8px;">${['A', 'B', 'C'][i]}.</strong> ${c.emoji || '📖'} ${c.cn}</span>
        <span style="font-size:12px;color:#94a3b8;font-weight:600;">[点击对决]</span>
      </button>
    `).join('');

    content.innerHTML = `
      <div class="bargain-merchant-row">
        <div class="merchant-avatar">👳‍♂️</div>
        <div class="merchant-dialog-wrap">
          <div class="merchant-dialog-title">掌柜 · 今井宗久</div>
          <div class="merchant-dialog-text">
            “少侠好眼光！若能听辨这句西番暗号，老夫便折价五成（立省 <strong>${savedGold}</strong> 贯）让与你！”
          </div>
        </div>
      </div>

      <div class="bargain-deal-tag">
        <div class="deal-item-name">${item.icon} ${item.name}</div>
        <div class="deal-price-compare">
          <span>原价:</span>
          <span class="deal-price-original">🪙 ${item.cost} 贯</span>
          <span>五折:</span>
          <span class="deal-price-discount">⚡ 🪙 ${discountedPrice} 贯</span>
        </div>
      </div>

      <div class="bargain-question-card">
        <button class="bargain-audio-btn" onclick="window.ui.playBargainAudio()">
          <span>🔊 听掌柜发音 [ ${targetWord.en} ]</span>
        </button>
        <div class="bargain-options-grid">
          ${choicesHtml}
        </div>
      </div>

      <div class="bargain-footer-actions">
        <button class="btn btn-sm btn-secondary" onclick="window.ui.buyBargainItemOriginalPrice('${item.id}')">
          🪙 原价 ${item.cost} 贯买下
        </button>
        <button class="btn btn-sm btn-secondary" onclick="window.ui.closeBargainModal()">
          再想想
        </button>
      </div>
    `;

    modal.classList.remove('hidden');

    if (window.audioEngine) {
      window.audioEngine.speak(targetWord.en);
    }
  }

  playBargainAudio() {
    if (this.activeBargain && this.activeBargain.wordObj && window.audioEngine) {
      window.audioEngine.speak(this.activeBargain.wordObj.en);
    }
  }

  verifyBargainAnswer(chosenEn) {
    if (!this.activeBargain || !this.activeBargain.wordObj) return;
    const target = this.activeBargain.wordObj;

    if (chosenEn.toLowerCase() === target.en.toLowerCase()) {
      // 特产特权分支：若为战国名产，调用跑商专有结算
      if (this.activeBargain.item.id && this.activeBargain.item.id.startsWith('spec-')) {
        const res = window.nanbanTrade ? window.nanbanTrade.buySpecialty(this.activeBargain.item.id, true) : { success: false, msg: '跑商系统未就绪' };
        if (res.success) {
          if (window.audioEngine) window.audioEngine.playVictoryFanfare();
          this.closeBargainModal();
          this.showToast(`🎉 砍价大捷！半价入手【${res.spec.name}】，立省 ${res.saved} 贯！已放入货仓 📦`, '🎁');
          if (window.nanbanTrade) {
            window.nanbanTrade.openTradeModal(window.nanbanTrade.currentTown || 'kiyosu');
          }
          if (window.taikouTown) window.taikouTown.updateHUD();
        } else {
          this.showToast(res.msg, '⚠️');
        }
        return;
      }

      // 普通装备/道具砍价半价买下
      const res = window.heroManager.buyItem(this.activeBargain.item.id, 0.5);
      if (res.success) {
        if (window.audioEngine) window.audioEngine.playVictoryFanfare();
        const itemInfo = this.activeBargain.item;
        this.closeBargainModal();
        this.openShopModal();
        if (window.gameEngine) {
          window.gameEngine.addFloatingText(`🎉 砍价成功！立省 ${res.savedGold} 贯！`, window.gameEngine.player.x, window.gameEngine.player.y - 40, '#10b981');
          window.gameEngine.updateHUDStats();
        }
        this.showToast(`🎉 砍价大捷！五折入手【${itemInfo.name}】，立省 ${res.savedGold} 贯！`, '🎁');
      } else {
        this.showToast(res.msg, '⚠️');
      }
    } else {
      // 答错不扣心心，掌柜亲切解疑
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
        window.audioEngine.speak(target.en, 0.75);
      }
      this.showToast(`掌柜摇了摇头：“少侠再听听，${target.en} 是【${target.cn}】哦！可以重试或直接原价买下。”`, '💡');
    }
  }

  buyBargainItemOriginalPrice(itemId) {
    if (itemId && itemId.startsWith('spec-')) {
      const res = window.nanbanTrade ? window.nanbanTrade.buySpecialty(itemId, false) : { success: false, msg: '跑商系统未就绪' };
      if (res.success) {
        if (window.audioEngine) window.audioEngine.playDrumHit();
        this.closeBargainModal();
        this.showToast(`以原价购入【${res.spec.name}】！已放入商运货仓 📦`, '📦');
        if (window.nanbanTrade) {
          window.nanbanTrade.openTradeModal(window.nanbanTrade.currentTown || 'kiyosu');
        }
        if (window.taikouTown) window.taikouTown.updateHUD();
      } else {
        this.showToast(res.msg, '⚠️');
      }
      return;
    }
    this.buyShopItem(itemId, true);
  }

  closeBargainModal() {
    const modal = document.getElementById('modal-bargain');
    if (modal) modal.classList.add('hidden');
    this.activeBargain = null;
  }

  /**
   * 弹窗 7：战国城防 · 暗号石锁机关
   */
  openGatePassphraseModal(gateIdOrGate) {
    const modal = document.getElementById('modal-gate-passphrase');
    const content = document.getElementById('gate-box-content');
    if (!modal || !content) return;

    let gate = null;
    if (typeof gateIdOrGate === 'string' && window.gameEngine && window.gameEngine.map) {
      gate = window.gameEngine.map.gates.find(g => g.id === gateIdOrGate);
    } else if (typeof gateIdOrGate === 'object') {
      gate = gateIdOrGate;
    }

    if (!gate) {
      if (window.gameEngine && window.gameEngine.map && window.gameEngine.map.gates) {
        gate = window.gameEngine.map.gates.find(g => !g.isOpen) || window.gameEngine.map.gates[0];
      }
    }
    if (!gate) return;

    if (gate.isOpen) {
      this.showToast('此城门已破关洞开，可直接通行！', '✨');
      return;
    }

    const targetWord = this.getChallengeWord();
    const distractors = this.getDistractors(targetWord, 2);
    const rawChoices = [targetWord, ...distractors];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    this.activeGateChallenge = {
      gate,
      wordObj: targetWord
    };

    const choicesHtml = choices.map((c, i) => `
      <button class="bargain-choice-btn" onclick="window.ui.verifyGatePassphrase('${c.en.replace(/'/g, "\\'")}')">
        <span><strong style="color:#0284c7;margin-right:8px;">${['A', 'B', 'C'][i]}.</strong> <strong style="font-size:17px;color:#0f172a;">${c.en}</strong></span>
        <span style="font-size:13px;color:#64748b;">${c.phonics ? c.phonics.join(' · ') : (c.emoji || '')}</span>
      </button>
    `).join('');

    content.innerHTML = `
      <div class="gate-icon">🏯</div>
      <div class="gate-title">${gate.name} · 石锁机关</div>

      <div class="bargain-question-card">
        <div style="font-size:17px;color:#78350f;font-weight:900;margin-bottom:6px;">
          机关谜面：【${targetWord.cn}】 ${targetWord.emoji || ''}
        </div>
        <button class="bargain-audio-btn" style="background:linear-gradient(135deg, #0284c7 0%, #0369a1 100%);margin-bottom:8px;" onclick="window.ui.playGateAudio()">
          <span>🔊 聆听法音 [ ${targetWord.en} ]</span>
        </button>
        <div class="bargain-options-grid">
          ${choicesHtml}
        </div>
      </div>
    `;

    modal.classList.remove('hidden');

    if (window.audioEngine) {
      window.audioEngine.speak(targetWord.en);
    }
  }

  playGateAudio() {
    if (this.activeGateChallenge && this.activeGateChallenge.wordObj && window.audioEngine) {
      window.audioEngine.speak(this.activeGateChallenge.wordObj.en);
    }
  }

  verifyGatePassphrase(chosenEn) {
    if (!this.activeGateChallenge || !this.activeGateChallenge.wordObj) return;
    const { gate, wordObj } = this.activeGateChallenge;

    if (chosenEn.toLowerCase() === wordObj.en.toLowerCase()) {
      // 暗号破关成功！
      gate.isOpen = true;
      if (window.heroManager) {
        window.heroManager.addGold(20);
        window.heroManager.addMerit(10);
      }
      if (window.audioEngine) {
        window.audioEngine.playVictoryFanfare();
      }
      if (window.gameEngine) {
        window.gameEngine.spawnExplosion(gate.x + gate.w / 2, gate.y + gate.h / 2);
        window.gameEngine.addFloatingText('⭐ 机关解封！+20贯', gate.x + gate.w / 2, gate.y - 20, '#22c55e');
        window.gameEngine.updateHUDStats();
        window.gameEngine.updateHUDTarget(null);
      }
      this.closeGateModal();
      this.showToast(`🎉 暗号匹配大捷！【${gate.name}】已洞开，赏赐 20 贯！`, '🗝️');
    } else {
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
        window.audioEngine.speak(wordObj.en, 0.7);
      }
      this.showToast(`机关发出轰鸣：“暗号不符！”，此词发音读作【${wordObj.en}】。再试一次！`, '⚠️');
    }
  }

  closeGateModal() {
    const modal = document.getElementById('modal-gate-passphrase');
    if (modal) modal.classList.add('hidden');
    this.activeGateChallenge = null;
  }

  /**
   * 弹窗 8：织田信长天下布武密牒 · 南蛮暗号探案手账 (方向4)
   */
  openNobunagaMissionModal() {
    const modal = document.getElementById('modal-nobunaga-scroll');
    const content = document.getElementById('nobunaga-scroll-content');
    if (!modal || !content) return;

    const hero = window.heroManager ? window.heroManager.hero : { name: '木下藤吉郎', merit: 0, gold: 100 };
    const curRank = window.heroManager ? window.heroManager.getCurrentRank() : { name: '足轻组头', icon: '🔰' };
    const nextRank = window.heroManager ? window.heroManager.getNextRank() : null;

    // 检查大地图上的破译进度
    const steleSolved = window.gameEngine && window.gameEngine.map && window.gameEngine.map.interactiveNodes
      ? !!window.gameEngine.map.interactiveNodes.find(n => n.type === 'stele' && n.isSolved)
      : false;
    const nanbanSolved = window.gameEngine && window.gameEngine.map && window.gameEngine.map.interactiveNodes
      ? !!window.gameEngine.map.interactiveNodes.find(n => n.type === 'nanban' && n.isSolved)
      : false;
    const chestSolved = window.gameEngine && window.gameEngine.map && window.gameEngine.map.interactiveNodes
      ? !!window.gameEngine.map.interactiveNodes.find(n => (n.type === 'chest' || n.type === 'spirit') && n.isSolved)
      : false;
    const allDone = steleSolved && nanbanSolved && chestSolved;

    // 动态生成信长当下的主命密旨
    let mainOrderTitle = '【探查鸟居古碑】';
    let mainOrderDesc = '前往鸟居古道调查西洋古碑，破译古神真言秘宝！';
    if (steleSolved && !nanbanSolved) {
      mainOrderTitle = '【洽商西洋洋货】';
      mainOrderDesc = '前往东林商馆与葡萄牙商队谈判采购西洋奇珍！';
    } else if (steleSolved && nanbanSolved && !chestSolved) {
      mainOrderTitle = '【探寻密宝萌狸】';
      mainOrderDesc = '前往草甸神木探查西洋宝箱，寻访通灵小萌狸！';
    } else if (allDone) {
      mainOrderTitle = '【全境主命达成】';
      mainOrderDesc = '主命尽数达成，速速领受官爵封赏！';
    }

    content.innerHTML = `
      <div class="scroll-seal-header">
        <div class="seal-crest">🏯 織田木瓜紋 · 天下布武</div>
        <div class="seal-badge">朱印密牒</div>
      </div>

      <div class="scroll-title-wrap">
        <h2 class="scroll-title">📜 织田信长天下密牒</h2>
      </div>

      <div class="nobunaga-scroll-body-grid">
        <div class="nobunaga-left-col">
          <!-- 信长主命密旨卡片 -->
          <div class="nobunaga-order-box">
            <div class="nobunaga-avatar-row">
              <div class="nobunaga-avatar-thumb">
                <img src="assets/portraits/nobunaga.jpg" alt="织田信长" onerror="this.outerHTML='<span style=\\'font-size:28px;\\'>⚔️</span>'">
              </div>
              <div>
                <div class="nobunaga-speech-name">织田信长：</div>
                <div class="nobunaga-speech-quote">“藤吉郎！速去办妥今日主命，重重有赏！”</div>
              </div>
            </div>

            <div class="nobunaga-mission-detail">
              <div class="mission-tag-row">
                <span class="mission-main-tag">${mainOrderTitle}</span>
                <span class="mission-status-pill ${allDone ? 'status-done' : 'status-active'}">
                  ${allDone ? '已达成 🎉' : '执行中 ⚡'}
                </span>
              </div>
              <div class="mission-desc-text">${mainOrderDesc}</div>
            </div>
          </div>

          <!-- 藤吉郎功勋官职晋升条 -->
          <div class="rank-promotion-bar">
            <div class="rank-promo-header">
              <span>官职：<strong>${curRank.title || curRank.name}</strong> (${hero.merit} 功勋)</span>
              <span>${nextRank ? `离【${nextRank.title || nextRank.name}】还差 ${Math.max(0, nextRank.reqMerit - hero.merit)} 功勋` : '大名位阶'}</span>
            </div>
            <div class="promo-progress-track">
              <div class="promo-progress-fill" style="width: ${nextRank ? Math.min(100, Math.round((hero.merit / nextRank.reqMerit) * 100)) : 100}%;"></div>
            </div>
          </div>
        </div>

        <div class="nobunaga-right-col">
          <!-- 密牒调查进度三步走 -->
          <div class="mission-steps-grid">
            <div class="mission-step-card ${steleSolved ? 'step-completed' : ''}">
              <div class="step-icon">${steleSolved ? '✅' : '⛩️'}</div>
              <div class="step-info">
                <div class="step-title">鸟居古碑</div>
                <div class="step-status">${steleSolved ? '已破译 (+25贯)' : '未调查'}</div>
              </div>
            </div>

            <div class="mission-step-card ${nanbanSolved ? 'step-completed' : ''}">
              <div class="step-icon">${nanbanSolved ? '✅' : '⛵'}</div>
              <div class="step-info">
                <div class="step-title">南蛮商贸</div>
                <div class="step-status">${nanbanSolved ? '已订立 (+30贯)' : '未造访'}</div>
              </div>
            </div>

            <div class="mission-step-card ${chestSolved ? 'step-completed' : ''}">
              <div class="step-icon">${chestSolved ? '✅' : '🎁'}</div>
              <div class="step-info">
                <div class="step-title">草甸秘宝</div>
                <div class="step-status">${chestSolved ? '已探得 (+30贯)' : '未探索'}</div>
              </div>
            </div>
          </div>

          <!-- 底部快捷动作 -->
          <div class="scroll-actions-row">
            ${allDone ? `
              <button class="btn btn-primary" style="background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 4px 14px rgba(16,185,129,0.35);" onclick="window.ui.closeNobunagaModal(); window.ui.claimExplorationPromotion();">
                🏆 举行升官大典！
              </button>
            ` : `
              <button class="btn btn-primary" onclick="window.ui.openChaptersModal(); window.ui.closeNobunagaModal();">
                📖 查阅南蛮词汇
              </button>
            `}
            <button class="btn btn-secondary" onclick="window.ui.closeNobunagaModal()">
              遵命领旨！
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.audioEngine) {
      window.audioEngine.playDrumHit();
    }
  }

  closeNobunagaModal() {
    const modal = document.getElementById('modal-nobunaga-scroll');
    if (modal) modal.classList.add('hidden');
  }

  /**
   * 弹窗 8B：鸟居古神碑 · 言灵暗语拓片破译 (方向2 塞尔达式环境解谜)
   */
  openSteleModal(node) {
    const modal = document.getElementById('modal-stele-cipher');
    const content = document.getElementById('stele-cipher-content');
    if (!modal || !content) return;

    if (!node) {
      const nodes = (window.gameEngine && window.gameEngine.map && window.gameEngine.map.interactiveNodes) || [];
      node = nodes.find(n => n.type === 'stele') || { type: 'stele', isSolved: false };
    }
    this.activeSteleNode = node;
    const targetWord = this.getChallengeWord();
    const distractors = this.getDistractors(targetWord, 2);
    const rawChoices = [targetWord, ...distractors];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    this.activeSteleChallenge = {
      wordObj: targetWord,
      node
    };

    // 构造带缺失符文的古碑石刻展示
    const cleanWord = targetWord.en.trim();
    let maskedWord = cleanWord;
    if (cleanWord.length > 2) {
      const maskIdx = Math.floor(cleanWord.length / 2);
      maskedWord = cleanWord.substring(0, maskIdx) + ' ⚡ ' + cleanWord.substring(maskIdx + 1);
    } else {
      maskedWord = cleanWord[0] + ' ⚡';
    }

    const choicesHtml = choices.map((c, i) => `
      <button class="stele-choice-btn" onclick="window.ui.verifySteleCipher('${c.en.replace(/'/g, "\\'")}')">
        <span class="stele-choice-label">${['A', 'B', 'C'][i]}</span>
        <span class="stele-choice-text">${c.emoji || '✨'} ${c.cn} <strong style="color:#0284c7; margin-left:6px; font-family:var(--font-child-en); font-size:19px;">[ ${c.en} ]</strong></span>
      </button>
    `).join('');

    content.innerHTML = `
      <div class="stele-rubbing-card">
        <div class="stele-header-row">
          <span class="stele-tag">⛩️ 鸟居古神碑 · 听音解密</span>
          <span class="stele-status-badge">${node.isSolved ? '已破译 ✨' : '探索中 🔍'}</span>
        </div>

        <!-- 古碑拓片符文中央区 -->
        <div class="stele-rune-tablet">
          <div class="stele-cipher-word">${maskedWord.toUpperCase()}</div>
        </div>

        <!-- 听音读音与言灵麦克风跟读按钮 -->
        <div class="stele-audio-wrap" style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button class="stele-chant-btn" onclick="window.ui.playSteleAudio()">
            <span>🔊 倾听标准发音</span>
          </button>
          <button class="stele-chant-btn" style="background:linear-gradient(135deg,#f59e0b,#d97706); border-color:#f59e0b; box-shadow:0 4px 14px rgba(245,158,11,0.35);" onclick="window.ui.openVoiceChantModal(window.ui.activeSteleChallenge ? window.ui.activeSteleChallenge.wordObj : null)">
            <span>🎙️ 言灵跟读</span>
          </button>
        </div>

        <div class="stele-choices-grid">
          ${choicesHtml}
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.audioEngine) {
      window.audioEngine.speak(targetWord.en);
    }
  }

  playSteleAudio() {
    if (this.activeSteleChallenge && this.activeSteleChallenge.wordObj && window.audioEngine) {
      window.audioEngine.speak(this.activeSteleChallenge.wordObj.en);
    }
  }

  verifySteleCipher(chosenEn) {
    if (!this.activeSteleChallenge || !this.activeSteleChallenge.wordObj) return;
    const target = this.activeSteleChallenge.wordObj;
    const node = this.activeSteleChallenge.node;

    if (chosenEn.toLowerCase() === target.en.toLowerCase()) {
      if (node) node.isSolved = true;
      if (window.heroManager) {
        window.heroManager.addGold(25);
        window.heroManager.addMerit(15);
      }
      if (window.audioEngine) {
        window.audioEngine.playVictoryFanfare();
      }
      if (window.gameEngine) {
        window.gameEngine.addFloatingText('✨ 神碑真言破译！+25贯 +15功勋', node ? node.x : 270, (node ? node.y : 630) - 40, '#38bdf8');
        window.gameEngine.updateHUDStats();
      }
      if (window.scenicWorld) {
        window.scenicWorld.updateLandmarks();
      }
      this.closeSteleModal();
      this.showToast(`🎉 轰然巨响！鸟居古神碑金光迸发，【${target.en} · ${target.cn}】真言彻底解开！获得 25 贯！`, '⛩️');
      this.checkAllMissionsDone();
    } else {
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
        window.audioEngine.speak(target.en, 0.75);
      }
      this.showToast(`古碑发出低沉蜂鸣，符文未能契合：“${target.en} 应为【${target.cn}】”，再听一遍碑文吧！`, '⚡');
    }
  }

  closeSteleModal() {
    const modal = document.getElementById('modal-stele-cipher');
    if (modal) modal.classList.add('hidden');
    this.activeSteleChallenge = null;
  }

  /**
   * 弹窗 8C：南蛮商馆 · 西洋洋商奇珍洽购谈判 (方向4 南蛮贸易)
   */
  openNanbanTradeModal(node) {
    const modal = document.getElementById('modal-nanban-trade');
    const content = document.getElementById('nanban-trade-content');
    if (!modal || !content) return;

    if (!node) {
      const nodes = (window.gameEngine && window.gameEngine.map && window.gameEngine.map.interactiveNodes) || [];
      node = nodes.find(n => n.type === 'nanban') || { type: 'nanban', isSolved: false };
    }
    this.activeNanbanNode = node;
    const targetWord = this.getChallengeWord();
    const distractors = this.getDistractors(targetWord, 2);
    const rawChoices = [targetWord, ...distractors];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    this.activeNanbanChallenge = {
      wordObj: targetWord,
      node
    };

    const choicesHtml = choices.map((c, i) => `
      <button class="trade-choice-btn" onclick="window.ui.verifyNanbanTrade('${c.en.replace(/'/g, "\\'")}')">
        <span class="trade-box-icon">${c.emoji || '📦'}</span>
        <span class="trade-box-info">
          <strong style="color:#f59e0b;font-size:15px;">${c.cn}</strong>
          <span style="font-size:12px;color:#94a3b8;">(${c.en})</span>
        </span>
      </button>
    `).join('');

    content.innerHTML = `
      <div class="nanban-treaty-card">
        <div class="treaty-header">
          <span class="treaty-crest">⛵ 西洋葡萄牙商船队 · 奇珍采买</span>
          <span class="treaty-badge">${node.isSolved ? '贸易已订立 🤝' : '谈判进行中 📜'}</span>
        </div>

        <div class="nanban-body-grid">
          <div class="nanban-left-col">
            <div class="nanban-dialogue-wrap">
              <div class="nanban-captain-avatar">🧔🏼‍♂️</div>
              <div class="nanban-speech-bubble">
                “Olá！货单密契指明需调配一样物资，您能听懂是何物吗？”
              </div>
            </div>

            <div class="treaty-request-card">
              <button class="treaty-listen-btn" onclick="window.ui.playNanbanAudio()">
                <span>🔊 倾听物资名 [ ${targetWord.en} ]</span>
              </button>
            </div>
          </div>

          <div class="nanban-right-col">
            <div class="treaty-cargo-grid">
              ${choicesHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.audioEngine) {
      window.audioEngine.speak(targetWord.en);
    }
  }

  playNanbanAudio() {
    if (this.activeNanbanChallenge && this.activeNanbanChallenge.wordObj && window.audioEngine) {
      window.audioEngine.speak(this.activeNanbanChallenge.wordObj.en);
    }
  }

  verifyNanbanTrade(chosenEn) {
    if (!this.activeNanbanChallenge || !this.activeNanbanChallenge.wordObj) return;
    const target = this.activeNanbanChallenge.wordObj;
    const node = this.activeNanbanChallenge.node;

    if (chosenEn.toLowerCase() === target.en.toLowerCase()) {
      if (node) node.isSolved = true;
      if (window.heroManager) {
        window.heroManager.addGold(30);
        window.heroManager.addMerit(20);
      }
      if (window.audioEngine) {
        window.audioEngine.playVictoryFanfare();
      }
      if (window.gameEngine) {
        window.gameEngine.addFloatingText('🤝 南蛮贸易达成！+30贯 +20功勋', node ? node.x : 810, (node ? node.y : 630) - 40, '#f59e0b');
        window.gameEngine.updateHUDStats();
      }
      if (window.scenicWorld) {
        window.scenicWorld.updateLandmarks();
      }
      this.closeNanbanTradeModal();
      this.showToast(`🎉 洽谈圆满大成功！本托船长大加赞赏：“Muito bem！正是【${target.en} · ${target.cn}】！” 获得 30 贯与信长功勋！`, '⛵');
      this.checkAllMissionsDone();
    } else {
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
        window.audioEngine.speak(target.en, 0.75);
      }
      this.showToast(`船长耸了耸肩：“Non non，货单上写的是【${target.en} · ${target.cn}】才对”，再听一遍吧！`, '⛵');
    }
  }

  closeNanbanTradeModal() {
    const modal = document.getElementById('modal-nanban-trade');
    if (modal) modal.classList.add('hidden');
    this.activeNanbanChallenge = null;
  }

  /**
   * 弹窗 8D：西洋密宝箱 · 听音辨宝寻宝开箱
   */
  openChestModal(node) {
    const modal = document.getElementById('modal-treasure-chest');
    const content = document.getElementById('treasure-chest-content');
    if (!modal || !content) return;

    if (!node) {
      const nodes = (window.gameEngine && window.gameEngine.map && window.gameEngine.map.interactiveNodes) || [];
      node = nodes.find(n => n.type === 'chest') || { type: 'chest', isSolved: false };
    }
    this.activeChestNode = node;
    const targetWord = (node && node.wordObj) || this.getChallengeWord();
    const distractors = this.getDistractors(targetWord, 2);
    const rawChoices = [targetWord, ...distractors];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    this.activeChestChallenge = { wordObj: targetWord, node };

    const choicesHtml = choices.map((c, i) => `
      <button class="chest-choice-btn" onclick="window.ui.verifyChestChoice('${c.en.replace(/'/g, "\\'")}')">
        <span class="chest-choice-label">${['壹', '贰', '叁'][i]}</span>
        <span class="chest-choice-icon">${c.emoji || '🎁'}</span>
        <span class="chest-choice-text">
          <strong style="font-size:15px;color:#0f172a;">${c.cn}</strong>
          <span style="font-size:12px;color:#0369a1;margin-left:4px;">[ ${c.en} ]</span>
        </span>
      </button>
    `).join('');

    content.innerHTML = `
      <div class="chest-card">
        <div class="chest-header-row">
          <span class="chest-tag">🎁 尾张古禅秘宝 · 西洋藏金宝箱</span>
          <span class="chest-status-badge">${node.isSolved ? '已开启 ✨' : '待破译 🗝️'}</span>
        </div>

        <div class="chest-body-grid">
          <div class="chest-left-col">
            <div class="chest-lore">
              🗝️ 倾听箱锁真言读音，破译密码即可开启宝箱！
            </div>
            <div class="chest-audio-wrap">
              <button class="chest-listen-btn" onclick="if(window.audioEngine) window.audioEngine.speak('${targetWord.en.replace(/'/g, "\\'")}')">
                <span>🔊 倾听宝箱秘钥 [ ${targetWord.en} ]</span>
              </button>
            </div>
          </div>

          <div class="chest-right-col">
            <div class="chest-choices-grid">
              ${choicesHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.audioEngine) {
      window.audioEngine.speak(targetWord.en);
    }
  }

  verifyChestChoice(chosenEn) {
    if (!this.activeChestChallenge) return;
    const target = this.activeChestChallenge.wordObj;
    const node = this.activeChestChallenge.node;

    if (chosenEn.toLowerCase() === target.en.toLowerCase()) {
      if (node) node.isSolved = true;
      if (window.heroManager) {
        window.heroManager.addGold(30);
        window.heroManager.addMerit(20);
      }
      if (window.gameEngine) {
        window.gameEngine.addFloatingText('🎁 宝箱破启！+30贯 +20功勋！', node ? node.x : 300, (node ? node.y : 600) - 30, '#f59e0b');
        window.gameEngine.updateHUDStats();
      }
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
      }
      if (window.scenicWorld) {
        window.scenicWorld.updateLandmarks();
      }
      this.closeChestModal();
      this.showToast(`✨ 密码契合！宝箱咔哒一声打开，【${target.en} · ${target.cn}】金贯与信长功勋已入囊中！`, '🎁');
      this.checkAllMissionsDone();
    } else {
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
        window.audioEngine.speak(target.en, 0.75);
      }
      this.showToast(`宝箱金锁轻轻晃了晃，似乎不是这句密语。“${target.en} 应为【${target.cn}】”，再听一遍吧！`, '🗝️');
    }
  }

  closeChestModal() {
    const modal = document.getElementById('modal-treasure-chest');
    if (modal) modal.classList.add('hidden');
    this.activeChestChallenge = null;
  }

  /**
   * 弹窗 8E：森林友善小生灵 · 小狸猫「信乐」对话
   */
  openSpiritModal(node) {
    const modal = document.getElementById('modal-friendly-spirit');
    const content = document.getElementById('friendly-spirit-content');
    if (!modal || !content) return;

    if (!node) {
      const nodes = (window.gameEngine && window.gameEngine.map && window.gameEngine.map.interactiveNodes) || [];
      node = nodes.find(n => n.type === 'spirit') || { type: 'spirit', isSolved: false };
    }
    this.activeSpiritNode = node;
    const targetWord = (node && node.wordObj) || this.getChallengeWord();
    const distractors = this.getDistractors(targetWord, 2);
    const rawChoices = [targetWord, ...distractors];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    this.activeSpiritChallenge = { wordObj: targetWord, node };

    const choicesHtml = choices.map((c, i) => `
      <button class="spirit-choice-btn" onclick="window.ui.verifySpiritChoice('${c.en.replace(/'/g, "\\'")}')">
        <span class="spirit-choice-icon">${c.emoji || '🍃'}</span>
        <span class="spirit-choice-text">
          <strong style="font-size:15px;color:#0f172a;">${c.cn}</strong>
          <span style="font-size:12px;color:#0369a1;margin-left:4px;">[ ${c.en} ]</span>
        </span>
      </button>
    `).join('');

    content.innerHTML = `
      <div class="spirit-card">
        <div class="spirit-header-row">
          <span class="spirit-tag">🍃 森林生灵奇遇 · 萌狸「信乐」</span>
          <span class="spirit-status-badge">${node.isSolved ? '莫逆之交 💖' : '问候中 🐾'}</span>
        </div>

        <div class="spirit-body-grid">
          <div class="spirit-left-col">
            <div class="spirit-dialogue-wrap">
              <div class="spirit-avatar">🦝</div>
              <div class="spirit-speech-bubble">
                “哇！藤吉郎哥哥，树洞里捡到了一张发光小卡片，这是什么意思呀？”
              </div>
            </div>

            <div class="spirit-audio-wrap" style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
              <button class="spirit-listen-btn" onclick="if(window.audioEngine) window.audioEngine.speak('${targetWord.en.replace(/'/g, "\\'")}')">
                <span>🔊 倾听读音 [ ${targetWord.en} ]</span>
              </button>
              <button class="spirit-listen-btn" style="background:#fef3c7; color:#b45309; border:1px solid #fde68a;" onclick="window.ui.openVoiceChantModal(window.ui.activeSpiritChallenge ? window.ui.activeSpiritChallenge.wordObj : null)">
                <span>🎙️ 念给信乐听</span>
              </button>
            </div>
          </div>

          <div class="spirit-right-col">
            <div class="spirit-choices-grid">
              ${choicesHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.audioEngine) {
      window.audioEngine.speak(targetWord.en);
    }
  }

  verifySpiritChoice(chosenEn) {
    if (!this.activeSpiritChallenge) return;
    const target = this.activeSpiritChallenge.wordObj;
    const node = this.activeSpiritChallenge.node;

    if (chosenEn.toLowerCase() === target.en.toLowerCase()) {
      if (node) node.isSolved = true;
      if (window.heroManager) {
        window.heroManager.addGold(25);
        window.heroManager.addMerit(20);
        window.heroManager.addItem('item-riceball', 1);
      }
      if (window.gameEngine) {
        window.gameEngine.addFloatingText('💖 信乐欢呼！+25贯 +20功勋 +饭团！', node ? node.x : 550, (node ? node.y : 520) - 30, '#10b981');
        window.gameEngine.updateHUDStats();
      }
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
      }
      if (window.scenicWorld) {
        window.scenicWorld.updateLandmarks();
      }
      this.closeSpiritModal();
      this.showToast(`🦝 信乐开心地跳了起来：“太好了！我学会【${target.cn}】啦！这个好吃的饭团送给藤吉郎哥哥！”`, '💖');
      this.checkAllMissionsDone();
    } else {
      if (window.audioEngine) {
        window.audioEngine.playDrumHit();
        window.audioEngine.speak(target.en, 0.75);
      }
      this.showToast(`信乐晃了晃毛茸茸的小耳朵：“呜呜，好像读得不太对呢，再听一遍教教我好吗？”`, '🦝');
    }
  }

  closeSpiritModal() {
    const modal = document.getElementById('modal-friendly-spirit');
    if (modal) modal.classList.add('hidden');
    this.activeSpiritChallenge = null;
  }

  /**
   * 检查大地图上的信长三大立志主命是否全部圆满达成
   */
  checkAllMissionsDone() {
    if (!window.gameEngine || !window.gameEngine.map || !window.gameEngine.map.interactiveNodes) return;
    const nodes = window.gameEngine.map.interactiveNodes;
    const steleSolved = !!nodes.find(n => n.type === 'stele' && n.isSolved);
    const nanbanSolved = !!nodes.find(n => n.type === 'nanban' && n.isSolved);
    const chestSolved = !!nodes.find(n => (n.type === 'chest' || n.type === 'spirit') && n.isSolved);

    if (steleSolved && nanbanSolved && chestSolved) {
      setTimeout(() => {
        this.claimExplorationPromotion();
      }, 700);
    }
  }

  /**
   * 触发信长公升官封赏与胜利感状仪式
   */
  claimExplorationPromotion() {
    this.closeNobunagaModal();
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curStage = Math.floor(curIdx / 3) + 1;
    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const stageWords = allWords.slice(curIdx, curIdx + 3);

    if (window.audioEngine) {
      window.audioEngine.playVictoryFanfare();
    }

    this.showVictoryModal({
      stageNum: curStage,
      words: stageWords.length > 0 ? stageWords : [
        { en: 'meet', cn: '遇见', emoji: '🤝' },
        { en: 'friend', cn: '朋友', emoji: '🧑‍🤝‍🧑' },
        { en: 'nice', cn: '高兴的', emoji: '😊' }
      ],
      totalMerit: 100,
      totalGold: 120
    });
  }

  // =========================================================================
  // 支柱一：大世界神秘藏宝图与定向寻宝系统 (Treasure Hunt UI)
  // =========================================================================

  openTreasureHuntModal(spot) {
    const modal = document.getElementById('modal-treasure-hunt');
    const content = document.getElementById('treasure-hunt-content');
    if (!modal || !content || !spot) return;

    this.activeTreasureSpot = spot;
    const target = spot.wordObj;
    const distractors = this.getDistractors(target, 2);
    const rawChoices = [target, ...distractors];
    const choices = window.shuffleArray ? window.shuffleArray(rawChoices) : rawChoices;

    const choicesHtml = choices.map((c, i) => `
      <button class="chest-choice-btn" onclick="window.ui.verifyTreasureHuntChoice('${c.en.replace(/'/g, "\\'")}')">
        <span class="chest-choice-label">${['甲', '乙', '丙'][i]}</span>
        <span class="chest-choice-icon">${c.emoji || '🎁'}</span>
        <span class="chest-choice-text">
          <strong style="font-size:15px;color:#0f172a;">${c.cn}</strong>
          <span style="font-size:12px;color:#0284c7;margin-left:4px;">[ ${c.en} ]</span>
        </span>
      </button>
    `).join('');

    content.innerHTML = `
      <div class="chest-card" style="border: 2px solid #eab308; background: linear-gradient(180deg, #fffbeb 0%, #ffffff 100%);">
        <div class="chest-header-row">
          <span class="chest-tag" style="background:#fef08a; color:#854d0e;">✨ 藏宝点 · ${spot.name}</span>
          <span class="chest-status-badge" style="background:#e0f2fe; color:#0369a1;">💎 探寻秘宝</span>
        </div>

        <div class="chest-body-grid">
          <div class="chest-left-col">
            <div class="chest-lore" style="color:#78350f; font-size:14px; margin: 4px 0 8px 0;">
              📜 航海线索：<strong>“${spot.clueEn}”</strong><br>
              <span style="color:#92400e; font-size:13px;">（${spot.clueCn}）</span>
            </div>

            <div class="chest-audio-wrap" style="text-align:center; margin:8px 0;">
              <button class="chest-listen-btn" style="background:linear-gradient(135deg,#eab308,#ca8a04); border-radius:999px; padding:8px 20px; color:#fff; font-weight:700; border:none; cursor:pointer;" onclick="if(window.audioEngine) window.audioEngine.speak('${target.en.replace(/'/g, "\\'")}')">
                <span>🔊 倾听秘箱真言 [ ${target.en} ]</span>
              </button>
            </div>
          </div>

          <div class="chest-right-col">
            <div class="chest-choices-grid">
              ${choicesHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.audioEngine) window.audioEngine.speak(target.en);
  }

  verifyTreasureHuntChoice(chosenEn) {
    if (!this.activeTreasureSpot) return;
    const spot = this.activeTreasureSpot;
    const target = spot.wordObj;

    if (chosenEn.toLowerCase() === target.en.toLowerCase()) {
      window.treasureHuntSystem.claimSpotTreasure(spot.id);
      if (window.audioEngine) window.audioEngine.playDrumHit();
      if (window.gameEngine) {
        window.gameEngine.addFloatingText(`✨ 秘宝启！+${spot.rewardGold}贯！`, spot.x, spot.y - 30, '#eab308');
        window.gameEngine.updateHUDStats();
      }
      this.showToast(`🎉 破译大捷！获得 ${spot.rewardGold} 贯与专属家具图纸！已收录至宅邸！`, 3500);
      setTimeout(() => {
        this.closeTreasureHuntModal();
      }, 1200);
    } else {
      if (window.audioEngine) window.audioEngine.playMistake();
      this.showToast('🌟 箱锁轻轻转动了一下，再听一次发音试试看吧~', 2500);
    }
  }

  closeTreasureHuntModal() {
    const modal = document.getElementById('modal-treasure-hunt');
    if (modal) modal.classList.add('hidden');
    this.activeTreasureSpot = null;
  }

  openTreasureClueModal() {
    const modal = document.getElementById('modal-treasure-clues');
    const content = document.getElementById('treasure-clues-content');
    if (!modal || !content) return;

    const spot = window.treasureHuntSystem ? window.treasureHuntSystem.getActiveSpot() : null;
    if (!spot) {
      this.showToast('当前暂无可追寻的藏宝线索', 2000);
      return;
    }

    content.innerHTML = `
      <div class="parchment-clue-card" style="background: #fefce8; border: 2px dashed #ca8a04; border-radius: 16px; padding: 20px; box-shadow: 0 8px 24px rgba(202,138,4,0.15);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <span style="font-size:16px; font-weight:800; color:#854d0e;">📜 航海藏宝图信件 · 【${spot.name}】</span>
          <span style="font-size:12px; background:#fef08a; padding:3px 8px; border-radius:8px; color:#a16207;">🧭 正在寻觅</span>
        </div>

        <div style="background:#ffffff; border-radius:12px; padding:16px; margin-bottom:14px; border:1px solid #fef08a;">
          <div style="font-size:17px; font-weight:800; color:#0f172a; line-height:1.5;">
            “${spot.clueEn}”
          </div>
          <div style="font-size:14px; color:#475569; margin-top:6px;">
            译文提示：${spot.clueCn}
          </div>
          <div style="margin-top:12px;">
            <button class="btn btn-sm btn-primary" onclick="if(window.audioEngine) window.audioEngine.speak('${spot.clueEn.replace(/'/g, "\\'")}')" style="background:#0284c7;">
              🔊 朗读英文寻宝线索
            </button>
          </div>
        </div>

        <div style="font-size:13px; color:#78350f; line-height:1.6;">
          💡 <strong>探险指引</strong>：根据信件提示在清洲城下町和郊外草甸漫步。当接近埋藏宝藏的神秘地点时，地面会泛起金色旋转星光粒子，靠近按 <strong>E</strong> 键即可开挖！
        </div>

        <div style="margin-top:16px; text-align:right;">
          <button class="btn btn-primary" onclick="window.ui.closeTreasureClueModal()" style="background:#ca8a04;">
            立即前往搜寻！
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
  }

  closeTreasureClueModal() {
    const modal = document.getElementById('modal-treasure-clues');
    if (modal) modal.classList.add('hidden');
  }

  // =========================================================================
  // 支柱二：藤吉郎小宅邸 / 一夜城建造装扮系统 (Estate UI)
  // =========================================================================

  openEstateModal(tab = null, category = null, page = null) {
    const modal = document.getElementById('modal-tokichiro-estate');
    const content = document.getElementById('estate-modal-content');
    if (!modal || !content) return;

    if (tab) this._estateTab = tab;
    if (!this._estateTab) this._estateTab = 'view';
    if (category) {
      this._estateCategory = category;
      this._estatePage = 1;
    }
    if (!this._estateCategory) this._estateCategory = 'all';
    if (page !== null && page !== undefined) this._estatePage = page;
    if (!this._estatePage || this._estatePage < 1) this._estatePage = 1;

    const estate = window.estateSystem ? window.estateSystem.getEstateInfo() : { name: '清洲松林草庵', icon: '🛖', desc: '尾张清洲织田家奉公初期朴素长屋' };
    const catalog = window.estateSystem ? window.estateSystem.catalog : [];
    const placed = window.estateSystem ? window.estateSystem.state.placedSlots : {};
    const heroGold = window.heroManager ? window.heroManager.hero.gold : 0;
    const unlockedCount = catalog.filter(f => window.estateSystem?.isUnlocked(f.id)).length;

    // 家臣名将系统数据
    const companions = window.estateSystem ? window.estateSystem.getCompanions() : [];
    const unlockedCompanions = companions.filter(c => c.isUnlocked);
    const activeCompanion = window.estateSystem ? window.estateSystem.getActiveCompanion() : { id: 'hidenaga', name: '木下秀长' };

    // 房间插槽配置
    const slots = [
      { id: 'slot-room-1', name: '书房案头', type: 'room', icon: '🪑' },
      { id: 'slot-room-2', name: '侧室软榻', type: 'room', icon: '🛏️' },
      { id: 'slot-room-3', name: '堂前屏风', type: 'room', icon: '🖼️' },
      { id: 'slot-room-4', name: '壁龛行灯', type: 'room', icon: '🏮' },
      { id: 'slot-garden-1', name: '前庭花圃', type: 'garden', icon: '🌸' },
      { id: 'slot-garden-2', name: '观星露台', type: 'garden', icon: '🔭' }
    ];

    // 渲染和风实景榻榻米居室透视图 (带交互家具与品茶藤吉郎)
    const roomConfig = (window.estateSystem && window.estateSystem.getRoomVisualConfig) ? window.estateSystem.getRoomVisualConfig() : {};
    const roomFurnSpotsHtml = slots.map(slot => {
      const coord = roomConfig[slot.id] || { x: 50, y: 50 };
      const item = placed[slot.id] ? catalog.find(f => f.id === placed[slot.id]) : null;
      if (item) {
        return `
          <div class="room-furn-spot" style="left:${coord.x}%; top:${coord.y}%;" onclick="window.ui.interactRoomFurn('${item.id}', '${slot.name}')" title="点击听读【${item.name} · ${item.en}】">
            <div class="room-furn-item">
              <span class="furn-emoji">${item.emoji}</span>
              <span class="furn-tag">${item.en}</span>
            </div>
          </div>
        `;
      } else {
        return `
          <div class="room-furn-spot" style="left:${coord.x}%; top:${coord.y}%; opacity:0.65;" title="${coord.placeholder || slot.name}">
            <div class="room-furn-ghost">
              <span style="font-size:16px;">${slot.icon}</span>
              <span style="font-size:9.5px; white-space:nowrap;">${slot.name}</span>
            </div>
          </div>
        `;
      }
    }).join('');

    // 动态在和风居室中摆放已出仕的常驻家臣名将小人
    const companionCoords = {
      'hidenaga': { x: 22, y: 76 },
      'nene': { x: 38, y: 76 },
      'toshiie': { x: 78, y: 76 },
      'hanbei': { x: 86, y: 60 }
    };

    const roomCompanionsHtml = unlockedCompanions.map(comp => {
      const coord = companionCoords[comp.id] || { x: 50, y: 80 };
      const isPortraitImg = comp.portrait && (comp.portrait.endsWith('.jpg') || comp.portrait.endsWith('.png'));
      return `
        <div class="room-companion-spot" style="left:${coord.x}%; top:${coord.y}%;" onclick="window.ui.interactEstateCompanion('${comp.id}')" title="点击与【${comp.name}】交谈">
          <div class="companion-sprite-wrap">
            ${isPortraitImg
              ? `<img src="${comp.portrait}" class="companion-sprite-img" alt="${comp.name}">`
              : `<span style="font-size:24px;">${comp.portrait}</span>`
            }
          </div>
          <span class="companion-name-pill">${comp.name}</span>
        </div>
      `;
    }).join('');

    const tatamiRoomHtml = `
      <div class="estate-tatami-room-stage">
        <div class="room-wall-bg"></div>
        <div class="room-window-view">
          <div class="window-sun"></div>
          <div class="window-sakura-branch">🌸</div>
        </div>
        <div class="room-floor-tatami"></div>

        <!-- 藤吉郎悠闲品茶常驻小人 -->
        <div class="room-hero-tokichiro">
          <div class="tokichiro-speech-bubble" id="estate-tokichiro-bubble">🍵 居所渐具规模，继续立志！</div>
          <div class="tokichiro-sit-sprite">🥷</div>
        </div>

        <!-- 战国常驻名将家臣团 -->
        ${roomCompanionsHtml}

        <!-- 房间家具实景槽位 -->
        ${roomFurnSpotsHtml}
      </div>
    `;

    const slotsHtml = slots.map(slot => {
      const item = placed[slot.id] ? catalog.find(f => f.id === placed[slot.id]) : null;
      return `
        <div class="estate-slot-card" style="border: 1.5px dashed ${item ? '#10b981' : '#cbd5e1'};">
          <div class="estate-slot-title">${slot.name}</div>
          <div class="estate-slot-emoji">${item ? item.emoji : slot.icon}</div>
          <div class="estate-slot-name">${item ? item.name : '（空位）'}</div>
          <div class="estate-slot-sub">
            ${item ? `
              <span style="color:#0284c7; cursor:pointer;" onclick="if(window.audioEngine) window.audioEngine.speak('${item.en}')">🔊 [${item.en}]</span>
              <button style="border:none; background:#fee2e2; color:#ef4444; border-radius:3px; padding:1px 4px; cursor:pointer; font-size:9px;" onclick="window.ui.removeEstateItem('${slot.id}')">收起</button>
            ` : `
              <span style="color:#94a3b8;">待布置</span>
            `}
          </div>
        </div>
      `;
    }).join('');

    // 过滤与分页家具工坊数据 (横屏单页2件/竖屏单页4件，彻底杜绝下拉滚动翻页)
    const isLandscape = window.innerHeight < 550 && window.innerWidth > window.innerHeight;
    const pageSize = isLandscape ? 2 : 4;
    const filteredCatalog = catalog.filter(f => this._estateCategory === 'all' || f.slotType === this._estateCategory);
    const totalPages = Math.max(1, Math.ceil(filteredCatalog.length / pageSize));
    if (this._estatePage > totalPages) this._estatePage = totalPages;
    const pageItems = filteredCatalog.slice((this._estatePage - 1) * pageSize, this._estatePage * pageSize);

    const catalogHtml = pageItems.map(item => {
      const isUnlocked = window.estateSystem ? window.estateSystem.isUnlocked(item.id) : false;
      return `
        <div class="estate-furn-row">
          <div class="estate-furn-info">
            <span class="estate-furn-emoji">${item.emoji}</span>
            <div class="estate-furn-texts">
              <div class="estate-furn-name-row">
                <span class="estate-furn-name">${item.name}</span>
                <span class="estate-furn-en">[ ${item.en} ]</span>
                <span class="estate-furn-phonetic">${item.phonetic}</span>
              </div>
              <div class="estate-furn-desc">${item.desc}</div>
            </div>
          </div>
          <div class="estate-furn-actions">
            <button class="btn btn-sm btn-secondary" onclick="if(window.audioEngine) window.audioEngine.speak('${item.en}')" title="听读英文发音">
              🔊
            </button>
            ${isUnlocked ? `
              <select class="estate-furn-select" onchange="window.ui.placeEstateItem(this.value, '${item.id}')">
                <option value="">布置到...</option>
                ${slots.filter(s => s.type === item.slotType).map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
              </select>
            ` : `
              <button class="btn btn-sm btn-primary estate-buy-btn" onclick="window.ui.buyEstateFurniture('${item.id}')">
                🪙 ${item.cost} 贯购置
              </button>
            `}
          </div>
        </div>
      `;
    }).join('');

    // 家臣名将卡片网格
    const companionsHtml = companions.map(comp => {
      const isPortraitImg = comp.portrait && (comp.portrait.endsWith('.jpg') || comp.portrait.endsWith('.png'));
      const isCurrentActive = comp.isActive;
      const wish = window.estateSystem ? window.estateSystem.getCompanionWish(comp.id) : null;
      let wishHtml = '';
      if (wish && comp.isUnlocked) {
        const canFulfill = wish.haveCount >= wish.count;
        wishHtml = `
          <div class="companion-wish-pod">
            <div class="wish-header">
              <span class="wish-badge">📜 今日英文心愿</span>
              <button class="btn btn-sm btn-sound-circle" onclick="event.stopPropagation(); window.audioEngine?.speak('${wish.textEn.replace(/'/g, "\\'")}')" title="倾听英文心愿朗读">🔊 听心愿</button>
            </div>
            <div class="wish-text-en">“${wish.textEn}”</div>
            <div class="wish-text-cn">${wish.textCn}</div>
            <div class="wish-status-line">
              <span class="wish-item-need">${wish.itemIcon} ${wish.itemName}: 持有 <strong>${wish.haveCount}</strong> / 需求 ${wish.count}</span>
              ${wish.isRelicUnlocked ? `<span class="wish-relic-badge">✨ 已获信物: ${wish.relicName}</span>` : `<span class="wish-reward-tag">🎁 奖: +${wish.rewardMerit}武勋 / ${wish.relicName}</span>`}
            </div>
            <div class="wish-action-bar">
              ${canFulfill ? `
                <button class="btn btn-sm btn-success btn-fulfill-wish" onclick="event.stopPropagation(); window.ui.fulfillEstateCompanionWish('${comp.id}')">
                  🎁 交付心愿 (达成羁绊)
                </button>
              ` : `
                <button class="btn btn-sm btn-primary btn-go-market" onclick="event.stopPropagation(); window.ui.closeEstateModal(); window.nanbanTrade.openTradeModal();">
                  🛒 前往城下町采购 (${wish.haveCount}/${wish.count}) ➡️
                </button>
              `}
            </div>
          </div>
        `;
      }

      return `
        <div class="estate-companion-card ${isCurrentActive ? 'is-active-companion' : ''}">
          <div class="companion-portrait-box">
            ${isPortraitImg
              ? `<img src="${comp.portrait}" class="companion-portrait-img" alt="${comp.name}">`
              : `<span>${comp.portrait}</span>`
            }
          </div>
          <div class="companion-info-col">
            <div class="companion-header-line">
              <span class="companion-title-name">${comp.name} <small style="font-size:12px;color:#78350f;">(${comp.nickname})</small></span>
              <span class="companion-role-badge">${comp.role}</span>
            </div>
            <div class="companion-desc-text">${comp.desc}</div>
            <div style="font-size:12px; color:#b45309; font-weight:700; margin-bottom:6px;">✨ ${comp.bonusText}</div>
            ${wishHtml}
            <div class="companion-actions-row">
              ${comp.isUnlocked ? `
                ${isCurrentActive
                  ? `<span style="font-size:12px; color:#15803d; font-weight:800; padding:3px 8px; background:#dcfce7; border-radius:6px; border:1px solid #86efac;">🚩 随行先锋中</span>`
                  : `<button class="btn btn-sm btn-primary" onclick="window.ui.setEstateActiveCompanion('${comp.id}')">随行出征 🚩</button>`
                }
                ${comp.id === 'nene' ? `
                  <button class="btn btn-sm btn-secondary" onclick="window.ui.interactEstateCompanion('nene')">🍙 领便当</button>
                ` : `
                  <button class="btn btn-sm btn-secondary" onclick="window.ui.interactEstateCompanion('${comp.id}')">💬 问候</button>
                `}
                <button class="btn btn-sm btn-secondary" onclick="if(window.audioEngine) window.audioEngine.speak('${comp.voiceEn}')" title="名将英文录音">🔊</button>
              ` : `
                <span style="font-size:12px; color:#64748b; font-weight:700; background:#f1f5f9; padding:4px 8px; border-radius:6px;">🔒 功勋达 ${comp.reqMerit} 点出仕</span>
              `}
            </div>
          </div>
        </div>
      `;
    }).join('');

    content.innerHTML = `
      <div class="estate-container">
        <!-- 顶部信息栏 -->
        <div class="estate-header-banner">
          <div>
            <span style="font-size:15px; font-weight:900;">${estate.icon} ${estate.name}</span>
            <span style="font-size:13px; opacity:0.85; margin-left:6px;">${estate.desc}</span>
          </div>
          <div style="font-size:14px; font-weight:900;">🪙 ${heroGold} 贯</div>
        </div>

        <!-- 标签页导航 (一键切卡，免滚动) -->
        <div class="estate-nav-tabs">
          <button class="estate-tab-btn ${this._estateTab === 'view' ? 'active' : ''}" onclick="window.ui.openEstateModal('view')">
            🏡 居所陈设总览
          </button>
          <button class="estate-tab-btn ${this._estateTab === 'shop' ? 'active' : ''}" onclick="window.ui.openEstateModal('shop')">
            🪑 南蛮洋物工坊 (${unlockedCount}/${catalog.length})
          </button>
          <button class="estate-tab-btn ${this._estateTab === 'companions' ? 'active' : ''}" onclick="window.ui.openEstateModal('companions')">
            👥 随行家臣 (${unlockedCompanions.length}/${companions.length})
          </button>
        </div>

        ${this._estateTab === 'view' ? `
          <!-- 视图 1：居所实景与插槽一览 (整屏零滚动) -->
          <div class="estate-view-container">
            <div class="estate-view-split">
              <div class="estate-view-split-left">
                ${tatamiRoomHtml}
              </div>
              <div class="estate-view-split-right">
                <div class="estate-slots-grid">
                  ${slotsHtml}
                </div>
                <button class="btn btn-sm btn-primary" onclick="window.ui.openEstateModal('shop')" style="width:100%; font-size:11.5px; font-weight:800; padding:6px 12px; margin-top:4px;">
                  🛒 前往南蛮工坊购置家具 (${unlockedCount}/${catalog.length}) ➡️
                </button>
                <button class="btn btn-sm btn-success" onclick="window.ui.closeEstateModal(); window.teaMinigame.open();" style="width:100%; font-size:11.5px; font-weight:800; padding:6px 12px; margin-top:4px; background:linear-gradient(135deg, #059669 0%, #047857 100%); border-color:#10b981;">
                  🍵 携家臣前往宗休茶室会友品茗 ➡️
                </button>
              </div>
            </div>
          </div>
        ` : this._estateTab === 'shop' ? `
          <!-- 视图 2：洋物工坊分类与分页订购 (单页4件，整屏零滚动) -->
          <div class="estate-shop-container">
            <div class="estate-filter-bar">
              <button class="estate-filter-pill ${this._estateCategory === 'all' ? 'active' : ''}" onclick="window.ui.openEstateModal('shop', 'all', 1)">
                全部 (10)
              </button>
              <button class="estate-filter-pill ${this._estateCategory === 'room' ? 'active' : ''}" onclick="window.ui.openEstateModal('shop', 'room', 1)">
                🪑 室内雅居 (7)
              </button>
              <button class="estate-filter-pill ${this._estateCategory === 'garden' ? 'active' : ''}" onclick="window.ui.openEstateModal('shop', 'garden', 1)">
                🌸 庭院别院 (3)
              </button>
            </div>

            <div class="estate-shop-grid">
              ${catalogHtml}
            </div>

            <div class="estate-pagination-bar">
              <button class="btn btn-sm btn-secondary" ${this._estatePage <= 1 ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''} onclick="window.ui.openEstateModal('shop', null, ${this._estatePage - 1})">
                ◀ 上一页
              </button>
              <span style="font-size:11.5px; font-weight:800; color:#475569;">
                第 ${this._estatePage} / ${totalPages} 页 (共 ${filteredCatalog.length} 件)
              </span>
              <button class="btn btn-sm btn-secondary" ${this._estatePage >= totalPages ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''} onclick="window.ui.openEstateModal('shop', null, ${this._estatePage + 1})">
                下一页 ▶
              </button>
              <button class="btn btn-sm btn-primary" onclick="window.ui.openEstateModal('view')" style="margin-left:auto; font-size:11.5px;">
                🏡 返回居所查看
              </button>
            </div>
          </div>
        ` : `
          <!-- 视图 3：战国名将家臣团总览与随行调遣 -->
          <div class="estate-companions-container" style="padding: 4px;">
            <div style="background:rgba(16,185,129,0.12); border:1.5px solid #10b981; border-radius:10px; padding:6px 10px; margin-bottom:8px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <span style="font-size:12px; font-weight:800; color:#065f46;">🍵 带上宁宁饭团与领地进贡，与随行家臣入席茶道！</span>
              <button class="btn btn-sm btn-primary" onclick="window.ui.closeEstateModal(); window.teaMinigame.open();" style="font-size:11px; padding:3px 8px; white-space:nowrap;">
                前往茶室品茗 ➡️
              </button>
            </div>
            <div style="font-size: 13px; font-weight: 700; color: #475569; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
              <span>任命随行名将护卫出征，获专属合战加成；在宅邸可随时互动问候！</span>
              <span style="font-weight: 800; color: #b91c1c;">当前随行先锋：【${activeCompanion.name}】</span>
            </div>
            <div class="estate-companions-grid">
              ${companionsHtml}
            </div>
          </div>
        `}
      </div>
    `;

    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');
  }

  interactRoomFurn(furnId, slotName) {
    if (!window.estateSystem) return;
    const item = window.estateSystem.catalog.find(f => f.id === furnId);
    if (!item) return;

    if (window.audioEngine) {
      window.audioEngine.speak(item.en);
      if (typeof window.audioEngine.playVoiceRipple === 'function') {
        window.audioEngine.playVoiceRipple();
      }
    }

    const bubble = document.getElementById('estate-tokichiro-bubble');
    if (bubble) {
      bubble.textContent = `✨ 这是我的【${item.name} · ${item.en}】！`;
      bubble.style.transform = 'translateX(-50%) scale(1.1)';
      bubble.style.borderColor = '#f59e0b';
      setTimeout(() => {
        bubble.textContent = '🍵 居所渐具规模，继续立志！';
        bubble.style.transform = 'translateX(-50%) scale(1)';
        bubble.style.borderColor = '#fed7aa';
      }, 3000);
    }
    this.showToast(`✨【${item.name} · ${item.en}】发音：${item.phonetic}`, item.emoji || '🪑');
  }

  interactEstateCompanion(companionId) {
    if (!window.estateSystem) return;
    const res = window.estateSystem.interactCompanion(companionId);
    if (!res) return;

    const bubble = document.getElementById('estate-tokichiro-bubble');
    if (bubble) {
      bubble.textContent = `【${res.companion.name}】：“${res.dialogue}”`;
      bubble.style.transform = 'translateX(-50%) scale(1.08)';
      bubble.style.borderColor = '#b91c1c';
      setTimeout(() => {
        bubble.textContent = '🍵 居所渐具规模，继续立志！';
        bubble.style.transform = 'translateX(-50%) scale(1)';
        bubble.style.borderColor = '#fed7aa';
      }, 4000);
    }

    if (window.audioEngine?.playCoin) {
      window.audioEngine.playCoin();
    }
    this.showToast(`【${res.companion.name}】：“${res.dialogue}”${res.extraMsg || ''}`, 3500);

    if (companionId === 'nene') {
      this.updateHomeProfile();
    }
  }

  setEstateActiveCompanion(companionId) {
    if (!window.estateSystem) return;
    const res = window.estateSystem.setActiveCompanion(companionId);
    if (res.success) {
      this.showToast(`✨ ${res.msg}`, 2500);
      if (window.audioEngine?.playCoin) window.audioEngine.playCoin();
      this.updateHomeProfile();
      this.openEstateModal('companions');
    } else {
      this.showToast(res.msg, 2000);
    }
  }

  fulfillEstateCompanionWish(companionId) {
    if (!window.estateSystem) return;
    const res = window.estateSystem.fulfillWish(companionId);
    if (res.success) {
      this.showToast(`✨ ${res.msg}`, 3500);
      this.updateHomeProfile();
      this.openEstateModal('companions');
    } else {
      this.showToast(res.msg, 2500);
    }
  }

  buyEstateFurniture(furnId) {
    if (!window.estateSystem) return;
    const res = window.estateSystem.buyFurniture(furnId);
    this.showToast(res.msg, 2500);
    if (res.success) {
      if (window.audioEngine) window.audioEngine.playKobanCollect();
      if (window.gameEngine) window.gameEngine.updateHUDStats();
      this.openEstateModal(this._estateTab, this._estateCategory, this._estatePage);
    }
  }

  placeEstateItem(slotId, furnId) {
    if (!slotId || !furnId || !window.estateSystem) return;
    window.estateSystem.placeFurniture(slotId, furnId);
    this.showToast('✨ 家具布置妥当，房间焕然一新！', 2000);
    this.openEstateModal(this._estateTab, this._estateCategory, this._estatePage);
  }

  removeEstateItem(slotId) {
    if (!window.estateSystem) return;
    window.estateSystem.removeFurniture(slotId);
    this.openEstateModal(this._estateTab, this._estateCategory, this._estatePage);
  }

  closeEstateModal() {
    const modal = document.getElementById('modal-tokichiro-estate');
    if (modal) modal.classList.add('hidden');
    document.body.classList.remove('modal-open');
  }

  // =========================================================================
  // 战役系统 (Campaign Battles UI)
  // =========================================================================

  openTheaterModal(storyId = null) {
    const modal = document.getElementById('modal-taikou-theater');
    const content = document.getElementById('theater-modal-content');
    if (!modal || !content || !window.theaterSystem) return;

    if (!storyId || storyId === 'catalog') {
      this.renderTheaterCatalog('ch1');
    } else {
      const res = window.theaterSystem.startStory(storyId);
      if (!res) {
        this.renderTheaterCatalog('ch1');
      } else {
        this.renderTheaterStep(res.story, res.step);
      }
    }
    modal.classList.remove('hidden');
  }

  renderTheaterCatalog(chapterId = 'ch1') {
    const content = document.getElementById('theater-modal-content');
    if (!content || !window.theaterSystem) return;

    const chapter = (window.theaterSystem.chapters && window.theaterSystem.chapters.find(c => c.id === chapterId)) || {
      id: 'ch1',
      title: '第一卷 · 尾张出仕',
      timeSpan: '1554 至 1560',
      subtitle: '草鞋侍从展露锋芒，尾张立足',
      badge: '尾张风云 🌸'
    };

    const stories = window.theaterSystem.getChapterStories(chapterId);
    const completedCount = stories.filter(s => window.theaterSystem.isCompleted(s.id)).length;

    const cardsHtml = stories.map(s => {
      const isDone = window.theaterSystem.isCompleted(s.id);
      const wordsHtml = (s.coreWords || []).map(w => `<span class="episode-word-pill">${w}</span>`).join('');
      return `
        <div class="theater-episode-card ${isDone ? 'is-done' : ''}">
          <div>
            <div class="episode-card-top">
              <span class="episode-tag-num">第 ${s.episodeNum || 1} 回目</span>
              <span class="episode-status-badge ${isDone ? 'badge-done' : 'badge-pending'}">
                ${isDone ? '✅ 已平定' : '⏳ 待出征'}
              </span>
            </div>
            <div class="episode-title">${s.bannerIcon || '⚔️'} ${s.title}</div>
            <div class="episode-desc">${s.subtitle}</div>
            <div class="episode-words-wrap">
              ${wordsHtml}
            </div>
          </div>
          <div class="episode-card-bottom">
            <div class="episode-rewards">⭐ +${s.rewardMerit} 武勋 · 🪙 +${s.rewardGold} 贯</div>
            <button class="btn btn-sm ${isDone ? 'btn-secondary' : 'btn-primary'}"
              onclick="window.ui.openTheaterModal('${s.id}')" style="font-weight:800; font-size:12px; padding:5px 12px;">
              ${isDone ? '🔄 再次重温' : '⚔️ 战役出征'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    content.innerHTML = `
      <div class="theater-catalog-wrap">
        <div class="theater-chapter-header">
          <div class="theater-chapter-info">
            <div class="theater-chapter-title">
              <span>⚔️ ${chapter.title}</span>
              <span class="theater-chapter-timespan">${chapter.timeSpan}</span>
            </div>
            <div class="theater-chapter-sub">${chapter.subtitle}</div>
          </div>
          <div>
            <div class="theater-progress-badge">
              平定进度：${completedCount} / ${stories.length} 回
            </div>
          </div>
        </div>

        <div class="theater-episode-grid">
          ${cardsHtml}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:10px; border-top:1px solid #e2e8f0; margin-top:8px;">
          <div style="font-size:12px; color:#64748b;">
            💡 战国历史战役：以语言洞察局势，以言灵破解死局！
          </div>
          <button class="btn btn-secondary" onclick="window.ui.closeTheaterModal()" style="font-weight:700; font-size:13px;">
            ✕ 退出战役
          </button>
        </div>
      </div>
    `;
  }

  renderTheaterStep(story, step) {
    const content = document.getElementById('theater-modal-content');
    if (!content || !step) return;

    if (step.action === 'finish') {
      if (window.theaterSystem) {
        window.theaterSystem.finishCurrentStory();
      }
      const nextStoryId = window.theaterSystem ? window.theaterSystem.getNextStoryId(story.id) : null;
      const nextStory = nextStoryId ? window.theaterSystem.getStoryById(nextStoryId) : null;

      content.innerHTML = `
        <div class="theater-card" style="text-align:center; padding:18px 12px;">
          <div style="font-size:38px; margin-bottom:6px;">🏆</div>
          <div style="font-size:11.5px; font-weight:800; color:#b45309; margin-bottom:4px;">${story.bannerIcon || '⚔️'} 第 ${story.episodeNum || 1} 回目大功成</div>
          <h3 style="font-size:20px; color:#b91c1c; font-weight:900; margin-bottom:10px;">${story.title} · 圆满大捷！</h3>
          
          <div style="display:flex; gap:12px; align-items:center; background:#fffbeb; border:1px solid #fef3c7; border-radius:14px; padding:12px; margin-bottom:14px; text-align:left;">
            <img src="${step.portrait || 'assets/portraits/tokichiro.jpg'}" style="width:52px; height:52px; border-radius:12px; border:2px solid #b45309; object-fit:cover; flex-shrink:0;">
            <div style="min-width:0;">
              <div style="font-size:13px; font-weight:800; color:#0f172a;">${step.speaker} · <span style="color:#64748b; font-weight:600; font-size:11.5px;">${step.role}</span></div>
              <div style="font-size:13.5px; color:#334155; line-height:1.45; margin-top:4px;">${step.text}</div>
            </div>
          </div>

          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; background:#fef2f2; border:1px solid #fecaca; border-radius:12px; padding:10px 14px; margin-bottom:16px;">
            <div style="font-weight:800; color:#b91c1c; font-size:13px;">⭐ +${story.rewardMerit} 武勋</div>
            <div style="font-weight:800; color:#b45309; font-size:13px;">🪙 +${story.rewardGold} 贯</div>
            <div style="font-weight:800; color:#15803d; font-size:13px;">🎖️ 【${story.rewardTitle}】</div>
          </div>

          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
            ${nextStory ? `
              <button class="btn btn-primary" onclick="window.ui.openTheaterModal('${nextStory.id}')" style="padding:9px 18px; font-weight:900; font-size:13.5px;">
                ⚔️ 进军下一战役：${nextStory.title.split('·')[1] || nextStory.title} ➡️
              </button>
            ` : ''}
            <button class="btn btn-secondary" onclick="window.ui.renderTheaterCatalog('${story.chapterId || 'ch1'}')" style="padding:9px 16px; font-weight:800; font-size:13px;">
              📜 返回战役总览
            </button>
            <button class="btn btn-secondary" onclick="window.ui.closeTheaterModal()" style="padding:9px 16px; font-weight:800; font-size:13px;">
              领旨谢恩 · 返回大本营
            </button>
          </div>
        </div>
      `;
      return;
    }

    let interactiveHtml = '';
    if (step.action === 'quiz') {
      const shuffledOptions = window.shuffleArray ? window.shuffleArray(step.options) : [...step.options];
      const optsHtml = shuffledOptions.map(opt => `
        <button class="theater-opt-btn" onclick="window.ui.verifyTheaterChoice(${opt.correct}, '${opt.en.replace(/'/g, "\\'")}')">
          <span style="font-size:18px;">${opt.emoji}</span>
          <span style="color:#0f172a;">${opt.cn}</span>
          <span class="theater-opt-word">[ ${opt.en} ]</span>
        </button>
      `).join('');

      interactiveHtml = `
        <div class="theater-quiz-card">
          <div class="theater-quiz-prompt">
            <span>🎯</span>
            <span>${step.prompt}</span>
          </div>
          <div class="theater-opts-list">
            ${optsHtml}
          </div>
          <div class="theater-quiz-footer">
            <div style="font-size:12px; color:#64748b;">
              💡 纯正发音指引，轻触选项直接破局
            </div>
            <button class="btn btn-sm btn-secondary" onclick="if(window.audioEngine) window.audioEngine.speak('${step.targetWord}')">
              🔊 倾听目标词汇 [ ${step.targetWord} ]
            </button>
          </div>
        </div>
      `;
    } else {
      interactiveHtml = `
        <div style="margin-top:14px; text-align:right;">
          <button class="btn btn-primary" onclick="window.ui.advanceTheaterStep()" style="padding:10px 28px; font-weight:800;">
            继续对话 ➡️
          </button>
        </div>
      `;
    }

    content.innerHTML = `
      <div class="theater-stage">
        <div class="theater-stage-header">
          <div class="theater-stage-titles">
            <span class="theater-ep-pill">第 ${story.episodeNum || 1} 回目</span>
            <span class="theater-title-text">${story.bannerIcon || '📜'} ${story.title}</span>
          </div>
          <button class="theater-btn-catalog btn btn-xs btn-secondary" onclick="window.ui.renderTheaterCatalog('${story.chapterId || 'ch1'}')">
            📜 剧目表
          </button>
        </div>

        <div class="theater-subtitle" style="font-size:12px; color:#64748b; margin-bottom:8px; line-height:1.4;">
          ${story.subtitle}
        </div>

        <div class="theater-speaker-layout">
          <div class="theater-speaker-badge">
            <img src="${step.portrait || 'assets/portraits/tokichiro.jpg'}" class="theater-speaker-img">
            <div class="theater-speaker-meta">
              <span class="theater-speaker-name">${step.speaker}</span>
              <span class="theater-speaker-role">${step.role}</span>
            </div>
          </div>
          <div class="theater-speech-bubble">
            <div class="theater-speech-text">
              ${step.text}
            </div>
          </div>
        </div>

        ${interactiveHtml}
      </div>
    `;

    if (step.action === 'quiz' && window.audioEngine) {
      window.audioEngine.speak(step.targetWord);
    }
  }

  verifyTheaterChoice(isCorrect, optEn) {
    if (!window.theaterSystem) return;
    if (isCorrect) {
      if (window.audioEngine) {
        window.audioEngine.speak(optEn);
        window.audioEngine.playDrumHit();
      }
      this.showToast('🎯 破译正确！信长公准奏！', 2000);
      setTimeout(() => {
        this.advanceTheaterStep();
      }, 700);
    } else {
      if (window.audioEngine) window.audioEngine.playMistake();
      this.showToast('⚠️ 信长公按剑沉吟：“词意不符，再思索一番！”', 2500);
    }
  }

  advanceTheaterStep() {
    if (!window.theaterSystem) return;
    const res = window.theaterSystem.nextStep();
    if (!res) return;
    if (res.isFinished) {
      if (window.gameEngine) window.gameEngine.updateHUDStats();
      this.renderTheaterStep(res.story, {
        action: 'finish',
        speaker: '木下藤吉郎',
        portrait: 'assets/portraits/tokichiro.jpg',
        role: '智计出世',
        text: '藤吉郎机敏应对，圆满破局！不仅赢得信长公与诸将叹服，更为织田家立下赫赫智勋！'
      });
    } else {
      this.renderTheaterStep(window.theaterSystem.currentStory, res.step);
    }
  }

  closeTheaterModal() {
    const modal = document.getElementById('modal-taikou-theater');
    if (modal) modal.classList.add('hidden');
  }

  // =========================================================================
  // 支柱四：万国洋物大绘卷 · 词汇图鉴与令旗系统 (Lexicon Scrolls UI)
  // =========================================================================

  openLexiconModal() {
    const modal = document.getElementById('modal-lexicon-scrolls');
    const content = document.getElementById('lexicon-modal-content');
    if (!modal || !content || !window.lexiconSystem) return;

    const allWords = window.wordManager ? window.wordManager.getAllTextbookWordsFlat() : [];
    const standards = window.lexiconSystem.standards;
    const equipped = window.lexiconSystem.getEquippedStandard();
    const mastered = window.lexiconSystem.state.masteredWords;

    // 令旗陈列架
    const standardsHtml = standards.map(std => {
      const isUnlocked = window.lexiconSystem.state.unlockedStandardIds.includes(std.unitId);
      const isEquipped = equipped.unitId === std.unitId;
      return `
        <div style="background:#ffffff; border:2px solid ${isEquipped ? '#0284c7' : '#e2e8f0'}; border-radius:12px; padding:10px; min-width:140px; flex:1; text-align:center;">
          <div style="font-size:24px;">${std.icon}</div>
          <div style="font-size:14px; font-weight:800; color:#0f172a; margin:4px 0;">${std.standardName}</div>
          <div style="font-size:13px; color:#334155; line-height:1.4;">${std.desc}</div>
          <div style="margin-top:8px;">
            ${isEquipped ? `
              <span style="font-size:13px; font-weight:800; color:#0284c7;">🚩 佩戴中</span>
            ` : isUnlocked ? `
              <button class="btn btn-sm btn-primary" onclick="window.ui.equipLexiconStandard(${std.unitId})" style="padding:3px 12px; font-size:13px;">
                佩戴
              </button>
            ` : `
              <span style="font-size:13px; color:#475569;">🔒 攻克Unit${std.unitId}解锁</span>
            `}
          </div>
        </div>
      `;
    }).join('');

    // 取前 12 个重点词汇做精美卡片呈现
    const sampleWords = allWords.slice(0, 15);
    const wordsHtml = sampleWords.map(w => {
      const trivia = window.lexiconSystem.getWordTrivia(w.en);
      return `
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:12px; display:flex; flex-direction:column; justify-content:space-between; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:28px;">${w.emoji || '📖'}</span>
              <button class="btn btn-sm btn-secondary" onclick="if(window.audioEngine) window.audioEngine.speak('${String(w.en || '').replace(/'/g, "\\'")}')" style="padding:4px 8px;">
                🔊
              </button>
            </div>
            <div style="font-size:17px; font-weight:900; color:#0f172a; margin-top:6px;">
              ${w.en}
            </div>
            <div style="font-size:14px; font-weight:700; color:#0369a1;">
              ${w.cn}
            </div>
            <div style="font-size:13px; color:#475569; margin-top:2px;">
              ${w.phonetic || ''}
            </div>
          </div>
          <div style="font-size:13px; color:#78350f; background:#fefce8; border-radius:8px; padding:6px 8px; margin-top:8px; line-height:1.4;">
            📜 <strong>战国秘闻</strong>：${trivia}
          </div>
        </div>
      `;
    }).join('');

    content.innerHTML = `
      <div class="lexicon-scrolls-wrap" style="max-height:75vh; overflow-y:auto;">
        <div style="background:linear-gradient(135deg,#78350f,#451a03); color:#fef3c7; border-radius:16px; padding:16px 20px; margin-bottom:16px; border:2px solid #ca8a04;">
          <div style="font-size:18px; font-weight:900;">📜 太阁万国洋物大绘卷 · 言灵军阵令旗</div>
          <div style="font-size:12px; opacity:0.85; margin-top:4px;">
            每一个参透的西洋词汇，皆凝结为大名绘卷神物！集齐单元令旗，插在藤吉郎身后引领先锋！
          </div>
        </div>

        <div style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:8px;">
          🚩 战国言灵军阵令旗（佩戴后可在大世界与宅邸头顶飘扬）：
        </div>
        <div style="display:flex; gap:10px; overflow-x:auto; margin-bottom:20px;">
          ${standardsHtml}
        </div>

        <div style="font-size:14px; font-weight:800; color:#0f172a; margin-bottom:8px;">
          📖 万国洋物秘传词卡（点击 🔊 听纯正发音，查阅战国趣味典故）：
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:12px;">
          ${wordsHtml}
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
  }

  equipLexiconStandard(unitId) {
    if (!window.lexiconSystem) return;
    window.lexiconSystem.equipStandard(unitId);
    this.showToast('🚩 言灵令旗佩戴成功！战国风林火山气势如虹！', 2000);
    this.openLexiconModal();
  }

  closeLexiconModal() {
    const modal = document.getElementById('modal-lexicon-scrolls');
    if (modal) modal.classList.add('hidden');
  }

  // =========================================================================
  // 自然拼读“言灵声波共鸣”口语麦克风 (Voice Chant Speech Recognition)
  // =========================================================================

  openVoiceChantModal(wordObj) {
    if (!wordObj) {
      wordObj = this.getChallengeWord ? this.getChallengeWord() : { en: 'desk', cn: '书案/书桌', phonetic: '/desk/', emoji: '🪵' };
    }
    this.activeVoiceChantWord = wordObj;

    const modal = document.getElementById('modal-voice-chant');
    const content = document.getElementById('voice-chant-content');
    if (!modal || !content) return;

    content.innerHTML = `
      <div class="voice-chant-card">
        <div class="voice-chant-header">🎙️ 自然拼读 · 言灵声波共鸣评测</div>
        
        <div class="voice-target-word-wrap">
          <div class="voice-target-en">${wordObj.en}</div>
          <div class="voice-target-phonetic">${wordObj.phonetic || ''}</div>
          <div class="voice-target-cn">${wordObj.emoji || '✨'} ${wordObj.cn}</div>
        </div>

        <div style="margin-bottom:14px;">
          <button class="btn btn-secondary btn-sm" onclick="if(window.audioEngine) window.audioEngine.speak('${wordObj.en.replace(/'/g, "\\'")}')" style="font-weight:700;">
            🔊 倾听示范发音
          </button>
        </div>

        <div class="mic-btn-container">
          <button class="btn-voice-mic" id="btn-voice-mic-main" onclick="window.ui.toggleVoiceChant()" title="点击开始麦克风跟读">
            <span class="mic-icon-large">🎙️</span>
            <span class="mic-sub-text" id="voice-mic-label">点击跟读</span>
          </button>
          <div class="mic-ripple-ring" id="voice-ripple-ring"></div>
        </div>

        <div class="voice-status-feedback" id="voice-status-feedback">
          点击上方麦克风，大声读出【${wordObj.en}】！
        </div>

        <div style="display:flex; justify-content:center; gap:10px; margin-top:16px; flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="window.ui.simulateVoiceMatch(100)" style="font-size:12px; background:#f0fdf4; color:#15803d; border-color:#86efac; font-weight:700;">
            🎯 模拟满分跟读测试
          </button>
          <button class="btn btn-secondary btn-sm" onclick="window.ui.closeVoiceChantModal()">
            完成返回
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.audioEngine) {
      window.audioEngine.speak(wordObj.en);
    }
  }

  toggleVoiceChant() {
    if (!this.activeVoiceChantWord || !window.audioEngine) return;
    const word = this.activeVoiceChantWord.en;
    const btn = document.getElementById('btn-voice-mic-main');
    const label = document.getElementById('voice-mic-label');
    const feedback = document.getElementById('voice-status-feedback');

    if (window.audioEngine.isListening) {
      return;
    }

    window.audioEngine.recognizeSpeech(
      word,
      () => {
        // onStart
        if (btn) btn.classList.add('is-recording');
        if (label) label.textContent = '倾听中...';
        if (feedback) feedback.innerHTML = '<span style="color:#dc2626;">🔴 麦克风已开启，请大声读出来...</span>';
      },
      (res) => {
        // onResult
        if (btn) btn.classList.remove('is-recording');
        if (label) label.textContent = '再读一次';
        const evalRes = res.evalResult;
        if (evalRes.matched) {
          if (window.audioEngine && typeof window.audioEngine.playVoiceRipple === 'function') {
            window.audioEngine.playVoiceRipple();
          }
          if (window.heroManager) {
            window.heroManager.addGold(15);
            window.heroManager.addMerit(10);
          }
          if (window.gameEngine) {
            window.gameEngine.updateHUDStats();
          }
          if (feedback) {
            feedback.innerHTML = `<span style="color:#15803d; font-weight:800;">🎉 ${evalRes.title}！得分：${evalRes.score}分！+15贯 +10功勋！</span>`;
          }
          this.showToast(`🎉 言灵共鸣成功！发音【${res.spoken}】极纯正！`, '🎙️');
        } else {
          if (window.audioEngine) window.audioEngine.playMistake();
          if (feedback) {
            feedback.innerHTML = `<span style="color:#b45309;">⚡ ${evalRes.title}：识别为【${res.spoken}】。${evalRes.message}</span>`;
          }
        }
      },
      (err) => {
        // onError
        if (btn) btn.classList.remove('is-recording');
        if (label) label.textContent = '重试';
        if (feedback) {
          feedback.innerHTML = `<span style="color:#64748b;">💡 ${err.message || '未能识别，请靠近麦克风或点击模拟测试'}</span>`;
        }
      }
    );
  }

  simulateVoiceMatch(score = 100) {
    if (!this.activeVoiceChantWord) return;
    const word = this.activeVoiceChantWord;
    const btn = document.getElementById('btn-voice-mic-main');
    const label = document.getElementById('voice-mic-label');
    const feedback = document.getElementById('voice-status-feedback');

    if (btn) btn.classList.remove('is-recording');
    if (label) label.textContent = '再读一次';

    if (window.audioEngine && typeof window.audioEngine.playVoiceRipple === 'function') {
      window.audioEngine.playVoiceRipple();
    }
    if (window.heroManager) {
      window.heroManager.addGold(15);
      window.heroManager.addMerit(10);
    }
    if (window.gameEngine) {
      window.gameEngine.updateHUDStats();
    }
    if (feedback) {
      feedback.innerHTML = `<span style="color:#15803d; font-weight:800;">🎉 言灵大成功 · 纯正地道！得分：${score}分！赐封 +15贯 +10功勋！</span>`;
    }
    this.showToast(`🎉 言灵声波共鸣！【${word.en}】发音满分！+15贯 +10功勋！`, '🎙️');
  }

  closeVoiceChantModal() {
    const modal = document.getElementById('modal-voice-chant');
    if (modal) modal.classList.add('hidden');
    this.activeVoiceChantWord = null;
  }
}

window.ui = new UIManager();
