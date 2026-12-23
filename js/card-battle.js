/**
 * ============================================================================
 * 太阁英语立志传 · 战术卡牌决斗引擎 (Tactical Card Battle Engine)
 * 灵感源自《杀戮尖塔》《炉石传说》：
 * - 纯正卡牌策略博弈，彻底摒弃做题考卷感！
 * - 0 英语基础无门槛：靠红蓝绿颜色、剑盾图标、数值即可直觉出牌！
 * - 点击即发音：真人战吼 + 即时物理打击/护盾/治愈视觉反馈，无痛自然习得！
 * - 敌人意图预警 (Intent System)：盘算算力、见招拆招！
 * - 战利品三选一 (Card Drafting)：每胜一战从 3 张新卡中挑选 1 张永久强化卡组！
 * ============================================================================
 */

// 常见高频连词成句配置表 (English Phrase Collocations)
// 培养小学学龄自然词汇组合习惯 (动词+副词、动词+名词、连词并列)
const ENGLISH_PHRASE_COMBOS = [
  {
    pair: ['run', 'jump'],
    phraseEn: "Run and jump!",
    phraseCn: "奔跑飞跃！",
    desc: "动作连贯！获得 +6 护甲并抽 1 张牌",
    effect: (battle) => { battle.heroBlock += 6; battle.drawCards(1); }
  },
  {
    pair: ['run', 'dodge'],
    phraseEn: "Run fast!",
    phraseCn: "神速奔袭！",
    desc: "身法如风！摸 1 张牌并恢复 1 气力",
    effect: (battle) => { battle.drawCards(1); battle.heroEnergy = Math.min(battle.heroMaxEnergy + 2, battle.heroEnergy + 1); }
  },
  {
    pair: ['jump', 'dodge'],
    phraseEn: "Jump high!",
    phraseCn: "凌空高跃！",
    desc: "身轻如燕！获得 8 护甲与空中闪避",
    effect: (battle) => { battle.heroBlock += 8; }
  },
  {
    pair: ['look', 'book'],
    phraseEn: "Read the book!",
    phraseCn: "研读兵书！",
    desc: "博览群书！摸 2 张牌并回馈 1 气力",
    effect: (battle) => { battle.drawCards(2); battle.heroEnergy = Math.min(battle.heroMaxEnergy + 2, battle.heroEnergy + 1); }
  },
  {
    pair: ['apple', 'water'],
    phraseEn: "Apple and water!",
    phraseCn: "粮草甘霖！",
    desc: "饱食甘泉！额外恢复 8 点生命值",
    effect: (battle) => { battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 8); }
  },
  {
    pair: ['swim', 'water'],
    phraseEn: "Swim in water!",
    phraseCn: "如鱼得水！",
    desc: "涉水无阻！获得 8 护甲并恢复 6 生命",
    effect: (battle) => { battle.heroBlock += 8; battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 6); }
  },
  {
    pair: ['nice', 'friend'],
    phraseEn: "Nice friend!",
    phraseCn: "莫逆之交！",
    desc: "战友同心！全场攻击力 +2 并获 6 护甲",
    effect: (battle) => { battle.heroStrength += 2; battle.heroBlock += 6; }
  },
  {
    pair: ['fly', 'shoot'],
    phraseEn: "Fly and shoot!",
    phraseCn: "天鹰飞射！",
    desc: "居高临下！追加 8 点真实穿甲伤害",
    effect: (battle) => { 
      battle.enemy.hp = Math.max(0, battle.enemy.hp - 8); 
      battle.showFloatingNumber(battle.getEnemyElem(), '-8 🦅💥', 'fct-pierce');
    }
  },
  {
    pair: ['strike', 'slash'],
    phraseEn: "Slash and strike!",
    phraseCn: "刀光枪影！",
    desc: "迅猛连招！追加 6 点物理伤害",
    effect: (battle) => {
      let dmg = 6;
      if (battle.enemy.block > 0) {
        if (battle.enemy.block >= dmg) { battle.enemy.block -= dmg; }
        else { dmg -= battle.enemy.block; battle.enemy.block = 0; battle.enemy.hp = Math.max(0, battle.enemy.hp - dmg); }
      } else {
        battle.enemy.hp = Math.max(0, battle.enemy.hp - dmg);
      }
      battle.showFloatingNumber(battle.getEnemyElem(), '-6 ⚔️', 'fct-damage');
    }
  },
  {
    pair: ['guard', 'iron_wall'],
    phraseEn: "Iron shield and wall!",
    phraseCn: "铜墙铁壁！",
    desc: "坚如磐石！获得 10 点坚固护甲",
    effect: (battle) => { battle.heroBlock += 10; }
  },
  {
    pair: ['ruler', 'pencil'],
    phraseEn: "Ruler and pencil!",
    phraseCn: "规矩画策！",
    desc: "智谋超群！造成 6 穿甲伤害并摸 1 张牌",
    effect: (battle) => {
      battle.enemy.hp = Math.max(0, battle.enemy.hp - 6);
      battle.drawCards(1);
    }
  },
  // --- 人教版 PEP Unit 1~4 全单元核心句型连携 (新增 20+ 组) ---
  {
    pair: ['good', 'morning'],
    phraseEn: "Good morning!",
    phraseCn: "晨光问安！",
    desc: "神清气爽！获得 6 护甲并回 1 气力",
    effect: (battle) => { battle.heroBlock += 6; battle.heroEnergy = Math.min(battle.heroMaxEnergy + 2, battle.heroEnergy + 1); }
  },
  {
    pair: ['good', 'afternoon'],
    phraseEn: "Good afternoon!",
    phraseCn: "午后军仪！",
    desc: "精神百倍！获得 6 护甲并抽 1 牌",
    effect: (battle) => { battle.heroBlock += 6; battle.drawCards(1); }
  },
  {
    pair: ['hello', 'friend'],
    phraseEn: "Hello, friend!",
    phraseCn: "知交见礼！",
    desc: "友军呼应！力量 +2 并获 5 护甲",
    effect: (battle) => { battle.heroStrength += 2; battle.heroBlock += 5; }
  },
  {
    pair: ['nice', 'meet'],
    phraseEn: "Nice to meet you!",
    phraseCn: "幸会知己！",
    desc: "结缘相助！抽 2 张牌并恢复 4 生命",
    effect: (battle) => { battle.drawCards(2); battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 4); }
  },
  {
    pair: ['happy', 'birthday'],
    phraseEn: "Happy birthday!",
    phraseCn: "庆典同欢！",
    desc: "普天同庆！恢复 8 生命并回 1 气力",
    effect: (battle) => { battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 8); battle.heroEnergy = Math.min(battle.heroMaxEnergy + 2, battle.heroEnergy + 1); }
  },
  {
    pair: ['cut', 'cake'],
    phraseEn: "Cut the cake!",
    phraseCn: "利刃分甘！",
    desc: "精准一刀！8 穿甲伤害并恢复 5 生命",
    effect: (battle) => { battle.enemy.hp = Math.max(0, battle.enemy.hp - 8); battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 5); }
  },
  {
    pair: ['draw', 'star'],
    phraseEn: "Draw a star!",
    phraseCn: "星纹结阵！",
    desc: "阵法成型！6 伤害并施加 2 易伤",
    effect: (battle) => { battle.enemy.hp = Math.max(0, battle.enemy.hp - 6); battle.enemy.vulnerable = (battle.enemy.vulnerable || 0) + 2; }
  },
  {
    pair: ['red', 'apple'],
    phraseEn: "Red apple!",
    phraseCn: "赤果充饥！",
    desc: "军粮补给！恢复 6 生命并力量 +1",
    effect: (battle) => { battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 6); battle.heroStrength += 1; }
  },
  {
    pair: ['blue', 'kite'],
    phraseEn: "Blue kite!",
    phraseCn: "青鸢侦敌！",
    desc: "高空侦察！获得 8 护甲并抽 1 牌",
    effect: (battle) => { battle.heroBlock += 8; battle.drawCards(1); }
  },
  {
    pair: ['pink', 'flower'],
    phraseEn: "Pink flower!",
    phraseCn: "落樱繁花！",
    desc: "樱舞护体！恢复 6 生命并获 6 护甲",
    effect: (battle) => { battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 6); battle.heroBlock += 6; }
  },
  {
    pair: ['big', 'dog'],
    phraseEn: "Big dog!",
    phraseCn: "猛犬突阵！",
    desc: "威风凛凛！造成 10 伤并施加 1 虚弱",
    effect: (battle) => { battle.enemy.hp = Math.max(0, battle.enemy.hp - 10); battle.enemy.weak = (battle.enemy.weak || 0) + 1; }
  },
  {
    pair: ['cute', 'cat'],
    phraseEn: "Cute cat!",
    phraseCn: "灵猫闪避！",
    desc: "敏捷如猫！获得 7 护甲并抽 1 牌",
    effect: (battle) => { battle.heroBlock += 7; battle.drawCards(1); }
  },
  {
    pair: ['play', 'game'],
    phraseEn: "Play a game!",
    phraseCn: "棋局破阵！",
    desc: "运筹帷幄！抽 2 张牌并造成 5 伤害",
    effect: (battle) => { battle.drawCards(2); battle.enemy.hp = Math.max(0, battle.enemy.hp - 5); }
  },
  {
    pair: ['make', 'wish'],
    phraseEn: "Make a wish!",
    phraseCn: "祈愿胜捷！",
    desc: "诚心祈福！恢复 7 生命并回 1 气力",
    effect: (battle) => { battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 7); battle.heroEnergy = Math.min(battle.heroMaxEnergy + 2, battle.heroEnergy + 1); }
  },
  {
    pair: ['blow_out', 'candle'],
    phraseEn: "Blow out the candle!",
    phraseCn: "吹灭烽火！",
    desc: "熄敌锐气！10 穿甲伤并施加 2 虚弱",
    effect: (battle) => { battle.enemy.hp = Math.max(0, battle.enemy.hp - 10); battle.enemy.weak = (battle.enemy.weak || 0) + 2; }
  },
  {
    pair: ['two', 'slash'],
    phraseEn: "Two slashes!",
    phraseCn: "二连斩击！",
    desc: "连环疾斩！追加 7 点物理伤害",
    effect: (battle) => { battle.enemy.hp = Math.max(0, battle.enemy.hp - 7); }
  },
  {
    pair: ['three', 'strike'],
    phraseEn: "Three strikes!",
    phraseCn: "三段突刺！",
    desc: "疾风三刺！追加 9 点物理伤害",
    effect: (battle) => { battle.enemy.hp = Math.max(0, battle.enemy.hp - 9); }
  },
  {
    pair: ['red', 'yellow'],
    phraseEn: "Red and yellow!",
    phraseCn: "炽焰军旗！",
    desc: "战旗迎风！力量 +2 并施加 1 易伤",
    effect: (battle) => { battle.heroStrength += 2; battle.enemy.vulnerable = (battle.enemy.vulnerable || 0) + 1; }
  },
  {
    pair: ['green', 'blue'],
    phraseEn: "Green and blue!",
    phraseCn: "青山绿水！",
    desc: "山水养神！获得 8 护甲并恢复 5 生命",
    effect: (battle) => { battle.heroBlock += 8; battle.heroHp = Math.min(battle.heroMaxHp, battle.heroHp + 5); }
  },
  {
    pair: ['schoolbag', 'pen'],
    phraseEn: "Pen in schoolbag!",
    phraseCn: "锦囊藏锋！",
    desc: "妙计随身！抽 2 张牌",
    effect: (battle) => { battle.drawCards(2); }
  }
];

/**
 * 战国敌将专属战术技能卡库 (Enemy Skill Cards Database)
 * 杀戮尖塔 (Slay the Spire) 式敌我互相出技能博弈体系：
 * 敌将不仅拥有意图预告，更在敌方回合具象化打出技能卡牌！
 * 包含英文全名、国际音标、中文意译、纯正 TTS 战吼与震撼物理打击演出！
 */
const ENEMY_SKILL_DATABASE = {
  // --- 常规敌将基础战术技能 (杀戮尖塔风：具有真实致命威慑力) ---
  strike: {
    id: 'strike',
    nameEn: 'Blade Strike',
    nameCn: '刀刃重斩',
    phonetic: '/bleɪd straɪk/',
    icon: '⚔️',
    type: 'attack',
    baseVal: 11,
    vfx: 'vfx-slash',
    speechEn: 'Blade Strike! Take this!',
    speechCn: '看我太刀重斩！接招！',
    keyword: 'strike',
    counterWords: ['guard', 'iron_wall', 'dodge', 'shrug', 'counter'],
    counterHint: '敌将出【Blade Strike】！必须出【Guard/Dodge】格挡招架！',
    desc: '敌将挥动锋锐太刀发起冲斩，造成 11 点物理伤害。'
  },
  heavy_strike: {
    id: 'heavy_strike',
    nameEn: 'Heavy Strike',
    nameCn: '破阵重劈',
    phonetic: '/ˈhevi straɪk/',
    icon: '💥⚔️',
    type: 'attack',
    baseVal: 17,
    vfx: 'vfx-thunder',
    speechEn: 'Heavy Strike! Smash the line!',
    speechCn: '力劈千钧！崩碎你的防线！',
    keyword: 'strike',
    counterWords: ['guard', 'iron_wall', 'counter', 'dodge'],
    counterHint: '敌将蓄力【Heavy Strike】！必须出【Guard/Iron Wall】固守！',
    desc: '聚全身力道于刀刃的强力一击，造成 17 点巨额重创！'
  },
  double_slash: {
    id: 'double_slash',
    nameEn: 'Double Slash',
    nameCn: '疾风二段连斩',
    phonetic: '/ˈdʌbl slæʃ/',
    icon: '⚔️⚔️',
    type: 'attack',
    baseVal: 6,
    hits: 2,
    vfx: 'vfx-slash',
    speechEn: 'Double Slash! One, two!',
    speechCn: '一刀！两刀！疾风二连击！',
    keyword: 'strike',
    counterWords: ['guard', 'iron_wall', 'shrug', 'counter', 'jump'],
    counterHint: '敌将疾风【Double Slash】！出【Guard/Shrug】挡住多段攻击！',
    desc: '迅捷利落的二段连续挥砍，共造成 12 点多段伤害。'
  },
  arrows: {
    id: 'arrows',
    nameEn: 'Volley of Arrows',
    nameCn: '飞矢连射',
    phonetic: '/ˈvɒli əv ˈærəʊz/',
    icon: '🏹💨',
    type: 'attack',
    baseVal: 4,
    hits: 3,
    vfx: 'vfx-arrow',
    speechEn: 'Arrows incoming! Watch out!',
    speechCn: '乱箭齐发！小心头顶！',
    keyword: 'arrows',
    counterWords: ['guard', 'iron_wall', 'jump', 'dodge'],
    counterHint: '敌弓兵齐射【Arrows】！出【Jump/Guard/Dodge】腾跃盾挡！',
    desc: '弓箭队远距离齐射箭雨，连续造成 3 次穿刺打击。'
  },
  intimidate: {
    id: 'intimidate',
    nameEn: 'Intimidate',
    nameCn: '破阵威吓',
    phonetic: '/ɪnˈtɪmɪdeɪt/',
    icon: '🦁💢',
    type: 'attack',
    baseVal: 8,
    weak: 2,
    vfx: 'vfx-thunder',
    speechEn: 'I will crush your spirit! Tremble in fear!',
    speechCn: '战栗吧！消磨你的斗志！',
    keyword: 'strike',
    counterWords: ['power', 'focus', 'shrug', 'guard'],
    counterHint: '敌将施加【Intimidate】！出【Shrug/Guard】化解虚弱！',
    desc: '造成 8 伤害，并施加 2 回合【Weak 虚弱】(我方攻击降低 25%)。'
  },
  shield: {
    id: 'shield',
    nameEn: 'Iron Shield',
    nameCn: '铁盾坚守',
    phonetic: '/ˈaɪən ʃiːld/',
    icon: '🛡️✨',
    type: 'defend',
    baseVal: 12,
    vfx: 'vfx-shield',
    speechEn: 'Iron Shield! My armor is solid!',
    speechCn: '铁壁玄武！坚不可摧！',
    keyword: 'shield',
    counterWords: ['shoot', 'fly', 'pierce', 'pencil', 'bash'],
    counterHint: '敌将立【Iron Shield】！出【Shoot/Pierce/Bash】破盾穿透！',
    desc: '举起沉重的铁裹精盾，为自己提供 12 点厚重护甲。'
  },
  wall: {
    id: 'wall',
    nameEn: 'Wood Barricade',
    nameCn: '扎立拒马木栅',
    phonetic: '/wʊd ˌbærɪˈkeɪd/',
    icon: '🪵🛡️',
    type: 'defend',
    baseVal: 16,
    vfx: 'vfx-wood',
    speechEn: 'Wooden wall! You cannot pass!',
    speechCn: '扎紧木栅！休想越过一步！',
    keyword: 'wall',
    counterWords: ['shoot', 'fly', 'pierce', 'heavy'],
    counterHint: '敌将筑【Wooden Wall】！出【Shoot/Heavy】强力破门！',
    desc: '战场快速布设木桩拒马，获得 16 点高额护甲。'
  },
  fire: {
    id: 'fire',
    nameEn: 'Fire Attack',
    nameCn: '烈焰焚营',
    phonetic: '/ˈfaɪər əˈtæk/',
    icon: '🔥💥',
    type: 'attack',
    baseVal: 14,
    vulnerable: 1,
    vfx: 'vfx-thunder',
    speechEn: 'Fire Attack! Burn everything down!',
    speechCn: '放火！烈焰将吞噬一切！',
    keyword: 'fire',
    counterWords: ['water', 'swim', 'run'],
    counterHint: '敌引燃【Fire】！出【Water】清泉灭火或【Swim】解危！',
    desc: '烈火熊熊造成 14 点灼热重击，并施加 1 回合【易伤】！'
  },
  horse: {
    id: 'horse',
    nameEn: 'Cavalry Charge',
    nameCn: '铁骑奔袭冲锋',
    phonetic: '/ˈkævlri tʃɑːdʒ/',
    icon: '🐎💨',
    type: 'attack',
    baseVal: 14,
    vfx: 'vfx-slash',
    speechEn: 'Cavalry Charge! Running fast like the wind!',
    speechCn: '战马嘶鸣！全军神速奔袭！',
    keyword: 'horse',
    counterWords: ['dodge', 'jump', 'counter', 'wind'],
    counterHint: '敌军【Horse】冲杀！出【Jump/Dodge/Counter】侧跃招架！',
    desc: '铁甲骏马集群突刺，造成 14 点强力冲撞伤害。'
  },
  war_cry: {
    id: 'war_cry',
    nameEn: 'War Cry',
    nameCn: '战吼壮胆',
    phonetic: '/wɔː kraɪ/',
    icon: '😤💪',
    type: 'buff',
    strength: 3,
    block: 8,
    vfx: 'vfx-shield',
    speechEn: 'War Cry! Hear my thunderous roar!',
    speechCn: '全军呐喊！军心大振！战意澎湃！',
    keyword: 'strike',
    counterWords: ['bash', 'heavy', 'double_slash', 'strike', 'whirlwind'],
    counterHint: '敌将在【War Cry】提振战意！下回合攻击暴增，速速集火猛攻！',
    desc: '引吭战吼震慑三军，获得 8 护甲并使自身战力永久 +3！'
  },

  // --- 战国名将专属传奇神技 ---
  imagawa_bow: {
    id: 'imagawa_bow',
    nameEn: 'Master Bow Shoot',
    nameCn: '东海道名弓神射',
    phonetic: '/ˈmɑːstə bəʊ ʃuːt/',
    icon: '🏹✨',
    type: 'attack',
    baseVal: 12,
    vfx: 'vfx-arrow',
    speechEn: 'I will shoot arrows from my great bow!',
    speechCn: '东海道第一弓取名不虚传！接此神矢！',
    keyword: 'arrows',
    counterWords: ['guard', 'jump', 'dodge', 'iron_wall'],
    counterHint: '义元射出名弓【Arrows】！出【Guard/Jump/Dodge】避其锋芒！',
    desc: '今川家传国重弓，离弦之箭破风啸空。'
  },
  imagawa_thunder: {
    id: 'imagawa_thunder',
    nameEn: 'Thunder Rain',
    nameCn: '桶狭间骤雨雷霆',
    phonetic: '/ˈθʌndə reɪn/',
    icon: '⛈️⚡',
    type: 'attack',
    baseVal: 18,
    vfx: 'vfx-thunder',
    speechEn: 'Heavy thunder and strike from the storm!',
    speechCn: '狂风暴雨！雷霆重击！',
    keyword: 'strike',
    counterWords: ['guard', 'iron_wall', 'dodge', 'shrug', 'counter'],
    counterHint: '暴雨雷击【Strike】！出【Guard/Iron Wall】固守阵地！',
    desc: '借暴雨与雷电之势奋力挥斩，威力极大。'
  },
  shingen_wind: {
    id: 'shingen_wind',
    nameEn: 'Wind Cavalry',
    nameCn: '其疾如风 · 赤备突刺',
    phonetic: '/wɪnd ˈkævlri/',
    icon: '🐎🔥',
    type: 'attack',
    baseVal: 15,
    vfx: 'vfx-slash',
    speechEn: 'My war horse is running fast like the wind!',
    speechCn: '疾如风！赤备如烈火席卷！',
    keyword: 'horse',
    counterWords: ['jump', 'dodge', 'counter', 'guard'],
    counterHint: '信玄【Horse】神骑突入！出【Jump/Dodge】跃起躲避！',
    desc: '甲斐武田家赤备精锐，造成 15 点狂风席卷伤害。'
  },
  shingen_mountain: {
    id: 'shingen_mountain',
    nameEn: 'Mountain Shield',
    nameCn: '不动如山 · 金汤军配',
    phonetic: '/ˈmaʊntɪn ʃiːld/',
    icon: '⛰️🛡️',
    type: 'defend',
    baseVal: 22,
    vfx: 'vfx-shield',
    speechEn: 'My shield stands firm like a mountain!',
    speechCn: '不动如山！谁敢动摇甲斐金汤！',
    keyword: 'shield',
    counterWords: ['shoot', 'fly', 'pencil', 'pierce', 'bash'],
    counterHint: '信玄【Mountain Shield】！出【Shoot/Pierce/Bash】破除坚盾！',
    desc: '军配一展，三军如山岳般岿然不动，获得 22 点金汤护甲。'
  },
  shingen_fire: {
    id: 'shingen_fire',
    nameEn: 'Raging Fire',
    nameCn: '侵掠如火 · 龙虎燎原',
    phonetic: '/ˈreɪdʒɪŋ ˈfaɪər/',
    icon: '🔥💥',
    type: 'attack',
    baseVal: 20,
    vulnerable: 1,
    vfx: 'vfx-thunder',
    speechEn: 'Fire is raging! Total charge!',
    speechCn: '侵掠如火！甲斐龙虎踏平四方！',
    keyword: 'fire',
    counterWords: ['water', 'swim', 'iron_wall', 'counter'],
    counterHint: '信玄【Fire】燎原！出【Water】灭火或【Iron Wall】固守！',
    desc: '势如燎原烈火，造成 20 点伤害并施加 1 回合【易伤】！'
  },
  masamune_dragon: {
    id: 'masamune_dragon',
    nameEn: 'Dragon Fangs',
    nameCn: '独眼龙牙 · 狂岚三段',
    phonetic: '/ˈdræɡən fæŋz/',
    icon: '🐉⚔️',
    type: 'attack',
    baseVal: 6,
    hits: 3,
    vfx: 'vfx-slash',
    speechEn: 'Look at the dragon in the sky! It is ready to fly!',
    speechCn: '九天独眼黑龙降临！撕裂敌阵！',
    keyword: 'dragon',
    counterWords: ['guard', 'iron_wall', 'dodge', 'counter', 'jump'],
    counterHint: '政宗【Dragon】啸空！出【Guard/Iron Wall】抵挡三连斩！',
    desc: '独眼龙奥州绝技，黑龙怒啸的三段疾风狂斩。'
  },
  masamune_crescent: {
    id: 'masamune_crescent',
    nameEn: 'Crescent Moon Guard',
    nameCn: '黑漆金月 · 无双坚盔',
    phonetic: '/ˈkresnt muːn ɡɑːd/',
    icon: '🌙🛡️',
    type: 'defend',
    baseVal: 18,
    vfx: 'vfx-shield',
    speechEn: 'Look at my crescent moon helmet! Unbreakable!',
    speechCn: '金弦月兜盔！天下无双！刀枪不入！',
    keyword: 'look',
    counterWords: ['look', 'book', 'piercing_arrow', 'pencil'],
    counterHint: '政宗亮盔【Look】！出【Look/Book】窥测刀锋隙间！',
    desc: '黑漆五枚胴与黄金弦月盔提供周密防护。'
  },
  masamune_cannon: {
    id: 'masamune_cannon',
    nameEn: 'Dragon Cannon',
    nameCn: '南蛮国崩 · 龙骑轰天炮',
    phonetic: '/ˈdræɡən ˈkænən/',
    icon: '💥⚡',
    type: 'attack',
    baseVal: 22,
    pierce: true,
    vfx: 'vfx-thunder',
    speechEn: 'I will shoot heavy fire from my guns!',
    speechCn: '西洋国崩大筒轰鸣！震天动地！',
    keyword: 'shoot',
    counterWords: ['guard', 'dodge', 'jump', 'water'],
    counterHint: '政宗大筒【Shoot】！出【Guard/Dodge/Jump】翻滚闪避！',
    desc: '南蛮巨炮与铁炮龙骑联合轰鸣，直接穿透护甲！'
  }
};

