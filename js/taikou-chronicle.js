/**
 * 太阁英语立志传 v57 · 战国大地图与 32 幕《新史太阁记 · 丰臣家族》双人对手戏正传
 * 全员 5 大原著立绘（宁宁 / 官兵卫 / 家康 / 清正 / 小六）实装，32 幕均含真实史实小典故，
 * 10 幕巅峰名场面内嵌可点读中英互动抉择。
 */

(function() {
  const P = {
    hero: 'assets/portraits/tokichiro.jpg',
    nobunaga: 'assets/portraits/nobunaga.jpg',
    toshiie: 'assets/portraits/toshiie.jpg',
    koroku: 'assets/portraits/koroku.jpg',
    hanbei: 'assets/portraits/hanbei.jpg',
    hidenaga: 'assets/portraits/hidenaga.jpg',
    nene: 'assets/portraits/nene.jpg',
    kanbei: 'assets/portraits/kanbei.jpg',
    ieyasu: 'assets/portraits/ieyasu.jpg',
    kiyomasa: 'assets/portraits/kiyomasa.jpg',
    rikyu: 'assets/portraits/rikyu.jpg',
    sokyu: 'assets/portraits/sokyu.jpg',
    shingen: 'assets/portraits/shingen.jpg',
    masamune: 'assets/portraits/masamune.jpg'
  };

  window.TAIKOU_MAP_REGIONS = [
    { id: 'owari_kinki', name: '尾张·美浓·近畿', unlockChapter: 1, fogX: 50, fogY: 56 },
    { id: 'chugoku_shikoku', name: '中国·四国', unlockChapter: 9, fogX: 25, fogY: 67 },
    { id: 'koshin_hokuriku', name: '甲信·北陆', unlockChapter: 17, fogX: 66, fogY: 36 },
    { id: 'kanto_tokai', name: '关东·东海', unlockChapter: 21, fogX: 73, fogY: 59 },
    { id: 'oshu_kyushu', name: '奥州·九州', unlockChapter: 25, fogX: 80, fogY: 28 }
  ];

  window.TAIKOU_MAP_CITIES = [
    {
      id: 'kiyosu', name: '清洲城', region: 'owari_kinki', unlockChapter: 2, x: 58, y: 68, themeIdx: 1,
      sceneLabel: '尾张晴樱', hostName: '织田信长', hostTitle: '尾张大将',
      hostPortrait: P.nobunaga, greeting: '来了？今天把这批词斩干净！',
      dojoSkill: 'bamboo', dojoLabel: '剑术斩竹'
    },
    {
      id: 'sunomata', name: '墨俣城', region: 'owari_kinki', unlockChapter: 6, x: 54, y: 56, themeIdx: 2,
      sceneLabel: '落日河岸', hostName: '蜂须贺小六', hostTitle: '川并众首领',
      hostPortrait: P.koroku, greeting: '圆木备好了，趁天黑一起垒城！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    },
    {
      id: 'gifu', name: '岐阜城', region: 'owari_kinki', unlockChapter: 7, x: 56, y: 45, themeIdx: 3,
      sceneLabel: '山城朗空', hostName: '竹中半兵卫', hostTitle: '今孔明',
      hostPortrait: P.hanbei, greeting: '急什么，先开口把音读准。',
      dojoSkill: 'speech', dojoLabel: '辩才跟读'
    },
    {
      id: 'sakai', name: '界港', region: 'owari_kinki', unlockChapter: 1, x: 41, y: 75, themeIdx: 4,
      sceneLabel: '界港夜灯', hostName: '津田宗及', hostTitle: '界港豪商',
      hostPortrait: P.sokyu, greeting: '货船刚到港，试试听音打靶？',
      dojoSkill: 'gun', dojoLabel: '铁炮打靶', hasMarket: true
    },
    {
      id: 'kyoto', name: '京之町', region: 'owari_kinki', unlockChapter: 5, x: 43, y: 56, themeIdx: 1,
      sceneLabel: '古都茶庭', hostName: '千利休', hostTitle: '天下茶圣',
      hostPortrait: P.rikyu, greeting: '坐下喝碗茶，用英语聊两句。',
      dojoSkill: 'tea', dojoLabel: '茶道奉茶'
    },
    {
      id: 'nagahama', name: '长浜城', region: 'owari_kinki', unlockChapter: 4, x: 47, y: 42, themeIdx: 3,
      sceneLabel: '湖畔竹林', hostName: '宁宁', hostTitle: '北政所',
      hostPortrait: P.nene, greeting: '虎之助和市松都来练字啦，一起吧！',
      dojoSkill: 'ninja', dojoLabel: '忍术翻牌', hasBlitz: true
    },
    {
      id: 'himeji', name: '姬路城', region: 'chugoku_shikoku', unlockChapter: 14, x: 39, y: 52, themeIdx: 2,
      sceneLabel: '白鹭夕霞', hostName: '黑田官兵卫', hostTitle: '播州奇才',
      hostPortrait: P.kanbei, greeting: '这城借你当西征大本营！',
      dojoSkill: 'speech', dojoLabel: '辩才跟读'
    },
    {
      id: 'okayama', name: '冈山城', region: 'chugoku_shikoku', unlockChapter: 15, x: 34, y: 62, themeIdx: 2,
      sceneLabel: '乌城晚照', hostName: '宇喜多秀家', hostTitle: '备前少年',
      hostPortrait: P.toshiie, greeting: '义父放心，我守着这儿呢！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    },
    {
      id: 'hiroshima', name: '广岛城', region: 'chugoku_shikoku', unlockChapter: 16, x: 26, y: 61, themeIdx: 3,
      sceneLabel: '濑户海风', hostName: '毛利辉元', hostTitle: '安艺大名',
      hostPortrait: P.shingen, greeting: '想过濑户内海，先听响再开枪！',
      dojoSkill: 'gun', dojoLabel: '铁炮打靶'
    },
    {
      id: 'kochi', name: '高知城', region: 'chugoku_shikoku', unlockChapter: 25, x: 31, y: 76, themeIdx: 4,
      sceneLabel: '南海夜潮', hostName: '长宗我部元亲', hostTitle: '土佐霸主',
      hostPortrait: P.masamune, greeting: '海风大，出刀可得比平时快！',
      dojoSkill: 'bamboo', dojoLabel: '剑术斩竹'
    },
    {
      id: 'kanazawa', name: '金泽城', region: 'koshin_hokuriku', unlockChapter: 21, x: 55, y: 33, themeIdx: 3,
      sceneLabel: '北陆晴雪', hostName: '前田利家', hostTitle: '加贺百万石',
      hostPortrait: P.toshiie, greeting: '老伙计，比比咱俩谁斩得准！',
      dojoSkill: 'bamboo', dojoLabel: '剑术斩竹'
    },
    {
      id: 'ueda', name: '上田城', region: 'koshin_hokuriku', unlockChapter: 17, x: 64, y: 43, themeIdx: 2,
      sceneLabel: '信浓秋枫', hostName: '真田昌幸', hostTitle: '上田军师',
      hostPortrait: P.hanbei, greeting: '记性不好，可破不了我的翻牌阵。',
      dojoSkill: 'ninja', dojoLabel: '忍术翻牌'
    },
    {
      id: 'kai', name: '甲斐', region: 'koshin_hokuriku', unlockChapter: 19, x: 65, y: 55, themeIdx: 2,
      sceneLabel: '甲斐夕照', hostName: '武田信玄', hostTitle: '甲斐之虎',
      hostPortrait: P.shingen, greeting: '不动如山，听清再动！',
      dojoSkill: 'gun', dojoLabel: '铁炮打靶'
    },
    {
      id: 'osaka', name: '大坂城', region: 'kanto_tokai', unlockChapter: 23, x: 49, y: 68, themeIdx: 1,
      sceneLabel: '黄金天守', hostName: '丰臣秀吉', hostTitle: '大坂城主',
      hostPortrait: P.hero, greeting: '这就是咱们亲手盖起来的天下雄城！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城', isHomeCastle: true
    },
    {
      id: 'odawara', name: '小田原城', region: 'kanto_tokai', unlockChapter: 29, x: 66, y: 69, themeIdx: 4,
      sceneLabel: '相模夜灯', hostName: '北条氏政', hostTitle: '相模狮子',
      hostPortrait: P.shingen, greeting: '坚城在前，看你一夜能不能造出新墙！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    },
    {
      id: 'edo', name: '江户城', region: 'kanto_tokai', unlockChapter: 24, x: 73, y: 57, themeIdx: 3,
      sceneLabel: '关东海晴', hostName: '德川家康', hostTitle: '三河名将',
      hostPortrait: P.ieyasu, greeting: '沉住气，喝口热茶再慢慢答。',
      dojoSkill: 'tea', dojoLabel: '茶道奉茶'
    },
    {
      id: 'sendai', name: '仙台城', region: 'oshu_kyushu', unlockChapter: 30, x: 74, y: 40, themeIdx: 3,
      sceneLabel: '奥州飞雪', hostName: '伊达政宗', hostTitle: '独眼龙',
      hostPortrait: P.masamune, greeting: '晚来一步，让我听听你的英语口音！',
      dojoSkill: 'speech', dojoLabel: '辩才跟读'
    },
    {
      id: 'kumamoto', name: '熊本城', region: 'oshu_kyushu', unlockChapter: 26, x: 20, y: 73, themeIdx: 2,
      sceneLabel: '肥后赤霞', hostName: '加藤清正', hostTitle: '筑城虎将',
      hostPortrait: P.kiyomasa, greeting: '石垣要砌得牢，字母一个也不能漏！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    }
  ];

  window.TAIKOU_LIFE_STAGES = [
    {
      stageIdx: 0, startChapter: 1, endChapter: 8,
      name: '木下藤吉郎', tierLabel: '草鞋足轻',
      ultId: '', ultName: '', ultDesc: '无大招，先把基本功练扎实',
      coronationNote: '背着草鞋踏上战国征途'
    },
    {
      stageIdx: 1, startChapter: 9, endChapter: 16,
      name: '羽柴秀吉', tierLabel: '一国大将',
      ultId: 'sunomata_wall', ultName: '墨俣筑壁', ultDesc: '挡 1 次答错并挑飞 1 个错项',
      coronationNote: '改姓羽柴，独当一面镇守近江！'
    },
    {
      stageIdx: 2, startChapter: 17, endChapter: 24,
      name: '羽柴筑前守', tierLabel: '天下栋梁',
      ultId: 'chugoku_rush', ultName: '中国大返还', ultDesc: '下 3 题一闪窗口 +2 秒且各 +2 贯',
      coronationNote: '千里回师，执掌天下大局！'
    },
    {
      stageIdx: 3, startChapter: 25, endChapter: 32,
      name: '丰臣秀吉', tierLabel: '天下太阁',
      ultId: 'tenka_decree', ultName: '天下人号令', ultDesc: '定身 4 秒、破雾破甲并 +25% 金判',
      coronationNote: '一统六十余州，登顶天下太阁！'
    }
  ];

  function skillIcon(skillId) {
    return { gun: '🔫', castle: '🏯', ninja: '🥷', speech: '🗣️', bamboo: '🎋', tea: '🍵', sword: '⚡' }[skillId] || '🎮';
  }

  function dNpc(speaker, portraitKey, text) {
    return { side: 'npc', speaker, portrait: P[portraitKey] || P.nobunaga, text };
  }

  function dHero(stageIdx, text) {
    const names = ['藤吉郎', '秀吉', '筑前守', '丰臣秀吉'];
    return { side: 'hero', speaker: names[stageIdx] || '藤吉郎', portrait: P.hero, text };
  }

  // 生成每幕 4 折带双人对手戏（dialogues）的结构
  function mkBeats(stageIdx, speaker, portraitKey, skillId, defs) {
    const kinds = ['rush', 'rush', 'dojo', 'siege'];
    return defs.map((item, idx) => {
      const [title, npcLine, heroReply, endLine] = item;
      const dialogues = [
        dNpc(speaker, portraitKey, npcLine),
        dHero(stageIdx, heroReply)
      ];
      if (endLine && idx === 3) {
        dialogues.push(dNpc(speaker, portraitKey, '赢了这场，我就佩服你！'));
      }
      return {
        idx,
        kind: kinds[idx],
        skillId: kinds[idx] === 'dojo' ? skillId : undefined,
        title,
        speaker,
        portrait: P[portraitKey] || P.nobunaga,
        line: npcLine,
        endLine: endLine || '',
        icon: kinds[idx] === 'siege' ? '👑' : (kinds[idx] === 'dojo' ? skillIcon(skillId) : '⚔️'),
        dialogues
      };
    });
  }

  window.TAIKOU_CHRONICLE = [
    // --- 第一篇：木下藤吉郎 · 尾张草鞋起家 (1-8 幕) ---
    {
      id: 1, stageIdx: 0, cityId: 'sakai', title: '商人圣',
      summary: '跟着商队叫卖木棉针，小毛孩主意多，从不绝望。',
      historyFact: '秀吉少年时曾做过针线行商，练出敏锐观察力。',
      riddle: {
        beatIdx: 0,
        question: '萱津集市上，西洋商客指着木棉针问：',
        enText: 'How much?',
        enSpeak: 'How much?',
        options: [
          { label: 'Two coins, please!', correct: true },
          { label: 'Good night!', correct: false },
          { label: 'I am sleeping.', correct: false }
        ],
        praise: '机灵！做买卖就是要听懂别人问价！'
      },
      beats: mkBeats(0, '津田宗及', 'sokyu', 'gun', [
        ['萱津赶集', '想跟商队混饭吃？先把货名认全！', '放心吧老板，我看一眼就能记住！'],
        ['叫卖木棉针', '吆喝声要亮，客人才能掏钱！', '好针好线，走过路过别错过！'],
        ['港边听音试枪', '商船刚卸货，去靶场听音练枪！', '听响开火？正好练练我的耳朵！'],
        ['赚下第一桶金', '算清账目闯过关，准备奔清洲！', '干得漂亮，第一桶金归你了！', '小子够机灵，第一桶金归你了！']
      ])
    },
    {
      id: 2, stageIdx: 0, cityId: 'kiyosu', title: '骏府学艺',
      summary: '攒下盘缠买甲胄，见识过远州大城后投奔尾张。',
      historyFact: '秀吉早年侍奉松下嘉兵卫，受托买甲后立志出仕。',
      riddle: {
        beatIdx: 0,
        question: '嘉兵卫把六两银子交给藤吉郎买铠甲，考验的是什么？',
        enText: 'trust',
        enSpeak: 'trust',
        options: [
          { label: '信任', correct: true },
          { label: '睡觉', correct: false },
          { label: '下雨', correct: false }
        ],
        praise: '对！别人信你，比六两银子还金贵。'
      },
      beats: mkBeats(0, '织田信长', 'nobunaga', 'bamboo', [
        ['购置旧铠甲', '穿得像样点了，跟我跑一趟山道。', '这是攒了半年的钱换的！'],
        ['投奔清洲城', '敢来我织田家门前自荐，胆子不小。', '主公给我一次机会，绝不让您亏！'],
        ['校场初试木刀', '刚学的词别忘，划开竹筒让我瞧瞧！', '看好了，一刀两断！'],
        ['入门校场考', '接下守门校尉三招，才算真入门！', '拼尽全力也要留下！', '手脚利索，留下来当差吧！']
      ])
    },
    {
      id: 3, stageIdx: 0, cityId: 'kiyosu', title: '提葫芦暖草鞋',
      summary: '怀揣草鞋替信长暖鞋，三日修好百步清洲城墙。',
      historyFact: '「怀暖草鞋」是秀吉最出名的细心忠勤典故。',
      bondReward: { generalId: 'toshiie', cardId: 'c_toshiie', label: '获赠前田利家名将札 + 招募 7 折！' },
      riddle: {
        beatIdx: 0,
        question: '雪夜里，哪个英文词形容信长摸到草鞋的感觉？',
        enText: 'warm',
        enSpeak: 'warm',
        options: [
          { label: 'warm（暖和的）', correct: true },
          { label: 'cold（冰冷的）', correct: false },
          { label: 'sad（伤心的）', correct: false }
        ],
        praise: '哈哈，暖乎乎的草鞋一下子就逗乐了信长！'
      },
      beats: mkBeats(0, '织田信长', 'nobunaga', 'ninja', [
        ['雪夜暖草鞋', '这草鞋怎么热乎乎的？你倒会动脑筋。', '天太冷，小人怕凉了主公脚！'],
        ['提葫芦跟跑', '紧跟着我！掉队可没赏钱！', '主公放心，我跑得比野兔还快！'],
        ['清洲翻牌点卯', '人多事杂，翻牌记住每张熟脸！', '交给我，一双不漏全记下！'],
        ['三日修城墙', '塌了百步墙？三天之内给我修结实！', '多给点工钱，大伙干得飞快！', '真叫你修好了！利家，快认识这小子！']
      ])
    },
    {
      id: 4, stageIdx: 0, cityId: 'nagahama', title: '老马写「木下」',
      summary: '骑耕地老马踩草绳回中村，树枝写姓拉弟弟小一郎入伙。',
      historyFact: '丰臣秀长是秀吉异父弟，一生稳重辅佐兄长。',
      riddle: {
        beatIdx: 0,
        question: '藤吉郎在地上写出「木下」，想喊回中村的亲人是谁？',
        enText: 'brother',
        enSpeak: 'brother',
        options: [
          { label: 'brother（弟弟）', correct: true },
          { label: 'teacher（老师）', correct: false },
          { label: 'rabbit（兔子）', correct: false }
        ],
        praise: '兄弟同心，才撑起了后来的丰臣家！'
      },
      beats: mkBeats(0, '羽柴秀长', 'hidenaga', 'speech', [
        ['老马踩草绳', '哇，骑耕地马回村的是哥哥藤吉郎吗？', '嘿嘿，好歹也是能骑马的军官啦！'],
        ['树枝写木下', '这是什么字？', '木头的木，上下的下！咱家也有姓啦！'],
        ['开口喊兄长', '跟我念准这些词，进城好当帮手！', '小一郎学得真快，一起去闯！'],
        ['兄弟齐出发', '稳扎稳打，护着哥哥打赢第一场硬仗！', '好！咱兄弟一个冲锋一个管家！', '哥哥往前冲，后方账本交给我！']
      ])
    },
    {
      id: 5, stageIdx: 0, cityId: 'kyoto', title: '排房娶宁宁',
      summary: '在简易排房迎娶爽直尾张姑娘宁宁，小两口共闯前程。',
      historyFact: '宁宁后来封北政所，操尾张方言待人爽直宽厚。',
      beats: mkBeats(0, '宁宁', 'nene', 'tea', [
        ['简陋排房', '屋子虽小，收拾干净就能住！', '有你在，比大城池还暖和！'],
        ['新妇备茶席', '亲友都来贺喜了，礼数可不能丢！', '我来烧水，你负责招呼大家！'],
        ['新婚敬茶对答', '端稳茶碗，用英语陪宾客聊两句！', '好嘞，看我稳稳当当奉茶！'],
        ['桶狭间捷报', '暴雨突袭，护送前锋报回大捷！', '这下咱们的小家越过越红火！', '夫妻同心，往后日子红火得很！']
      ])
    },
    {
      id: 6, stageIdx: 0, cityId: 'sunomata', title: '墨俣圆木寨',
      summary: '联手蜂须贺小六与弟弟小一郎，一夜原木筑寨接家人来住。',
      historyFact: '墨俣寨多为带皮圆木拼搭的野战寨，非高耸石城。',
      bondReward: { generalId: 'koroku', cardId: 'c_koroku', label: '获赠小六名将札 + 招募 7 折！' },
      riddle: {
        beatIdx: 0,
        question: '怎样才能一夜把大批原木运到敌岸墨俣滩？',
        enText: 'river',
        enSpeak: 'river',
        options: [
          { label: 'river（顺河漂下）', correct: true },
          { label: 'window（从窗户搬）', correct: false },
          { label: 'pencil（用铅笔画）', correct: false }
        ],
        praise: '高招！借水力搬圆木，小六佩服得五体投地！'
      },
      beats: mkBeats(0, '蜂须贺小六', 'koroku', 'castle', [
        ['夜访川并众', '帮你在敌岸筑城？先让我看看本事！', '小六大哥，借你手下好汉一晚！'],
        ['上游放原木', '趁夜把带皮圆木顺河漂到墨俣滩！', '大家齐心，天亮前一定运到位！'],
        ['一夜垒词砖', '把单词砖一块不漏砌上寨墙！', '看好了，墨俣一夜城这就起来！'],
        ['迎家人入新寨', '击退夜袭，请母亲和宁宁来享福！', '有这新家，再苦也值得！', '这寨子结实！往后我小六跟定你了！']
      ])
    },
    {
      id: 7, stageIdx: 0, cityId: 'gifu', title: '三顾半兵卫',
      summary: '挑着真桑瓜用诚意与奇谋打动天才军师竹中半兵卫。',
      historyFact: '半兵卫曾率十余人奇袭稻叶山城，智谋闻名战国。',
      bondReward: { generalId: 'hanbei', cardId: 'c_hanbei', label: '获赠半兵卫名将札 + 招募 7 折！' },
      riddle: {
        beatIdx: 0,
        question: '藤吉郎挑着美浓特产去拜访半兵卫，它是什么？',
        enText: 'sweet melon',
        enSpeak: 'sweet melon',
        options: [
          { label: '甜瓜（真桑瓜）', correct: true },
          { label: '雨伞', correct: false },
          { label: '书包', correct: false }
        ],
        praise: '诚意加美食，连清高的天才军师都笑了！'
      },
      beats: mkBeats(0, '竹中半兵卫', 'hanbei', 'ninja', [
        ['真桑瓜敲门', '送瓜来请我出山？你这猴子有点意思。', '美浓真桑瓜甜得很，边吃边聊！'],
        ['纸上谈兵法', '光靠蛮力赢不了，先看清字义破绽！', '请军师指点，我学得很快！'],
        ['八阵翻牌考', '把这 12 张词牌全配对，我就跟你走！', '瞧好吧，一对不漏全翻开！'],
        ['智破山门关', '按我的奇策破阵，取下山道关卡！', '有半兵卫坐镇，心里踏实！', '好脑筋！我竹中半兵卫愿效微劳。']
      ])
    },
    {
      id: 8, stageIdx: 0, cityId: 'gifu', title: '智取稻叶山',
      summary: '巧夺美浓主城稻叶山，改名岐阜，藤吉郎一跃成为重臣。',
      historyFact: '1567年信长攻克稻叶山后改名岐阜，取周文王起岐山之意。',
      beats: mkBeats(0, '竹中半兵卫', 'hanbei', 'gun', [
        ['潜入后山道', '敌将睡得正香，咱们悄悄绕到山背。', '脚下踩稳，别弄出动静！'],
        ['火光作信号', '听我号令，一齐打响火绳枪吓乱敌阵！', '收到，全队屏住呼吸等号令！'],
        ['山腰听音齐射', '凭听觉点中目标，绝不误伤友军！', '耳聪目明，一枪一个！'],
        ['岐阜城主决战', '撞开稻叶山大手门，改写天下版图！', '拿下美浓，天下就在眼前！', '从今日起，你就是羽柴秀吉！']
      ])
    },

    // --- 第二篇：羽柴秀吉 · 近江到播州 (9-16 幕) ---
    {
      id: 9, stageIdx: 1, cityId: 'nagahama', title: '琵琶湖善祥房',
      summary: '改姓羽柴！湖畔抢占要塞，金崎殿后死里逃生。',
      historyFact: '「羽柴」取自丹羽长秀与柴田胜家二将之姓。',
      beats: mkBeats(1, '羽柴秀长', 'hidenaga', 'bamboo', [
        ['湖畔抢要塞', '近江良田八十万石，守住就能起飞！', '从今天起，咱家改姓羽柴！'],
        ['金崎接重任', '信长主力撤退，殿后重担交给我们兄弟！', '稳住阵脚，绝不丢下一个人！'],
        ['竹林截杀追兵', '手起刀落斩竹开道，掩护全军撤回！', '跟我冲，撕开一条生路！'],
        ['突围善祥房', '冲破围堵，平安回到近江！', '大难不死，必有后福！', '改姓羽柴第一仗，赢得漂亮！']
      ])
    },
    {
      id: 10, stageIdx: 1, cityId: 'nagahama', title: '姊川破小谷',
      summary: '与浅井家硬碰硬交战，攻克小谷城初封一城之主。',
      historyFact: '攻破小谷城后，秀吉首次获封北近江独立城主。',
      beats: mkBeats(1, '前田利家', 'toshiie', 'gun', [
        ['姊川河畔布阵', '河水涨了，听清命令再冲锋！', '利家，帮我压住右翼！'],
        ['攀登小谷山道', '山城陡峭，每一步都得稳稳当当。', '慢慢来，一定能爬上去！'],
        ['山谷听音狙击', '大雾锁山，全靠耳朵瞄准敌靶！', '听清楚发音，准星稳得很！'],
        ['小谷城决战', '撞开大手门，迎接你的第一座城！', '总算有自己的城池了！', '干得好，羽柴大人封城主啦！']
      ])
    },
    {
      id: 11, stageIdx: 1, cityId: 'nagahama', title: '长浜育英才',
      summary: '《丰臣家族》名场面！宁宁一眼相中少年清正与正则。',
      historyFact: '加藤清正与福岛正则自幼得宁宁照料培养成才。',
      riddle: {
        beatIdx: 0,
        question: '宁宁称赞虎之助（清正）和市松（正则）将来必成大器，他们很：',
        enText: 'brave',
        enSpeak: 'brave',
        options: [
          { label: 'brave（勇敢的）', correct: true },
          { label: 'sleepy（困倦的）', correct: false },
          { label: 'shy（害羞的）', correct: false }
        ],
        praise: '眼光真毒！这俩小子后来成了贱岳七本枪！'
      },
      beats: mkBeats(1, '宁宁', 'nene', 'ninja', [
        ['宁宁点名少年', '虎之助和市松机灵着呢，可得好好教！', '听夫人的，先让他们多读书！'],
        ['城下设学堂', '打仗要猛，识字念英语同样要强！', '少年们，别光顾着舞枪啦！'],
        ['少年翻牌选拔', '考验眼力和记性，全配对才算合格！', '谁最快配完谁当队长！'],
        ['新兵试合演练', '带少年们打赢模拟守城战！', '有这群好苗子，丰臣家稳了！', '丰臣家往后的栋梁，就从这儿长大了！']
      ])
    },
    {
      id: 12, stageIdx: 1, cityId: 'kiyosu', title: '长筱三段枪',
      summary: '见识织田铁炮三段击威力，领悟新式战法。',
      historyFact: '长筱合战中织田联军巧用马防栅与火枪大破骑兵。',
      bondReward: { generalId: 'nobunaga', cardId: 'c_nobunaga', label: '获赠信长名将札 + 招募 7 折！' },
      beats: mkBeats(1, '织田信长', 'nobunaga', 'gun', [
        ['搭建马防栅', '赤备骑兵来势凶，先立起坚固木栅！', '木栅已立牢，万无一失！'],
        ['分列三排火枪', '一排装填、一排瞄准、一排开火！', '轮番射击，敌人连喘气机会都没！'],
        ['铁炮听音连射', '跟着节拍听词开火，打出三段威力！', '看我一轮接一轮全命中！'],
        ['击破赤备大军', '顶住骑兵猛冲，拿下关键大胜！', '新时代的战法，我学到了！', '看懂了吗？天下就要变天了！']
      ])
    },
    {
      id: 13, stageIdx: 1, cityId: 'kyoto', title: '安土盛典',
      summary: '琵琶湖畔天守落成，秀吉奉命西征播州开拓新天地。',
      historyFact: '安土城是日本第一座宏伟多层天守城堡。',
      beats: mkBeats(1, '千利休', 'rikyu', 'tea', [
        ['仰望安土天守', '金光闪闪的新城，人人都在赞叹。', '将来我也要盖一座更壮观的！'],
        ['领受西征军令', '出发前喝一碗热茶，定定心神。', '茶香真好，浑身都是干劲！'],
        ['盛典英语茶话', '宾客来自四方，用对句答礼！', '听清问句，大方应答！'],
        ['西征誓师出发', '打通西行要道，进军播州！', '西边天地广阔，我来啦！', '西边天地广阔，放手去闯吧！']
      ])
    },
    {
      id: 14, stageIdx: 1, cityId: 'himeji', title: '奇人官兵卫',
      summary: '播州结识智囊黑田官兵卫，获赠白鹭姬路城作西征基地。',
      historyFact: '黑田官兵卫献出自家姬路城，助秀吉站稳西国。',
      beats: mkBeats(1, '黑田官兵卫', 'kanbei', 'speech', [
        ['初见官兵卫', '把自家城池直接让给您，可算胆大？', '官兵卫，这份情谊我记一辈子！'],
        ['共绘西征地图', '嘴上说得准，兵令才能传得快。', '你出主意，我来跑腿落实！'],
        ['城楼开口议兵', '大声读出军令词，全军齐响应！', '看我的口音够不够响亮！'],
        ['立营白鹭城', '稳住播州各路豪强，打开西征局面！', '双兵卫合璧，天下谁能挡？', '有您在，西边再无后顾之忧！']
      ])
    },
    {
      id: 15, stageIdx: 1, cityId: 'okayama', title: '禅高西洋风',
      summary: '《新史太阁记》下册精华！播州吹进欧罗巴新风，秀吉学西洋话！',
      historyFact: '战国后期西洋怀表、地球仪与外语开始传入日本。',
      riddle: {
        beatIdx: 0,
        question: '西洋商客伸出手微笑打招呼，哪句英文最礼貌地道？',
        enText: 'Nice to meet you!',
        enSpeak: 'Nice to meet you!',
        options: [
          { label: 'Nice to meet you!', correct: true },
          { label: 'Go away!', correct: false },
          { label: 'No apple!', correct: false }
        ],
        praise: '学好外语交朋友，比带一千个兵还管用！'
      },
      beats: mkBeats(1, '黑田官兵卫', 'kanbei', 'speech', [
        ['欧罗巴新奇物', '商船带来了西洋怀表和世界地图！', '原来海外还有这么大的世界！'],
        ['跟商客学西洋话', '不懂西洋话怎么谈买卖？现在就学！', '教我几句，马上派上用场！'],
        ['开口练西洋句', '大胆开口读，南蛮商人直竖大拇指！', '听好了，我念得可标准啦！'],
        ['打通播磨商路', '凭本事拿下要塞，通商大吉！', '会说英语真方便！', '原来学好外语，比多带一千兵还好用！']
      ])
    },
    {
      id: 16, stageIdx: 1, cityId: 'hiroshima', title: '高松筑水堤',
      summary: '巧计十日筑起长堤引水围高松城，震动中国地方。',
      historyFact: '备中高松城水攻借助梅雨季涨水，十余日筑堤成湖。',
      beats: mkBeats(1, '毛利辉元', 'shingen', 'castle', [
        ['勘察河流水势', '大雨快来了，竟敢筑堤围城？', '多给赏钱，大伙干得比飞还快！'],
        ['悬赏运土石', '人人搬土袋，谁都不敢偷懒。', '只要肯拼，十天就能变出大湖！'],
        ['十日全拼筑堤', '一字不差拼出词砖，把长堤封口！', '最后一袋土压上去，合龙！'],
        ['水围高松城', '大水漫过洼地，不得不坐下来谈和！', '用智慧赢仗，少伤多少人啊！', '羽柴大人，您真成了天下栋梁！']
      ])
    },

    // --- 第三篇：羽柴筑前守 · 逆转天下 (17-24 幕) ---
    {
      id: 17, stageIdx: 2, cityId: 'okayama', title: '本能寺变报',
      summary: '惊闻京都巨变，压住悲痛火速议和准备回师。',
      historyFact: '1582年6月信长遇害，秀吉火速与毛利家达成和议。',
      beats: mkBeats(2, '黑田官兵卫', 'kanbei', 'ninja', [
        ['深夜密使抵达', '出大事了！立刻稳住阵脚别露破绽。', '封锁消息，先与毛利体面求和！'],
        ['迅速签下和约', '爽快谈和，腾出手来东返！', '机不可失，连夜备齐粮草！'],
        ['密令翻牌传讯', '把关键消息配对牢记，绝不泄密！', '一个字都不能漏给敌人！'],
        ['整军待发', '收拢全部兵马，准备千里急行军！', '全军听令，目标京都！', '当机立断，全军听令东返！']
      ])
    },
    {
      id: 18, stageIdx: 2, cityId: 'himeji', title: '中国大返还',
      summary: '暴雨中十日急行军千里回师姬路直扑京都，抢占先机。',
      historyFact: '秀吉军在暴雨中急行军约 200 公里，震惊全战国。',
      beats: mkBeats(2, '羽柴秀长', 'hidenaga', 'sword', [
        ['冒雨狂奔千里', '歇脚喝口热水，天亮继续赶！', '弟兄们再坚持一步，就快到了！'],
        ['姬路开仓发饷', '把库里金银全分给将士，士气爆棚！', '用完再赚，眼下赢下天下要紧！'],
        ['极速冲锋三十秒', '像急行军一样拼手速，连斩闯关！', '看我的，冲出新纪录！'],
        ['抵达京畿前沿', '敌人根本想不到我们这么快！', '这一趟千里奔袭够帅吧！', '十天千里，载入史册！']
      ])
    },
    {
      id: 19, stageIdx: 2, cityId: 'kyoto', title: '山崎天王山',
      summary: '抢先登上天王山制高点，赢下决定天下的关键一战。',
      historyFact: '「天王山」从此成为日本语里「决定胜负关键」的代称。',
      beats: mkBeats(2, '千利休', 'rikyu', 'bamboo', [
        ['抢占天王山', '谁先占住山顶，谁就能赢下全局！', '抢先一步，胜算就大一半！'],
        ['列阵迎敌锋', '暴雨停了，太阳照亮旗帜！', '各队就位，随我一口气冲下去！'],
        ['竹林快刀突击', '刀锋不停，一口气劈开敌阵！', '划开障碍，势不可挡！'],
        ['天王山大决战', '破开防线，掌控京都！', '天下大势就此定音！', '胜负已分，天下目光全聚在您身上了！']
      ])
    },
    {
      id: 20, stageIdx: 2, cityId: 'kiyosu', title: '清洲大评定',
      summary: '老友旧臣齐聚清洲城，靠洞察力与口才赢得全场支持。',
      historyFact: '清洲会议确立了秀吉在织田旧臣中的主导地位。',
      beats: mkBeats(2, '前田利家', 'toshiie', 'speech', [
        ['旧臣重聚清洲', '大伙各有主意，看你怎么开口说服他们！', '老朋友，替我多说句公道话！'],
        ['抱出幼主安人心', '说话坦荡诚恳，大家自然信服你。', '坦坦荡荡，心里有底就不怕！'],
        ['评定所大辩才', '大声读出关键句，压住全场质疑！', '听清楚，我的方案最稳妥！'],
        ['赢得评定大势', '闯过唇枪舌剑，拿下主导权！', '利家，谢谢你一直信我！', '利家叹气笑说：真服了你这猴哥！']
      ])
    },
    {
      id: 21, stageIdx: 2, cityId: 'kanazawa', title: '十三里奔大垣',
      summary: '一夜急行军火速驰援近江，途中收服年轻智囊佐吉与纪之介。',
      historyFact: '美浓大返还沿途百姓点起火把、奉上饭团助军。',
      beats: mkBeats(2, '前田利家', 'toshiie', 'gun', [
        ['夜行十三里', '路边点满火把，家家户户送热饭！', '百姓帮咱们，这仗一定要赢！'],
        ['大谷与石田同行', '年轻的纪之介和佐吉，做事真细心！', '新一代人才越聚越多了！'],
        ['夜路听音警戒', '黑灯瞎火别慌，听声辨敌最稳妥！', '听响打靶，一发不偏！'],
        ['抢回战机', '黎明赶到山脚，把敌人反包围！', '抓紧时机，一举制胜！', '这股干劲，谁挡得住！']
      ])
    },
    {
      id: 22, stageIdx: 2, cityId: 'kanazawa', title: '贱岳七本枪',
      summary: '余吴湖畔逆转决战，宁宁亲手培养的清正与正则一战成名。',
      historyFact: '加藤清正、福岛正则等七名青年因贱岳之战名扬天下。',
      beats: mkBeats(2, '加藤清正', 'kiyomasa', 'bamboo', [
        ['七本枪挺身而出', '大人放心，虎之助一定抢头功！', '宁宁把你们教得真争气！'],
        ['利家识时务退兵', '昔日老友之间留情面，不必拼死。', '利家兄，这份情我铭记在心！'],
        ['七本枪划竹试合', '快刀如风，连斩面前所有障碍！', '看好了，冲破敌阵！'],
        ['贱岳总决战', '破开北陆坚阵，再无强敌挡路！', '从此天下尽在掌握！', '从今天起，天下尽在掌握！']
      ])
    },
    {
      id: 23, stageIdx: 2, cityId: 'osaka', title: '大坂金天守',
      summary: '亲手筑起天下第一雄城大坂城，弟弟秀长镇守大和百万石。',
      historyFact: '秀吉建大坂城以作百年宏基，秀长镇守大和郡山百万石。',
      beats: mkBeats(2, '加藤清正', 'kiyomasa', 'castle', [
        ['平整石山旧址', '我要砌一座百年不倒的巨石城垣！', '好清正，石垣全交给你！'],
        ['秀长坐镇后方', '秀长大人把钱粮安排得井井有条。', '有弟弟稳住后方，我才能放心造城！'],
        ['全拼筑金天守', '把每个字母砖砌牢，顶起黄金屋顶！', '瞧好吧，黄金天守耸起来了！'],
        ['大坂城落成庆典', '迎四方使者入城，开启全新时代！', '看看吧，这可是从草鞋干出来的！', '看看吧，这可是从草鞋干出来的！']
      ])
    },
    {
      id: 24, stageIdx: 2, cityId: 'edo', title: '尾张春风政略',
      summary: '在犬山油菜花田与家康斗智斗勇，最终化干戈为玉帛。',
      historyFact: '小牧长久手对峙后，秀吉以灵活外交促成与家康和解。',
      beats: mkBeats(2, '德川家康', 'ieyasu', 'tea', [
        ['犬山油菜花开', '故乡的春天还是这么亮堂啊。', '打不如和，家康兄来喝杯茶吧！'],
        ['以和为贵递橄榄', '光靠武力不够，能做朋友就别做敌人。', '咱们一起让天下老百姓安生过日子！'],
        ['握手奉茶论天下', '用得体的英语句子化解剑拔弩张！', '茶香一飘，什么火气都散了！'],
        ['两雄和解大势定', '握手言和，准备一统东西南北！', '痛快，天下太平有望了！', '好气度，这下天下太平有望了！']
      ])
    },

    // --- 第四篇：丰臣秀吉 · 天下太阁 (25-32 幕) ---
    {
      id: 25, stageIdx: 3, cityId: 'kochi', title: '四国九州远征',
      summary: '登顶丰臣秀吉！弟弟秀长统兵，一举平定南海四国与九州。',
      historyFact: '秀吉晚年获赐「丰臣」姓氏，成为天下最高掌权者。',
      beats: mkBeats(3, '长宗我部元亲', 'masamune', 'gun', [
        ['渡海进军南海', '风浪虽大，秀长大军稳如泰山。', '我弟弟治军最稳，不信你们瞧！'],
        ['九州诸豪归心', '一路打通海港，旗帜插上南端！', '以礼相待，大家愿意归顺！'],
        ['海防听音炮战', '远距离听音辨靶，一发命中！', '海上风大，耳朵听得更清！'],
        ['平定高知与肥后', '拿下最后关口，天下只差东北！', '恭喜！正式登顶天下太阁！', '恭喜主公，正式登顶天下太阁！']
      ])
    },
    {
      id: 26, stageIdx: 3, cityId: 'kanazawa', title: '黑百合花一朵',
      summary: '《丰臣家族》名场面！宽容收服旧敌佐佐成政，获赠盛夏黑百合。',
      historyFact: '佐佐成政曾是政敌，归顺后献上北陆罕见黑百合花。',
      riddle: {
        beatIdx: 0,
        question: '宁宁收到礼单愣住了，盛夏送来的罕见奇花是什么？',
        enText: 'black lily',
        enSpeak: 'black lily',
        options: [
          { label: '黑百合花', correct: true },
          { label: '黄香蕉', correct: false },
          { label: '蓝铅笔', correct: false }
        ],
        praise: '饶过劲敌反而赢了人心，连珍稀奇花都送上门啦！'
      },
      beats: mkBeats(3, '宁宁', 'nene', 'tea', [
        ['宽恕昔日劲敌', '留成政一命重用他，真大方！', '格局大了，对手也会变朋友！'],
        ['盛夏奇花礼单', '黑颜色的百合花？我没看错吧！', '哈哈，真有这么稀罕的花！'],
        ['赏花茶席对答', '陪大家边赏花边用英语聊家常！', '端起茶碗，开口就有好风度！'],
        ['群雄诚心归附', '不用流血就收下城池，真本事！', '以德服人，这才叫太阁气度！', '格局大了，对手也会变成朋友！']
      ])
    },
    {
      id: 27, stageIdx: 3, cityId: 'kyoto', title: '北野大茶会',
      summary: '携手茶圣千利休广邀天下人，不管贵贱都能来喝茶论英语。',
      historyFact: '1587年北野大茶会允许平民携带一碗一茶自由参与。',
      bondReward: { generalId: '', cardId: 'c_rikyu', label: '获赠千利休「天下茶圣」名将札！' },
      beats: mkBeats(3, '千利休', 'rikyu', 'tea', [
        ['贴出茶会告示', '只要带一只碗来，人人都能喝茶！', '不管身份高低，坐下就是朋友！'],
        ['金茶室迎远客', '茶香飘满北野松林，热闹非凡。', '利休先生，帮我招呼远来的客人！'],
        ['天下第一茶席', '用最地道的英语应答四位宾客！', '泡好茶、说好句，人人开心！'],
        ['礼成敬茶圣', '赢下雅致对答，留下千古佳话！', '谢谢你陪我办成这场盛会！', '好茶！这碗茶香足足能记一百年。']
      ])
    },
    {
      id: 28, stageIdx: 3, cityId: 'kyoto', title: '聚乐第盛景',
      summary: '京中聚乐第落成，天下和平安宁，百姓安居乐业。',
      historyFact: '聚乐第是秀吉在京都修建的奢华宫邸兼政务中心。',
      beats: mkBeats(3, '宁宁', 'nene', 'ninja', [
        ['百官齐聚聚乐第', '各地大名都来作客，张灯结彩！', '和平的日子看着真让人安心！'],
        ['清点四海贡礼', '礼品单写得满满当当，一眼记全！', '放心，每一样都记得清清楚楚！'],
        ['雅室翻牌识宝', '把新词和意思全配对，丝毫不差！', '轻松拿捏，一对不错！'],
        ['守望盛世京城', '护住这难得的和平气象！', '乱世快走到尽头啦！', '乱世快走到尽头了！']
      ])
    },
    {
      id: 29, stageIdx: 3, cityId: 'odawara', title: '小田原一夜城',
      summary: '山头一夜扒掉伪装显露石垣城，震服天下第一坚城小田原。',
      historyFact: '石垣山一夜城约耗时 80 日秘密砌成，完工后才砍树现形。',
      beats: mkBeats(3, '德川家康', 'ieyasu', 'castle', [
        ['石垣山秘密筑城', '拿树木纸墙挡视线，偷偷砌真城！', '等完工撕掉遮布，肯定吓他们一跳！'],
        ['一夜揭幕震敌胆', '天亮一砍树，山顶竟冒出座大城！', '不战而屈人之兵，这才高明！'],
        ['筑城全拼封顶', '一口气拼完单词墙，稳稳落成！', '最后一砖放好，大功告成！'],
        ['关东归于一统', '打开小田原大门，平定关东！', '家康兄，往后关东就托付给你了！', '北条氏政服了：真是神算！']
      ])
    },
    {
      id: 30, stageIdx: 3, cityId: 'sendai', title: '独眼龙归顺',
      summary: '奥州伊达政宗登门拜会，以机智与坦荡折服这位年轻霸主。',
      historyFact: '1590年伊达政宗身着白装束赴小田原向秀吉表示归顺。',
      beats: mkBeats(3, '伊达政宗', 'masamune', 'speech', [
        ['白装束登营', '独眼龙果然够狂，竟只身来见我！', '有胆量！坐下慢慢聊！'],
        ['共赏奥州飞雪', '若早生二十年，我真想争争天下！', '哈哈，留着这股锐气守好奥州吧！'],
        ['太阁面前对答', '大声开口念准词句，赢下双方敬意！', '听听太阁殿下的英语功夫！'],
        ['奥州全境归心', '六十余州终于全部归于一统！', '一百多年乱世，总算结束了！', '佩服！我政宗心服口服！']
      ])
    },
    {
      id: 31, stageIdx: 3, cityId: 'osaka', title: '伏见猜五刀',
      summary: '《丰臣家族》压轴奇趣！看一眼客厅五把佩刀，凭细节猜中五大老主人。',
      historyFact: '秀吉晚年常凭日常小细节一眼看穿各位大名的性格。',
      riddle: {
        beatIdx: 0,
        question: '客厅里放着五把佩刀。这把最朴素无华（plain）的刀是谁的？',
        enText: 'plain',
        enSpeak: 'plain',
        options: [
          { label: '德川家康', correct: true },
          { label: '前田利家（革柄重刀 heavy）', correct: false },
          { label: '宇喜多秀家（镶金华丽 golden）', correct: false }
        ],
        praise: '猜得太准了！秀吉凭细心观察，五把佩刀无一猜错！'
      },
      beats: mkBeats(3, '德川家康', 'ieyasu', 'ninja', [
        ['长廊瞥见五把刀', '您真能只看刀，就猜出我们五个人？', '朴素的、革柄的、镶金的，我全猜得中！'],
        ['细心洞察识人心', '原来您靠的一直是观察细节。', '背英语也一样，抓细节就稳赢！'],
        ['五刀配对考验', '翻牌配对所有名刀与主人词卡！', '一眼记住，一对都不带错！'],
        ['五大老心悦诚服', '守住最后一道考验，迎接终幕庆典！', '真让人怀念从前闯荡的日子！', '真不愧是太阁殿下，眼力太毒了！']
      ])
    },
    {
      id: 32, stageIdx: 3, cityId: 'osaka', title: '天下太阁',
      summary: '从没鞋穿的卖针小毛孩走成天下太阁，醍醐赏花功德圆满！',
      historyFact: '1598年醍醐赏花盛会聚集逾千人，成为秀吉人生华彩终章。',
      bondReward: { generalId: '', cardId: 'c_ieyasu', label: '全 32 幕通关！获赠德川家康典藏札！' },
      beats: mkBeats(3, '宁宁', 'nene', 'sword', [
        ['回首草鞋之路', '卖针、暖鞋、筑城、交友，每步都算数！', '幸好一路有你和大家陪着我！'],
        ['醍醐樱花盛开', '老友们都笑盈盈站在樱花树下啦。', '这辈子，真像做了一场灿烂的美梦！'],
        ['巅峰三十秒试合', '秀出你练了四年的英语真功夫！', '放马过来，最后冲一波高分！'],
        ['终幕加冕太阁', '圆满通关 32 幕正传，永远保持好奇！', '不管多大年纪，都要敢想敢闯！', '恭喜通关！你已是真正的太阁大人！']
      ])
    }
  ];
})();
