/**
 * 太阁英语立志传 · 全局统一存档中枢与灾备断点续战系统 (SaveStore / AutoSaveManager v42)
 * - 全量 14 模块聚合快照 + 主备双镜像存储 (taikou_master_save_v42 + backup)
 * - 脏标记按需落盘 (Dirty-Flag Debounced Save)：静止零冗余开销，操作/切后台瞬时持久化
 * - 自动容灾恢复 (Auto-Recovery)：启动或读取损坏时自动从镜像回滚恢复全模块数据
 * - 家长端存档保险箱：支持一键导出 / 导入存档码，彻底免疫 iOS Safari 缓存清理
 * - 战国卡牌决斗断点续传：完整保存双方属性、意图、家臣、手牌、抽牌堆与路线节点
 */

const TAIKOU_STORAGE_MAP = {
  progress: 'taikou_english_progress_v2',
  hero: 'taikou_english_hero_v2',
  cardDeck: 'taikou_card_deck_v40',
  estate: 'taikou_estate_data_v1',
  nanban: 'taikou_english_trade_v3',
  lexicon: 'taikou_lexicon_scrolls_v1',
  officers: 'taikou_english_officers_v3',
  quests: 'taikou_english_quests_v3',
  skillCards: 'taikou_english_cards_v3',
  theater: 'taikou_theater_v2',
  treasureHunt: 'taikou_treasure_hunt_v1',
  customUnits: 'taikou_english_custom_units_v2'
};

const TAIKOU_STRING_KEYS = {
  theme: 'taikou_theme',
  tributeDate: 'taikou_tribute_date'
};

class AutoSaveManager {
  constructor() {
    this.masterKey = 'taikou_master_save_v42';
    this.legacyMasterKey = 'taikou_master_save_v41';
    this.backupKey = 'taikou_master_save_backup_v42';
    this.battleKey = 'taikou_battle_checkpoint_v41';
    this.saveDebounceTimer = null;
    this.lastSavedTimestamp = 0;
    this.isSaving = false;
    this.isDirty = false;
    this.dirtyModules = new Set();

    // 启动自检：若局部子键缺失或损坏，自动从镜像快照恢复后再装载内存
    this.bootstrapRecovery();
    this.initLifecycleListeners();
    this.startDirtyFlushTicker();
  }