class CardBattleEngine {
  constructor() {
    this.isActive = false;
    this.stageNum = 1;
    this.turn = 1;

    // 主角属性与杀戮尖塔状态机 (Slay the Spire Hero Attributes)
    this.heroMaxHp = 30;
    this.heroHp = 30;
    this.heroBlock = 0;
    this.heroMaxEnergy = 3;
    this.heroEnergy = 3;
    this.heroStrength = 0;      // 力量 (Strength: 攻击每段伤害 +X)
    this.heroDexterity = 0;     // 敏捷 (Dexterity: 每次防御格挡 +X)
    this.heroVulnerable = 0;    // 易伤回合数 (Vulnerable: 受到伤害 +50%)
    this.heroWeak = 0;          // 虚弱回合数 (Weak: 造成伤害 -25%)
    this.heroThorns = 0;        // 荆棘 (Thorns: 受到攻击反弹 X 伤害)
    this.heroMetallicize = 0;   // 金属化 (Metallicize: 每回合开始自动获 X 护甲)

    // 敌将属性与杀戮尖塔状态机 (Slay the Spire Enemy Attributes)
    this.enemy = {
      name: '尾张先锋守备',
      title: '城砦先锋',
      avatar: 'assets/characters/goblin.png',
      hp: 48,
      maxHp: 48,
      block: 0,
      strength: 0,
      vulnerable: 0,
      weak: 0,
      poison: 0,
      turnCount: 0,
      currentSkill: null,
      intent: null
    };

    // 牌库系统 (Draw Pile / Hand / Discard Pile)
    this.persistentDeck = this.loadPersistentDeck();
    this.drawPile = [];
    this.hand = [];
    this.discardPile = [];
    this.turnCardsPlayed = []; // 本回合出牌记录，用于连词成句
    this.countersTriggeredThisBattle = 0; // 本局英语识策克制计数

    // 核心卡牌数据库 + 动态注入人教版 178 个课本词汇卡与进阶版
    this.cardDatabase = this.initCardDatabase();
    this.populateTextbookCardDatabase();

    // 战役阶段与 3 节点微型行军路线状态
    this.stageWords = [];
    this.isReplay = false;
    this.stageRoute = null;
    this.voiceBoostActive = false;
    this.revealEnemyCn = false;

    // 战胜回调
    this.onVictoryCallback = null;
    this.onDefeatCallback = null;
  }

  /**
   * 标准化获取卡牌基础 ID (剥离升级后缀 '+' 与动态前缀 'tb_')
   */
  getCardBaseId(cardIdOrObj) {
    if (!cardIdOrObj) return '';
    if (typeof cardIdOrObj === 'object') {
      return String(cardIdOrObj.baseId || cardIdOrObj.id || '').replace(/\+$/, '').replace(/^tb_/, '');
    }
    const c = this.cardDatabase?.[cardIdOrObj];
    if (c && c.baseId) return String(c.baseId).replace(/\+$/, '').replace(/^tb_/, '');
    return String(cardIdOrObj).replace(/\+$/, '').replace(/^tb_/, '');
  }

  /**
   * 获取卡牌纯净英文发音文本 (绝不带 '+' 号，避免有道请求失败或念成 plus)
   */
  getCardSpeakText(card) {
    if (!card) return '';
    return String(card.speakText || card.en || '').replace(/\+$/, '').trim();
  }

  /**
   * 安全获取卡牌定义 (若未缓存课本动态词卡则即时构造)
   */
  getCard(cardId) {
    if (!cardId) return null;
    if (this.cardDatabase[cardId]) return this.cardDatabase[cardId];
    this.populateTextbookCardDatabase();
    return this.cardDatabase[cardId] || null;
  }

  /**
   * 178 个课本词「动态言灵卡炉」：按词性与语义自动映射为平衡战术卡及 '+' 强化卡
   */
  populateTextbookCardDatabase() {
    if (!window.wordManager || typeof window.wordManager.getAllTextbookWordsFlat !== 'function') return;
    const allWords = window.wordManager.getAllTextbookWordsFlat();
    if (!Array.isArray(allWords)) return;

    const numberWords = new Set(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'number', 'many', 'how many']);
    const colorWords = new Set(['color', 'red', 'blue', 'green', 'yellow', 'white', 'black', 'pink', 'orange', 'colorful', 'light']);
    const foodWords = new Set(['apple', 'banana', 'cake', 'egg', 'fish', 'noodle', 'ice cream', 'water', 'have']);
    const animalWords = new Set(['cat', 'dog', 'duck', 'hen', 'lion', 'monkey', 'pig', 'rabbit', 'pet', 'woof']);
    const verbWords = new Set(['run', 'jump', 'fly', 'swim', 'play', 'go', 'draw', 'cut', 'make', 'stop', 'look', 'show', 'love', 'thank', 'blow out', 'meet', 'wish']);
    const familyWords = new Set(['friend', 'family', 'father', 'mother', 'mom', 'brother', 'sister', 'grandpa', 'grandma', 'uncle', 'aunt', 'boy', 'girl', 'teacher', 'doctor', 'nurse', 'farmer', 'cook', 'worker', 'hello', 'hi', 'nice', 'good', 'happy', 'welcome', 'morning', 'afternoon']);

