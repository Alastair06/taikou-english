/**
 * 太阁英语立志传 · 全局自动存档与灾备断点续战系统 (AutoSaveManager)
 * - 全场景实时自动存档：战斗出牌、卡牌强化、生命损耗、官位晋升、金币武勋、宅邸陈设
 * - 战斗断点续传：决斗中途白屏、切后台或意外关闭，一键无损恢复当前战场与手牌
 * - 移动端全生命周期守护：visibilitychange (锁屏/切后台)、pagehide、beforeunload、freeze 全覆盖
 * - 双重本地冗余备份：主存档 + 灾备镜像，防止单点损坏
 */

class AutoSaveManager {
  constructor() {
    this.masterKey = 'taikou_master_save_v41';
    this.backupKey = 'taikou_master_save_backup_v41';
    this.battleKey = 'taikou_battle_checkpoint_v41';
    this.saveDebounceTimer = null;
    this.lastSavedTimestamp = 0;
    this.isSaving = false;

    this.initLifecycleListeners();
    this.startPeriodicTicker();
  }

  /**
   * 安全写入 localStorage (具备 QuotaExceeded 自动容灾与清理)
   */
  safeSet(key, value) {
    try {
      const str = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, str);
      return true;
    } catch (e) {
      console.warn('[AutoSave] 存储空间不足或受限，尝试清理临时数据:', e);
      try {
        // 清理旧调试与临时缓存
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('debug_') || k.startsWith('temp_') || k.includes('log'))) {
            localStorage.removeItem(k);
          }
        }
        const str = typeof value === 'string' ? value : JSON.stringify(value);
        localStorage.setItem(key, str);
        return true;
      } catch (err2) {
        console.error('[AutoSave] 存储完全无法写入 (可能开启了无痕极限制):', err2);
        return false;
      }
    }
  }

  /**
   * 安全读取 localStorage
   */
  safeGet(key) {
    try {
      const str = localStorage.getItem(key);
      if (!str) return null;
      return JSON.parse(str);
    } catch (e) {
      console.warn(`[AutoSave] 读取 ${key} 失败:`, e);
      return null;
    }
  }

  /**
   * 收集游戏全局主状态快照
   */
  collectMasterState() {
    return {
      version: 'v41',
      savedAt: Date.now(),
      progress: window.progressManager?.state || null,
      hero: window.heroManager?.hero || null,
      persistentDeck: window.cardBattle?.persistentDeck || null,
      estate: window.estateSystem?.state || null,
      nanban: window.nanbanTrade?.cargo || null
    };
  }

  /**
   * 执行全量持久化保存
   */
  saveAll(options = {}) {
    if (this.isSaving) return;
    this.isSaving = true;

    try {
      // 1. 保存各子模块专属存档 (保持单体模块读取兼容)
      if (window.progressManager?.saveState) window.progressManager.saveState();
      if (window.heroManager?.saveHeroData) window.heroManager.saveHeroData();
      if (window.cardBattle?.savePersistentDeck) window.cardBattle.savePersistentDeck();
      if (window.estateSystem?.saveState) window.estateSystem.saveState();
      if (window.nanbanTrade?.saveCargo) window.nanbanTrade.saveCargo();

      // 2. 聚合生成总控主存档与镜像双备份
      const masterState = this.collectMasterState();
      this.safeSet(this.masterKey, masterState);
      this.safeSet(this.backupKey, masterState);

      // 3. 若正在进行战国卡牌决斗，实时生成战斗断点存档！
      if (window.cardBattle?.isActive && typeof window.cardBattle.serializeBattleState === 'function') {
        const battleSnapshot = window.cardBattle.serializeBattleState();
        if (battleSnapshot) {
          this.safeSet(this.battleKey, battleSnapshot);
        }
      }

      this.lastSavedTimestamp = Date.now();

      // 4. 显示自动存档轻量提示
      if (options.showBadge) {
        this.showAutoSaveBadge();
      }

      // 更新主界面的“恢复战局”按钮显示
      this.updateHomeResumeButton();

      // 派发全局已存盘事件
      window.dispatchEvent(new CustomEvent('taikou:autosaved', { detail: { time: this.lastSavedTimestamp } }));
    } catch (err) {
      console.error('[AutoSave] 自动保存出错:', err);
    } finally {
      this.isSaving = false;
    }
  }

  /**
   * 防抖触发自动保存 (例如出牌、强化、操作后调用)
   */
  triggerAutoSave(showBadge = false) {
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
    // 超过 24 小时的旧战斗视为过期自动作废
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
   * 清除战斗断点 (战胜、认输或战败退出时调用)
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
  showAutoSaveBadge(text = '💾 进度已自动存档') {
    let badge = document.getElementById('auto-save-pill');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'auto-save-pill';
      badge.className = 'auto-save-pill';
      document.body.appendChild(badge);
    }
    badge.innerHTML = `<span class="save-icon">💾</span> <span class="save-text">${text}</span>`;
    badge.classList.add('is-visible');
    setTimeout(() => {
      badge.classList.remove('is-visible');
    }, 1400);
  }

  /**
   * 监听移动端与桌面端核心生命周期事件
   */
  initLifecycleListeners() {
    // 1. iPad / iOS 切换应用或锁屏时触发
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        console.log('[AutoSave] 探测到页面隐藏 (锁屏/切后台)，立即执行同步持久化！');
        this.saveAll();
      }
    });

    // 2. Safari / WebKit 页面冻结与离开
    window.addEventListener('pagehide', () => {
      console.log('[AutoSave] 捕获 pagehide 事件，同步写入！');
      this.saveAll();
    });

    // 3. 浏览器关闭与刷新
    window.addEventListener('beforeunload', () => {
      this.saveAll();
    });

    // 4. Page Lifecycle API: freeze
    window.addEventListener('freeze', () => {
      this.saveAll();
    });
  }

  /**
   * 定时巡检自动同步 (每 10 秒在后台静默同步一次)
   */
  startPeriodicTicker() {
    setInterval(() => {
      this.saveAll({ showBadge: false });
    }, 10000);
  }
}

// 挂载全局单例
window.autoSaveManager = new AutoSaveManager();
