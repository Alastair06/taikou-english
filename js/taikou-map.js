/**
 * 太阁英语立志传 v56 · 战国自由大地图引擎
 * 支持 18 城自由行军、5 大地域揭雾、古道悬赏奇遇、城市人物拜访、1~2 句名将军令与 32 幕绘卷。
 */

(function() {
  const DOJO_LABELS = {
    gun: { name: '铁炮打靶', icon: '🔫' },
    castle: { name: '墨俣筑城', icon: '🏯' },
    ninja: { name: '忍术翻牌', icon: '🥷' },
    speech: { name: '辩才跟读', icon: '🗣️' },
    bamboo: { name: '剑术斩竹', icon: '🎋' },
    tea: { name: '茶道奉茶', icon: '🍵' },
    sword: { name: '30秒极速斩', icon: '⚡' }
  };

  let travelTimer = null;
  let hasCenteredOnce = false;
  let dragPanBound = false;
  let resizeTimer = null;

  function getCityById(cityId) {
    const list = window.TAIKOU_MAP_CITIES || [];
    return list.find(c => c.id === cityId) || list[0];
  }

  function centerBoardOnCity(city, immediate = false, pairCity = null) {
    const stage = document.getElementById('world-map-stage');
    const board = document.getElementById('world-map-board');
    if (!stage || !board || !city) return;
    if (board.clientWidth <= stage.clientWidth + 4 && board.clientHeight <= stage.clientHeight + 4) return;

    let focusX = city.x;
    let focusY = city.y;
    if (pairCity && pairCity.id !== city.id) {
      const distPx = Math.abs(pairCity.x - city.x) / 100 * board.clientWidth;
      if (distPx < stage.clientWidth * 0.7) {
        focusX = (city.x + pairCity.x) / 2;
        focusY = (city.y + pairCity.y) / 2;
      }
    }

    const targetX = (focusX / 100) * board.clientWidth - stage.clientWidth / 2;
    const targetY = (focusY / 100) * board.clientHeight - stage.clientHeight / 2;
    stage.scrollTo({
      left: Math.max(0, targetX),
      top: Math.max(0, targetY),
      behavior: immediate ? 'auto' : 'smooth'
    });
  }

  function bindStageInteractions() {
    if (dragPanBound) return;
    const stage = document.getElementById('world-map-stage');
    if (!stage) return;
    dragPanBound = true;

    let isDown = false;
    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let startScrollTop = 0;

    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target.closest('button')) return;
      isDown = true;
      startX = e.clientX;
      startY = e.clientY;
      startScrollLeft = stage.scrollLeft;
      startScrollTop = stage.scrollTop;
      stage.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      stage.scrollLeft = startScrollLeft - (e.clientX - startX);
      stage.scrollTop = startScrollTop - (e.clientY - startY);
    });

    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      stage.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const store = window.rushStore;
        if (!store) return;
        const ch = store.getCurrentChapter();
        const storyCity = ch && store.isCityUnlocked(ch.cityId) ? getCityById(ch.cityId) : null;
        const curCityId = store.isCityUnlocked(store.state.currentCityId)
          ? store.state.currentCityId
          : (storyCity ? storyCity.id : 'kiyosu');
        centerBoardOnCity(getCityById(curCityId), true, storyCity);
      }, 100);
    });
  }

  function renderStoryHud() {
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    const hud = document.getElementById('map-story-hud');
    if (!hud) return;
    if (!ch) {
      hud.innerHTML = `
        <div class="story-hud-title">🏆 32 幕已圆满通关 · 自由巡礼</div>
        <div class="story-hud-sub">可随时切换三~六年级词库畅游全境</div>
      `;
      return;
    }
    const beatIdx = Number(store.state.storyBeat || 0);
    const city = getCityById(ch.cityId);
    const dots = ch.beats.map((b, i) => {
      const cls = i < beatIdx ? ' is-done' : (i === beatIdx ? ' is-cur' : '');
      return `<span class="story-route-dot${cls}" title="${b.title}">${b.icon}</span>`;
    }).join('<span class="story-route-arrow">›</span>');
    hud.innerHTML = `
      <div class="story-hud-top">
        <span class="story-hud-badge num">第 ${ch.id}/32 幕</span>
        <span class="story-hud-name">${ch.title}</span>
        <span class="story-hud-city">📍 ${city ? city.name : ''}</span>
      </div>
      <div class="story-hud-route">${dots}</div>
    `;
  }

  function renderMap() {
    const store = window.rushStore;
    const board = document.getElementById('world-map-board');
    if (!board) return;

    renderStoryHud();
    bindStageInteractions();

    const citiesLayer = document.getElementById('map-cities-layer');
    const fogLayer = document.getElementById('map-fog-layer');
    const encounterLayer = document.getElementById('map-encounter-layer');
    const heroPin = document.getElementById('map-hero-pin');

    const ch = store.getCurrentChapter();
    const storyCityId = ch ? ch.cityId : '';
    const curCityId = store.isCityUnlocked(store.state.currentCityId)
      ? store.state.currentCityId
      : (storyCityId || 'kiyosu');
    const curCity = getCityById(curCityId);

    // 1. 地域云雾标牌（点击可提示解锁幕数）
    if (fogLayer) {
      fogLayer.innerHTML = (window.TAIKOU_MAP_REGIONS || []).filter(r => !store.isRegionUnlocked(r.id)).map(r => `
        <button type="button" class="map-region-fog" style="left:${r.fogX}%;top:${r.fogY}%;" onclick="window.rushApp.showToast('${r.name}将于第 ${r.unlockChapter} 幕揭开云雾')">
          <span class="fog-cloud">☁️</span>
          <span class="fog-label">${r.name} · 第${r.unlockChapter}幕</span>
        </button>
      `).join('');
    }

    // 2. 城市标记点（仅显示已揭雾地域的城池；未解锁城池显灰锁不可进，严格按主线一城一幕解锁）
    if (citiesLayer) {
      citiesLayer.innerHTML = (window.TAIKOU_MAP_CITIES || []).filter(c => store.isRegionUnlocked(c.region)).map(c => {
        const unlocked = store.isCityUnlocked(c.id);
        const isStory = unlocked && c.id === storyCityId;
        const isCurrent = unlocked && c.id === curCityId;
        const cls = [
          'map-city-pin',
          unlocked ? 'is-open' : 'is-locked',
          isStory ? 'is-story' : '',
          isCurrent ? 'is-current' : '',
          c.isHomeCastle ? 'is-home-castle' : ''
        ].filter(Boolean).join(' ');
        const tag = isStory
          ? `<span class="city-story-flame">🔥第${ch.id}幕</span>`
          : (unlocked && c.isHomeCastle ? '<span class="city-home-tag">居城</span>' : '');
        const icon = !unlocked ? '🔒' : (c.hasMarket ? '🏮' : (c.isHomeCastle ? '🏯' : '⛩️'));
        const label = unlocked ? c.name : `${c.name}·第${c.unlockChapter || 1}幕`;
        return `
          <button type="button" class="${cls}" style="left:${c.x}%;top:${c.y}%;" data-city="${c.id}" data-unlocked="${unlocked ? '1' : '0'}" onclick="window.taikouMap.travelToCity('${c.id}', true)">
            ${tag}
            <span class="city-pin-dot">${icon}</span>
            <span class="city-pin-name">${label}</span>
          </button>
        `;
      }).join('');
    }

    // 3. 古道随机悬赏逃犯（放在南侧开阔航路上方，不遮挡城名）
    if (encounterLayer) {
      const bounties = typeof store.getBountyWords === 'function' ? store.getBountyWords(1) : [];
      if (bounties.length > 0) {
        const bw = bounties[0];
        encounterLayer.innerHTML = `
          <button type="button" class="map-encounter-pin" style="left:54%;top:82%;" onclick="window.rushApp.startRoadBountyEncounter()">
            <span class="encounter-icon">🚨</span>
            <span class="encounter-label">通缉·${bw.en}</span>
          </button>
        `;
      } else {
        encounterLayer.innerHTML = '';
      }
    }

    // 4. 英雄移动棋子（装备名马自动切换成骑马态）
    if (heroPin && curCity) {
      const pet = store.getActivePet();
      const mounted = pet.id === 'tsukige' || pet.id === 'matsukaze';
      heroPin.style.left = `${curCity.x}%`;
      heroPin.style.top = `${curCity.y}%`;
      const img = document.getElementById('map-hero-pin-img');
      const gen = store.getActiveGeneral();
      if (img) img.src = gen.portrait;
      const mountEl = document.getElementById('map-hero-pin-mount');
      if (mountEl) mountEl.textContent = mounted ? '🐎' : '';
      const storyCity = ch && store.isCityUnlocked(ch.cityId) ? getCityById(ch.cityId) : null;
      const immediate = !hasCenteredOnce;
      hasCenteredOnce = true;
      requestAnimationFrame(() => centerBoardOnCity(curCity, immediate, storyCity));
      setTimeout(() => centerBoardOnCity(curCity, immediate, storyCity), 120);
    }

    // 5. 同步底栏主按钮文案与绘卷进度角标
    const learnTxt = document.getElementById('btn-home-learn-text');
    if (learnTxt) {
      const beat = typeof store.getCurrentBeat === 'function' ? store.getCurrentBeat() : null;
      learnTxt.textContent = ch && beat
        ? (beat.kind === 'siege' ? `第${ch.id}幕·攻城` : `第${ch.id}幕·出发`)
        : '自由巡礼';
    }
    const chronBadge = document.getElementById('home-chronicle-badge');
    if (chronBadge) {
      const doneCnt = Object.keys(store.state.completedChapters || {}).length;
      chronBadge.textContent = `${doneCnt}/32`;
    }
  }

  function travelToCity(cityId, openAfter = true, openDispatch = false) {
    const store = window.rushStore;
    const city = getCityById(cityId);
    if (!city) return;
    if (!store.isCityUnlocked(cityId)) {
      const reg = (window.TAIKOU_MAP_REGIONS || []).find(r => r.id === city.region);
      const unlockCh = city.unlockChapter || (reg ? reg.unlockChapter : '?');
      window.rushApp?.showToast?.(`🔒 ${city.name}将于第 ${unlockCh} 幕解锁，先推进主线剧情吧！`);
      return;
    }

    if (travelTimer) {
      clearTimeout(travelTimer);
      travelTimer = null;
    }

    const sameCity = store.state.currentCityId === cityId;
    store.setCurrentCity(cityId);
    const heroPin = document.getElementById('map-hero-pin');
    if (heroPin) {
      heroPin.classList.add('is-walking');
      heroPin.style.left = `${city.x}%`;
      heroPin.style.top = `${city.y}%`;
    }
    centerBoardOnCity(city);

    const delay = sameCity ? 40 : 420;
    if (!sameCity) window.rushApp?.playSfx?.('drum');
    travelTimer = setTimeout(() => {
      heroPin?.classList.remove('is-walking');
      renderMap();
      if (openDispatch) {
        if (window.taikouTown?.enterCity) window.taikouTown.enterCity(cityId, { autoWalkToMain: true });
        else openStoryDispatch();
      } else if (openAfter) {
        if (window.taikouTown?.enterCity) window.taikouTown.enterCity(cityId);
        else openCityModal(cityId);
      }
    }, delay);
  }

  function goToMainStory() {
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    if (!ch) {
      openChronicleModal();
      return;
    }
    travelToCity(ch.cityId, false, true);
  }

  function openCityModal(cityId) {
    const store = window.rushStore;
    const city = getCityById(cityId || store.state.currentCityId);
    if (!city) return;
    const ch = store.getCurrentChapter();
    const beat = store.getCurrentBeat();
    const isStoryHere = !!(ch && ch.cityId === city.id);

    const avEl = document.getElementById('city-host-avatar');
    if (avEl) avEl.src = city.hostPortrait;
    const nameEl = document.getElementById('city-modal-name');
    if (nameEl) nameEl.textContent = city.name;
    const subEl = document.getElementById('city-modal-scene');
    if (subEl) subEl.textContent = `${city.sceneLabel} · ${city.hostTitle} ${city.hostName}`;
    const greetEl = document.getElementById('city-host-greeting');
    if (greetEl) greetEl.textContent = `「${city.greeting}」`;

    const actions = document.getElementById('city-modal-actions');
    if (!actions) return;
    const parts = [];

    if (isStoryHere && beat) {
      parts.push(`
        <button type="button" class="btn-solid city-action-btn is-story" onclick="window.rushApp.closeModal('modal-city');window.taikouMap.openStoryDispatch()">
          🔥 主线第${ch.id}幕 · ${beat.title}
        </button>
      `);
    }

    parts.push(`
      <button type="button" class="btn-outline city-action-btn" onclick="window.rushApp.closeModal('modal-city');window.rushApp.startCityFreeRush('${city.id}')">
        ⚔️ 在此练新词（${city.sceneLabel}）
      </button>
    `);

    const dojoInfo = DOJO_LABELS[city.dojoSkill] || { name: '道场修业', icon: '🎮' };
    const dojoOpen = store.isDojoUnlocked(city.dojoSkill);
    const tier = store.getDojoTier(city.dojoSkill);
    const freeLeft = Math.max(0, 3 - (store.state.todayFreeDojoCount || 0));
    parts.push(`
      <button type="button" class="btn-outline city-action-btn${dojoOpen ? '' : ' is-locked'}" onclick="window.taikouMap.launchCityDojo('${city.id}', '${city.dojoSkill}')">
        ${dojoOpen ? `${dojoInfo.icon} ${dojoInfo.name}（${tier.tierName} · 赏金${freeLeft}/3）` : `🔒 ${dojoInfo.name} · 主线解锁`}
      </button>
    `);

    if (city.hasMarket) {
      parts.push(`
        <button type="button" class="btn-outline city-action-btn" onclick="window.rushApp.closeModal('modal-city');window.rushApp.openGeneralsModal('blades')">
          🏮 界港乐市 · 军备与现实兑换
        </button>
      `);
    }
    if (city.hasBlitz) {
      parts.push(`
        <button type="button" class="btn-outline city-action-btn" onclick="window.rushApp.closeModal('modal-city');window.rushApp.startBlitz()">
          ⚡ 30秒极速斩（常驻试合）
        </button>
      `);
    }
    if (city.isHomeCastle) {
      const perks = store.getDojoPerks();
      parts.push(`
        <div class="city-home-castle-note">${perks.homeCastleInfo.icon} 当前居城等级：${perks.homeCastleInfo.name}（${perks.homeCastleInfo.hint}）</div>
      `);
    }

    actions.innerHTML = parts.join('');
    window.rushApp?.openModal?.('modal-city');
  }

  function launchCityDojo(cityId, skillId) {
    const store = window.rushStore;
    if (!store.isDojoUnlocked(skillId)) {
      window.rushApp?.showToast?.('继续推进主线剧情，即可解锁此项自由修业！');
      return;
    }
    window.rushApp?.closeModal?.('modal-city');
    store.setStoryWordContext([], false);
    if (skillId === 'sword') window.rushApp?.startBlitz?.();
    else window.dojoApp?.replaySkill?.(skillId);
  }

  function renderDialoguesInto(containerEl, beat) {
    if (!containerEl || !beat) return;
    const list = Array.isArray(beat.dialogues) && beat.dialogues.length > 0
      ? beat.dialogues
      : [{ side: 'npc', speaker: beat.speaker, portrait: beat.portrait, text: beat.line }];
    containerEl.innerHTML = list.map(d => {
      const isHero = d.side === 'hero';
      return `
        <div class="dialogue-row${isHero ? ' is-hero' : ' is-npc'}">
          <img src="${d.portrait}" class="dialogue-avatar" alt="${d.speaker}">
          <div class="dialogue-bubble">
            <div class="dialogue-speaker">${d.speaker}</div>
            <div class="dialogue-text">${d.text}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderRiddleInto(containerEl, ch, isReplay) {
    if (!containerEl) return;
    const riddle = ch && ch.riddle;
    if (!riddle) {
      containerEl.classList.add('hidden');
      containerEl.innerHTML = '';
      return;
    }
    const store = window.rushStore;
    const alreadySolved = typeof store.isRiddleSolved === 'function' && store.isRiddleSolved(ch.id);
    containerEl.classList.remove('hidden');
    containerEl.innerHTML = `
      <div class="riddle-head">
        <span class="riddle-tag">${isReplay ? '重温猜谜' : (alreadySolved ? '已答对' : '互动抉择 +3贯')}</span>
        <button type="button" class="riddle-en-btn" data-speak="${riddle.enSpeak.replace(/"/g, '&quot;')}">🔊 ${riddle.enText}</button>
      </div>
      <div class="riddle-q">${riddle.question}</div>
      <div class="riddle-options">
        ${riddle.options.map((opt, idx) => `
          <button type="button" class="riddle-opt-btn" data-opt="${idx}">${opt.label}</button>
        `).join('')}
      </div>
      <div class="riddle-feedback${alreadySolved && !isReplay ? ' is-ok' : ' hidden'}">${alreadySolved && !isReplay ? `✅ ${riddle.praise}` : ''}</div>
    `;

    const speakBtn = containerEl.querySelector('.riddle-en-btn');
    if (speakBtn) {
      speakBtn.onclick = () => window.rushApp?.speakText?.(speakBtn.dataset.speak);
    }

    const fb = containerEl.querySelector('.riddle-feedback');
    const btns = containerEl.querySelectorAll('.riddle-opt-btn');
    btns.forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.opt);
        const opt = riddle.options[idx];
        if (!opt) return;
        btns.forEach(b => b.classList.remove('is-wrong'));
        if (opt.correct) {
          btn.classList.add('is-right');
          btns.forEach(b => { b.disabled = true; });
          window.rushApp?.playSfx?.('victory');
          window.rushApp?.speakText?.(riddle.enSpeak);
          let extraMsg = '';
          if (!isReplay && typeof store.claimStoryRiddle === 'function') {
            const res = store.claimStoryRiddle(ch.id);
            if (res.firstTime) {
              extraMsg = `（首通 +${res.goldEarned} 贯！）`;
              window.rushApp?.renderHome?.();
            }
          } else if (isReplay) {
            extraMsg = '（重温模式不重复给钱）';
          }
          if (fb) {
            fb.className = 'riddle-feedback is-ok';
            fb.textContent = `✅ ${riddle.praise}${extraMsg}`;
          }
        } else {
          btn.classList.add('is-wrong');
          window.rushApp?.playSfx?.('hit');
          if (fb) {
            fb.className = 'riddle-feedback is-warn';
            fb.textContent = '再想想，点上方 🔊 听听英文线索！';
          }
        }
      };
    });
  }

  function openStoryDispatch() {
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    const beat = store.getCurrentBeat();
    if (!ch || !beat) {
      openChronicleModal();
      return;
    }
    const city = getCityById(ch.cityId);
    const beatIdx = Number(store.state.storyBeat || 0);

    document.getElementById('dispatch-title').textContent = `第 ${ch.id} 幕 · ${ch.title}`;
    document.getElementById('dispatch-sub').textContent = `第 ${beatIdx + 1}/4 折「${beat.title}」 · ${city ? city.name : ''}`;
    renderDialoguesInto(document.getElementById('dispatch-dialogues'), beat);

    const riddleBox = document.getElementById('dispatch-riddle-box');
    if (ch.riddle && ch.riddle.beatIdx === beatIdx) {
      renderRiddleInto(riddleBox, ch, false);
    } else if (riddleBox) {
      riddleBox.classList.add('hidden');
      riddleBox.innerHTML = '';
    }

    // v65 主线军令开口喊阵激励（每幕首次 +1贯）
    const oralBox = document.getElementById('dispatch-oral-box');
    if (oralBox) {
      const unitPool = store.getActiveUnitWordPool();
      const targetText = (ch.riddle && ch.riddle.enSpeak) || (unitPool[0] && unitPool[0].en) || 'Let us go!';
      const oralDone = typeof store.isStoryOralClaimed === 'function' && store.isStoryOralClaimed(ch.id);
      oralBox.classList.remove('hidden');
      oralBox.innerHTML = `
        <div class="oral-bar">
          <span class="oral-tag">${oralDone ? '本幕已喊阵' : '出征口号 +1贯'}</span>
          <button type="button" class="riddle-en-btn" id="dispatch-oral-listen">🔊 ${targetText}</button>
          <button type="button" class="oral-mic-btn" id="dispatch-oral-mic">🎙️ 开口喊阵</button>
          <button type="button" class="oral-skip-btn hidden" id="dispatch-oral-skip">🎧 听原音</button>
        </div>
        <div class="oral-feedback${oralDone ? ' is-ok' : ' hidden'}" id="dispatch-oral-fb">${oralDone ? '✅ 本幕出征口号已完成，士气大振！' : ''}</div>
      `;
      const listenBtn = document.getElementById('dispatch-oral-listen');
      const micBtn = document.getElementById('dispatch-oral-mic');
      const skipBtn = document.getElementById('dispatch-oral-skip');
      const fbEl = document.getElementById('dispatch-oral-fb');
      if (listenBtn) listenBtn.onclick = () => window.rushApp?.speakText?.(targetText);
      const grantOral = () => {
        const res = typeof store.claimStoryOralBonus === 'function' ? store.claimStoryOralBonus(ch.id) : { firstTime: false, goldEarned: 0 };
        if (fbEl) {
          fbEl.className = 'oral-feedback is-ok';
          fbEl.textContent = res.firstTime ? `✅ 声震四方！出征口号奖励 +${res.goldEarned} 贯！` : '✅ 气势如虹，继续前进！';
        }
        window.taikouTown?.refresh?.();
        window.rushApp?.renderHome?.();
      };
      if (skipBtn) {
        skipBtn.onclick = () => {
          window.rushApp?.speakText?.(targetText);
          grantOral();
        };
      }
      if (micBtn) {
        micBtn.onclick = () => {
          window.taikouOral?.startPractice?.({
            targetText,
            btnEl: micBtn,
            feedbackEl: fbEl,
            onPass: grantOral,
            onFallbackReady: () => skipBtn?.classList.remove('hidden')
          });
        };
      }
    }

    const dotsEl = document.getElementById('dispatch-beat-dots');
    if (dotsEl) {
      dotsEl.innerHTML = ch.beats.map((b, i) => {
        const cls = i < beatIdx ? ' is-done' : (i === beatIdx ? ' is-cur' : '');
        return `<span class="dispatch-dot${cls}">${b.icon} ${b.title}</span>`;
      }).join('');
    }

    const recentCnt = (store.state.recentStoryWords || []).length;
    const noteEl = document.getElementById('dispatch-note');
    if (noteEl) {
      if (beat.kind === 'rush') {
        noteEl.textContent = '本折目标：学习 6 个新词并击退拦路小怪';
      } else if (beat.kind === 'dojo') {
        const dInfo = DOJO_LABELS[beat.skillId] || { name: '剧情小游戏' };
        noteEl.textContent = recentCnt >= 6
          ? `本折目标：用「${dInfo.name}」专考刚学的 ${recentCnt} 个新词`
          : `本折目标：体验「${dInfo.name}」巩固本单元词汇`;
      } else {
        noteEl.textContent = '本折目标：撞开大手门并击败城主，盖下本幕红印！';
      }
    }

    const altBtn = document.getElementById('btn-dispatch-mute-alt');
    if (altBtn) {
      const showMuteAlt = beat.kind === 'dojo' && beat.skillId === 'speech';
      altBtn.classList.toggle('hidden', !showMuteAlt);
    }

    const goBtn = document.getElementById('btn-dispatch-go');
    if (goBtn) {
      goBtn.textContent = beat.kind === 'siege' ? '攻城决战！' : (beat.kind === 'dojo' ? '接令出阵！' : '出发学词！');
      goBtn.onclick = () => acceptStoryBeat(false);
    }

    window.rushApp?.openModal?.('modal-story-dispatch');
  }

  function acceptStoryBeat(useMuteAlt = false) {
    const store = window.rushStore;
    const ch = store.getCurrentChapter();
    const beat = store.getCurrentBeat();
    if (!ch || !beat) return;
    window.rushApp?.closeModal?.('modal-story-dispatch');

    if (beat.kind === 'rush') {
      window.rushApp?.startStoryRushBeat?.(ch.id, beat.idx, ch.cityId);
    } else if (beat.kind === 'siege') {
      window.rushApp?.startStorySiegeBeat?.(ch.id, beat.idx, ch.cityId);
    } else if (beat.kind === 'dojo') {
      const skill = useMuteAlt ? 'gun' : beat.skillId;
      const pool = (store.state.recentStoryWords || []).slice();
      store.setStoryWordContext(pool, true);
      window.rushApp?.setStoryDojoMeta?.({ chapterId: ch.id, beatIdx: beat.idx, cityId: ch.cityId, skillId: beat.skillId, playedSkill: skill });
      if (skill === 'sword') {
        window.rushApp?.startStoryBlitzBeat?.(ch.id, beat.idx, ch.cityId);
      } else {
        window.dojoApp?.replaySkill?.(skill);
      }
    }
  }

  function openChronicleModal() {
    const store = window.rushStore;
    const box = document.getElementById('chronicle-list');
    if (!box) return;
    const doneCnt = Object.keys(store.state.completedChapters || {}).length;
    const sub = document.getElementById('chronicle-sub');
    if (sub) sub.textContent = `已完成 ${doneCnt} / 32 幕 · ${store.getProtagonistStage().name}`;

    const curChNum = Number(store.state.storyChapter || 1);
    const stages = window.TAIKOU_LIFE_STAGES || [];
    const chapters = window.TAIKOU_CHRONICLE || [];

    box.innerHTML = stages.map(st => {
      const group = chapters.filter(c => c.stageIdx === st.stageIdx);
      const rows = group.map(c => {
        const done = !!store.state.completedChapters[c.id];
        const isCur = c.id === curChNum;
        const cls = done ? ' is-done' : (isCur ? ' is-cur' : ' is-locked');
        const city = getCityById(c.cityId);
        const badge = done ? '<span class="chronicle-stamp">完</span>' : (isCur ? `<span class="chronicle-cur-tag">第${(store.state.storyBeat || 0) + 1}/4折</span>` : '<span class="chronicle-lock">未到</span>');
        const clickAttr = done
          ? `onclick="window.taikouMap.openChronicleReplay(${c.id}, 0)"`
          : (isCur ? 'onclick="window.rushApp.closeModal(\'modal-chronicle\');window.taikouMap.goToMainStory()"' : '');
        const factHtml = (done && c.historyFact) ? `<div class="chronicle-fact">📜 ${c.historyFact} <span class="chronicle-replay-hint">点击重温</span></div>` : '';
        const riddleTag = c.riddle ? '<span class="chronicle-riddle-tag">中英猜谜</span>' : '';
        return `
          <div class="chronicle-item${cls}" ${clickAttr}>
            <div class="chronicle-item-head">
              <span class="chronicle-num num">第${c.id}幕</span>
              <span class="chronicle-title">${c.title} ${riddleTag}</span>
              ${badge}
            </div>
            <div class="chronicle-desc">${city ? `📍${city.name} · ` : ''}${c.summary}</div>
            ${factHtml}
            ${c.bondReward ? `<div class="chronicle-bond">🎁 ${c.bondReward.label}</div>` : ''}
          </div>
        `;
      }).join('');
      return `
        <div class="chronicle-stage-group">
          <div class="chronicle-stage-head">
            <span class="chronicle-stage-name">${st.name} · ${st.tierLabel}</span>
            <span class="chronicle-stage-range num">第 ${st.startChapter}~${st.endChapter} 幕</span>
          </div>
          ${rows}
        </div>
      `;
    }).join('');

    window.rushApp?.openModal?.('modal-chronicle');
  }

  function openChronicleReplay(chapterId, beatIdx = 0) {
    const ch = (window.TAIKOU_CHRONICLE || []).find(c => c.id === Number(chapterId));
    if (!ch) return;
    const safeIdx = Math.max(0, Math.min(ch.beats.length - 1, Number(beatIdx) || 0));
    const beat = ch.beats[safeIdx];
    const city = getCityById(ch.cityId);

    document.getElementById('replay-title').textContent = `第 ${ch.id} 幕 · ${ch.title}`;
    document.getElementById('replay-sub').textContent = `${city ? city.name : ''} · 重温模式（不重复发赏金）`;
    const factEl = document.getElementById('replay-history-fact');
    if (factEl) {
      factEl.textContent = ch.historyFact ? `📜 史实小典故：${ch.historyFact}` : ch.summary;
    }

    const tabsEl = document.getElementById('replay-beat-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = ch.beats.map((b, i) => `
        <button type="button" class="replay-beat-tab${i === safeIdx ? ' is-active' : ''}" onclick="window.taikouMap.openChronicleReplay(${ch.id}, ${i})">${b.icon} 第${i + 1}折</button>
      `).join('');
    }

    renderDialoguesInto(document.getElementById('replay-dialogues'), beat);
    const riddleBox = document.getElementById('replay-riddle-box');
    if (ch.riddle) renderRiddleInto(riddleBox, ch, true);
    else if (riddleBox) {
      riddleBox.classList.add('hidden');
      riddleBox.innerHTML = '';
    }

    window.rushApp?.openModal?.('modal-chronicle-replay');
  }

  window.taikouMap = {
    renderMap,
    travelToCity,
    goToMainStory,
    openCityModal,
    launchCityDojo,
    openStoryDispatch,
    acceptStoryBeat,
    openChronicleModal,
    openChronicleReplay,
    getCityById
  };
})();