    allWords.forEach((w) => {
      const enRaw = (w.en || '').trim();
      if (!enRaw) return;
      const slug = enRaw.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      if (!slug) return;

      // 若手动精编库中已有同名 ID（如 meet, friend, book, run 等），仅补全 speakText 与 isTextbook 标记
      if (this.cardDatabase[slug]) {
        this.cardDatabase[slug].isTextbook = true;
        this.cardDatabase[slug].speakText = enRaw;
        if (this.cardDatabase[slug + '+']) {
          this.cardDatabase[slug + '+'].isTextbook = true;
          this.cardDatabase[slug + '+'].speakText = enRaw;
        }
        return;
      }

      const lower = enRaw.toLowerCase();
      let cardDef = null;

      if (colorWords.has(lower)) {
        if (lower === 'red' || lower === 'orange') {
          cardDef = { type: 'attack', cost: 1, dmg: 7, applyVulnerable: 1, vfx: 'thunder', desc: `【课本色彩 · ${w.cn}】炽热打击 7 伤并附 1 层易伤` };
        } else if (lower === 'blue' || lower === 'white') {
          cardDef = { type: 'defense', cost: 1, block: 7, applyWeak: 1, vfx: 'shield', desc: `【课本色彩 · ${w.cn}】玄冰护佑 7 甲并施加 1 层虚弱` };
        } else if (lower === 'green') {
          cardDef = { type: 'skill', cost: 1, heal: 5, block: 5, vfx: 'heal', desc: `【课本色彩 · ${w.cn}】生机勃发！回 5 血并获 5 护甲` };
        } else {
          cardDef = { type: 'attack', cost: 1, dmg: 6, draw: 1, vfx: 'slash', desc: `【课本色彩 · ${w.cn}】军旗闪耀！6 伤害并抽 1 牌` };
        }
      } else if (numberWords.has(lower)) {
        cardDef = { type: 'attack', cost: 1, dmg: 4, hits: 2, vfx: 'slash', desc: `【课本数词 · ${w.cn}】连续二段打击 4×2 伤害` };
      } else if (foodWords.has(lower)) {
        cardDef = { type: 'skill', cost: 1, heal: 5, block: 4, vfx: 'heal', desc: `【课本美食 · ${w.cn}】行军补给！恢复 5 生命并获 4 护甲` };
      } else if (animalWords.has(lower)) {
        cardDef = { type: 'attack', cost: 1, dmg: 7, draw: 1, vfx: 'strike', desc: `【课本萌宠 · ${w.cn}】灵兽奇袭！造成 7 伤并抽 1 牌` };
      } else if (verbWords.has(lower)) {
        cardDef = { type: 'attack', cost: 1, dmg: 8, applyVulnerable: 1, vfx: 'strike', desc: `【课本动词 · ${w.cn}】果断出击！8 伤并附 1 易伤` };
      } else if (familyWords.has(lower)) {
        cardDef = { type: 'defense', cost: 1, block: 6, applyStrength: 1, vfx: 'shield', desc: `【课本人物 · ${w.cn}】同心守护！获 6 护甲并加 1 力量` };
      } else {
        cardDef = { type: 'skill', cost: 1, block: 5, draw: 1, vfx: 'charge', desc: `【课本核心词 · ${w.cn}】整备行囊！获 5 护甲并抽 1 牌` };
      }

      const phonics = enRaw.length > 2 && /^[a-z]+$/i.test(enRaw) ? enRaw.split('').join('-') : enRaw;
      const baseCard = {
        id: slug,
        baseId: slug,
        en: enRaw,
        speakText: enRaw,
        cn: w.cn,
        phonetic: w.phonetic || '',
        phonics,
        icon: w.emoji || '📖',
        isTextbook: true,
        unit: w.unit || '',
        ...cardDef
      };

      const upId = slug + '+';
      const upCard = {
        ...baseCard,
        id: upId,
        baseId: slug,
        isUpgraded: true,
        en: `${enRaw}+`,
        speakText: enRaw,
        cn: `${w.cn} · 强化`,
        dmg: baseCard.dmg ? baseCard.dmg + 3 : 0,
        block: baseCard.block ? baseCard.block + 3 : 0,
        heal: baseCard.heal ? baseCard.heal + 3 : 0,
        draw: baseCard.draw ? baseCard.draw + 1 : 0,
        applyVulnerable: baseCard.applyVulnerable ? baseCard.applyVulnerable + 1 : 0,
        desc: `${baseCard.desc} [✨进阶强化]`
      };

      this.cardDatabase[slug] = baseCard;
      this.cardDatabase[upId] = upCard;
    });
  }

  /**
   * 初始化核心卡牌数据库 (杀戮尖塔流派深度体系：力量流/防战防反流/过牌流/易伤虚弱/剧毒流)
   * 每张卡牌完美融合人教版新课标高频动作词汇与纯正自然拼读
   */
  initCardDatabase() {
    return {
      // ==========================================
      // 1. 经典基础战术卡 (Core Starter Archetypes)
      // ==========================================
      slash: {
        id: 'slash',
        en: 'Slash',
        cn: '斩击',
        phonetic: '/slæʃ/',
        phonics: 's-l-a-sh',
        type: 'attack',
        cost: 1,
        icon: '⚔️',
        dmg: 8,
        block: 0,
        heal: 0,
        vfx: 'slash',
        desc: '挥刀斩击！造成 8 点物理伤害'
      },
      guard: {
        id: 'guard',
        en: 'Guard',
        cn: '格挡',
        phonetic: '/ɡɑːrd/',
        phonics: 'g-u-ar-d',
        type: 'defense',
        cost: 1,
        icon: '🛡️',
        dmg: 0,
        block: 6,
        heal: 0,
        vfx: 'shield',
        desc: '横刀设防！获得 6 点防御护甲'
      },
      bash: {
        id: 'bash',
        en: 'Bash',
        cn: '痛击',
        phonetic: '/bæʃ/',
        phonics: 'b-a-sh',
        type: 'attack',
        cost: 2,
        icon: '💥🔨',
        dmg: 10,
        applyVulnerable: 2,
        vfx: 'strike',
        desc: '重力痛击！造成 10 伤害并施加 2 回合【易伤】(+50%受创)'
      },
      crush: {
        id: 'crush',
        en: 'Crush',
        cn: '碾碎',
        phonetic: '/krʌʃ/',
        phonics: 'c-r-u-sh',
        type: 'attack',
        cost: 2,
        icon: '🔨💢',
        dmg: 11,
        applyWeak: 2,
        vfx: 'strike',
        desc: '重锤碾碎！造成 11 伤害并施加 2 回合【虚弱】(-25%输出)'
      },
      heavy: {
        id: 'heavy',
        en: 'Heavy Blade',
        cn: '重刃斩',
        phonetic: '/ˈhevi bleɪd/',
        phonics: 'h-ea-vy-b-l-a-de',
        type: 'attack',
        cost: 2,
        icon: '🗡️💥',
        dmg: 14,
        strengthMultiplier: 3,
        vfx: 'strike',
        desc: '运足万钧气力！造成 14 伤害，力量加成效果乘 3 倍！'
      },
      whirlwind: {
        id: 'whirlwind',
        en: 'Whirlwind',
        cn: '旋风斩',
        phonetic: '/ˈwɜːlwɪnd/',
        phonics: 'wh-ir-l-w-i-n-d',
        type: 'attack',
        cost: 0,
        isXCost: true,
        icon: '🌪️⚔️',
        dmg: 6,
        vfx: 'slash',
        desc: '旋风横扫！消耗当前全部气力，每点气力造成 6 伤连续斩'
      },
      quick: {
        id: 'quick',
        en: 'Quick Slash',
        cn: '迅捷斩',
        phonetic: '/kwɪk slæʃ/',
        phonics: 'qu-i-ck-s-l-a-sh',
        type: 'attack',
        cost: 1,
        icon: '⚡🗡️',
        dmg: 7,
        draw: 1,
        vfx: 'slash',
        desc: '神速出击！造成 7 点伤害并立即摸 1 张牌'
      },
      shrug: {
        id: 'shrug',
        en: 'Shrug It Off',
        cn: '耸肩无视',
        phonetic: '/ʃrʌɡ ɪt ɒf/',
        phonics: 'sh-r-u-g',
        type: 'defense',
        cost: 1,
        icon: '🤷‍♂️🛡️',
        block: 8,
        draw: 1,
        vfx: 'shield',
        desc: '坦然无惧！获得 8 点护甲并立即摸 1 张牌'
      },
      counter: {
        id: 'counter',
        en: 'Counter Guard',
        cn: '防守反击',
        phonetic: '/ˈkaʊntər ɡɑːrd/',
        phonics: 'c-ou-n-ter',
        type: 'defense',
        cost: 2,
        icon: '🛡️🌵',
        block: 10,
        applyThorns: 4,
        vfx: 'shield',
        desc: '立盾生芒！获得 10 护甲并使自身获得 4 点【荆棘反伤】'
      },
      entrench: {
        id: 'entrench',
        en: 'Entrench',
        cn: '固守巩固',
        phonetic: '/ɪnˈtrentʃ/',
        phonics: 'en-t-r-en-ch',
        type: 'defense',
        cost: 1,
        icon: '🏰🛡️',
        doubleBlock: true,
        vfx: 'shield',
        desc: '深沟壁垒！使当前拥有的护甲值直接翻倍！'
      },
      power: {
        id: 'power',
        en: 'Power Surge',
        cn: '战意激昂',
        phonetic: '/ˈpaʊər sɜːdʒ/',
        phonics: 'p-ow-er',
        type: 'skill',
        cost: 1,
        icon: '🔥💪',
        applyStrength: 2,
        vfx: 'charge',
        desc: '战意沸腾！获得 2 点【力量】(后续所有攻击伤害永久增加)'
      },
      armor: {
        id: 'armor',
        en: 'Metallic Armor',
        cn: '坚实甲胄',
        phonetic: '/mɪˈtælɪk ˈɑːmər/',
        phonics: 'ar-m-or',
        type: 'defense',
        cost: 1,
        icon: '🛡️✨',
        applyMetallicize: 3,
        vfx: 'shield',
        desc: '厚铠重装！获得 3 点【金属化】(每回合开始自动获得 3 护甲)'
      },
      disarm: {
        id: 'disarm',
        en: 'Disarm',
        cn: '巧妙缴械',
        phonetic: '/dɪsˈɑːm/',
        phonics: 'dis-arm',
        type: 'skill',
        cost: 1,
        icon: '✋🗡️',
        disarm: 2,
        vfx: 'charge',
        desc: '夺兵缴刃！使敌将【力量】永久降低 2 点'
      },
      pierce: {
        id: 'pierce',
        en: 'Pierce',
        cn: '破甲刺',
        phonetic: '/pɪəs/',
        phonics: 'p-ier-ce',
        type: 'attack',
        cost: 1,
        icon: '🏹💥',
        dmg: 9,
        pierce: true,
        vfx: 'arrow',
        desc: '贯穿长枪！造成 9 点无视护甲的真实伤害'
      },
      poison_blade: {
        id: 'poison_blade',
        en: 'Poison Blade',
        cn: '淬毒刃',
        phonetic: '/ˈpɔɪzn bleɪd/',
        phonics: 'p-oi-son-b-l-a-de',
        type: 'attack',
        cost: 1,
        icon: '🧪🗡️',
        dmg: 4,
        applyPoison: 4,
        vfx: 'slash',
        desc: '幽绿淬毒！造成 4 伤害并施加 4 层【剧毒】(回合初掉血)'
      },

      // ==========================================
      // 2. 经典战利品卡 (Reward Cards)
      // ==========================================
      strike: {
        id: 'strike',
        en: 'Strike',
        cn: '突刺',
        phonetic: '/straɪk/',
        phonics: 's-t-r-i-k-e',
        type: 'attack',
        cost: 1,
        icon: '⚡',
        dmg: 8,
        vulnerableBonus: 5,
        vfx: 'strike',
        desc: '枪出如龙！造成 8 伤害，若敌方易伤额外追击 5 暴击伤'
      },
      shoot: {
        id: 'shoot',
        en: 'Shoot',
        cn: '射击',
        phonetic: '/ʃuːt/',
        phonics: 'sh-oo-t',
        type: 'attack',
        cost: 1,
        icon: '🏹',
        dmg: 7,
        pierce: true,
        vfx: 'arrow',
        desc: '弯弓搭箭！造成 7 点真实穿甲伤害'
      },
      dodge: {
        id: 'dodge',
        en: 'Dodge',
        cn: '闪避',
        phonetic: '/dɒdʒ/',
        phonics: 'd-o-dge',
        type: 'defense',
        cost: 1,
        icon: '🌀',
        block: 5,
        draw: 1,
        vfx: 'shield',
        desc: '敏捷身法！获得 5 点护甲并摸 1 张牌'
      },
      double_slash: {
        id: 'double_slash',
        en: 'Double Slash',
        cn: '双重连斩',
        phonetic: '/ˈdʌbl slæʃ/',
        phonics: 'd-ou-ble-s-l-a-sh',
        type: 'attack',
        cost: 2,
        icon: '⚔️⚔️',
        dmg: 7,
        hits: 2,
        vfx: 'slash',
        desc: '连续劈出两刀！共造成 14 点爆发伤害'
      },
      iron_wall: {
        id: 'iron_wall',
        en: 'Iron Wall',
        cn: '铁壁',
        phonetic: '/ˈaɪərn wɔːl/',
        phonics: 'i-ron-w-a-ll',
        type: 'defense',
        cost: 2,
        icon: '🛡️🛡️',
        block: 15,
        vfx: 'shield',
        desc: '坚不可摧！获得 15 点巨额护甲'
      },
      war_cry: {
        id: 'war_cry',
        en: 'War Cry',
        cn: '战吼',
        phonetic: '/wɔːr kraɪ/',
        phonics: 'w-ar-c-r-y',
        type: 'skill',
        cost: 1,
        icon: '📢',
        applyStrength: 3,
        vfx: 'charge',
        desc: '鼓舞全军！获得 3 点【力量】'
      },
      piercing_arrow: {
        id: 'piercing_arrow',
        en: 'Piercing Arrow',
        cn: '破甲长矢',
        phonetic: '/ˈpɪərsɪŋ ˈærəʊ/',
        phonics: 'p-ier-ce-a-rr-ow',
        type: 'attack',
        cost: 1,
        icon: '🏹💥',
        dmg: 10,
        pierce: true,
        vfx: 'arrow',
        desc: '无视防御！直接对敌方生命造成 10 穿甲伤害'
      },
      heavy_strike: {
        id: 'heavy_strike',
        en: 'Heavy Strike',
        cn: '霸道重击',
        phonetic: '/ˈhevi straɪk/',
        phonics: 'h-ea-vy-s-t-r-i-k-e',
        type: 'attack',
        cost: 2,
        icon: '🔨',
        dmg: 16,
        vfx: 'strike',
        desc: '运足气力！造成 16 点摧枯拉朽的重伤'
      },
      heal: {
        id: 'heal',
        en: 'Heal',
        cn: '治愈',
        phonetic: '/hiːl/',
        phonics: 'h-ea-l',
        type: 'skill',
        cost: 2,
        icon: '💚',
        heal: 9,
        vfx: 'heal',
        desc: '运转生机！恢复 9 点生命值'
      },
      first_aid: {
        id: 'first_aid',
        en: 'First Aid',
        cn: '急救包扎',
        phonetic: '/fɜːrst eɪd/',
        phonics: 'f-ir-st-a-i-d',
        type: 'skill',
        cost: 1,
        icon: '🩹',
        heal: 7,
        vfx: 'heal',
        desc: '临阵包扎！消耗 1 能量恢复 7 生命'
      },
      focus: {
        id: 'focus',
        en: 'Focus',
        cn: '明镜止水',
        phonetic: '/ˈfəʊkəs/',
        phonics: 'f-o-c-u-s',
        type: 'skill',
        cost: 0,
        icon: '🧘',
        energy: 1,
        draw: 1,
        vfx: 'charge',
        desc: '凝神静气！恢复 1 点能量并摸 1 张牌'
      },

      // ==========================================
      // 3. 历史特殊战役限定神卡 (Stage Relic Cards)
      // ==========================================
      thunderstorm: {
        id: 'thunderstorm',
        en: 'Thunderstorm',
        cn: '雷暴神威',
        phonetic: '/ˈθʌndərstɔːrm/',
        phonics: 'th-un-der-s-t-or-m',
        type: 'special',
        cost: 2,
        icon: '⛈️⚡',
        dmg: 20,
        applyVulnerable: 2,
        vfx: 'thunder',
        desc: '【桶狭间秘宝】借九天雷霆轰击！造成 20 雷伤并施加 2 易伤'
      },
      palisade: {
        id: 'palisade',
        en: 'Palisade',
        cn: '神速防栅',
        phonetic: '/ˌpælɪˈseɪd/',
        phonics: 'p-a-l-i-s-a-de',
        type: 'special',
        cost: 1,
        icon: '🪵🛡️',
        block: 14,
        applyThorns: 3,
        vfx: 'wood',
        desc: '【墨俣秘宝】一昼夜拔地耸立马防栅！获得 14 护甲与 3 荆棘'
      },

      // ==========================================
      // 4. 随行家臣专属战术支援神卡 (Companion Signature Cards)
      // ==========================================
      eat: {
        id: 'eat',
        en: 'Eat',
        cn: '进食 (饭团)',
        phonetic: '/iːt/',
        phonics: 'ea-t',
        type: 'skill',
        cost: 0,
        icon: '🍙',
        heal: 8,
        draw: 1,
        vfx: 'heal',
        isCompanion: true,
        desc: '【宁宁手作饭团】大快朵颐！恢复 8 点生命并抽 1 张牌'
      },
      read: {
        id: 'read',
        en: 'Read',
        cn: '察阅 (军机)',
        phonetic: '/riːd/',
        phonics: 'r-ea-d',
        type: 'defense',
        cost: 0,
        icon: '📖',
        block: 8,
        draw: 1,
        vfx: 'shield',
        isCompanion: true,
        desc: '【秀长军机账本】熟读虚实！获得 8 点护盾并抽 1 张牌'
      },
      brave: {
        id: 'brave',
        en: 'Brave',
        cn: '勇武 (突锋)',
        phonetic: '/breɪv/',
        phonics: 'b-r-a-ve',
        type: 'attack',
        cost: 0,
        icon: '🦁',
        applyStrength: 4,
        vfx: 'charge',
        isCompanion: true,
        desc: '【利家枪之又左】并肩勇武！本场战斗力量永久 +4'
      },
      plan: {
        id: 'plan',
        en: 'Plan',
        cn: '奇谋 (妙策)',
        phonetic: '/plæn/',
        phonics: 'p-l-a-n',
        type: 'skill',
        cost: 0,
        icon: '🪭',
        draw: 2,
        energy: 1,
        vfx: 'charge',
        isCompanion: true,
        desc: '【半兵卫今孔明】运筹帷幄！抽 2 张牌并回复 1 气力'
      },
      wind: {
        id: 'wind',
        en: 'Wind',
        cn: '疾风 (如风)',
        phonetic: '/wɪnd/',
        phonics: 'w-i-n-d',
        type: 'attack',
        cost: 0,
        icon: '🐎💨',
        dmg: 11,
        block: 5,
        vfx: 'charge',
        isCompanion: true,
        desc: '【武田赤备如风】其疾如风！造成 11 伤并获 5 冲锋护甲'
      },
      dragon: {
        id: 'dragon',
        en: 'Dragon',
        cn: '龙啸 (双刃)',
        phonetic: '/ˈdræɡən/',
        phonics: 'd-r-a-g-o-n',
        type: 'attack',
        cost: 0,
        icon: '🐉⚡',
        dmg: 12,
        pierce: true,
        applyVulnerable: 1,
        vfx: 'slash',
        isCompanion: true,
        desc: '【独眼龙狂澜秘剑】龙啸雷霆！造成 12 穿甲伤并施加 1 易伤'
      },

      // ==========================================
      // 5. 人教版新课标核心词汇战术卡 (Curriculum Core Cards)
      // ==========================================
      meet: {
        id: 'meet',
        en: 'Meet',
        cn: '相会 (结识)',
        phonetic: '/miːt/',
        phonics: 'm-ee-t',
        type: 'skill',
        cost: 0,
        icon: '🤝',
        draw: 2,
        vfx: 'charge',
        isTextbook: true,
        desc: '【Unit 1 核心词】结识新战友！立即抽 2 张战术手牌'
      },
      friend: {
        id: 'friend',
        en: 'Friend',
        cn: '知己 (连携)',
        phonetic: '/frend/',
        phonics: 'f-r-ie-n-d',
        type: 'attack',
        cost: 1,
        icon: '🧑‍🤝‍🧑',
        dmg: 11,
        vfx: 'strike',
        isTextbook: true,
        desc: '【Unit 1 核心词】知己同心！呼唤随行战友合力突刺 11 伤'
      },
      nice: {
        id: 'nice',
        en: 'Nice',
        cn: '惬意 (怡神)',
        phonetic: '/naɪs/',
        phonics: 'n-i-ce',
        type: 'skill',
        cost: 1,
        icon: '😊',
        heal: 6,
        block: 6,
        vfx: 'heal',
        isTextbook: true,
        desc: '【Unit 1 核心词】心情愉悦！恢复 6 生命并获得 6 护盾'
      },
      book: {
        id: 'book',
        en: 'Book',
        cn: '兵书 (典籍)',
        phonetic: '/bʊk/',
        phonics: 'b-oo-k',
        type: 'skill',
        cost: 1,
        icon: '📕',
        applyMetallicize: 3,
        energy: 1,
        vfx: 'charge',
        isTextbook: true,
        desc: '【Unit 2 核心词】研习兵法！获得 3 点【金属化】并回 1 气力'
      },
      ruler: {
        id: 'ruler',
        en: 'Ruler',
        cn: '铁尺 (量衡)',
        phonetic: '/ˈruːlər/',
        phonics: 'r-u-l-er',
        type: 'attack',
        cost: 1,
        icon: '📏',
        dmg: 9,
        block: 4,
        vfx: 'strike',
        isTextbook: true,
        desc: '【Unit 2 核心词】矩不正不可为方！造成 9 伤害并获 4 护盾'
      },
      pencil: {
        id: 'pencil',
        en: 'Pencil',
        cn: '铅笔 (画策)',
        phonetic: '/ˈpensl/',
        phonics: 'p-e-n-c-i-l',
        type: 'attack',
        cost: 1,
        icon: '✏️',
        dmg: 8,
        pierce: true,
        vfx: 'arrow',
        isTextbook: true,
        desc: '【Unit 2 核心词】笔锋如剑！造成 8 点真实穿甲伤害'
      },
      water: {
        id: 'water',
        en: 'Water',
        cn: '甘泉 (解渴)',
        phonetic: '/ˈwɔːtər/',
        phonics: 'w-a-t-er',
        type: 'skill',
        cost: 1,
        icon: '💧',
        heal: 10,
        vfx: 'heal',
        isTextbook: true,
        desc: '【高频生活词】清冽清泉！恢复 10 点生命值'
      },
      apple: {
        id: 'apple',
        en: 'Apple',
        cn: '红苹果 (粮草)',
        phonetic: '/ˈæpl/',
        phonics: 'a-p-p-le',
        type: 'skill',
        cost: 0,
        icon: '🍎',
        heal: 6,
        vfx: 'heal',
        isTextbook: true,
        desc: '【高频生活词】清脆多汁的苹果！恢复 6 点生命'
      },
      look: {
        id: 'look',
        en: 'Look',
        cn: '观察 (洞悉)',
        phonetic: '/lʊk/',
        phonics: 'l-oo-k',
        type: 'defense',
        cost: 0,
        icon: '👀',
        applyVulnerable: 2,
        applyWeak: 1,
        block: 4,
        vfx: 'shield',
        isTextbook: true,
        desc: '【高频动作词】洞察敌将破绽！获 4 护甲并施加 2 易伤与 1 虚弱'
      },

      // ==========================================
      // 6. 人教新课标三年级下册核心日常动词 (Action Verbs)
      // ==========================================
      run: {
        id: 'run',
        en: 'Run',
        cn: '疾跑 (奔袭)',
        phonetic: '/rʌn/',
        phonics: 'r-u-n',
        type: 'attack',
        cost: 1,
        icon: '🏃💨',
        dmg: 7,
        applyVulnerable: 1,
        vfx: 'charge',
        isTextbook: true,
        desc: '【三年级动词】神速奔袭！造成 7 点伤害并施加 1 回合【易伤】'
      },
      jump: {
        id: 'jump',
        en: 'Jump',
        cn: '飞跃 (腾跳)',
        phonetic: '/dʒʌmp/',
        phonics: 'j-u-m-p',
        type: 'defense',
        cost: 1,
        icon: '🦘⬆️',
        block: 7,
        draw: 1,
        vfx: 'shield',
        isTextbook: true,
        desc: '【三年级动词】凌空腾跃！获得 7 点护甲并抽 1 张手牌'
      },
      fly: {
        id: 'fly',
        en: 'Fly',
        cn: '鹰击 (飞翔)',
        phonetic: '/flaɪ/',
        phonics: 'f-l-y',
        type: 'attack',
        cost: 1,
        icon: '🦅✨',
        dmg: 9,
        block: 4,
        pierce: true,
        vfx: 'arrow',
        isTextbook: true,
        desc: '【三年级动词】天鹰破空！造成 9 点穿甲伤害并获 4 点护甲'
      },
      swim: {
        id: 'swim',
        en: 'Swim',
        cn: '游弋 (涉水)',
        phonetic: '/swɪm/',
        phonics: 's-w-i-m',
        type: 'skill',
        cost: 1,
        icon: '🏊‍♂️🌊',
        heal: 6,
        cleanse: true,
        vfx: 'heal',
        isTextbook: true,
        desc: '【三年级动词】如鱼得水！恢复 6 点生命并净化我方全部负面状态'
      },

      // ==========================================
      // 7. 杀戮尖塔风格强化进阶卡 (Upgraded Cards +)
      // ==========================================
      'slash+': {
        id: 'slash+',
        baseId: 'slash',
        isUpgraded: true,
        en: 'Slash+',
        cn: '斩击 · 强化',
        phonetic: '/slæʃ/',
        phonics: 's-l-a-sh',
        type: 'attack',
        cost: 1,
        icon: '⚔️✨',
        dmg: 12,
        block: 0,
        heal: 0,
        vfx: 'slash',
        desc: '精湛刀法！造成 12 点物理伤害'
      },
      'guard+': {
        id: 'guard+',
        baseId: 'guard',
        isUpgraded: true,
        en: 'Guard+',
        cn: '格挡 · 强化',
        phonetic: '/ɡɑːrd/',
        phonics: 'g-u-ar-d',
        type: 'defense',
        cost: 1,
        icon: '🛡️✨',
        dmg: 0,
        block: 9,
        heal: 0,
        vfx: 'shield',
        desc: '严密布防！获得 9 点防御护甲'
      },
      'bash+': {
        id: 'bash+',
        baseId: 'bash',
        isUpgraded: true,
        en: 'Bash+',
        cn: '痛击 · 强化',
        phonetic: '/bæʃ/',
        phonics: 'b-a-sh',
        type: 'attack',
        cost: 2,
        icon: '💥🔨',
        dmg: 14,
        applyVulnerable: 3,
        vfx: 'strike',
        desc: '雷霆痛击！造成 14 伤害并施加 3 回合【易伤】(+50%受创)'
      },
      'crush+': {
        id: 'crush+',
        baseId: 'crush',
        isUpgraded: true,
        en: 'Crush+',
        cn: '碾碎 · 强化',
        phonetic: '/krʌʃ/',
        phonics: 'c-r-u-sh',
        type: 'attack',
        cost: 2,
        icon: '🔨💢',
        dmg: 15,
        applyWeak: 3,
        vfx: 'strike',
        desc: '千钧碾碎！造成 15 伤害并施加 3 回合【虚弱】(-25%输出)'
      },
      'heavy+': {
        id: 'heavy+',
        baseId: 'heavy',
        isUpgraded: true,
        en: 'Heavy Blade+',
        cn: '重刃斩 · 强化',
        phonetic: '/ˈhevi bleɪd/',
        phonics: 'h-ea-vy-b-l-a-de',
        type: 'attack',
        cost: 2,
        icon: '🗡️💥',
        dmg: 18,
        strengthMultiplier: 5,
        vfx: 'strike',
        desc: '万钧巨刃！造成 18 伤害，力量加成效果乘 5 倍！'
      },
      'whirlwind+': {
        id: 'whirlwind+',
        baseId: 'whirlwind',
        isUpgraded: true,
        en: 'Whirlwind+',
        cn: '旋风斩 · 强化',
        phonetic: '/ˈwɜːlwɪnd/',
        phonics: 'wh-ir-l-w-i-n-d',
        type: 'attack',
        cost: 0,
        isXCost: true,
        icon: '🌪️⚔️',
        dmg: 8,
        vfx: 'slash',
        desc: '狂暴旋风！消耗当前全部气力，每点气力造成 8 伤连续斩'
      },
      'quick+': {
        id: 'quick+',
        baseId: 'quick',
        isUpgraded: true,
        en: 'Quick Slash+',
        cn: '迅捷斩 · 强化',
        phonetic: '/kwɪk slæʃ/',
        phonics: 'qu-i-ck-s-l-a-sh',
        type: 'attack',
        cost: 1,
        icon: '⚡🗡️',
        dmg: 10,
        draw: 2,
        vfx: 'slash',
        desc: '无影极速！造成 10 点伤害并立即摸 2 张牌'
      },
      'shrug+': {
        id: 'shrug+',
        baseId: 'shrug',
        isUpgraded: true,
        en: 'Shrug It Off+',
        cn: '耸肩无视 · 强化',
        phonetic: '/ʃrʌɡ ɪt ɒf/',
        phonics: 'sh-r-u-g',
        type: 'defense',
        cost: 1,
        icon: '🤷‍♂️🛡️',
        block: 11,
        draw: 1,
        vfx: 'shield',
        desc: '泰然处之！获得 11 点护甲并立即摸 1 张牌'
      },
      'counter+': {
        id: 'counter+',
        baseId: 'counter',
        isUpgraded: true,
        en: 'Counter Guard+',
        cn: '防守反击 · 强化',
        phonetic: '/ˈkaʊntər ɡɑːrd/',
        phonics: 'c-ou-n-ter',
        type: 'defense',
        cost: 2,
        icon: '🛡️🌵',
        block: 14,
        applyThorns: 7,
        vfx: 'shield',
        desc: '金汤反震！获得 14 护甲并使自身获得 7 点【荆棘反伤】'
      },
      'entrench+': {
        id: 'entrench+',
        baseId: 'entrench',
        isUpgraded: true,
        en: 'Entrench+',
        cn: '固守巩固 · 强化',
        phonetic: '/ɪnˈtrentʃ/',
        phonics: 'en-t-r-en-ch',
        type: 'defense',
        cost: 0,
        doubleBlock: true,
        vfx: 'shield',
        desc: '无消耗固守！消耗 0 点气力使当前拥有的护甲值翻倍！'
      },
      'power+': {
        id: 'power+',
        baseId: 'power',
        isUpgraded: true,
        en: 'Power Surge+',
        cn: '战意激昂 · 强化',
        phonetic: '/ˈpaʊər sɜːdʒ/',
        phonics: 'p-ow-er',
        type: 'skill',
        cost: 1,
        icon: '🔥💪',
        applyStrength: 3,
        vfx: 'charge',
        desc: '战意冲霄！获得 3 点【力量】(所有后续攻击伤害提升)'
      },
      'armor+': {
        id: 'armor+',
        baseId: 'armor',
        isUpgraded: true,
        en: 'Metallic Armor+',
        cn: '坚实甲胄 · 强化',
        phonetic: '/mɪˈtælɪk ˈɑːmər/',
        phonics: 'ar-m-or',
        type: 'defense',
        cost: 1,
        icon: '🛡️✨',
        applyMetallicize: 5,
        vfx: 'shield',
        desc: '玄铁重铠！获得 5 点【金属化】(每回合初自动获得 5 护甲)'
      },
      'disarm+': {
        id: 'disarm+',
        baseId: 'disarm',
        isUpgraded: true,
        en: 'Disarm+',
        cn: '巧妙缴械 · 强化',
        phonetic: '/dɪsˈɑːm/',
        phonics: 'dis-arm',
        type: 'skill',
        cost: 1,
        icon: '✋🗡️',
        disarm: 3,
        vfx: 'charge',
        desc: '化劲缴械！使敌将【力量】永久降低 3 点'
      },
      'pierce+': {
        id: 'pierce+',
        baseId: 'pierce',
        isUpgraded: true,
        en: 'Pierce+',
        cn: '破甲刺 · 强化',
        phonetic: '/pɪəs/',
        phonics: 'p-ier-ce',
        type: 'attack',
        cost: 1,
        icon: '🏹💥',
        dmg: 13,
        pierce: true,
        vfx: 'arrow',
        desc: '破魔贯穿！造成 13 点无视护甲的真实穿甲伤害'
      },
      'poison_blade+': {
        id: 'poison_blade+',
        baseId: 'poison_blade',
        isUpgraded: true,
        en: 'Poison Blade+',
        cn: '淬毒刃 · 强化',
        phonetic: '/ˈpɔɪzn bleɪd/',
        phonics: 'p-oi-son-b-l-a-de',
        type: 'attack',
        cost: 1,
        icon: '🧪🗡️',
        dmg: 6,
        applyPoison: 6,
        vfx: 'slash',
        desc: '剧毒淬炼！造成 6 伤害并施加 6 层【剧毒】'
      },
      'strike+': {
        id: 'strike+',
        baseId: 'strike',
        isUpgraded: true,
        en: 'Strike+',
        cn: '突刺 · 强化',
        phonetic: '/straɪk/',
        phonics: 's-t-r-i-k-e',
        type: 'attack',
        cost: 1,
        icon: '⚡',
        dmg: 11,
        vulnerableBonus: 7,
        vfx: 'strike',
        desc: '雷芒突刺！造成 11 伤害，若敌方易伤额外追击 7 暴击伤'
      },
      'dodge+': {
        id: 'dodge+',
        baseId: 'dodge',
        isUpgraded: true,
        en: 'Dodge+',
        cn: '闪避 · 强化',
        phonetic: '/dɒdʒ/',
        phonics: 'd-o-dge',
        type: 'defense',
        cost: 1,
        icon: '🌀',
        block: 8,
        draw: 1,
        vfx: 'shield',
        desc: '踏风闪身！获得 8 点护甲并摸 1 张牌'
      },
      'shoot+': {
        id: 'shoot+',
        baseId: 'shoot',
        isUpgraded: true,
        en: 'Shoot+',
        cn: '射击 · 强化',
        phonetic: '/ʃuːt/',
        phonics: 'sh-oo-t',
        type: 'attack',
        cost: 1,
        icon: '🏹',
        dmg: 10,
        pierce: true,
        vfx: 'arrow',
        desc: '百步穿杨！造成 10 点真实穿甲伤害'
      },
      'double_slash+': {
        id: 'double_slash+',
        baseId: 'double_slash',
        isUpgraded: true,
        en: 'Double Slash+',
        cn: '双重连斩 · 强化',
        phonetic: '/ˈdʌbl slæʃ/',
        phonics: 'd-ou-ble-s-l-a-sh',
        type: 'attack',
        cost: 2,
        icon: '⚔️⚔️',
        dmg: 10,
        hits: 2,
        vfx: 'slash',
        desc: '疾风双绝！连续劈出两刀，造成 20 点爆发伤害'
      },
      'iron_wall+': {
        id: 'iron_wall+',
        baseId: 'iron_wall',
        isUpgraded: true,
        en: 'Iron Wall+',
        cn: '铁壁 · 强化',
        phonetic: '/ˈaɪərn wɔːl/',
        phonics: 'i-ron-w-a-ll',
        type: 'defense',
        cost: 2,
        icon: '🛡️🛡️',
        block: 20,
        vfx: 'shield',
        desc: '叹息之壁！获得 20 点巍峨护甲'
      },
      'war_cry+': {
        id: 'war_cry+',
        baseId: 'war_cry',
        isUpgraded: true,
        en: 'War Cry+',
        cn: '战吼 · 强化',
        phonetic: '/wɔːr kraɪ/',
        phonics: 'w-ar-c-r-y',
        type: 'skill',
        cost: 1,
        icon: '📢',
        applyStrength: 4,
        vfx: 'charge',
        desc: '声震四野！获得 4 点【力量】'
      },
      'first_aid+': {
        id: 'first_aid+',
        baseId: 'first_aid',
        isUpgraded: true,
        en: 'First Aid+',
        cn: '急救包扎 · 强化',
        phonetic: '/fɜːrst eɪd/',
        phonics: 'f-ir-st-a-i-d',
        type: 'skill',
        cost: 1,
        icon: '🩹',
        heal: 10,
        vfx: 'heal',
        desc: '灵药妙手！消耗 1 能量恢复 10 生命'
      },
      'focus+': {
        id: 'focus+',
        baseId: 'focus',
        isUpgraded: true,
        en: 'Focus+',
        cn: '明镜止水 · 强化',
        phonetic: '/ˈfəʊkəs/',
        phonics: 'f-o-c-u-s',
        type: 'skill',
        cost: 0,
        icon: '🧘',
        energy: 2,
        draw: 1,
        vfx: 'charge',
        desc: '太虚玄通！恢复 2 点气力并摸 1 张牌'
      },
      'heal+': {
        id: 'heal+',
        baseId: 'heal',
        isUpgraded: true,
        en: 'Heal+',
        cn: '治愈 · 强化',
        phonetic: '/hiːl/',
        phonics: 'h-ea-l',
        type: 'skill',
        cost: 2,
        icon: '💚',
        heal: 14,
        vfx: 'heal',
        desc: '甘露普降！恢复 14 点生命值'
      },
      'run+': {
        id: 'run+',
        baseId: 'run',
        isUpgraded: true,
        en: 'Run+',
        cn: '疾跑 · 强化',
        phonetic: '/rʌn/',
        phonics: 'r-u-n',
        type: 'attack',
        cost: 1,
        icon: '🏃💨',
        dmg: 10,
        applyVulnerable: 2,
        vfx: 'charge',
        isTextbook: true,
        desc: '【三年级动词】神速奔袭！造成 10 点伤害并施加 2 回合【易伤】'
      },
      'jump+': {
        id: 'jump+',
        baseId: 'jump',
        isUpgraded: true,
        en: 'Jump+',
        cn: '飞跃 · 强化',
        phonetic: '/dʒʌmp/',
        phonics: 'j-u-m-p',
        type: 'defense',
        cost: 1,
        icon: '🦘⬆️',
        block: 10,
        draw: 2,
        vfx: 'shield',
        isTextbook: true,
        desc: '【三年级动词】凌空飞跃！获得 10 点护甲并抽 2 张手牌'
      },
      'fly+': {
        id: 'fly+',
        baseId: 'fly',
        isUpgraded: true,
        en: 'Fly+',
        cn: '鹰击 · 强化',
        phonetic: '/flaɪ/',
        phonics: 'f-l-y',
        type: 'attack',
        cost: 1,
        icon: '🦅✨',
        dmg: 12,
        block: 6,
        pierce: true,
        vfx: 'arrow',
        isTextbook: true,
        desc: '【三年级动词】大鹏展翅！造成 12 穿甲伤并获 6 点护甲'
      },
      'swim+': {
        id: 'swim+',
        baseId: 'swim',
        isUpgraded: true,
        en: 'Swim+',
        cn: '游弋 · 强化',
        phonetic: '/swɪm/',
        phonics: 's-w-i-m',
        type: 'skill',
        cost: 1,
        icon: '🏊‍♂️🌊',
        heal: 9,
        block: 6,
        cleanse: true,
        vfx: 'heal',
        isTextbook: true,
        desc: '【三年级动词】如鱼得水！恢复 9 生命，获 6 护甲并净化所有负面状态'
      },
      'book+': {
        id: 'book+',
        baseId: 'book',
        isUpgraded: true,
        en: 'Book+',
        cn: '兵书 · 强化',
        phonetic: '/bʊk/',
        phonics: 'b-oo-k',
        type: 'skill',
        cost: 1,
        icon: '📕',
        applyMetallicize: 5,
        energy: 1,
        draw: 1,
        vfx: 'charge',
        isTextbook: true,
        desc: '【Unit 2 核心词】精研六韬！获得 5 点【金属化】，回 1 气力并抽 1 牌'
      },
      'look+': {
        id: 'look+',
        baseId: 'look',
        isUpgraded: true,
        en: 'Look+',
        cn: '观察 · 强化',
        phonetic: '/lʊk/',
        phonics: 'l-oo-k',
        type: 'defense',
        cost: 0,
        icon: '👀',
        applyVulnerable: 3,
        applyWeak: 2,
        block: 6,
        vfx: 'shield',
        isTextbook: true,
        desc: '【高频动作词】洞察机先！获 6 护甲并施加 3 易伤与 2 虚弱'
      },
      'friend+': {
        id: 'friend+',
        baseId: 'friend',
        isUpgraded: true,
        en: 'Friend+',
        cn: '知己 · 强化',
        phonetic: '/frend/',
        phonics: 'f-r-ie-n-d',
        type: 'attack',
        cost: 1,
        icon: '🧑‍🤝‍🧑',
        dmg: 16,
        vfx: 'strike',
        isTextbook: true,
        desc: '【Unit 1 核心词】肝胆相照！战友合力突刺造成 16 巨创'
      },
      'water+': {
        id: 'water+',
        baseId: 'water',
        isUpgraded: true,
        en: 'Water+',
        cn: '甘泉 · 强化',
        phonetic: '/ˈwɔːtər/',
        phonics: 'w-a-t-er',
        type: 'skill',
        cost: 1,
        icon: '💧',
        heal: 16,
        vfx: 'heal',
        isTextbook: true,
        desc: '【高频生活词】玉液琼浆！恢复 16 点生命值'
      }
    };
  }

  /**
   * 读取或创建玩家的持久化战术卡组 (杀戮尖塔风平衡初始卡组)
   */
  loadPersistentDeck() {
    try {
      const saved = localStorage.getItem('taikou_card_deck_v40') || localStorage.getItem('taikou_card_deck_v39');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 6) {
          return parsed;
        }
      }
    } catch (e) {}

    // 默认初始新手卡组 (10 张杀戮尖塔流派卡牌：3 斩击 + 1 痛击易伤 + 3 格挡 + 1 耸肩过牌 + 1 突刺 + 1 奔袭)
    return [
      'slash', 'slash', 'slash', 'bash',
      'guard', 'guard', 'guard', 'shrug',
      'strike', 'run'
    ];
  }

  /**
   * 保存持久化卡组
   */
  savePersistentDeck() {
    try {
      localStorage.setItem('taikou_card_deck_v40', JSON.stringify(this.persistentDeck));
    } catch (e) {}
  }

  /**
   * 将新卡永久加入玩家卡组
   */
  addCardToDeck(cardId) {
    const c = this.getCard(cardId);
    if (c) {
      this.persistentDeck.push(cardId);
      this.savePersistentDeck();
      if (window.saveStore) window.saveStore.markDirty('cardDeck');
      if (window.ui) {
        window.ui.showToast(`🎴 战术新卡【${c.en} · ${c.cn}】已永久加入卡组！`, '✨');
      }
    }
  }

  /**
   * 禅院删牌 (Card Purge): 花费金币移除冗余基础牌精简卡组
   */
  removeCardFromDeck(cardId, cost = 50) {
    if (this.persistentDeck.length <= 6) {
      if (window.ui) window.ui.showToast('⚠️ 卡组至少需要保留 6 张军略牌，无法继续精简！', '⚠️');
      return false;
    }
    const idx = this.persistentDeck.indexOf(cardId);
    if (idx === -1) return false;

    if (cost > 0) {
      const gold = window.heroManager ? window.heroManager.getGold() : 0;
      if (gold < cost) {
        if (window.ui) window.ui.showToast(`🪙 金币不足！禅院删牌需要 ${cost} 贯（当前 ${gold} 贯）`, '⚠️');
        return false;
      }
      window.heroManager.spendGold(cost);
    }

    const removed = this.getCard(cardId);
    this.persistentDeck.splice(idx, 1);
    this.savePersistentDeck();
    if (window.saveStore) window.saveStore.saveAll({ showBadge: true });

    if (window.audioEngine?.playFluteFanfare) window.audioEngine.playFluteFanfare();
    if (window.ui) {
      window.ui.updateHomeProfile();
      window.ui.showToast(`🪷 禅院精简！移除了【${removed ? removed.en : cardId}】，卡组抽牌更纯粹！`, '✨');
    }
    return true;
  }

  /**
   * 随军锻造铺：花费金币将卡组内卡牌进阶为 '+' 金卡
   */
  forgeCardWithGold(cardId, cost = 60) {
    const upId = cardId.endsWith('+') ? cardId : cardId + '+';
    if (!this.getCard(upId)) return false;
    const baseId = cardId.replace(/\+$/, '');
    if (!this.persistentDeck.includes(baseId)) return false;

    const gold = window.heroManager ? window.heroManager.getGold() : 0;
    if (gold < cost) {
      if (window.ui) window.ui.showToast(`🪙 金币不足！锻造强化需要 ${cost} 贯（过关休整可免费强化！）`, '⚠️');
      return false;
    }
    window.heroManager.spendGold(cost);
    const ok = this.upgradeCardInDeck(baseId);
    if (ok && window.ui) window.ui.updateHomeProfile();
    return ok;
  }

  /**
   * 强化升级卡组中的一张卡牌 (Slay the Spire Card Upgrade)
   */
  upgradeCardInDeck(cardId) {
    const upId = cardId.endsWith('+') ? cardId : cardId + '+';
    const newCard = this.getCard(upId);
    if (!newCard) return false;
    const baseId = cardId.replace(/\+$/, '');
    const idx = this.persistentDeck.indexOf(baseId);
    if (idx === -1) return false;

    const oldCard = this.getCard(baseId) || { en: baseId, cn: baseId };

    this.persistentDeck[idx] = upId;
    this.savePersistentDeck();
    if (window.autoSaveManager) window.autoSaveManager.saveAll({ showBadge: true });

    if (window.audioEngine) {
      if (window.audioEngine.playWoodHammer) window.audioEngine.playWoodHammer();
      setTimeout(() => {
        window.audioEngine.speak(`${this.getCardSpeakText(oldCard)} upgraded!`);
      }, 300);
    }

    if (window.ui) {
      window.ui.showToast(`🔨 研武功成！【${oldCard.en} · ${oldCard.cn}】强化为【${newCard.en}】！`, '✨');
    }

    return true;
  }

  /**
   * 获取当前已激活装备与战国信物汇总 (Slay the Spire Relics)
   */
  getActiveBattleRelics() {
    const relics = [];
    if (window.heroManager) {
      const wpn = window.heroManager.getEquippedWeapon?.();
      if (wpn && wpn.cost > 0) relics.push({ id: wpn.id, icon: wpn.icon, name: wpn.name, bonusDmg: wpn.bonusDmg || 0 });
      const arm = window.heroManager.getEquippedArmor?.();
      if (arm && arm.cost > 0) relics.push({ id: arm.id, icon: arm.icon, name: arm.name, hearts: arm.hearts || 3 });
      const rel = window.heroManager.getEquippedRelic?.();
      if (rel && rel.id !== 'relic-none') relics.push({ id: rel.id, icon: rel.icon, name: rel.name });
    }
    const estateRelicDefs = [
      { id: 'relic-nene-sachet', icon: '👘', name: '宁宁香囊 (+5上限)' },
      { id: 'relic-toshiie-spear-tassel', icon: '🔱', name: '利家枪穗 (+2力量)' },
      { id: 'relic-shingen-war-fan', icon: '🪭', name: '信玄军配 (+3甲/回)' },
      { id: 'relic-hanbei-tactics', icon: '📜', name: '半兵卫兵法 (首轮+1牌)' },
      { id: 'relic-masamune-crescent', icon: '🌙', name: '政宗弦月 (+4穿甲)' }
    ];
    estateRelicDefs.forEach(r => {
      if (window.estateSystem?.hasRelic(r.id)) relics.push(r);
    });
    return relics;
  }

  /**
   * 解析并获取指定关卡对应的课本新词与言灵卡 ID
   */
  resolveStageTextbookWords(stageNum, customWords = null) {
    if (Array.isArray(customWords) && customWords.length > 0) return customWords.slice(0, 3);
    if (window.wordManager && typeof window.wordManager.getAllTextbookWordsFlat === 'function') {
      const allWords = window.wordManager.getAllTextbookWordsFlat();
      const startIdx = Math.max(0, (stageNum - 1) * 3);
      const sliced = allWords.slice(startIdx, startIdx + 3);
      if (sliced.length > 0) return sliced;
    }
    return [
      { en: 'meet', cn: '遇见', emoji: '🤝' },
      { en: 'friend', cn: '朋友', emoji: '🧑‍🤝‍🧑' },
      { en: 'nice', cn: '高兴的', emoji: '😊' }
    ];
  }

  /**
   * 启动一场战术卡牌决斗 (Tactical Card Duel)
   */
  startBattle(config = {}) {
    document.getElementById('modal-feudal-tribute')?.remove();
    this.isActive = true;
    this.isEnemyActing = false;
    this.stageNum = config.stageNum || 1;
    this.isReplay = !!config.isReplay;
    this.nodeType = config.nodeType || 'boss'; // 'normal' | 'elite' | 'boss'
    this.stageWords = this.resolveStageTextbookWords(this.stageNum, config.stageWords);
    this.turn = 1;
    this.turnCardsPlayed = [];
    this.countersTriggeredThisBattle = 0;
    this.voiceBoostActive = false;
    this.revealEnemyCn = false;

    this.heroStrength = 0;
    this.heroDexterity = 0;
    this.heroVulnerable = 0;
    this.heroWeak = 0;
    this.heroThorns = 0;
    this.heroMetallicize = 0;
    this.heroBlock = 0;
    this.heroMaxEnergy = 3;
    this.heroEnergy = 3;
    this.onVictoryCallback = config.onVictory || null;
    this.onDefeatCallback = config.onDefeat || null;

    // 同步主角生命上限与当前生命 (融合官位晋升、防具与永久战术成长)
    const battleMaxHp = window.heroManager?.getBattleMaxHp ? window.heroManager.getBattleMaxHp() : 30;
    const battleCurHp = window.heroManager?.getBattleCurrentHp ? window.heroManager.getBattleCurrentHp() : battleMaxHp;
    this.heroMaxHp = battleMaxHp;
    this.heroHp = Math.max(15, Math.min(this.heroMaxHp, battleCurHp));

    // 联动南蛮商馆武器、防具与家臣羁绊信物 (Slay the Spire Relics)
    this._weaponAttackBonus = 0;
    this._initialTurnBlock = 0;
    if (window.heroManager) {
      const wpn = window.heroManager.getEquippedWeapon?.();
      if (wpn && wpn.bonusDmg) {
        // 按比例折算为卡牌决斗加伤 (10~110 -> +1~+6 DMG)
        this._weaponAttackBonus = Math.min(6, Math.max(1, Math.round(wpn.bonusDmg / 18)));
      }
      const arm = window.heroManager.getEquippedArmor?.();
      if (arm && arm.hearts >= 6) {
        this._initialTurnBlock = 12;
        this.heroThorns += 2;
      } else if (arm && arm.hearts === 5) {
        this._initialTurnBlock = 8;
      } else if (arm && arm.hearts === 4) {
        this._initialTurnBlock = 4;
      }
    }

    if (window.estateSystem?.hasRelic('relic-nene-sachet')) {
      this.heroMaxHp += 5;
      this.heroHp += 5;
    }
    if (window.estateSystem?.hasRelic('relic-toshiie-spear-tassel')) {
      this.heroStrength += 2;
    }

    // 配置敌将属性 (兼容普通斥候 / 精英伏兵 / 关底 BOSS)
    this.setupEnemy(this.stageNum, config.enemyConfig);
    if (this.nodeType === 'normal') {
      this.enemy.name = `斥候前锋 · 第 ${this.stageNum} 关`;
      this.enemy.title = '先锋斥候';
      this.enemy.maxHp = Math.max(28, Math.round(this.enemy.maxHp * 0.65));
      this.enemy.hp = this.enemy.maxHp;
    } else if (this.nodeType === 'elite') {
      this.enemy.name = `铁甲精锐大将 · 第 ${this.stageNum} 关`;
      this.enemy.title = '精英伏兵';
      this.enemy.maxHp = Math.round(this.enemy.maxHp * 1.15);
      this.enemy.hp = this.enemy.maxHp;
      this.enemy.strength = (this.enemy.strength || 0) + 1;
    }

    // 获取当前随行家臣并注入首轮专属支援卡
    const comp = (window.estateSystem && window.estateSystem.getActiveCompanion)
      ? window.estateSystem.getActiveCompanion()
      : { id: 'hidenaga', name: '木下秀长', role: '错题军师', icon: '📜' };
    this.activeCompanion = comp;

    const companionCardMap = {
      nene: 'eat',
      hidenaga: 'read',
      toshiie: 'brave',
      hanbei: 'plan',
      shingen: 'wind',
      masamune: 'dragon'
    };
    const compCardId = companionCardMap[comp.id] || 'read';

    // 构建战斗抽牌堆 (真随机洗牌)
    this.drawPile = window.shuffleArray ? window.shuffleArray(this.persistentDeck) : [...this.persistentDeck];
    this.hand = [];
    this.discardPile = [];

    // 课本进度强绑定：将本关正在学的 3 个新词转化为临时「主命言灵卡」注入抽牌堆，让孩子在出牌中实操课本词汇！
    this.stageTextbookCardIds = [];
    this.stageWords.forEach((w) => {
      const slug = (w.en || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      if (slug && this.getCard(slug)) {
        this.stageTextbookCardIds.push(slug);
        if (!this.drawPile.includes(slug) && !this.drawPile.includes(slug + '+')) {
          this.drawPile.push(slug);
        }
      }
    });
    this.drawPile = window.shuffleArray ? window.shuffleArray(this.drawPile) : this.drawPile;

    // 首轮必出：随行家臣专属战术支援卡置于堆顶！
    this.drawPile.push(compCardId);

    // 针对桶狭间与墨俣一夜城注入专属临时限定神卡
    if (this.stageNum === 5 || config.isOkehazama) {
      this.drawPile.push('thunderstorm');
    } else if (this.stageNum === 10 || config.isSunomata) {
      this.drawPile.push('palisade');
    }

    // 渲染战场视口
    this.renderBattleArena();

    // 鸣响开战太鼓
    if (window.audioEngine) {
      window.audioEngine.unlockAudio();
      window.audioEngine.playTaikoDrum();
      setTimeout(() => window.audioEngine?.playTaikoDrum(), 160);
    }

    // 启动第 1 回合 (含半兵卫兵法首轮多抽1张)
    this.startTurn();
    if (window.estateSystem?.hasRelic('relic-hanbei-tactics')) {
      this.drawCards(1);
      this.renderBattleArena();
    }
    if (window.autoSaveManager) window.autoSaveManager.saveAll();
  }

  /**
   * 序列化当前战斗状态快照 (用于自动存档与断点续战，完整保留全量字段)
   */
  serializeBattleState() {
    if (!this.isActive || !this.enemy) return null;
    return {
      isActive: this.isActive,
      stageNum: this.stageNum,
      isReplay: this.isReplay,
      nodeType: this.nodeType || 'boss',
      stageWords: [...(this.stageWords || [])],
      turn: this.turn,
      heroHp: this.heroHp,
      heroMaxHp: this.heroMaxHp,
      heroEnergy: this.heroEnergy,
      heroMaxEnergy: this.heroMaxEnergy || 3,
      heroBlock: this.heroBlock,
      heroStrength: this.heroStrength || 0,
      heroDexterity: this.heroDexterity || 0,
      heroVulnerable: this.heroVulnerable || 0,
      heroWeak: this.heroWeak || 0,
      heroThorns: this.heroThorns || 0,
      heroMetallicize: this.heroMetallicize || 0,
      _weaponAttackBonus: this._weaponAttackBonus || 0,
      activeCompanion: this.activeCompanion || null,
      turnCardsPlayed: [...(this.turnCardsPlayed || [])],
      countersTriggeredThisBattle: this.countersTriggeredThisBattle || 0,
      enemy: {
        id: this.enemy.id,
        name: this.enemy.name,
        title: this.enemy.title,
        avatar: this.enemy.avatar,
        hp: this.enemy.hp,
        maxHp: this.enemy.maxHp,
        block: this.enemy.block || 0,
        intent: this.enemy.intent,
        nextMove: this.enemy.nextMove,
        strength: this.enemy.strength || 0,
        vulnerable: this.enemy.vulnerable || 0,
        weak: this.enemy.weak || 0,
        poison: this.enemy.poison || 0,
        skills: this.enemy.skills || []
      },
      hand: [...this.hand],
      drawPile: [...this.drawPile],
      discardPile: [...this.discardPile],
      persistentDeck: [...this.persistentDeck],
      timestamp: Date.now()
    };
  }

  /**
   * 从自动存档中恢复战场 (断点续战)
   */
  resumeBattle(state) {
    if (!state || !state.enemy) return false;
    this.isActive = true;
    this.isEnemyActing = false;
    this.voiceBoostActive = false;
    this.stageNum = state.stageNum || 1;
    this.isReplay = !!state.isReplay;
    this.nodeType = state.nodeType || 'boss';
    this.stageWords = state.stageWords || this.resolveStageTextbookWords(this.stageNum);
    this.turn = state.turn || 1;
    this.heroHp = state.heroHp;
    this.heroMaxHp = state.heroMaxHp;
    this.heroEnergy = state.heroEnergy;
    this.heroMaxEnergy = state.heroMaxEnergy || 3;
    this.heroBlock = state.heroBlock || 0;
    this.heroStrength = state.heroStrength || 0;
    this.heroDexterity = state.heroDexterity || 0;
    this.heroVulnerable = state.heroVulnerable || 0;
    this.heroWeak = state.heroWeak || 0;
    this.heroThorns = state.heroThorns || 0;
    this.heroMetallicize = state.heroMetallicize || 0;
    this._weaponAttackBonus = state._weaponAttackBonus || 0;
    this.activeCompanion = state.activeCompanion || { id: 'hidenaga', name: '木下秀长', role: '错题军师', icon: '📜' };
    this.turnCardsPlayed = [...(state.turnCardsPlayed || [])];
    this.countersTriggeredThisBattle = state.countersTriggeredThisBattle || 0;
    this.enemy = { ...state.enemy };
    this.hand = [...state.hand];
    this.drawPile = [...(state.drawPile || [])];
    this.discardPile = [...(state.discardPile || [])];
    if (state.persistentDeck) this.persistentDeck = [...state.persistentDeck];

    // 渲染战场视口与手牌
    this.renderBattleArena();
    this.checkEndTurnGuidance();

    if (window.ui) {
      window.ui.showToast(`⚔️ 战局已无缝恢复！第 ${this.stageNum} 关 · 回合 ${this.turn}`, '🎴');
    }
    return true;
  }

  /**
   * 配置敌将档案与数值
   * 调优敌方血量与抗击打能力，确保双方有来有回互相出招 (Slay the Spire Balance)
   */
  setupEnemy(stageNum, customEnemy = null) {
    let name = `尾张守将 · 第 ${stageNum} 关`;
    let title = '守城大将';
    let hp = 48 + stageNum * 5;
    let baseAtk = 8 + Math.floor(stageNum * 0.8);
    let avatar = 'assets/characters/goblin.png';

    if (stageNum === 5) {
      name = '今川义元';
      title = '东海道第一弓取';
      hp = 75;
      baseAtk = 11;
      avatar = 'assets/portraits/nobunaga.jpg';
    } else if (stageNum === 10) {
      name = '斋藤防线大将 · 稻叶山先锋';
      title = '美浓总大将';
      hp = 90;
      baseAtk = 13;
      avatar = 'assets/portraits/shibata.jpg';
    } else if (stageNum === 25) {
      name = '武田信玄';
      title = '甲斐之虎 · 风林火山';
      hp = 125;
      baseAtk = 15;
      avatar = 'assets/portraits/shingen.jpg';
    } else if (stageNum === 35) {
      name = '伊达政宗';
      title = '独眼龙 · 奥州霸主';
      hp = 150;
      baseAtk = 17;
      avatar = 'assets/portraits/masamune.jpg';
    } else if (customEnemy) {
      name = customEnemy.name || name;
      title = customEnemy.title || title;
      hp = customEnemy.hp || hp;
      baseAtk = customEnemy.baseAtk || baseAtk;
      avatar = customEnemy.avatar || avatar;
    }

    this.enemy = {
      name,
      title,
      avatar,
      hp,
      maxHp: hp,
      block: 0,
      baseAtk,
      strength: 0,
      vulnerable: 0,
      weak: 0,
      poison: 0,
      turnCount: 0,
      currentSkill: null,
      intent: null
    };
    this.rollEnemyIntent();
  }

  /**
   * 将技能卡数据转换为杀戮尖塔风格的意图对象 (Intent Object)
   */
  skillToIntent(skill) {
    if (!skill) skill = ENEMY_SKILL_DATABASE.strike;
    const enemyAtk = (this.enemy && this.enemy.strength) || 0;
    let text = '';
    let val = 0;

    if (skill.type === 'attack') {
      let dmg = skill.baseVal + enemyAtk;
      if (this.enemy && this.enemy.weak > 0) {
        dmg = Math.floor(dmg * 0.75);
      }
      if (this.heroVulnerable > 0) {
        dmg = Math.floor(dmg * 1.5);
      }
      val = dmg;
      let tags = [];
      if (this.enemy && this.enemy.weak > 0) tags.push('🥀虚弱');
      if (this.heroVulnerable > 0) tags.push('💢易伤');
      const tagStr = tags.length ? ` [${tags.join(' ')}]` : '';
      text = skill.hits > 1 ? `${skill.nameCn} (${dmg}x${skill.hits} 连斩${tagStr})` : `${skill.nameCn} (${dmg} 伤${skill.pierce ? ' 穿甲' : ''}${tagStr})`;
    } else if (skill.type === 'defend') {
      val = skill.baseVal;
      text = `${skill.nameCn} (+${skill.baseVal} 护甲)`;
    } else if (skill.type === 'buff') {
      val = skill.strength || 2;
      text = `${skill.nameCn} (+${val} 力量)`;
    }

    return {
      skillId: skill.id,
      type: skill.type,
      value: val,
      hits: skill.hits || 1,
      icon: skill.icon,
      text: text,
      nameEn: skill.nameEn,
      nameCn: skill.nameCn,
      phonetic: skill.phonetic,
      speechEn: skill.speechEn,
      speechCn: skill.speechCn,
      keyword: skill.keyword,
      counterWords: skill.counterWords,
      counterHint: skill.counterHint
    };
  }

  /**
   * 轮换生成敌方的下回合意图与准备释放的技能卡牌 (Intent AI & Skill Deck)
   * 深度融合人教版英语听音辨意与语义克制 (Task-Based Learning)
   */
  rollEnemyIntent() {
    this.enemy.turnCount++;
    const t = this.enemy.turnCount;
    let selectedSkill = null;

    // 特殊阶段 BOSS 专属技能卡牌轮转
    if (this.stageNum === 5) {
      // 桶狭间 今川义元
      if (t % 3 === 1) {
        selectedSkill = ENEMY_SKILL_DATABASE.imagawa_bow;
      } else if (t % 3 === 2) {
        selectedSkill = ENEMY_SKILL_DATABASE.shield;
      } else {
        selectedSkill = ENEMY_SKILL_DATABASE.imagawa_thunder;
      }
    } else if (this.stageNum === 10) {
      // 墨俣一夜城 斋藤大将
      if (t % 3 === 1) {
        selectedSkill = ENEMY_SKILL_DATABASE.heavy_strike;
      } else if (t % 3 === 2) {
        selectedSkill = ENEMY_SKILL_DATABASE.wall;
      } else {
        selectedSkill = ENEMY_SKILL_DATABASE.fire;
      }
    } else if (this.stageNum === 25) {
      // 甲斐之虎 武田信玄 (风林火山)
      if (t % 3 === 1) {
        selectedSkill = ENEMY_SKILL_DATABASE.shingen_wind;
      } else if (t % 3 === 2) {
        selectedSkill = ENEMY_SKILL_DATABASE.shingen_mountain;
      } else {
        selectedSkill = ENEMY_SKILL_DATABASE.shingen_fire;
      }
    } else if (this.stageNum === 35) {
      // 奥州霸者 伊达政宗 (独眼龙)
      if (t % 3 === 1) {
        selectedSkill = ENEMY_SKILL_DATABASE.masamune_dragon;
      } else if (t % 3 === 2) {
        selectedSkill = ENEMY_SKILL_DATABASE.masamune_crescent;
      } else {
        selectedSkill = ENEMY_SKILL_DATABASE.masamune_cannon;
      }
    } else {
      // 常规城池敌将技能库循环：刀斩 ➔ 铁盾 ➔ 破阵威吓 ➔ 箭雨 ➔ 双刀连击 ➔ 战吼 ➔ 破阵重劈
      const regularSkills = [
        ENEMY_SKILL_DATABASE.strike,
        ENEMY_SKILL_DATABASE.shield,
        ENEMY_SKILL_DATABASE.intimidate || ENEMY_SKILL_DATABASE.strike,
        ENEMY_SKILL_DATABASE.arrows,
        ENEMY_SKILL_DATABASE.double_slash,
        ENEMY_SKILL_DATABASE.war_cry,
        ENEMY_SKILL_DATABASE.heavy_strike
      ];
      selectedSkill = regularSkills[(t - 1) % regularSkills.length];
    }

    this.enemy.currentSkill = selectedSkill;
    this.enemy.intent = this.skillToIntent(selectedSkill);
  }

  /**
   * 大声朗读当前敌将的英语战术意图 (儿童有声英语输入)
   */
  speakEnemyIntent() {
    if (!this.enemy || !this.enemy.intent || !this.enemy.intent.speechEn) return;
    if (window.audioEngine) {
      window.audioEngine.speak(this.enemy.intent.speechEn);
    }
  }

  /**
   * 回合开始 (杀戮尖塔风格：横幅演出 + 气力注满 + 手牌重置 + 金属化护甲 + 中毒结算 + 意图播报)
   */
  startTurn() {
    this.isEnemyActing = false;
    this.heroEnergy = this.heroMaxEnergy;
    this.heroBlock = 0; // 回合初护甲重置
    this.turnCardsPlayed = []; // 重置本回合打出卡牌记录

    // 防具自带首回合开局护甲
    if (this.turn === 1 && this._initialTurnBlock > 0) {
      this.heroBlock += this._initialTurnBlock;
      this.showFloatingNumber(this.getHeroElem(), `+${this._initialTurnBlock} 🛡️具足`, 'fct-defense');
    }

    // 金属化 (Metallicize: 回合初自动获得护甲)
    if (this.heroMetallicize > 0) {
      this.heroBlock += this.heroMetallicize;
      this.showFloatingNumber(this.getHeroElem(), `+${this.heroMetallicize} 🛡️金属化`, 'fct-defense');
    }

    // 羁绊信物：武田信玄军配 (每回合初获得 3 点风林火山坚固护甲)
    if (window.estateSystem?.hasRelic('relic-shingen-war-fan')) {
      this.heroBlock += 3;
    }

    // 敌方中毒状态结算 (Poison Tick at Start of Turn)
    if (this.enemy && this.enemy.poison > 0) {
      const pDmg = this.enemy.poison;
      this.enemy.hp = Math.max(0, this.enemy.hp - pDmg);
      this.showFloatingNumber(this.getEnemyElem(), `-${pDmg} 🧪剧毒`, 'fct-poison');
      this.enemy.poison = Math.max(0, this.enemy.poison - 1);
      if (this.enemy.hp <= 0) {
        this.enemy.hp = 0;
        this.renderBattleArena();
        setTimeout(() => this.handleVictory(), 450);
        return;
      }
    }

    // 我方负面状态回合衰减 (易伤、虚弱递减)
    if (this.heroVulnerable > 0) this.heroVulnerable--;
    if (this.heroWeak > 0) this.heroWeak--;

    // 抽卡 (半兵卫军扇信物首回合多摸 1 张牌)
    let drawCount = 4;
    if (this.turn === 1 && window.estateSystem?.hasRelic('relic-hanbei-fan')) {
      drawCount += 1;
    }
    this.drawCards(drawCount);

    // 决定敌方本回合将要释放的技能与意图 (第 1 回合已在 setupEnemy 初始化)
    if (this.turn > 1) {
      this.rollEnemyIntent();
    }

    // 弹出【我方行动回合 YOUR TURN】全屏交锋横幅
    this.showTurnBanner('hero');

    // 播放气力蓄满提示音
    if (window.audioEngine?.playEnergyCharge) {
      window.audioEngine.playEnergyCharge();
    }

    this.renderBattleArena();
    if (window.autoSaveManager) window.autoSaveManager.triggerAutoSave();
    setTimeout(() => {
      this.speakEnemyIntent();
    }, 550);
  }

  /**
   * 从抽牌堆摸牌
   */
  drawCards(num = 1) {
    for (let i = 0; i < num; i++) {
      if (this.drawPile.length === 0) {
        if (this.discardPile.length === 0) break;
        // 弃牌堆洗入抽牌堆 (真随机洗牌)
        this.drawPile = window.shuffleArray ? window.shuffleArray(this.discardPile) : [...this.discardPile];
        this.discardPile = [];
      }
      if (this.drawPile.length > 0) {
        this.hand.push(this.drawPile.pop());
      }
    }
  }

  /**
   * 触发英语语义克制破敌反馈 (Tactical Semantic Counter Feedback)
   */
  triggerCounterFeedback(msg) {
    if (window.audioEngine) {
      if (window.audioEngine.playKatanaSlash) window.audioEngine.playKatanaSlash();
      setTimeout(() => {
        window.audioEngine.speak("Great counter!");
      }, 300);
    }

    // 弹出战场中央识策破敌横幅
    const arena = document.getElementById('siege-arena') || document.getElementById('scene-siege-battle');
    if (arena) {
      const banner = document.createElement('div');
      banner.className = 'tactical-counter-banner animate-pop-in';
      banner.innerHTML = `
        <div class="counter-badge-icon">⚡ 言灵克制</div>
        <div class="counter-badge-title">妙策破敌！</div>
        <div class="counter-badge-desc">${msg}</div>
      `;
      arena.appendChild(banner);
      setTimeout(() => banner.remove(), 1600);
    }

    if (window.ui) {
      window.ui.showToast(msg, '⚡');
    }
  }

  /**
   * 触发连词成句双词连携反馈 (Phrase Collocation Feedback)
   */
  triggerComboFeedback(combo) {
    // 朗读合成完整短语
    if (window.audioEngine) {
      window.audioEngine.speak(combo.phraseEn);
    }

    // 执行短语组合技能效果
    combo.effect(this);

    // 弹出连词成句金色学习弹条
    const arena = document.getElementById('siege-arena') || document.getElementById('scene-siege-battle');
    if (arena) {
      const banner = document.createElement('div');
      banner.className = 'phrase-combo-banner animate-pop-in';
      banner.innerHTML = `
        <div class="phrase-combo-tag">🎴 连词成句</div>
        <div class="phrase-combo-en">"${combo.phraseEn}"</div>
        <div class="phrase-combo-cn">${combo.phraseCn} · ${combo.desc}</div>
      `;
      arena.appendChild(banner);
      setTimeout(() => banner.remove(), 1800);
    }

    if (window.ui) {
      window.ui.showToast(`🌟【${combo.phraseEn}】${combo.desc}`, '🎴');
    }
  }

  /**
   * 切换或播报敌方意图气泡 (英文优先：先朗读纯正英文，点击后才揭示中文提示)
   */
  toggleEnemyIntentBubble() {
    this.speakEnemyIntent();
    this.revealEnemyCn = !this.revealEnemyCn;
    const cnEl = document.getElementById('enemy-bubble-cn-text');
    if (cnEl) {
      cnEl.classList.toggle('is-revealed', this.revealEnemyCn);
    }
  }

  /**
   * 战中可选【言灵咏唱】暴击增强 (完全自愿，成功跟读下一张牌威力暴涨 1.35x / +4甲)
   */
  triggerVoiceBoost() {
    if (!this.isActive || this.isEnemyActing) return;
    if (!window.audioEngine || !window.audioEngine.isSpeechRecognitionSupported()) {
      // 无麦克风环境下提供优雅的口语跟读赋能 (点击听取本关核心词即可获得 1 次轻度励志加护)
      const hintWord = this.stageWords?.[0]?.en || 'strike';
      window.audioEngine?.speak(hintWord);
      this.voiceBoostActive = true;
      this.renderBattleArena();
      if (window.ui) window.ui.showToast(`🔊 跟读【${hintWord}】完成言灵蓄力！下一张牌威力提升！`, '🎙️');
      return;
    }

    // 选取手牌中首张可用牌作为跟读目标
    const targetCardId = this.hand.find(cid => this.getCard(cid)) || 'strike';
    const targetCard = this.getCard(targetCardId);
    const speakTarget = this.getCardSpeakText(targetCard) || 'strike';

    if (window.ui) window.ui.showToast(`🎙️ 请大声念出【${speakTarget}】触发言灵暴击！`, '✨');
    window.audioEngine.recognizeSpeech(
      speakTarget,
      () => {},
      (res) => {
        if (res?.evalResult?.matched) {
          this.voiceBoostActive = true;
          this.renderBattleArena();
          if (window.audioEngine?.playEnergyCharge) window.audioEngine.playEnergyCharge();
          if (window.ui) window.ui.showToast(`🔥 言灵暴击激活！下一张牌威力 +35%！`, '🎙️');
        } else {
          if (window.ui) window.ui.showToast(`💬 识别为 "${res?.spoken || ''}"，可直接出牌或再试一次！`, 'ℹ️');
        }
      },
      () => {
        if (window.ui) window.ui.showToast('💡 未获取到麦克风权限，可直接出牌战斗！', 'ℹ️');
      }
    );
  }

  /**
   * 战中使用商馆补给消耗品 (饭团/卷轴/破阵雷)
   */
  useBattleItem(itemId) {
    if (!this.isActive || this.isEnemyActing) return;
    if (!window.heroManager || !window.heroManager.useItem(itemId)) {
      if (window.ui) window.ui.showToast('该道具库存已用尽，可前往南蛮商馆补给！', '⚠️');
      return;
    }

    if (itemId === 'item-riceball') {
      const prev = this.heroHp;
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 12);
      this.showFloatingNumber(this.getHeroElem(), `+${this.heroHp - prev} 🍙回血`, 'fct-heal');
      if (window.audioEngine?.playHealChime) window.audioEngine.playHealChime();
    } else if (itemId === 'item-scroll') {
      this.drawCards(2);
      this.showFloatingNumber(this.getHeroElem(), '+2 🎴卷轴摸牌', 'fct-buff');
      if (window.audioEngine?.playFluteFanfare) window.audioEngine.playFluteFanfare();
    } else if (itemId === 'item-bomb') {
      this.enemy.hp = Math.max(0, this.enemy.hp - 12);
      this.showFloatingNumber(this.getEnemyElem(), '-12 💣破阵雷', 'fct-pierce');
      if (window.audioEngine?.playThunder) window.audioEngine.playThunder();
      if (this.enemy.hp <= 0) {
        this.enemy.hp = 0;
        this.renderBattleArena();
        setTimeout(() => this.handleVictory(), 450);
        return;
      }
    }
    this.renderBattleArena();
    if (window.autoSaveManager) window.autoSaveManager.triggerAutoSave();
  }

  /**
   * 自然拼读拆解朗读 (Phonics Synthetic Spelling)
   */
  playPhonicsSpelling(cardId) {
    const card = this.getCard(cardId);
    if (!card || !card.phonics) return;
    const wordText = this.getCardSpeakText(card);

    const parts = card.phonics.split('-');
    if (window.ui) {
      window.ui.showToast(`🔤 自然拼读：${parts.join(' - ')} ➔ ${wordText}!`, '🔈');
    }

    if (window.audioEngine) {
      let delay = 0;
      parts.forEach((p) => {
        setTimeout(() => {
          window.audioEngine.speak(p);
        }, delay);
        delay += 550;
      });
      setTimeout(() => {
        window.audioEngine.speak(wordText);
      }, delay + 250);
    }
  }

  /**
   * 玩家点击打出一张手牌
   * 融入英语听力理解与语义克制：打出克制卡触发妙策破敌！
   * 融入英语词汇连词成句：打出连携卡触发 Phrase Combo！
   */
  playCard(index) {
    if (!this.isActive || this.isEnemyActing) return;
    if (index < 0 || index >= this.hand.length) return;

    const cardId = this.hand[index];
    const card = this.getCard(cardId);
    if (!card) return;

    // 检查气力是否充足 (支持 Whirlwind X-Cost)
    let spentEnergy = card.cost;
    if (card.isXCost) {
      if (this.heroEnergy <= 0) {
        if (window.audioEngine?.playMistake) window.audioEngine.playMistake();
        this.flashEnergyWarning();
        if (window.ui) window.ui.showToast('⚡ 需要至少 1 点气力释放旋风斩！', '⚠️');
        return;
      }
      spentEnergy = this.heroEnergy;
      this.heroEnergy = 0;
    } else {
      if (this.heroEnergy < card.cost) {
        if (window.audioEngine?.playMistake) window.audioEngine.playMistake();
        this.flashEnergyWarning();
        if (window.ui) window.ui.showToast(`⚡ 气力不足！需要 ${card.cost} 点气力`, '⚠️');
        return;
      }
      this.heroEnergy -= card.cost;
    }

    // 从手牌移至弃牌堆并记录本回合出牌
    this.hand.splice(index, 1);
    this.discardPile.push(cardId);
    this.turnCardsPlayed.push(cardId);

    const speakWord = this.getCardSpeakText(card);
    const baseId = this.getCardBaseId(card);

    // 核心习得：真人发音大声朗读纯净英文单词 (剥离 + 号！)
    if (window.audioEngine && speakWord) {
      window.audioEngine.speak(speakWord);
    }

    // 同步记录课本词汇艾宾浩斯练习掌握
    if (card.isTextbook && window.progressManager?.recordWordResult && speakWord) {
      window.progressManager.recordWordResult(speakWord, true, false);
    }

    // 1. 检查是否达成【语义克制破敌】(Tactical Semantic Counter - 兼容所有 '+' 升级卡！)
    let isCounter = false;
    let counterMsg = '';
    if (this.enemy.intent && Array.isArray(this.enemy.intent.counterWords)) {
      if (this.enemy.intent.counterWords.includes(baseId) || this.enemy.intent.counterWords.includes(card.id)) {
        isCounter = true;
        this.countersTriggeredThisBattle = (this.countersTriggeredThisBattle || 0) + 1;

        if (this.enemy.intent.keyword === 'arrows') {
          this.heroBlock += 4;
          counterMsg = '🎯 识破箭雨 (Arrows)！腾跃规避，额外获得 +4 护甲！';
        } else if (this.enemy.intent.keyword === 'shield' || this.enemy.intent.keyword === 'wall') {
          if (this.enemy.block > 0) {
            this.enemy.block = 0;
            counterMsg = '💥 识破坚盾 (Shield)！瞬间破除敌方全部护甲！';
          } else {
            counterMsg = '🏹 破甲突刺！直接造成弱点暴击！';
          }
        } else if (this.enemy.intent.keyword === 'fire') {
          const prev = this.heroHp;
          this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 6);
          counterMsg = `💧 清泉熄灭烈火 (Fire)！恢复 ${this.heroHp - prev} 点生命！`;
        } else if (this.enemy.intent.keyword === 'horse') {
          this.heroEnergy = Math.min(this.heroMaxEnergy + 2, this.heroEnergy + 1);
          counterMsg = '🐎 飞跃神驹 (Horse)！顺势恢复 1 点气力！';
        } else if (this.enemy.intent.keyword === 'strike') {
          if (card.type === 'defense') {
            this.heroBlock += 4;
            this.enemy.hp = Math.max(0, this.enemy.hp - 4);
            this.showFloatingNumber(this.getEnemyElem(), '-4 ⚡防反', 'fct-damage');
            counterMsg = '⚔️ 完美招架 (Strike)！稳如磐石，反击 4 伤害！';
          } else {
            counterMsg = '⚔️ 针锋相对！正面刀剑交锋！';
          }
        } else if (this.enemy.intent.keyword === 'dragon') {
          if (card.type === 'defense') {
            this.heroBlock += 6;
            this.drawCards(1);
            counterMsg = '🐉 抵挡黑龙狂澜 (Dragon)！获 6 护甲并多摸 1 张牌！';
          } else {
            counterMsg = '🐉 迎战独眼黑龙！绝不退缩！';
          }
        } else {
          if (card.type === 'defense') {
            this.heroBlock += 3;
            counterMsg = '✨ 完美看破敌意！获得 +3 军心护甲！';
          } else {
            counterMsg = '✨ 完美看破敌将破绽！';
          }
        }
      }
    }

    // 2. 检查是否达成【连词成句 · 双词连携】(Collocation Combo - 按 baseId 匹配，支持升级卡！)
    let comboTriggered = null;
    if (this.turnCardsPlayed.length >= 2) {
      const prevBaseId = this.getCardBaseId(this.turnCardsPlayed[this.turnCardsPlayed.length - 2]);
      const curBaseId = baseId;
      comboTriggered = ENGLISH_PHRASE_COMBOS.find(c => {
        return (c.pair[0] === prevBaseId && c.pair[1] === curBaseId) || (c.pair[0] === curBaseId && c.pair[1] === prevBaseId);
      });
    }

    // 结算卡牌基础效果 (支持言灵暴击与武器加伤)
    const boostMult = this.voiceBoostActive ? 1.35 : 1.0;
    const boostBlock = this.voiceBoostActive ? 4 : 0;
    if (this.voiceBoostActive) {
      this.voiceBoostActive = false;
      this.showFloatingNumber(this.getHeroElem(), '🎙️ 言灵增幅!', 'fct-crit');
    }
    this.applyCardEffects(card, spentEnergy, { boostMult, boostBlock });

    // 触发语义克制反馈
    if (isCounter) {
      this.triggerCounterFeedback(counterMsg);
    }

    // 触发连词成句反馈
    if (comboTriggered) {
      setTimeout(() => {
        this.triggerComboFeedback(comboTriggered);
      }, isCounter ? 650 : 150);
    }

    // 检查敌方是否被斩杀
    if (this.enemy.hp <= 0) {
      this.enemy.hp = 0;
      this.renderBattleArena();
      setTimeout(() => this.handleVictory(), 450);
      return;
    }

    // 重新渲染手牌与状态
    this.renderBattleArena();
    if (window.autoSaveManager) window.autoSaveManager.triggerAutoSave();
  }

  /**
   * 结算卡牌战斗效果 (深度融入力量、敏捷、易伤、虚弱、金属化、剧毒与武器遗物)
   */
  applyCardEffects(card, spentEnergy = 1, boost = { boostMult: 1.0, boostBlock: 0 }) {
    const mult = boost?.boostMult || 1.0;
    const extraBlock = boost?.boostBlock || 0;

    // 1. 伤害效果 (Attack)
    if (card.dmg) {
      const hits = card.isXCost ? spentEnergy : (card.hits || 1);
      for (let h = 0; h < hits; h++) {
        let baseDmg = card.dmg + (this._weaponAttackBonus || 0) + (this.heroStrength * (card.strengthMultiplier || 1));
        if (card.vulnerableBonus && this.enemy.vulnerable > 0) {
          baseDmg += card.vulnerableBonus;
        }
        if (mult > 1.0) {
          baseDmg = Math.round(baseDmg * mult);
        }
        // 虚弱削弱我方攻击输出 -25%
        if (this.heroWeak > 0) {
          baseDmg = Math.floor(baseDmg * 0.75);
        }
        // 易伤增加敌方受到伤害 +50%
        if (this.enemy.vulnerable > 0) {
          baseDmg = Math.floor(baseDmg * 1.5);
        }
        // 羁绊信物：伊达政宗金弦月兜盔 (穿甲与爆发伤害额外 +4)
        if (card.pierce && window.estateSystem?.hasRelic('relic-masamune-crescent')) {
          baseDmg += 4;
        }

        let actualDmg = Math.max(1, baseDmg);
        if (card.pierce) {
          this.enemy.hp = Math.max(0, this.enemy.hp - actualDmg);
          this.showFloatingNumber(this.getEnemyElem(), `-${actualDmg} 🏹穿甲`, 'fct-pierce');
        } else {
          if (this.enemy.block > 0) {
            if (this.enemy.block >= actualDmg) {
              this.enemy.block -= actualDmg;
              this.showFloatingNumber(this.getEnemyElem(), `-${actualDmg} 🛡️`, 'fct-block');
              actualDmg = 0;
            } else {
              actualDmg -= this.enemy.block;
              this.showFloatingNumber(this.getEnemyElem(), `破甲 -${this.enemy.block}`, 'fct-block');
              this.enemy.block = 0;
            }
          }
          if (actualDmg > 0) {
            this.enemy.hp = Math.max(0, this.enemy.hp - actualDmg);
            const isCrit = (this.enemy.vulnerable > 0) || card.vulnerableBonus || (mult > 1.0);
            this.showFloatingNumber(this.getEnemyElem(), `-${actualDmg} ⚔️${isCrit ? '暴击' : ''}`, isCrit ? 'fct-crit' : 'fct-damage');
          }
        }
      }

      if (card.vfx === 'arrow') {
        if (window.audioEngine?.playBowShoot) window.audioEngine.playBowShoot();
        this.triggerVfx('vfx-arrow');
      } else if (card.vfx === 'thunder') {
        if (window.audioEngine?.playThunder) window.audioEngine.playThunder();
        this.triggerVfx('vfx-thunder');
      } else {
        if (window.audioEngine?.playKatanaSlash) window.audioEngine.playKatanaSlash();
        this.triggerVfx('vfx-slash');
      }
      this.shakeElement(this.getEnemyElem());
    }

    // 2. 护甲效果 (Defense)
    if (card.block || extraBlock > 0) {
      const gainBlock = (card.block || 0) + (this.heroDexterity || 0) + extraBlock;
      this.heroBlock += gainBlock;
      this.showFloatingNumber(this.getHeroElem(), `+${gainBlock} 🛡️`, 'fct-defense');
      if (card.vfx === 'wood') {
        if (window.audioEngine?.playWoodHammer) window.audioEngine.playWoodHammer();
        this.triggerVfx('vfx-wood');
      } else {
        if (window.audioEngine?.playShieldBlock) window.audioEngine.playShieldBlock();
        this.triggerVfx('vfx-shield');
      }
    }
    if (card.doubleBlock) {
      const bonus = this.heroBlock;
      this.heroBlock *= 2;
      this.showFloatingNumber(this.getHeroElem(), `护甲翻倍 +${bonus} 🛡️`, 'fct-defense');
      if (window.audioEngine?.playShieldBlock) window.audioEngine.playShieldBlock();
      this.triggerVfx('vfx-shield');
    }

    // 3. 施加敌方负面状态 (Debuffs)
    if (card.applyVulnerable) {
      this.enemy.vulnerable = (this.enemy.vulnerable || 0) + card.applyVulnerable;
      this.showFloatingNumber(this.getEnemyElem(), `+${card.applyVulnerable} 易伤 💢`, 'fct-debuff');
    }
    if (card.applyWeak) {
      this.enemy.weak = (this.enemy.weak || 0) + card.applyWeak;
      this.showFloatingNumber(this.getEnemyElem(), `+${card.applyWeak} 虚弱 🥀`, 'fct-debuff');
    }
    if (card.applyPoison) {
      this.enemy.poison = (this.enemy.poison || 0) + card.applyPoison;
      this.showFloatingNumber(this.getEnemyElem(), `+${card.applyPoison} 剧毒 🧪`, 'fct-poison');
    }
    if (card.disarm) {
      this.enemy.strength = Math.max(0, (this.enemy.strength || 0) - card.disarm);
      this.showFloatingNumber(this.getEnemyElem(), `-${card.disarm} 敌将力量`, 'fct-debuff');
    }

    // 4. 获得自身增益状态 (Buffs)
    if (card.applyStrength) {
      this.heroStrength += card.applyStrength;
      this.showFloatingNumber(this.getHeroElem(), `+${card.applyStrength} 力量 💪`, 'fct-buff');
    }
    if (card.applyDexterity) {
      this.heroDexterity += card.applyDexterity;
      this.showFloatingNumber(this.getHeroElem(), `+${card.applyDexterity} 敏捷 🏃`, 'fct-buff');
    }
    if (card.applyThorns) {
      this.heroThorns += card.applyThorns;
      this.showFloatingNumber(this.getHeroElem(), `+${card.applyThorns} 荆棘 🌵`, 'fct-buff');
    }
    if (card.applyMetallicize) {
      this.heroMetallicize += card.applyMetallicize;
      this.showFloatingNumber(this.getHeroElem(), `+${card.applyMetallicize} 金属化 🛡️`, 'fct-buff');
    }
    if (card.cleanse) {
      this.heroVulnerable = 0;
      this.heroWeak = 0;
      this.showFloatingNumber(this.getHeroElem(), '净化全部负面状态 ✨', 'fct-heal');
    }

    // 5. 治愈效果 (Heal)
    if (card.heal) {
      const prev = this.heroHp;
      this.heroHp = Math.min(this.heroMaxHp, this.heroHp + card.heal);
      const healed = this.heroHp - prev;
      this.showFloatingNumber(this.getHeroElem(), `+${healed} 💚`, 'fct-heal');
      if (window.audioEngine?.playHealChime) window.audioEngine.playHealChime();
      this.triggerVfx('vfx-heal');
    }

    // 6. 摸牌效果 (Draw)
    if (card.draw) {
      this.drawCards(card.draw);
    }

    // 7. 气力恢复 (Energy)
    if (card.energy) {
      this.heroEnergy = Math.min(this.heroMaxEnergy + 2, this.heroEnergy + card.energy);
      if (window.audioEngine?.playEnergyCharge) window.audioEngine.playEnergyCharge();
    }
  }

  /**
   * 玩家点击【结束回合】按钮
   * 杀戮尖塔风格：弹出敌方行动大横幅，锁定出牌，转交敌方回合
   */
  endTurn() {
    if (!this.isActive || this.isEnemyActing) return;

    this.isEnemyActing = true;

    // 弃置当前剩余所有手牌
    while (this.hand.length > 0) {
      this.discardPile.push(this.hand.pop());
    }
    this.renderBattleArena();

    // 1. 弹出【敌方行动回合 ENEMY TURN】全屏交锋横幅
    this.showTurnBanner('enemy');

    if (window.audioEngine?.playTaikoDrum) {
      window.audioEngine.playTaikoDrum();
    }

    // 敌方行动指令台状态指示
    const deckDeckEl = document.getElementById('siege-command-deck');
    if (deckDeckEl) {
      deckDeckEl.innerHTML = `
        <div class="card-turn-status-bar is-enemy-turn">
          <span class="status-pulse-dot">⚔️</span>
          <span>敌方回合：【${this.enemy.name}】正在出招【${this.enemy.intent?.nameEn || this.enemy.intent?.text}】...</span>
        </div>
      `;
    }

    // 2. 800ms 后敌方正式打出技能卡牌
    setTimeout(() => {
      this.executeEnemyAction();
    }, 850);
  }

  /**
   * 弹出全屏回合转换横幅 (杀戮尖塔 Slay the Spire 风格)
   * @param {'enemy' | 'hero'} type 
   */
  showTurnBanner(type) {
    const arena = document.getElementById('siege-arena') || document.getElementById('scene-siege-battle');
    if (!arena) return;

    // 移除历史旧横幅
    arena.querySelectorAll('.turn-change-banner').forEach(b => b.remove());

    const banner = document.createElement('div');
    banner.className = `turn-change-banner is-${type}`;
    if (type === 'enemy') {
      banner.innerHTML = `
        <div class="banner-main-title">⚔️ 敌方回合</div>
      `;
    } else {
      banner.innerHTML = `
        <div class="banner-main-title">🎴 我方回合</div>
      `;
    }
    arena.appendChild(banner);
    setTimeout(() => {
      if (banner && banner.parentElement) banner.remove();
    }, 1150);
  }

  /**
   * 战场正中央具象化弹出敌方技能卡牌 (Enemy Skill Card Pop)
   */
  showEnemySkillCard(skill, enemyAtk = 0) {
    const arena = document.getElementById('siege-arena') || document.getElementById('scene-siege-battle');
    if (!arena) return;

    this.dismissEnemySkillCard();

    const pop = document.createElement('div');
    pop.id = 'enemy-skill-card-pop';
    pop.className = `enemy-skill-card-pop is-${skill.type}`;

    let valText = '';
    if (skill.type === 'attack') {
      let dmg = skill.baseVal + enemyAtk;
      if (this.enemy && this.enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (this.heroVulnerable > 0) dmg = Math.floor(dmg * 1.5);
      valText = skill.hits > 1 ? `⚔️ ${dmg} x ${skill.hits}` : `⚔️ ${dmg}${skill.pierce ? ' 破甲' : ''}`;
    } else if (skill.type === 'defend') {
      valText = `🛡️ +${skill.baseVal}`;
    } else if (skill.type === 'buff') {
      valText = `💪 +${skill.strength || 2}${skill.block ? ` 🛡️+${skill.block}` : ''}`;
    }

    pop.innerHTML = `
      <div class="enemy-card-top-tag">${skill.type === 'attack' ? '⚔️ 攻势' : (skill.type === 'defend' ? '🛡️ 守备' : '✨ 蓄势')}</div>
      <div class="enemy-card-icon">${skill.icon}</div>
      <div class="enemy-card-title-en">${skill.nameEn}</div>
      ${skill.phonetic ? `<div class="enemy-card-phonetic">${skill.phonetic}</div>` : ''}
      <div class="enemy-card-title-cn">${skill.nameCn}</div>
      <div class="enemy-card-val-badge">${valText}</div>
    `;

    arena.appendChild(pop);
  }

  /**
   * 收回/消散战场中央敌方技能卡
   */
  dismissEnemySkillCard() {
    const pop = document.getElementById('enemy-skill-card-pop');
    if (pop) {
      pop.classList.add('is-leaving');
      setTimeout(() => pop.remove(), 260);
    }
  }

  /**
   * 敌将人物立绘猛烈冲刺攻击动画 (Lunge Animation)
   */
  animateEnemyLunge() {
    const enemyImg = document.getElementById('siege-enemy-avatar') || document.getElementById('siege-enemy-img');
    if (enemyImg) {
      enemyImg.classList.add('enemy-lunge-anim');
      setTimeout(() => enemyImg.classList.remove('enemy-lunge-anim'), 480);
    }
  }

  /**
   * 我方受到伤害时的全屏暗红受击闪烁 (Screen Damage Flash)
   */
  flashDamageScreen() {
    const arena = document.getElementById('siege-arena') || document.getElementById('scene-siege-battle');
    if (!arena) return;
    const flash = document.createElement('div');
    flash.className = 'screen-damage-flash';
    arena.appendChild(flash);
    setTimeout(() => flash.remove(), 360);
  }

  /**
   * 渲染我方英雄状态药丸 (Status Pills)
   */
  renderHeroStatusRow() {
    const pills = [];
    if (this.heroStrength > 0) pills.push(`<span class="status-pill is-strength">💪 力量 [${this.heroStrength}]</span>`);
    if (this.heroDexterity > 0) pills.push(`<span class="status-pill is-dexterity">🏃 敏捷 [${this.heroDexterity}]</span>`);
    if (this.heroVulnerable > 0) pills.push(`<span class="status-pill is-vulnerable">💢 易伤 [${this.heroVulnerable}]</span>`);
    if (this.heroWeak > 0) pills.push(`<span class="status-pill is-weak">🥀 虚弱 [${this.heroWeak}]</span>`);
    if (this.heroThorns > 0) pills.push(`<span class="status-pill is-thorns">🌵 荆棘 [${this.heroThorns}]</span>`);
    if (this.heroMetallicize > 0) pills.push(`<span class="status-pill is-metallicize">🛡️ 金属化 [${this.heroMetallicize}]</span>`);
    return pills.join('');
  }

  /**
   * 渲染敌方大将状态药丸 (Status Pills)
   */
  renderEnemyStatusRow() {
    const pills = [];
    if (this.enemy.strength > 0) pills.push(`<span class="status-pill is-strength">💪 力量 [${this.enemy.strength}]</span>`);
    if (this.enemy.vulnerable > 0) pills.push(`<span class="status-pill is-vulnerable">💢 易伤 [${this.enemy.vulnerable}]</span>`);
    if (this.enemy.weak > 0) pills.push(`<span class="status-pill is-weak">🥀 虚弱 [${this.enemy.weak}]</span>`);
    if (this.enemy.poison > 0) pills.push(`<span class="status-pill is-poison">🧪 中毒 [${this.enemy.poison}]</span>`);
    return pills.join('');
  }

  /**
   * 实时平滑刷新双方血条、血量文字与护甲药丸
   */
  updateHpAndBlockBars() {
    const heroHpPct = Math.max(0, Math.min(100, (this.heroHp / this.heroMaxHp) * 100));
    const enemyHpPct = Math.max(0, Math.min(100, (this.enemy.hp / this.enemy.maxHp) * 100));

    // 主角血条与文字
    const heroFill = document.querySelector('.card-hp-fill.is-hero');
    if (heroFill) heroFill.style.width = `${heroHpPct}%`;
    const heroHpLabel = document.querySelector('#siege-side-hero .card-hp-label');
    if (heroHpLabel) heroHpLabel.textContent = `${this.heroHp} / ${this.heroMaxHp}`;

    // 主角状态药丸栏
    const heroStatusRow = document.getElementById('hero-status-row');
    if (heroStatusRow) heroStatusRow.innerHTML = this.renderHeroStatusRow();
    const heroShieldTag = document.getElementById('hero-shield-tag');
    if (heroShieldTag) {
      heroShieldTag.textContent = `🛡️ ${this.heroBlock}`;
      heroShieldTag.style.display = this.heroBlock > 0 ? 'inline-block' : 'none';
    }

    // 主角护甲光晕
    const heroAvatar = document.getElementById('siege-hero-avatar');
    if (heroAvatar) {
      let shieldAura = heroAvatar.querySelector('.hero-shield-aura');
      if (this.heroBlock > 0) {
        if (!shieldAura) {
          shieldAura = document.createElement('div');
          shieldAura.className = 'hero-shield-aura';
          heroAvatar.appendChild(shieldAura);
        }
        shieldAura.textContent = `🛡️ ${this.heroBlock}`;
      } else if (shieldAura) {
        shieldAura.remove();
      }
    }

    // 敌人血条与文字
    const enemyFill = document.querySelector('.card-hp-fill.is-enemy');
    if (enemyFill) enemyFill.style.width = `${enemyHpPct}%`;
    const enemyHpLabel = document.querySelector('#siege-side-enemy .card-hp-label');
    if (enemyHpLabel) enemyHpLabel.textContent = `${this.enemy.hp} / ${this.enemy.maxHp}`;

    // 敌人状态药丸栏
    const enemyStatusRow = document.getElementById('enemy-status-row');
    if (enemyStatusRow) enemyStatusRow.innerHTML = this.renderEnemyStatusRow();

    // 敌人护甲药丸
    const enemyStatGroup = document.querySelector('#siege-side-enemy .card-stat-bar-group');
    if (enemyStatGroup) {
      let enemyBlockPill = enemyStatGroup.querySelector('.enemy-block-pill');
      if (this.enemy.block > 0) {
        if (!enemyBlockPill) {
          enemyBlockPill = document.createElement('div');
          enemyBlockPill.className = 'enemy-block-pill';
          enemyStatGroup.appendChild(enemyBlockPill);
        }
        enemyBlockPill.textContent = `🛡️ 护甲: ${this.enemy.block}`;
      } else if (enemyBlockPill) {
        enemyBlockPill.remove();
      }
    }
  }

  /**
   * 执行敌方意图技能 (杀戮尖塔风格：出牌展开 + TTS战吼 + 冲锋打击 + 严厉真实伤害 + 荆棘反伤 + 状态结算)
   */
  executeEnemyAction() {
    if (!this.isActive) return;

    const skill = this.enemy.currentSkill || ENEMY_SKILL_DATABASE[this.enemy.intent?.skillId] || ENEMY_SKILL_DATABASE.strike;
    const enemyAtk = this.enemy.strength || 0;

    // 清除敌方上回合残存护甲 (杀戮尖塔规则：行动初清空旧护甲)
    this.enemy.block = 0;

    // 1. 战场正中央具象化弹出敌方技能卡
    this.showEnemySkillCard(skill, enemyAtk);

    // 2. 敌将用纯正美音大声朗读出英文技能名与战吼台词！
    if (window.audioEngine && skill.speechEn) {
      window.audioEngine.speak(skill.speechEn);
    }

    // 3. 700ms 后敌将发起物理冲刺打击 (Lunge Animation)
    setTimeout(() => {
      this.animateEnemyLunge();

      // 4. 结算技能数值效果
      if (skill.type === 'attack') {
        const hits = skill.hits || 1;
        let perHitDmg = skill.baseVal + enemyAtk;
        // 敌方虚弱削弱输出 -25%
        if (this.enemy.weak > 0) {
          perHitDmg = Math.floor(perHitDmg * 0.75);
        }
        // 我方易伤加重受创 +50%
        if (this.heroVulnerable > 0) {
          perHitDmg = Math.floor(perHitDmg * 1.5);
        }
        perHitDmg = Math.max(1, perHitDmg);

        const finalDmg = perHitDmg * hits;

        // 特效与打击音效
        this.triggerVfx(skill.vfx || 'vfx-slash');
        if (skill.vfx === 'vfx-arrow') {
          if (window.audioEngine?.playBowShoot) window.audioEngine.playBowShoot();
        } else if (skill.vfx === 'vfx-thunder') {
          if (window.audioEngine?.playThunder) window.audioEngine.playThunder();
        } else {
          if (window.audioEngine?.playKatanaSlash) window.audioEngine.playKatanaSlash();
        }

        // 玩家护甲抵挡伤害 (没挡住的部分重扣英雄生命！)
        let actualDmg = finalDmg;
        if (!skill.pierce && this.heroBlock > 0) {
          if (this.heroBlock >= actualDmg) {
            this.heroBlock -= actualDmg;
            this.showFloatingNumber(this.getHeroElem(), `抵挡 -${actualDmg} 🛡️`, 'fct-block');
            if (window.audioEngine?.playShieldBlock) window.audioEngine.playShieldBlock();
            actualDmg = 0;
          } else {
            actualDmg -= this.heroBlock;
            this.showFloatingNumber(this.getHeroElem(), `破甲 -${this.heroBlock}`, 'fct-block');
            this.heroBlock = 0;
          }
        }

        if (actualDmg > 0) {
          this.heroHp = Math.max(0, this.heroHp - actualDmg);
          this.showFloatingNumber(this.getHeroElem(), `-${actualDmg} 💔`, 'fct-damage');
          // 主角受击剧烈震动 & 全屏血红受击闪烁！
          this.shakeElement(this.getHeroElem());
          this.flashDamageScreen();
        }

        // 荆棘反弹伤害 (Hero Thorns reflect damage back to enemy)
        if (this.heroThorns > 0) {
          this.enemy.hp = Math.max(0, this.enemy.hp - this.heroThorns);
          this.showFloatingNumber(this.getEnemyElem(), `-${this.heroThorns} 🌵荆棘`, 'fct-damage');
        }

        // 附带负面状态 (如 Intimidate 施加虚弱, Fire 施加易伤)
        if (skill.weak) {
          this.heroWeak += skill.weak;
          this.showFloatingNumber(this.getHeroElem(), `+${skill.weak} 虚弱 🥀`, 'fct-debuff');
        }
        if (skill.vulnerable) {
          this.heroVulnerable += skill.vulnerable;
          this.showFloatingNumber(this.getHeroElem(), `+${skill.vulnerable} 易伤 💢`, 'fct-debuff');
        }
      } else if (skill.type === 'defend') {
        const gainBlock = skill.baseVal;
        this.enemy.block += gainBlock;
        this.showFloatingNumber(this.getEnemyElem(), `+${gainBlock} 🛡️`, 'fct-defense');
        if (window.audioEngine?.playShieldBlock) window.audioEngine.playShieldBlock();
        this.triggerVfx('vfx-shield');
      } else if (skill.type === 'buff') {
        if (skill.strength) {
          this.enemy.strength = (this.enemy.strength || 0) + skill.strength;
          this.showFloatingNumber(this.getEnemyElem(), `+${skill.strength} 力量 💪`, 'fct-buff');
        }
        if (skill.block) {
          this.enemy.block += skill.block;
          this.showFloatingNumber(this.getEnemyElem(), `+${skill.block} 🛡️`, 'fct-defense');
        }
        if (window.audioEngine?.playEnergyCharge) window.audioEngine.playEnergyCharge();
      }

      // 敌方负面状态回合衰减
      if (this.enemy.vulnerable > 0) this.enemy.vulnerable--;
      if (this.enemy.weak > 0) this.enemy.weak--;

      // 实时平滑刷新双方血条、护甲与状态栏
      this.updateHpAndBlockBars();

      // 5. 1100ms 后收回技能卡，检查是否阵亡，或进入我方下一回合
      setTimeout(() => {
        this.dismissEnemySkillCard();

        // 检查敌方是否被荆棘反伤致死
        if (this.enemy.hp <= 0) {
          this.enemy.hp = 0;
          this.updateHpAndBlockBars();
          setTimeout(() => this.handleVictory(), 450);
          return;
        }

        // 检查我方阵亡与饭团复活
        if (this.heroHp <= 0) {
          const inv = window.heroManager ? window.heroManager.hero.inventory : null;
          if (inv && inv['item-riceball'] && inv['item-riceball'] > 0) {
            inv['item-riceball']--;
            this.heroHp = 15;
            this.updateHpAndBlockBars();
            this.showFloatingNumber(this.getHeroElem(), `🍙 饭团复活 +15 HP!`, 'fct-heal');
            if (window.audioEngine?.playHealChime) window.audioEngine.playHealChime();
            if (window.ui) window.ui.showToast('🍙 宁宁温热饭团发挥奇效！藤吉郎重整旗鼓！', '💖');
          } else {
            setTimeout(() => this.handleDefeat(), 400);
            return;
          }
        }

        // 回合交替：进入玩家下一回合！
        this.turn++;
        this.isEnemyActing = false;
        this.startTurn();
      }, 1000);
    }, 700);
  }

  /**
   * 战胜敌将处理流程 (Slay the Spire 战利品选卡 & 休整成长 & 进度打通)
   */
  handleVictory() {
    this.isActive = false;
    this.isEnemyActing = false;

    // 同步记录本关课本词汇艾宾浩斯掌握进度
    if (window.progressManager?.recordWordResult && Array.isArray(this.stageWords)) {
      this.stageWords.forEach(w => {
        if (w && w.en) window.progressManager.recordWordResult(w.en, true, false);
      });
    }

    if (window.autoSaveManager) {
      window.autoSaveManager.clearBattleCheckpoint();
      window.autoSaveManager.saveAll();
    }

    // 播放大捷雅乐与太鼓
    if (window.audioEngine?.playVictoryFanfare) {
      window.audioEngine.playVictoryFanfare();
    }

    // 获得金小判与武勋 (精英战奖励额外丰厚)
    const nodeMult = this.nodeType === 'elite' ? 1.5 : (this.nodeType === 'normal' ? 0.65 : 1.0);
    let earnedGold = Math.round((25 + this.stageNum * 8) * nodeMult);
    if (window.estateSystem?.hasRelic('relic-hidenaga-abacus')) {
      earnedGold = Math.round(earnedGold * 1.2);
    }
    const earnedMerit = Math.round((40 + this.stageNum * 10) * nodeMult);
    if (window.heroManager) {
      window.heroManager.addGold(earnedGold);
      window.heroManager.addMerit(earnedMerit);
    }

    // 战后随军军医包扎休整：恢复 35% 生命上限 (保底 10 HP)
    const healAmt = Math.max(10, Math.round(this.heroMaxHp * 0.35));
    this.heroHp = Math.min(this.heroMaxHp, this.heroHp + healAmt);
    if (window.heroManager?.setBattleCurrentHp) {
      window.heroManager.setBattleCurrentHp(this.heroHp);
    }

    // 斩将里程碑关卡 (今川/斋藤/武田/伊达) 永久生命上限突破 (+5 Max HP)
    let milestoneBonus = false;
    if (this.nodeType === 'boss' && [5, 10, 25, 35].includes(this.stageNum)) {
      if (window.heroManager?.addPermanentMaxHp) {
        window.heroManager.addPermanentMaxHp(5);
        this.heroMaxHp = window.heroManager.getBattleMaxHp();
        milestoneBonus = true;
      }
    }

    // 开启战役大捷【整军休整/锻卡/选卡】弹窗 (Slay the Spire Campfire & Rewards)
    this.showVictoryRewardsModal({
      gold: earnedGold,
      merit: earnedMerit,
      healAmt,
      milestoneBonus
    }, () => {
      if (window.autoSaveManager) window.autoSaveManager.saveAll();

      // 若处于微型行军路线图前哨节点，推进到路线下一步；否则落城胜利大捷
      if (this.stageRoute && this.stageRoute.stageNum === this.stageNum && this.nodeType !== 'boss') {
        this.stageRoute.completedStep = Math.max(this.stageRoute.completedStep, this.nodeType === 'normal' ? 1 : 2);
        this.openStageRouteModal(this.stageRoute);
        return;
      }

      this.stageRoute = null;
      if (this.onVictoryCallback) {
        this.onVictoryCallback({ gold: earnedGold, merit: earnedMerit });
      } else if (window.siegeBattle) {
        window.siegeBattle.triggerCastleConquered({
          fromCardBattle: true,
          stageNum: this.stageNum,
          stageWords: this.stageWords,
          isReplay: this.isReplay
        });
      }
    });
  }

  /**
   * 战败处理流程
   */
  handleDefeat() {
    this.isActive = false;
    this.isEnemyActing = false;
    this.stageRoute = null;
    if (window.autoSaveManager) {
      window.autoSaveManager.clearBattleCheckpoint();
      window.autoSaveManager.saveAll();
    }
    if (window.audioEngine?.playMistake) window.audioEngine.playMistake();
    if (window.ui) {
      window.ui.showToast('🛡️ 战况胶着，暂时鸣金收兵！回营休整后再战！', '⚠️');
    }
    setTimeout(() => {
      if (this.onDefeatCallback) {
        this.onDefeatCallback();
      } else if (window.siegeBattle) {
        window.siegeBattle.retreat();
      }
    }, 800);
  }

  /**
   * 战利品大捷弹窗：三合一整军休整工作台 (选卡 / 锻卡 / 煎茶休整)
   */
  showVictoryRewardsModal(rewards = {}, onFinish) {
    this._victoryCallback = onFinish;

    // 1. 智能配比抽取 3 张战利品新卡 (优先绑定当前关卡正在学的 3 个课本新词！)
    const stageSlugs = (this.stageWords || [])
      .map(w => (w.en || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''))
      .filter(slug => slug && this.getCard(slug));

    const fallbackTextbook = [
      'meet', 'friend', 'nice', 'book', 'ruler', 'pencil', 'water', 'apple', 'look',
      'run', 'jump', 'fly', 'swim'
    ];
    const textbookPool = stageSlugs.length > 0 ? stageSlugs : fallbackTextbook;

    const tacticalCards = [
      'bash', 'crush', 'heavy', 'whirlwind', 'quick', 'shrug', 'counter', 'entrench',
      'power', 'armor', 'disarm', 'pierce', 'double_slash', 'iron_wall', 'poison_blade', 'strike', 'dodge'
    ];
    if (this.stageNum === 5) tacticalCards.unshift('thunderstorm');
    if (this.stageNum === 10) tacticalCards.unshift('palisade');
    if (this.stageNum === 25) tacticalCards.unshift('wind');
    if (this.stageNum === 35) tacticalCards.unshift('dragon');

    const shuffledTextbook = window.shuffleArray ? window.shuffleArray(textbookPool) : [...textbookPool];
    const shuffledTactical = window.shuffleArray ? window.shuffleArray(tacticalCards) : [...tacticalCards];
    const selected3 = [shuffledTextbook[0], shuffledTactical[0], shuffledTactical[1]];

    // 2. 统计卡组中可升级卡牌
    const upgradeableIds = [...new Set(this.persistentDeck)].filter(id => !id.endsWith('+') && this.getCard(id + '+'));

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop card-draft-modal-backdrop';
    modal.id = 'modal-card-victory-rewards';

    modal.innerHTML = `
      <div class="card-draft-modal-box">
        <div class="card-draft-header">
          <h2 class="draft-title">🎉 战役大捷 · 整军休整</h2>
          <div class="victory-summary-strip num">
            体力 ${this.heroHp}/${this.heroMaxHp} (+${rewards.healAmt || 0}) · 武勋 +${rewards.merit || 0} · 金贯 +${rewards.gold || 0}${rewards.milestoneBonus ? ' · 上限+5' : ''}
          </div>
          <div class="victory-tab-nav">
            <button class="btn-vtab is-active" id="tab-btn-draft" onclick="window.cardBattle.switchVictoryTab('draft')">挑选新卡</button>
            <button class="btn-vtab" id="tab-btn-upgrade" onclick="window.cardBattle.switchVictoryTab('upgrade')">研武锻卡 (${upgradeableIds.length})</button>
            <button class="btn-vtab" id="tab-btn-rest" onclick="window.cardBattle.switchVictoryTab('rest')">煎茶休整</button>
          </div>
        </div>

        <!-- 选项卡 1: 选卡 (全宽结构化行卡) -->
        <div class="vtab-pane" id="pane-draft">
          <div class="card-draft-grid">
            ${selected3.map(cid => {
              const c = this.getCard(cid);
              if (!c) return '';
              const speakTxt = this.getCardSpeakText(c).replace(/'/g, "\\'");
              const costText = `${c.isXCost ? 'X' : c.cost}⚡`;
              return `
                <div class="draft-row-card is-${c.type}" onclick="window.audioEngine?.speak('${speakTxt}')">
                  <div class="draft-row-icon">${c.icon}</div>
                  <div class="draft-row-body">
                    <div class="draft-row-top">
                      <span class="draft-row-en">${c.en}</span>
                      <span class="draft-row-phonetic">${c.phonetic ? `${c.phonetic} · ` : ''}${c.cn}</span>
                      ${c.isTextbook ? '<span class="draft-row-tag">课本词</span>' : ''}
                    </div>
                    <div class="draft-row-desc num">${costText} · ${c.desc || this.getCardBadgeVal(c)}</div>
                  </div>
                  <button class="btn btn-primary btn-draft-pick" onclick="event.stopPropagation(); window.cardBattle.pickDraftCard('${cid}')">入队</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 选项卡 2: 锻造升级 -->
        <div class="vtab-pane hidden" id="pane-upgrade">
          ${upgradeableIds.length === 0 ? `
            <div class="vtab-rest-card">
              <div class="rest-icon">✨</div>
              <h3>所有军略卡牌均已达高阶！</h3>
              <p>当前卡组内所有卡牌均已完成进阶强化（+）。</p>
            </div>
          ` : `
            <div class="card-draft-grid">
              ${upgradeableIds.slice(0, 6).map(cid => {
                const c = this.getCard(cid);
                const up = this.getCard(cid + '+');
                if (!c || !up) return '';
                return `
                  <div class="draft-row-card is-${c.type}">
                    <div class="draft-row-icon">${up.icon}</div>
                    <div class="draft-row-body">
                      <div class="draft-row-top">
                        <span class="draft-row-en">${up.en}</span>
                        <span class="draft-row-phonetic">${up.cn}</span>
                        <span class="draft-row-tag">强化+</span>
                      </div>
                      <div class="draft-row-desc num">${up.isXCost ? 'X' : up.cost}⚡ · ${up.desc}</div>
                    </div>
                    <button class="btn btn-primary btn-draft-pick" onclick="window.cardBattle.pickUpgradeCard('${cid}')">锻卡</button>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <!-- 选项卡 3: 煎茶休整 -->
        <div class="vtab-pane hidden" id="pane-rest">
          <div class="vtab-rest-card">
            <div class="rest-icon">🍵</div>
            <h3>千利休茶室 · 一期一会</h3>
            <p>在寂静茶室内品味抹茶，恢复伤势并拓宽生命上限。</p>
            <div class="rest-benefits-row">
              <div class="benefit-tag">💚 伤势愈合：恢复 +15 点体力</div>
              <div class="benefit-tag">💖 永久提升生命上限 +3</div>
            </div>
            <button class="btn-rest-confirm" onclick="window.cardBattle.claimRestReward()">
              🍵 饮茶休整 (生命上限 +3)
            </button>
          </div>
        </div>

        <div class="card-draft-footer">
          <button class="btn btn-secondary btn-draft-skip" onclick="window.cardBattle.skipVictoryRewards()">
            跳过整军
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  /**
   * 切换战利品弹窗选项卡
   */
  switchVictoryTab(tabName) {
    const tabs = ['draft', 'upgrade', 'rest'];
    tabs.forEach(t => {
      const btn = document.getElementById(`tab-btn-${t}`);
      const pane = document.getElementById(`pane-${t}`);
      if (btn) btn.classList.toggle('is-active', t === tabName);
      if (pane) pane.classList.toggle('hidden', t !== tabName);
    });
  }

  /**
   * 兼容旧接口：弹出战术新卡挑选
   */
  showCardDraftModal(onFinish) {
    this.showVictoryRewardsModal({ gold: 0, merit: 0, healAmt: 0, milestoneBonus: false }, onFinish);
  }

  /**
   * 玩家选中一张新卡加入卡组
   */
  pickDraftCard(cardId) {
    this.addCardToDeck(cardId);
    this.finishVictoryRewards();
  }

  /**
   * 玩家选择升级强化 1 张卡牌
   */
  pickUpgradeCard(cardId) {
    this.upgradeCardInDeck(cardId);
    this.finishVictoryRewards();
  }

  /**
   * 玩家选择在茶室休整 (永久 +3 HP上限，恢复 15 HP)
   */
  claimRestReward() {
    if (window.heroManager?.addPermanentMaxHp) {
      window.heroManager.addPermanentMaxHp(3);
      this.heroMaxHp = window.heroManager.getBattleMaxHp();
    } else {
      this.heroMaxHp += 3;
    }
    this.heroHp = Math.min(this.heroMaxHp, this.heroHp + 15);
    if (window.heroManager?.setBattleCurrentHp) {
      window.heroManager.setBattleCurrentHp(this.heroHp);
    }
    if (window.audioEngine?.playLevelUp) window.audioEngine.playLevelUp();
    if (window.ui) {
      window.ui.showToast('🍵 静心品茶！生命上限永久提升 +3，体力恢复 +15！', '🍵');
    }
    this.finishVictoryRewards();
  }

  /**
   * 结束战利品与整军弹窗
   */
  finishVictoryRewards() {
    const modal = document.getElementById('modal-card-victory-rewards') || document.getElementById('modal-card-draft');
    if (modal) modal.remove();
    if (this._victoryCallback) {
      const cb = this._victoryCallback;
      this._victoryCallback = null;
      cb();
    } else if (this._draftCallback) {
      const cb = this._draftCallback;
      this._draftCallback = null;
      cb();
    }
  }

  /**
   * 跳过战利品与休整
   */
  skipVictoryRewards() {
    this.finishVictoryRewards();
  }

  skipDraftCard() {
    this.finishVictoryRewards();
  }

  /**
   * 打开【我的战术卡组】查看与随军锻造/禅院删牌面板 (Deck Viewer & Forge Economy)
   */
  openDeckViewerModal() {
    const counts = {};
    this.persistentDeck.forEach(id => {
      counts[id] = (counts[id] || 0) + 1;
    });
    const gold = window.heroManager ? window.heroManager.getGold() : 0;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop card-deck-viewer-backdrop';
    modal.id = 'modal-card-deck-viewer';

    modal.innerHTML = `
      <div class="card-deck-viewer-box">
        <div class="deck-viewer-header">
          <div class="viewer-title-row">
            <h3>🎴 战国军略卡组 (共 ${this.persistentDeck.length} 张 · 🪙 ${gold} 贯)</h3>
            <button class="btn-close-viewer" onclick="document.getElementById('modal-card-deck-viewer')?.remove()">✕</button>
          </div>
          <p class="viewer-tip">过关营地可免费强化；此处可花费金币锻卡 (60贯) 或禅院精简删牌 (50贯)</p>
        </div>

        <div class="deck-viewer-grid">
          ${Object.entries(counts).map(([cid, count]) => {
            const c = this.getCard(cid) || { en: cid, cn: cid, type: 'attack', cost: 1, icon: '⚔️', desc: '', phonetic: '' };
            const isUpgraded = c.isUpgraded || cid.endsWith('+');
            const canUpgrade = !isUpgraded && !!this.getCard(cid + '+');
            const speakTxt = this.getCardSpeakText(c).replace(/'/g, "\\'");

            return `
              <div class="tactical-card viewer-card-item is-${c.type} ${isUpgraded ? 'is-upgraded' : ''}">
                <div class="card-cost-badge">${c.isXCost ? 'X' : c.cost} ⚡</div>
                <div class="card-stack-badge">x${count}</div>
                ${c.isTextbook ? '<div class="card-origin-pill">课本词</div>' : (c.isCompanion ? '<div class="card-origin-pill is-comp">家臣</div>' : '')}
                ${isUpgraded ? '<div class="card-upgraded-tag" style="position:absolute; top:2px; right:36px;">✨+</div>' : ''}
                <div class="card-crest-icon">${c.icon}</div>
                <div class="card-title-en">${c.en}</div>
                ${c.phonetic ? `<div class="card-phonetic-badge">${c.phonetic}</div>` : ''}
                <div class="card-title-cn">${c.cn}</div>
                <div class="card-desc-pill">${c.desc}</div>
                <div class="viewer-card-actions">
                  <button class="btn btn-xs btn-sound-read" onclick="window.audioEngine?.speak('${speakTxt}')" title="朗读全词">
                    🔊
                  </button>
                  ${c.phonics ? `
                    <button class="btn btn-xs btn-phonics-spell" onclick="window.cardBattle.playPhonicsSpelling('${cid}')" title="自然拼读">
                      🔤
                    </button>
                  ` : ''}
                  ${canUpgrade ? `
                    <button class="btn btn-xs btn-card-upgrade" onclick="window.cardBattle.forgeCardFromViewer('${cid}')" title="花费 60 贯锻造升级">
                      🔨60
                    </button>
                  ` : ''}
                  ${this.persistentDeck.length > 6 ? `
                    <button class="btn btn-xs btn-card-purge" onclick="window.cardBattle.purgeCardFromViewer('${cid}')" title="花费 50 贯禅院精简删牌">
                      🗑️50
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="deck-viewer-footer">
          <button class="btn btn-primary" onclick="document.getElementById('modal-card-deck-viewer')?.remove()">
            ✓ 审阅完毕
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  /**
   * 随军锻造升级并刷新卡组界面
   */
  forgeCardFromViewer(cardId) {
    if (this.forgeCardWithGold(cardId, 60)) {
      document.getElementById('modal-card-deck-viewer')?.remove();
      this.openDeckViewerModal();
    }
  }

  /**
   * 禅院删牌精简并刷新卡组界面
   */
  purgeCardFromViewer(cardId) {
    if (this.removeCardFromDeck(cardId, 50)) {
      document.getElementById('modal-card-deck-viewer')?.remove();
      this.openDeckViewerModal();
    }
  }

  /**
   * 保留接口别名 (兼容历史调用，内部走金币锻造或直接升级)
   */
  upgradeCardFromViewer(cardId) {
    this.forgeCardFromViewer(cardId);
  }

  /**
   * 杀戮尖塔风格：单关 3 节点微型行军路线图 (先遣 ➔ 分支抉择 ➔ 天守 BOSS)
   */
  openStageRouteModal(config = {}) {
    document.getElementById('modal-feudal-tribute')?.remove();
    const stageNum = config.stageNum || 1;
    const stageWords = this.resolveStageTextbookWords(stageNum, config.stageWords);
    const isReplay = !!config.isReplay;

    if (!this.stageRoute || this.stageRoute.stageNum !== stageNum) {
      this.stageRoute = {
        stageNum,
        stageWords,
        isReplay,
        completedStep: 0 // 0=未打先锋, 1=已破先锋可选分支, 2=可挑战BOSS
      };
    }

    const existing = document.getElementById('modal-stage-route');
    if (existing) existing.remove();

    const step = this.stageRoute.completedStep;
    const wordsPreview = stageWords.map(w => `
      <span class="route-word-pill" onclick="window.audioEngine?.speak('${String(w.en || '').replace(/'/g, "\\'")}')">
        🔊 <strong>${w.en}</strong> <small>${w.cn}</small>
      </span>
    `).join('');

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop card-draft-modal-backdrop';
    modal.id = 'modal-stage-route';

    modal.innerHTML = `
      <div class="card-draft-modal-box" style="max-width: 520px;">
        <div class="card-draft-header">
          <h2 class="draft-title">🗺️ 第 ${stageNum} 关 · 战国行军路线</h2>
          <div class="route-words-strip">${wordsPreview}</div>
        </div>

        <div class="spire-route-map">
          <!-- 节点 1: 先锋斥候 -->
          <div class="spire-node ${step === 0 ? 'is-current' : 'is-done'}">
            <div class="spire-node-icon">⚔️</div>
            <div class="spire-node-info">
              <div class="spire-node-title">① 先锋斥候战</div>
              <div class="spire-node-sub">熟悉本关新词卡 · 获金币与战利品</div>
            </div>
            ${step === 0 ? `
              <button class="btn btn-primary btn-sm" onclick="window.cardBattle.launchRouteNode('normal')">出战 ➔</button>
            ` : `<span class="spire-done-tag">✓ 已破</span>`}
          </div>

          <div class="spire-route-connector">▼</div>

          <!-- 节点 2: 二选一战略分支 -->
          <div class="spire-node-fork">
            <div class="spire-node is-branch ${step === 1 ? 'is-current' : (step > 1 ? 'is-done' : 'is-locked')}">
              <div class="spire-node-icon">🔥</div>
              <div class="spire-node-info">
                <div class="spire-node-title">②A 精英伏兵</div>
                <div class="spire-node-sub">高风险 · 1.5倍赏金</div>
              </div>
              ${step === 1 ? `<button class="btn btn-primary btn-sm" onclick="window.cardBattle.launchRouteNode('elite')">强攻</button>` : ''}
            </div>

            <div class="spire-node is-branch ${step === 1 ? 'is-current' : (step > 1 ? 'is-done' : 'is-locked')}">
              <div class="spire-node-icon">🍵</div>
              <div class="spire-node-info">
                <div class="spire-node-title">②B 茶室与商行</div>
                <div class="spire-node-sub">回血+15 / 锻卡删牌</div>
              </div>
              ${step === 1 ? `<button class="btn btn-secondary btn-sm" onclick="window.cardBattle.launchRouteCamp()">休整</button>` : ''}
            </div>
          </div>

          <div class="spire-route-connector">▼</div>

          <!-- 节点 3: 本丸天守 BOSS -->
          <div class="spire-node is-boss ${step >= 2 ? 'is-current' : 'is-locked'}">
            <div class="spire-node-icon">🏯</div>
            <div class="spire-node-info">
              <div class="spire-node-title">③ 本丸天守决战</div>
              <div class="spire-node-sub">斩将落城 · 推进官位与主线</div>
            </div>
            ${step >= 2 ? `
              <button class="btn btn-primary btn-sm" onclick="window.cardBattle.launchRouteNode('boss')">决战 ⚔️</button>
            ` : `
              <button class="btn btn-secondary btn-sm" onclick="window.cardBattle.launchRouteNode('boss')" title="直接斩首直取天守">直取</button>
            `}
          </div>
        </div>

        <div class="card-draft-footer" style="gap: 8px;">
          <button class="btn btn-secondary btn-sm" onclick="window.cardBattle.openDeckViewerModal()">🎴 卡组锻造</button>
          <button class="btn btn-secondary btn-sm" onclick="document.getElementById('modal-stage-route')?.remove(); window.ui?.showHomeScreen();">🏠 返回大本营</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  /**
   * 启动路线图中的指定战斗节点
   */
  launchRouteNode(nodeType) {
    const modal = document.getElementById('modal-stage-route');
    if (modal) modal.remove();
    const r = this.stageRoute || { stageNum: 1, stageWords: [], isReplay: false };
    this.startBattle({
      stageNum: r.stageNum,
      stageWords: r.stageWords,
      isReplay: r.isReplay,
      nodeType
    });
  }

  /**
   * 路线分支 B：营地茶室休整与锻造 (回血+15, MaxHP+2, 打开卡组锻造)
   */
  launchRouteCamp() {
    if (window.heroManager) {
      const curMax = window.heroManager.getBattleMaxHp();
      const curHp = window.heroManager.getBattleCurrentHp();
      window.heroManager.addPermanentMaxHp(2);
      window.heroManager.setBattleCurrentHp(Math.min(curMax + 2, curHp + 15));
    }
    if (window.audioEngine?.playHealChime) window.audioEngine.playHealChime();
    if (window.ui) window.ui.showToast('🍵 茶室休整！生命上限 +2，体力 +15！直趋本丸天守！', '✨');
    if (this.stageRoute) this.stageRoute.completedStep = 2;
    this.openStageRouteModal(this.stageRoute || {});
  }

  /**
   * 从主界面直接开启战术卡牌决斗
   */
  startCardBattleFromHome() {
    const curIdx = window.progressManager ? window.progressManager.getCurrentIndex() : 0;
    const curStage = Math.floor(curIdx / 3) + 1;
    this.startBattle({ stageNum: curStage });
  }

  // ==========================================================================
  // DOM 渲染与直观视觉动效 (Single-screen Mobile Layout)
  // ==========================================================================

  renderBattleArena() {
    const home = document.getElementById('home-screen');
    if (home) home.classList.add('hidden');
    const scene = document.getElementById('scene-siege-battle');
    if (!scene) return;
    scene.classList.remove('hidden');
    scene.classList.add('is-card-battle');

    const arena = document.getElementById('siege-arena');
    if (arena && !this._origArenaHtml && arena.querySelector('#siege-enemy-hp-fill')) {
      this._origArenaHtml = arena.innerHTML;
    }

    // 1. 顶部 HUD 状态栏 (同步刷新城池名、关卡号与节点)
    const castleTitleEl = document.getElementById('siege-castle-title');
    const stageSubEl = document.getElementById('siege-stage-sub');
    const castleInfo = window.siegeBattle?.getCastleInfo ? window.siegeBattle.getCastleInfo(this.stageNum) : null;
    const nodeLabel = this.nodeType === 'normal' ? '先锋战' : (this.nodeType === 'elite' ? '精英战' : '天守决战');
    if (castleTitleEl) castleTitleEl.textContent = castleInfo ? castleInfo.name : `第 ${this.stageNum} 关`;
    if (stageSubEl) stageSubEl.textContent = `第 ${this.stageNum} 关 · ${nodeLabel} · 回合 ${this.turn}`;

    // 2. 战场舞台 (和纸顶部双将浮卡 + 城下町实景对峙 + 英文意图气泡)
    const heroHpPct = Math.max(0, Math.min(100, (this.heroHp / this.heroMaxHp) * 100));
    const enemyHpPct = Math.max(0, Math.min(100, (this.enemy.hp / this.enemy.maxHp) * 100));
    const activeRelics = this.getActiveBattleRelics();
    const companionName = this.activeCompanion ? `${this.activeCompanion.name.slice(0, 2)}助战` : '秀长助战';

    const intent = (this.enemy && this.enemy.intent) || {
      icon: '⚔️',
      text: '准备行动',
      keyword: 'strike',
      speechEn: 'I will strike!',
      speechCn: '接招！',
      counterHint: '根据英语词义选择克制战术！'
    };
    const skill = this.enemy.currentSkill || (typeof ENEMY_SKILL_DATABASE !== 'undefined' ? ENEMY_SKILL_DATABASE[intent.skillId] : null);
    let intentShortText = intent.text || '备战';
    if (skill) {
      if (skill.type === 'attack') {
        let estDmg = skill.baseVal + (this.enemy.strength || 0);
        if (this.enemy.weak > 0) estDmg = Math.floor(estDmg * 0.75);
        if (this.heroVulnerable > 0) estDmg = Math.floor(estDmg * 1.5);
        intentShortText = skill.hits > 1 ? `意图 ${estDmg}×${skill.hits}` : `意图 ${estDmg}`;
      } else if (skill.type === 'defend') {
        intentShortText = `守备 +${skill.baseVal}`;
      } else {
        intentShortText = '蓄势待发';
      }
    }

    if (arena) {
      arena.innerHTML = `
        <img src="assets/environment/sakura_tree.png" class="arena-bg-sakura" alt="樱树">
        <img src="assets/environment/tenshu_castle.png" class="arena-bg-tenshu" alt="战国天守">
        <div class="arena-ground-floor"></div>

        <div class="combatants-hud-row">
          <div id="siege-side-hero">
            <div class="unit-panel">
              <div class="unit-name-row">
                <span class="unit-name">木下藤吉郎</span>
                <span class="unit-role-tag">织田军</span>
              </div>
              <div class="hp-bar-wrap">
                <div class="hp-bar-fill card-hp-fill is-hero" style="width: ${heroHpPct}%;"></div>
                <div class="hp-bar-text card-hp-label num">${this.heroHp} / ${this.heroMaxHp}</div>
              </div>
              <div class="unit-tags num">
                <span class="unit-tag-pill is-shield" id="hero-shield-tag" style="${this.heroBlock > 0 ? '' : 'display:none;'}">🛡️ ${this.heroBlock}</span>
                <span class="unit-tag-pill">${companionName}</span>
                ${activeRelics.slice(0, 2).map(r => `<span class="unit-tag-pill" title="${r.name}">${r.icon}</span>`).join('')}
              </div>
              <div class="battle-status-row hero-status-row" id="hero-status-row">${this.renderHeroStatusRow()}</div>
            </div>
          </div>

          <div id="siege-side-enemy">
            <div class="unit-panel is-enemy-hud">
              <div class="unit-name-row">
                <span class="unit-name" id="siege-enemy-name">${this.enemy.name}</span>
                <span class="unit-role-tag">${this.enemy.title || '守备'}</span>
              </div>
              <div class="hp-bar-wrap card-stat-bar-group">
                <div class="hp-bar-fill card-hp-fill is-enemy" style="width: ${enemyHpPct}%;"></div>
                <div class="hp-bar-text card-hp-label num">${this.enemy.hp} / ${this.enemy.maxHp}</div>
              </div>
              <div class="unit-tags num" id="enemy-unit-tags">
                <span class="unit-tag-pill is-intent">${intent.icon} ${intentShortText}</span>
                ${this.enemy.block > 0 ? `<span class="unit-tag-pill enemy-block-pill">🛡️ ${this.enemy.block}</span>` : ''}
              </div>
              <div class="battle-status-row enemy-status-row" id="enemy-status-row">${this.renderEnemyStatusRow()}</div>
            </div>
          </div>
        </div>

        <div class="siege-vs-center">
          <div class="intent-bubble" onclick="window.cardBattle.toggleEnemyIntentBubble()" title="点击播报英文并查看中文提示">
            <div class="intent-en">🔊 "${intent.speechEn}"</div>
            <div class="intent-hint">点击气泡可听发音并查看中文提示</div>
            <div class="intent-cn ${this.revealEnemyCn ? 'is-revealed' : ''}" id="enemy-bubble-cn-text">${intent.speechCn}</div>
          </div>
          <div class="siege-impact-vfx hidden" id="siege-impact-vfx"></div>
        </div>

        <div class="duel-fighters-stage">
          <div class="fighter-stand">
            <div class="fighter-avatar-wrap" id="siege-hero-avatar">
              <img src="assets/characters/tokichiro.png" class="fighter-sprite hero-battle-sprite" id="siege-hero-img" alt="木下藤吉郎">
              ${this.heroBlock > 0 ? `<div class="hero-shield-aura">🛡️ ${this.heroBlock}</div>` : ''}
            </div>
            <div class="fighter-shadow"></div>
          </div>

          <div class="duel-clash-emblem">
            <div class="clash-crest-badge">⚔️</div>
            <span class="clash-turn-pill num">第 ${this.turn} 回合</span>
          </div>

          <div class="fighter-stand">
            <div class="fighter-avatar-wrap" id="siege-enemy-avatar">
              <img src="${this.enemy.avatar}" class="fighter-sprite is-enemy enemy-battle-sprite" id="siege-enemy-img" alt="${this.enemy.name}">
            </div>
            <div class="fighter-shadow"></div>
          </div>
        </div>
      `;
    }

    // 3. 底部指令台：手牌阵列 + 气力指示 + 道具/言灵咏唱 + 结束回合按钮
    const deckEl = document.getElementById('siege-command-deck');
    if (deckEl) {
      const hasPlayableCard = this.hand.some(cid => {
        const c = this.getCard(cid);
        if (!c) return false;
        if (c.isXCost) return this.heroEnergy > 0;
        return this.heroEnergy >= c.cost;
      });
      const shouldUrgeEndTurn = (!hasPlayableCard || this.heroEnergy === 0) && !this.isEnemyActing;

      const riceCount = window.heroManager?.getItemCount?.('item-riceball') || 0;
      const scrollCount = window.heroManager?.getItemCount?.('item-scroll') || 0;
      const bombCount = window.heroManager?.getItemCount?.('item-bomb') || 0;

      deckEl.innerHTML = `
        <div class="card-deck-container">
          <!-- 气力槽、牌堆统计、战术道具与结束回合 -->
          <div class="card-control-header num">
            <div class="energy-orb-container ${this.heroEnergy === 0 ? 'is-empty' : ''}" id="card-energy-orb">
              <span class="energy-crest">⚡</span>
              <span class="energy-val">${this.heroEnergy}</span>
              <span class="energy-max">/${this.heroMaxEnergy}</span>
            </div>

            <div class="deck-counts-strip">
              <span class="deck-count-pill" title="抽牌堆">牌${this.drawPile.length}</span>
              <span class="deck-count-pill" title="弃牌堆">弃${this.discardPile.length}</span>
              <button class="btn-voice-boost ${this.voiceBoostActive ? 'is-armed' : ''}" onclick="window.cardBattle.triggerVoiceBoost()" title="可选口语咏唱暴击 (+35%威力)">
                ${this.voiceBoostActive ? '🔥暴击' : '🎙️咏唱'}
              </button>
              ${riceCount > 0 ? `<button class="btn-battle-quick-item" onclick="window.cardBattle.useBattleItem('item-riceball')" title="饭团 +12HP">🍙${riceCount}</button>` : ''}
              ${scrollCount > 0 ? `<button class="btn-battle-quick-item" onclick="window.cardBattle.useBattleItem('item-scroll')" title="卷轴 +2牌">📜${scrollCount}</button>` : ''}
              ${bombCount > 0 ? `<button class="btn-battle-quick-item" onclick="window.cardBattle.useBattleItem('item-bomb')" title="破雷 -12伤">💣${bombCount}</button>` : ''}
            </div>

            <div class="end-turn-btn-wrapper" style="position:relative;">
              <button class="btn btn-end-turn ${shouldUrgeEndTurn ? 'pulse-urgent' : ''}" 
                      onclick="window.cardBattle.endTurn()"
                      ${this.isEnemyActing ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>
                ${shouldUrgeEndTurn ? '<span class="end-turn-tip-bubble">⚡ 结束出牌</span>' : ''}
                <span>结束回合</span>
              </button>
            </div>
          </div>

          <!-- 展开的手牌 -->
          <div class="card-hand-deck" id="card-hand-deck" style="${this.isEnemyActing ? 'pointer-events:none; opacity:0.6;' : ''}">
            ${this.hand.slice(0, 4).map((cid, idx) => {
              const c = this.getCard(cid);
              if (!c) return '';
              const baseId = this.getCardBaseId(c);
              const isUpgraded = !!(c.isUpgraded || cid.endsWith('+'));
              const canPlay = !this.isEnemyActing && (c.isXCost ? this.heroEnergy > 0 : this.heroEnergy >= c.cost);
              const isCounter = this.enemy.intent && Array.isArray(this.enemy.intent.counterWords) && (this.enemy.intent.counterWords.includes(baseId) || this.enemy.intent.counterWords.includes(cid));
              const speakTxt = this.getCardSpeakText(c).replace(/'/g, "\\'");

              return `
                <div class="tactical-card hand-card-item is-${c.type} ${isUpgraded ? 'is-upgraded' : ''} ${canPlay ? 'can-play' : 'no-energy'} ${isCounter ? 'is-counter-ready' : ''}" 
                     onclick="window.cardBattle.playCard(${idx})"
                     title="${c.desc}">
                  <div class="card-cost-badge num">${c.isXCost ? 'X' : c.cost}⚡</div>
                  ${isUpgraded ? '<div class="card-upgraded-tag">✨+</div>' : ''}
                  ${isCounter ? `<div class="card-counter-sparkle-badge">⚡ 克制</div>` : ''}
                  <div class="card-crest-icon">${c.icon}</div>
                  <div class="card-title-en">${c.en}</div>
                  <div class="card-title-cn">${c.cn}</div>
                  <div class="card-badge-val num">${this.getCardBadgeVal(c)}</div>
                  <button class="card-peek-btn" onclick="event.stopPropagation(); window.audioEngine?.speak('${speakTxt}'); window.ui?.showToast('📖 ${c.en} ${c.phonetic || ''} · ${c.cn} (${c.phonics || ''})', '🔈');" title="听发音与词义">ⓘ</button>
                </div>
              `;
            }).join('')}
          </div>
          ${this.hand.length > 4 ? `
            <div class="card-hand-deck" style="padding-top:4px;">
              ${this.hand.slice(4).map((cid, offset) => {
                const idx = offset + 4;
                const c = this.getCard(cid);
                if (!c) return '';
                const baseId = this.getCardBaseId(c);
                const isUpgraded = !!(c.isUpgraded || cid.endsWith('+'));
                const canPlay = !this.isEnemyActing && (c.isXCost ? this.heroEnergy > 0 : this.heroEnergy >= c.cost);
                const isCounter = this.enemy.intent && Array.isArray(this.enemy.intent.counterWords) && (this.enemy.intent.counterWords.includes(baseId) || this.enemy.intent.counterWords.includes(cid));
                const speakTxt = this.getCardSpeakText(c).replace(/'/g, "\\'");

                return `
                  <div class="tactical-card hand-card-item is-${c.type} ${isUpgraded ? 'is-upgraded' : ''} ${canPlay ? 'can-play' : 'no-energy'} ${isCounter ? 'is-counter-ready' : ''}" 
                       onclick="window.cardBattle.playCard(${idx})"
                       title="${c.desc}">
                    <div class="card-cost-badge num">${c.isXCost ? 'X' : c.cost}⚡</div>
                    ${isUpgraded ? '<div class="card-upgraded-tag">✨+</div>' : ''}
                    ${isCounter ? `<div class="card-counter-sparkle-badge">⚡ 克制</div>` : ''}
                    <div class="card-crest-icon">${c.icon}</div>
                    <div class="card-title-en">${c.en}</div>
                    <div class="card-title-cn">${c.cn}</div>
                    <div class="card-badge-val num">${this.getCardBadgeVal(c)}</div>
                    <button class="card-peek-btn" onclick="event.stopPropagation(); window.audioEngine?.speak('${speakTxt}'); window.ui?.showToast('📖 ${c.en} ${c.phonetic || ''} · ${c.cn} (${c.phonics || ''})', '🔈');" title="听发音与词义">ⓘ</button>
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}
        </div>
      `;
    }
  }

  /**
   * 检查并高亮【结束回合】按钮指引
   */
  checkEndTurnGuidance() {
    const hasPlayableCard = this.hand.some(cid => {
      const c = this.cardDatabase[cid];
      if (!c) return false;
      if (c.isXCost) return this.heroEnergy > 0;
      return this.heroEnergy >= c.cost;
    });
    const btn = document.querySelector('.btn-end-turn');
    if (btn && (!hasPlayableCard || this.heroEnergy === 0) && !this.isEnemyActing) {
      btn.classList.add('pulse-urgent');
      if (!btn.querySelector('.end-turn-tip-bubble')) {
        const bubble = document.createElement('span');
        bubble.className = 'end-turn-tip-bubble';
        bubble.textContent = '⚡ 结束出牌';
        btn.appendChild(bubble);
      }
    }
  }

  getCardBadgeVal(c) {
    if (!c) return '✨ 战术';
    if (c.isXCost) return '🌪️ X段斩';
    if (c.doubleBlock) return '🏰 护甲x2';
    if (c.applyVulnerable) return `💢 易伤${c.applyVulnerable}`;
    if (c.applyWeak) return `🥀 虚弱${c.applyWeak}`;
    if (c.applyPoison) return `🧪 剧毒${c.applyPoison}`;
    if (c.applyStrength) return `💪 力量+${c.applyStrength}`;
    if (c.applyMetallicize) return `🛡️ 金属+${c.applyMetallicize}`;
    if (c.applyThorns) return `🌵 荆棘+${c.applyThorns}`;
    if (c.disarm) return `✋ 缴械-${c.disarm}`;
    const heroStr = this.heroStrength || 0;
    if (c.dmg && c.block) return `⚔️${c.dmg + heroStr} 🛡️${c.block}`;
    if (c.heal && c.block) return `💚${c.heal} 🛡️${c.block}`;
    if (c.dmg) return `⚔️ ${c.dmg + heroStr}${c.pierce ? ' 破甲' : ''}`;
    if (c.block) return `🛡️ +${c.block}`;
    if (c.heal) return `💚 +${c.heal}`;
    if (c.draw) return `🎴 +${c.draw}`;
    return '✨ 战术';
  }

  getHeroElem() {
    return document.getElementById('siege-side-hero') || document.body;
  }

  getEnemyElem() {
    return document.getElementById('siege-side-enemy') || document.body;
  }

  triggerVfx(type) {
    const vfx = document.getElementById('siege-impact-vfx');
    if (!vfx) return;
    vfx.className = `siege-impact-vfx ${type}`;
    vfx.classList.remove('hidden');
    setTimeout(() => vfx.classList.add('hidden'), 350);
  }

  shakeElement(el) {
    if (!el) return;
    el.classList.add('shake-anim');
    setTimeout(() => el.classList.remove('shake-anim'), 350);
  }

  flashEnergyWarning() {
    const orb = document.getElementById('card-energy-orb');
    if (orb) {
      orb.classList.add('energy-shortage-flash');
      setTimeout(() => orb.classList.remove('energy-shortage-flash'), 400);
    }
  }

  showFloatingNumber(parent, text, className) {
    if (!parent) return;
    const fct = document.createElement('div');
    fct.className = `floating-combat-text ${className}`;
    fct.textContent = text;
    parent.appendChild(fct);
    setTimeout(() => fct.remove(), 750);
  }
}

// 挂载全局单例
window.cardBattle = new CardBattleEngine();