  /**
   * 安全写入 localStorage (具备 QuotaExceeded 自动清理冗余旧缓存容灾)
   */
  safeSet(key, value) {
    try {
      const str = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, str);
      return true;
    } catch (e) {
      console.warn('[SaveStore] 存储空间受限，清理临时缓存后重试:', e);
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('debug_') || k.startsWith('temp_') || k === 'taikou_card_deck_v39' || k === 'taikou_master_save_v41' || k === 'taikou_master_save_backup_v41')) {
            localStorage.removeItem(k);
          }
        }
        const str = typeof value === 'string' ? value : JSON.stringify(value);
        localStorage.setItem(key, str);
        return true;
      } catch (err2) {
        console.error('[SaveStore] 存储写入失败:', err2);
        return false;
      }
    }
  }

  /**
   * 安全读取并校验 JSON
   */
  safeGet(key) {
    try {
      const str = localStorage.getItem(key);
      if (!str) return null;
      return JSON.parse(str);
    } catch (e) {
      console.warn(`[SaveStore] 读取或解析 ${key} 失败:`, e);
      return null;
    }
  }

  /**
   * 简易校验和 (校验快照完整性)
   */
  computeChecksum(payloadObj) {
    try {
      const str = JSON.stringify(payloadObj);
      let hash = 2166136261;
      for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(16);
    } catch (e) {
      return '0';
    }
  }

  /**
   * 启动阶段灾备校验与自动恢复：
   * 若发现核心进度丢失或 JSON 损坏，自动从 Master / Backup 镜像回滚并同步至内存模块
   */
  bootstrapRecovery() {
    try {
      const hasProgress = this.safeGet(TAIKOU_STORAGE_MAP.progress);
      const hasHero = this.safeGet(TAIKOU_STORAGE_MAP.hero);
      const hasAnyBroken =
        (localStorage.getItem(TAIKOU_STORAGE_MAP.progress) && !hasProgress) ||
        (localStorage.getItem(TAIKOU_STORAGE_MAP.hero) && !hasHero);

      if ((!hasProgress && !hasHero) || hasAnyBroken) {
        const snapshot =
          this.safeGet(this.masterKey) ||
          this.safeGet(this.backupKey) ||
          this.safeGet(this.legacyMasterKey);

        if (snapshot && snapshot.modules) {
          this.applySnapshotToStorage(snapshot);
          this.reloadRuntimeManagers();
          console.log('[SaveStore] 已从灾备镜像自动无损恢复全部存档！');
        }
      }
    } catch (err) {
      console.warn('[SaveStore] bootstrapRecovery skipped:', err);
    }
  }

  /**
   * 标记某模块状态已变更，等待防抖刷盘
   */
  markDirty(moduleName = 'global', showBadge = false) {
    this.isDirty = true;
    this.dirtyModules.add(moduleName);
    this.triggerAutoSave(showBadge);
  }

  /**
   * 收集全量 14 模块主存档快照 (兼顾运行时内存与 localStorage)
   */
  collectMasterState() {
    const runtimeModules = {
      progress: window.progressManager?.state || this.safeGet(TAIKOU_STORAGE_MAP.progress),
      hero: window.heroManager?.hero || this.safeGet(TAIKOU_STORAGE_MAP.hero),
      cardDeck: window.cardBattle?.persistentDeck || this.safeGet(TAIKOU_STORAGE_MAP.cardDeck),
      estate: window.estateSystem?.state || this.safeGet(TAIKOU_STORAGE_MAP.estate),
      nanban: window.nanbanTrade?.cargo || this.safeGet(TAIKOU_STORAGE_MAP.nanban),
      lexicon: window.lexiconSystem?.state || this.safeGet(TAIKOU_STORAGE_MAP.lexicon),
      officers: window.officerSystem?.state || this.safeGet(TAIKOU_STORAGE_MAP.officers),
      quests: window.questSystem?.state || this.safeGet(TAIKOU_STORAGE_MAP.quests),
      skillCards: window.cardsManager?.state || this.safeGet(TAIKOU_STORAGE_MAP.skillCards),
      theater: window.theaterSystem?.state || this.safeGet(TAIKOU_STORAGE_MAP.theater),
      treasureHunt: window.treasureHunt?.state || this.safeGet(TAIKOU_STORAGE_MAP.treasureHunt),
      customUnits: window.wordManager?.customUnits || this.safeGet(TAIKOU_STORAGE_MAP.customUnits)
    };

    const metaStrings = {
      theme: localStorage.getItem(TAIKOU_STRING_KEYS.theme) || 'dark',
      tributeDate: localStorage.getItem(TAIKOU_STRING_KEYS.tributeDate) || ''
    };

    const payload = {
      schemaVersion: 42,
      savedAt: Date.now(),
      modules: runtimeModules,
      strings: metaStrings
    };
    payload.checksum = this.computeChecksum(payload.modules);
    return payload;
  }

  /**
   * 将快照写入各个底层模块 storageKey
   */
  applySnapshotToStorage(snapshot) {
    if (!snapshot) return false;
    // 兼容 v41 旧结构
    const modules = snapshot.modules || {
      progress: snapshot.progress,
      hero: snapshot.hero,
      cardDeck: snapshot.persistentDeck,
      estate: snapshot.estate,
      nanban: snapshot.nanban
    };

    Object.entries(TAIKOU_STORAGE_MAP).forEach(([name, storageKey]) => {
      if (modules[name] !== undefined && modules[name] !== null) {
        this.safeSet(storageKey, modules[name]);
      }
    });

    if (snapshot.strings) {
      Object.entries(TAIKOU_STRING_KEYS).forEach(([name, storageKey]) => {
        if (snapshot.strings[name]) {
          localStorage.setItem(storageKey, snapshot.strings[name]);
        }
      });
    }
    return true;
  }

  /**
   * 从 localStorage 重新加载各模块运行时内存态
   */
  reloadRuntimeManagers() {
    try {
      if (window.progressManager?.loadState) window.progressManager.state = window.progressManager.loadState();
      if (window.heroManager?.loadHeroData) window.heroManager.hero = window.heroManager.loadHeroData();
      if (window.cardBattle?.loadPersistentDeck) window.cardBattle.persistentDeck = window.cardBattle.loadPersistentDeck();
      if (window.estateSystem?.loadState) window.estateSystem.state = window.estateSystem.loadState();
      if (window.nanbanTrade?.loadCargo) window.nanbanTrade.cargo = window.nanbanTrade.loadCargo();
      if (window.lexiconSystem?.loadState) window.lexiconSystem.state = window.lexiconSystem.loadState();
      if (window.officerSystem?.loadState) window.officerSystem.state = window.officerSystem.loadState();
      if (window.questSystem?.loadState) window.questSystem.state = window.questSystem.loadState();
      if (window.cardsManager?.loadState) window.cardsManager.state = window.cardsManager.loadState();
      if (window.theaterSystem?.loadState) window.theaterSystem.state = window.theaterSystem.loadState();
      if (window.treasureHunt?.loadState) window.treasureHunt.state = window.treasureHunt.loadState();
      if (window.wordManager?.loadCustomUnits) window.wordManager.customUnits = window.wordManager.loadCustomUnits();
    } catch (e) {
      console.warn('[SaveStore] reloadRuntimeManagers partial warn:', e);
    }
  }

  /**
   * 执行全量持久化保存
   */
  saveAll(options = {}) {
    if (this.isSaving) return;
    this.isSaving = true;

    try {
      // 1. 先刷新各核心子模块的内存落盘 (保持向后兼容)
      if (window.progressManager?.saveState) window.progressManager.saveState();
      if (window.heroManager?.saveHeroData) window.heroManager.saveHeroData();
      if (window.cardBattle?.savePersistentDeck) window.cardBattle.savePersistentDeck();
      if (window.estateSystem?.saveState) window.estateSystem.saveState();
      if (window.nanbanTrade?.saveCargo) window.nanbanTrade.saveCargo();

      // 2. 聚合生成全量 14 模块总控存档与镜像双备份
      const masterState = this.collectMasterState();
      this.safeSet(this.masterKey, masterState);
      this.safeSet(this.backupKey, masterState);
      // 兼容老版 key 供测试或旧逻辑平滑过渡
      this.safeSet(this.legacyMasterKey, {
        version: 'v42',
        savedAt: masterState.savedAt,
        progress: masterState.modules.progress,
        hero: masterState.modules.hero,
        persistentDeck: masterState.modules.cardDeck,
        estate: masterState.modules.estate,
        nanban: masterState.modules.nanban
      });

      // 3. 若正在进行战国卡牌决斗，实时生成完整战斗断点存档！
      if (window.cardBattle?.isActive && typeof window.cardBattle.serializeBattleState === 'function') {
        const battleSnapshot = window.cardBattle.serializeBattleState();
        if (battleSnapshot) {
          this.safeSet(this.battleKey, battleSnapshot);
        }
      }

      this.lastSavedTimestamp = Date.now();
      this.isDirty = false;
      this.dirtyModules.clear();

      if (options.showBadge) {
        this.showAutoSaveBadge();
      }

      this.updateHomeResumeButton();

      window.dispatchEvent(new CustomEvent('taikou:autosaved', { detail: { time: this.lastSavedTimestamp } }));
    } catch (err) {
      console.error('[SaveStore] 自动保存出错:', err);
    } finally {
      this.isSaving = false;
    }
  }

  /**
   * 导出全量存档码 (用于跨设备同步或防止 iOS Safari 清除缓存)
   */
  exportSaveCode() {
    this.saveAll();
    const snapshot = this.collectMasterState();
    const battleCp = this.hasBattleCheckpoint();
    const bundle = { ...snapshot, battleCheckpoint: battleCp || null };
    const jsonStr = JSON.stringify(bundle);
    const bytes = new TextEncoder().encode(jsonStr);
    let binStr = '';
    for (let i = 0; i < bytes.length; i++) {
      binStr += String.fromCharCode(bytes[i]);
    }
    return 'TAIKOU1:' + btoa(binStr);
  }

  /**
   * 解析并导入存档码，立即刷盘并重载内存状态
   */
  importSaveCode(codeStr) {
    if (!codeStr || typeof codeStr !== 'string') {
      return { ok: false, error: '存档码为空' };
    }
    const clean = codeStr.trim();
    if (!clean.startsWith('TAIKOU1:')) {
      return { ok: false, error: '存档码格式无效 (需以 TAIKOU1: 开头)' };
    }
    try {
      const b64 = clean.slice('TAIKOU1:'.length);
      const binStr = atob(b64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) {
        bytes[i] = binStr.charCodeAt(i);
      }
      const jsonStr = new TextDecoder().decode(bytes);
      const bundle = JSON.parse(jsonStr);
      if (!bundle || !bundle.modules) {
        return { ok: false, error: '存档数据结构不完整' };
      }

      this.applySnapshotToStorage(bundle);
      this.safeSet(this.masterKey, bundle);
      this.safeSet(this.backupKey, bundle);

      if (bundle.battleCheckpoint && bundle.battleCheckpoint.isActive) {
        this.safeSet(this.battleKey, bundle.battleCheckpoint);
      } else {
        this.clearBattleCheckpoint();
      }

      this.reloadRuntimeManagers();
      this.updateHomeResumeButton();
      if (window.ui?.updateHomeProfile) window.ui.updateHomeProfile();
      if (window.ui?.initTheme) window.ui.initTheme();

      return { ok: true, savedAt: bundle.savedAt };
    } catch (e) {
      console.error('[SaveStore] 导入存档失败:', e);
      return { ok: false, error: '存档码解析失败，请确认完整复制' };
    }
  }

  /**
   * 防抖触发自动保存
   */
  triggerAutoSave(showBadge = false) {
    this.isDirty = true;
    if (this.saveDebounceTimer) clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = setTimeout(() => {
      this.saveAll({ showBadge });
    }, 450);
  }

  /**
   * 检查是否存在未完成的战斗断点
   */
  hasBattleCheckpoint() {
    const cp = this.safeGet(this.battleKey);
    if (!cp || !cp.isActive || !cp.enemy) return null;
    if (Date.now() - cp.timestamp > 24 * 3600 * 1000) {
      this.clearBattleCheckpoint();
      return null;
    }
    return cp;
  }

  /**
   * 从断点恢复正在进行的战斗
   */
  resumeBattleCheckpoint() {
    const cp = this.hasBattleCheckpoint();
    if (!cp) {
      if (window.ui) window.ui.showToast('未检测到可恢复的战斗进度！', '⚠️');
      return false;
    }

    if (window.cardBattle && typeof window.cardBattle.resumeBattle === 'function') {
      const ok = window.cardBattle.resumeBattle(cp);
      if (ok) {
        this.updateHomeResumeButton();
        return true;
      }
    }
    return false;
  }

  /**
   * 清除战斗断点
   */
  clearBattleCheckpoint() {
    try {
      localStorage.removeItem(this.battleKey);
      this.updateHomeResumeButton();
    } catch (e) {}
  }

  /**
   * 动态刷新主页“恢复战局”按键
   */
  updateHomeResumeButton() {
    const cp = this.hasBattleCheckpoint();
    let btn = document.getElementById('btn-home-resume-battle');
    const actionsContainer = document.querySelector('.home-actions');

    if (cp && (!window.cardBattle || !window.cardBattle.isActive)) {
      if (!btn && actionsContainer) {
        btn = document.createElement('button');
        btn.id = 'btn-home-resume-battle';
        btn.className = 'btn-home-start btn-resume-battle-urgent';
        btn.style.cssText = 'background: linear-gradient(135deg, #f59e0b, #b45309) !important; border: 1.5px solid #fef08a !important; margin-bottom: 6px; box-shadow: 0 0 16px rgba(245, 158, 11, 0.6) !important; animation: urgentResumePulse 1.2s infinite;';
        btn.onclick = () => window.autoSaveManager.resumeBattleCheckpoint();
        actionsContainer.prepend(btn);
      }
      if (btn) {
        btn.innerHTML = `
          <span class="start-icon">⚡</span>
          <span class="start-main-text">⚡ 恢复战斗 · 第 ${cp.stageNum} 关 (木下 vs ${cp.enemy.name})</span>
        `;
        btn.classList.remove('hidden');
      }
    } else if (btn) {
      btn.remove();
    }
  }

  /**
   * 浮动显示“💾 进度已自动存档”提示标
   */
  showAutoSaveBadge(text = '进度已自动存档') {
    let badge = document.getElementById('auto-save-pill');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'auto-save-pill';
      badge.className = 'auto-save-pill';
      document.body.appendChild(badge);
    }
    const cleanText = String(text).replace(/^💾\s*/, '');
    badge.innerHTML = `<span class="save-icon">💾</span> <span class="save-text">${cleanText}</span>`;
    badge.classList.add('is-visible');
    setTimeout(() => {
      badge.classList.remove('is-visible');
    }, 1400);
  }

  /**
   * 监听移动端与桌面端核心生命周期事件
   */
  initLifecycleListeners() {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.saveAll();
      }
    });

    window.addEventListener('pagehide', () => {
      this.saveAll();
    });

    window.addEventListener('beforeunload', () => {
      this.saveAll();
    });

    window.addEventListener('freeze', () => {
      this.saveAll();
    });
  }

  /**
   * 脏标记按需落盘巡检 (静止空闲时零消耗，仅当数据有变更或战斗活跃时才写入)
   */
  startDirtyFlushTicker() {
    setInterval(() => {
      if (this.isDirty || window.cardBattle?.isActive) {
        this.saveAll({ showBadge: false });
      }
    }, 10000);
  }
}

// 挂载全局单例 (双名称映射，全面向后兼容)
window.autoSaveManager = new AutoSaveManager();
window.saveStore = window.autoSaveManager;
