/**
 * 太阁英语立志传 v56 · 战国大地图与 32 幕《新史太阁记 · 丰臣家族》双书合璧正传
 * 词库与主线完全解耦：玩家可随时自由切换三~六年级上下册/单元词库推进同一部太阁一生。
 */

(function() {
  // 5 大战国地域与揭雾幕数
  window.TAIKOU_MAP_REGIONS = [
    { id: 'owari_kinki', name: '尾张·美浓·近畿', unlockChapter: 1, fogX: 50, fogY: 56 },
    { id: 'chugoku_shikoku', name: '中国·四国', unlockChapter: 9, fogX: 27, fogY: 68 },
    { id: 'koshin_hokuriku', name: '甲信·北陆', unlockChapter: 17, fogX: 65, fogY: 38 },
    { id: 'kanto_tokai', name: '关东·东海', unlockChapter: 21, fogX: 71, fogY: 59 },
    { id: 'oshu_kyushu', name: '奥州·九州', unlockChapter: 25, fogX: 79, fogY: 29 }
  ];

  // 18 座历史名城名镇（百分比坐标基于 16:9 和风古绘地图 antique_japan_map.jpg，留足呼吸感防重叠）
  window.TAIKOU_MAP_CITIES = [
    // 1. 尾张·美浓·近畿（初始开放 6 城，视觉疏朗无碰撞）
    {
      id: 'kiyosu', name: '清洲城', region: 'owari_kinki', x: 58, y: 63, themeIdx: 1,
      sceneLabel: '尾张晴樱', hostName: '织田信长', hostTitle: '尾张大将',
      hostPortrait: 'assets/portraits/nobunaga.jpg',
      greeting: '来了？今天把这批词斩干净！',
      dojoSkill: 'bamboo', dojoLabel: '剑术斩竹'
    },
    {
      id: 'sunomata', name: '墨俣城', region: 'owari_kinki', x: 52, y: 55, themeIdx: 2,
      sceneLabel: '落日河岸', hostName: '蜂须贺小六', hostTitle: '川并众首领',
      hostPortrait: 'assets/portraits/hidenaga.jpg',
      greeting: '圆木备好了，趁天黑一起垒城！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    },
    {
      id: 'gifu', name: '岐阜城', region: 'owari_kinki', x: 56, y: 45, themeIdx: 3,
      sceneLabel: '山城朗空', hostName: '竹中半兵卫', hostTitle: '今孔明',
      hostPortrait: 'assets/portraits/hanbei.jpg',
      greeting: '急什么，先开口把音读准。',
      dojoSkill: 'speech', dojoLabel: '辩才跟读'
    },
    {
      id: 'sakai', name: '界港', region: 'owari_kinki', x: 40, y: 68, themeIdx: 4,
      sceneLabel: '界港夜灯', hostName: '津田宗及', hostTitle: '界港豪商',
      hostPortrait: 'assets/portraits/sokyu.jpg',
      greeting: '货船刚到港，试试听音打靶？',
      dojoSkill: 'gun', dojoLabel: '铁炮打靶', hasMarket: true
    },
    {
      id: 'kyoto', name: '京之町', region: 'owari_kinki', x: 41, y: 55, themeIdx: 1,
      sceneLabel: '古都茶庭', hostName: '千利休', hostTitle: '天下茶圣',
      hostPortrait: 'assets/portraits/rikyu.jpg',
      greeting: '坐下喝碗茶，用英语聊两句。',
      dojoSkill: 'tea', dojoLabel: '茶道奉茶'
    },
    {
      id: 'nagahama', name: '长浜城', region: 'owari_kinki', x: 47, y: 44, themeIdx: 3,
      sceneLabel: '湖畔竹林', hostName: '羽柴秀长', hostTitle: '大和大管家',
      hostPortrait: 'assets/portraits/hidenaga.jpg',
      greeting: '宁宁嫂子让我挑几个勤快的年轻将领。',
      dojoSkill: 'ninja', dojoLabel: '忍术翻牌', hasBlitz: true
    },

    // 2. 中国·四国（第 9 幕揭雾）
    {
      id: 'himeji', name: '姬路城', region: 'chugoku_shikoku', x: 38, y: 63, themeIdx: 2,
      sceneLabel: '白鹭夕霞', hostName: '黑田官兵卫', hostTitle: '播州智囊',
      hostPortrait: 'assets/portraits/hanbei.jpg',
      greeting: '这城借你当西征大本营！',
      dojoSkill: 'speech', dojoLabel: '辩才跟读'
    },
    {
      id: 'okayama', name: '冈山城', region: 'chugoku_shikoku', x: 33, y: 64, themeIdx: 2,
      sceneLabel: '乌城晚照', hostName: '宇喜多秀家', hostTitle: '备前少年',
      hostPortrait: 'assets/portraits/toshiie.jpg',
      greeting: '义父放心，我守着这儿呢！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    },
    {
      id: 'hiroshima', name: '广岛城', region: 'chugoku_shikoku', x: 27, y: 65, themeIdx: 3,
      sceneLabel: '濑户海风', hostName: '毛利辉元', hostTitle: '安艺大名',
      hostPortrait: 'assets/portraits/shingen.jpg',
      greeting: '想过濑户内海，先听响再开枪！',
      dojoSkill: 'gun', dojoLabel: '铁炮打靶'
    },
    {
      id: 'kochi', name: '高知城', region: 'chugoku_shikoku', x: 31, y: 74, themeIdx: 4,
      sceneLabel: '南海夜潮', hostName: '长宗我部元亲', hostTitle: '土佐霸主',
      hostPortrait: 'assets/portraits/masamune.jpg',
      greeting: '海风大，出刀可得比平时快！',
      dojoSkill: 'bamboo', dojoLabel: '剑术斩竹'
    },

    // 3. 甲信·北陆（第 17 幕揭雾）
    {
      id: 'kanazawa', name: '金泽城', region: 'koshin_hokuriku', x: 52, y: 45, themeIdx: 3,
      sceneLabel: '北陆晴雪', hostName: '前田利家', hostTitle: '加贺百万石',
      hostPortrait: 'assets/portraits/toshiie.jpg',
      greeting: '老伙计，比比咱俩谁斩得准！',
      dojoSkill: 'bamboo', dojoLabel: '剑术斩竹'
    },
    {
      id: 'ueda', name: '上田城', region: 'koshin_hokuriku', x: 59, y: 50, themeIdx: 2,
      sceneLabel: '信浓秋枫', hostName: '真田昌幸', hostTitle: '上田军师',
      hostPortrait: 'assets/portraits/hanbei.jpg',
      greeting: '记性不好，可破不了我的翻牌阵。',
      dojoSkill: 'ninja', dojoLabel: '忍术翻牌'
    },
    {
      id: 'kai', name: '甲斐', region: 'koshin_hokuriku', x: 60, y: 58, themeIdx: 2,
      sceneLabel: '甲斐夕照', hostName: '武田信玄', hostTitle: '甲斐之虎',
      hostPortrait: 'assets/portraits/shingen.jpg',
      greeting: '不动如山，听清再动！',
      dojoSkill: 'gun', dojoLabel: '铁炮打靶'
    },

    // 4. 关东·东海（第 21 幕揭雾）
    {
      id: 'osaka', name: '大坂城', region: 'kanto_tokai', x: 45, y: 65, themeIdx: 1,
      sceneLabel: '黄金天守', hostName: '丰臣秀吉', hostTitle: '大坂城主',
      hostPortrait: 'assets/portraits/tokichiro.jpg',
      greeting: '这就是咱们亲手盖起来的天下雄城！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城', isHomeCastle: true
    },
    {
      id: 'odawara', name: '小田原城', region: 'kanto_tokai', x: 64, y: 63, themeIdx: 4,
      sceneLabel: '相模夜灯', hostName: '北条氏政', hostTitle: '相模狮子',
      hostPortrait: 'assets/portraits/shingen.jpg',
      greeting: '坚城在前，看你一夜能不能造出新墙！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    },
    {
      id: 'edo', name: '江户城', region: 'kanto_tokai', x: 68, y: 58, themeIdx: 3,
      sceneLabel: '关东海晴', hostName: '德川家康', hostTitle: '三河名将',
      hostPortrait: 'assets/portraits/hidenaga.jpg',
      greeting: '沉住气，喝口热茶再慢慢答。',
      dojoSkill: 'tea', dojoLabel: '茶道奉茶'
    },

    // 5. 奥州·九州（第 25 幕揭雾）
    {
      id: 'sendai', name: '仙台城', region: 'oshu_kyushu', x: 72, y: 40, themeIdx: 3,
      sceneLabel: '奥州飞雪', hostName: '伊达政宗', hostTitle: '独眼龙',
      hostPortrait: 'assets/portraits/masamune.jpg',
      greeting: '晚来一步，让我听听你的英语口音！',
      dojoSkill: 'speech', dojoLabel: '辩才跟读'
    },
    {
      id: 'kumamoto', name: '熊本城', region: 'oshu_kyushu', x: 20, y: 74, themeIdx: 2,
      sceneLabel: '肥后赤霞', hostName: '加藤清正', hostTitle: '筑城名将',
      hostPortrait: 'assets/portraits/toshiie.jpg',
      greeting: '石垣要砌得牢，字母一个也不能漏！',
      dojoSkill: 'castle', dojoLabel: '墨俣筑城'
    }
  ];

  // 主角 4 阶段自动改名蜕变与专属成长奥义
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

  // 辅助：快速生成每幕 4 折结构（2 批新词 -> 1 站剧情小游戏锁考刚学 12 词 -> 1 场守关攻城）
  function mkBeats(speaker, portrait, skillId, b0Title, b0Line, b1Title, b1Line, b2Title, b2Line, b3Title, b3Line, b3End) {
    return [
      { idx: 0, kind: 'rush', title: b0Title, speaker, portrait, line: b0Line, icon: '⚔️' },
      { idx: 1, kind: 'rush', title: b1Title, speaker, portrait, line: b1Line, icon: '⚔️' },
      { idx: 2, kind: 'dojo', skillId, title: b2Title, speaker, portrait, line: b2Line, icon: skillIcon(skillId) },
      { idx: 3, kind: 'siege', title: b3Title, speaker, portrait, line: b3Line, endLine: b3End, icon: '👑' }
    ];
  }

  function skillIcon(skillId) {
    return { gun: '🔫', castle: '🏯', ninja: '🥷', speech: '🗣️', bamboo: '🎋', tea: '🍵', sword: '⚡' }[skillId] || '🎮';
  }

  // 32 幕《新史太阁记 × 丰臣家族》双书合璧正传
  window.TAIKOU_CHRONICLE = [
    // --- 第一篇：木下藤吉郎 · 尾张草鞋起家 (1-8 幕) ---
    {
      id: 1, stageIdx: 0, cityId: 'sakai', title: '商人圣',
      summary: '跟着商队叫卖木棉针，小毛孩主意多，从不绝望。',
      beats: mkBeats('津田宗及', 'assets/portraits/sokyu.jpg', 'gun',
        '萱津赶集', '想跟商队混饭吃？先把货名认全！',
        '叫卖木棉针', '吆喝声要亮，客人才能掏钱！',
        '港边听音试枪', '西洋商船刚卸货，去靶场听音练枪！',
        '赚下第一桶金', '算清账目、过关斩将，准备奔清洲！', '小子够机灵，第一桶金归你了！')
    },
    {
      id: 2, stageIdx: 0, cityId: 'kiyosu', title: '骏府学艺',
      summary: '攒下盘缠买甲胄，见识过远州大城后投奔尾张。',
      beats: mkBeats('织田信长', 'assets/portraits/nobunaga.jpg', 'bamboo',
        '购置旧铠甲', '穿得像样点了，跟我跑一趟山道。',
        '投奔清洲城', '敢来我织田家门前自荐，胆子不小。',
        '校场初试木刀', '刚学的词别忘，划开竹筒让我瞧瞧！',
        '入门校场考', '接下守门校尉三招，才算真入门！', '手脚利索，留下来当差吧！')
    },
    {
      id: 3, stageIdx: 0, cityId: 'kiyosu', title: '提葫芦暖草鞋',
      summary: '怀揣草鞋替信长暖鞋，三日修好百步清洲城墙。',
      bondReward: { generalId: 'toshiie', cardId: 'c_toshiie', label: '获赠前田利家名将札 + 招募 7 折！' },
      beats: mkBeats('织田信长', 'assets/portraits/nobunaga.jpg', 'ninja',
        '雪夜暖草鞋', '这草鞋怎么热乎乎的？你倒会动脑筋。',
        '提葫芦跟跑', '紧跟着我！掉队可没赏钱！',
        '清洲翻牌点卯', '人多事杂，靠忍术翻牌记住每张熟脸！',
        '三日修城墙', '塌了百步墙？三天之内给我修结实！', '真叫你修好了！利家，快认识这小子！')
    },
    {
      id: 4, stageIdx: 0, cityId: 'nagahama', title: '老马写「木下」',
      summary: '骑耕地老马踩草绳回中村，树枝写姓拉弟弟小一郎入伙。',
      beats: mkBeats('羽柴秀长', 'assets/portraits/hidenaga.jpg', 'speech',
        '老马踩草绳', '哇，骑耕地马回村的是哥哥藤吉郎吗？',
        '树枝写木下', '木头的木，上下的下！咱家也有姓啦！',
        '开口喊兄长', '跟我念准这些词，进城好当我的帮手！',
        '兄弟齐出发', '稳扎稳打，护着哥哥打赢第一场硬仗！', '哥哥往前冲，后方账本交给我！')
    },
    {
      id: 5, stageIdx: 0, cityId: 'kyoto', title: '排房娶宁宁',
      summary: '在简易排房迎娶爽直尾张姑娘宁宁，小两口共闯前程。',
      beats: mkBeats('千利休', 'assets/portraits/rikyu.jpg', 'tea',
        '简陋排房', '屋子虽小，宁宁一句笑声就热闹起来。',
        '新妇备茶席', '亲友都来贺喜了，礼数可不能丢！',
        '新婚敬茶对答', '端稳茶碗，用英语陪宾客聊上几句！',
        '桶狭间捷报', '暴雨突袭，护送前锋报回大捷！', '夫妻同心，往后日子红火得很！')
    },
    {
      id: 6, stageIdx: 0, cityId: 'sunomata', title: '墨俣圆木寨',
      summary: '联手蜂须贺小六与弟弟小一郎，一夜原木筑寨接家人来住。',
      bondReward: { generalId: 'koroku', cardId: 'c_hidenaga', label: '获赠秀长名将札 + 小六招募 7 折！' },
      beats: mkBeats('蜂须贺小六', 'assets/portraits/hidenaga.jpg', 'castle',
        '夜访川并众', '帮你在敌岸筑城？先让我看看本事！',
        '上游放原木', '趁夜把带皮圆木顺河漂到墨俣滩！',
        '一夜垒词砖', '天亮前把单词砖一块不漏砌上寨墙！',
        '迎家人入新寨', '击退夜袭，请母亲阿仲和宁宁来享福！', '这寨子结实！往后我小六跟定你了！')
    },
    {
      id: 7, stageIdx: 0, cityId: 'gifu', title: '三顾半兵卫',
      summary: '挑着真桑瓜用诚意与奇谋打动天才军师竹中半兵卫。',
      bondReward: { generalId: 'hanbei', cardId: 'c_hanbei', label: '获赠半兵卫名将札 + 招募 7 折！' },
      beats: mkBeats('竹中半兵卫', 'assets/portraits/hanbei.jpg', 'ninja',
        '真桑瓜敲门', '送瓜来请我出山？你这猴子有点意思。',
        '纸上谈兵法', '光靠蛮力赢不了，先看清字义破绽！',
        '八阵翻牌考', '把这 12 张词牌全配对，我就跟你走！',
        '智破山门关', '按我的奇策破阵，取下山道关卡！', '好脑筋！我竹中半兵卫愿效微劳。')
    },
    {
      id: 8, stageIdx: 0, cityId: 'gifu', title: '智取稻叶山',
      summary: '巧夺美浓主城稻叶山，改名岐阜，藤吉郎一跃成为重臣。',
      beats: mkBeats('竹中半兵卫', 'assets/portraits/hanbei.jpg', 'gun',
        '潜入后山道', '敌将睡得正香，咱们悄悄绕到山背。',
        '火光作信号', '听我号令，一齐打响火绳枪吓乱敌阵！',
        '山腰听音齐射', '凭听觉点中目标，绝不误伤友军！',
        '岐阜城主决战', '撞开稻叶山大手门，改写天下版图！', '从今日起，你就是羽柴秀吉！')
    },

    // --- 第二篇：羽柴秀吉 · 近江到播州 (9-16 幕，揭雾中国·四国) ---
    {
      id: 9, stageIdx: 1, cityId: 'nagahama', title: '琵琶湖善祥房',
      summary: '改姓羽柴！湖畔抢占要塞，金崎殿后死里逃生。',
      beats: mkBeats('羽柴秀长', 'assets/portraits/hidenaga.jpg', 'bamboo',
        '湖畔抢要塞', '近江良田八十万石，守住就能起飞！',
        '金崎接重任', '信长主力撤退，殿后重担交给我们兄弟！',
        '竹林截杀追兵', '手起刀落斩竹开道，掩护全军撤回！',
        '突围善祥房', '冲破围堵，带着弟兄平安回到近江！', '改姓羽柴第一仗，赢得漂亮！')
    },
    {
      id: 10, stageIdx: 1, cityId: 'nagahama', title: '姊川破小谷',
      summary: '与浅井家展开硬碰硬大战，攻克小谷城初封一城之主。',
      beats: mkBeats('前田利家', 'assets/portraits/toshiie.jpg', 'gun',
        '姊川河畔布阵', '河水涨了，听清命令再冲锋！',
        '攀登小谷山道', '山城陡峭，每一步都得稳稳当当。',
        '山谷听音狙击', '大雾锁山，全靠耳朵瞄准敌靶！',
        '小谷城决战', '撞开大手门，迎接属于自己的第一座城！', '干得好，羽柴大人封城主啦！')
    },
    {
      id: 11, stageIdx: 1, cityId: 'nagahama', title: '长浜育英才',
      summary: '《丰臣家族》名场面！宁宁一眼相中少年清正与正则。',
      beats: mkBeats('羽柴秀长', 'assets/portraits/hidenaga.jpg', 'ninja',
        '宁宁点名少年', '虎之助和市松机灵着呢，可得好好教！',
        '城下设学堂', '打仗要猛，识字念英语同样要强！',
        '少年翻牌选拔', '考验眼力和记性，全配对才算合格！',
        '新兵试合演练', '带少年们打赢模拟守城战！', '丰臣家往后的栋梁，就从这儿长大了！')
    },
    {
      id: 12, stageIdx: 1, cityId: 'kiyosu', title: '长筱三段枪',
      summary: '见识织田铁炮三段击威力，领悟新式战法。',
      bondReward: { generalId: 'nobunaga', cardId: 'c_nobunaga', label: '获赠信长名将札 + 招募 7 折！' },
      beats: mkBeats('织田信长', 'assets/portraits/nobunaga.jpg', 'gun',
        '搭建马防栅', '赤备骑兵来势凶，先立起坚固木栅！',
        '分列三排火枪', '一排装填、一排瞄准、一排开火！',
        '铁炮听音连射', '跟着节拍听词开火，打出三段威力！',
        '击破赤备大军', '顶住骑兵猛冲，拿下关键大胜！', '看懂了吗？天下就要变天了！')
    },
    {
      id: 13, stageIdx: 1, cityId: 'kyoto', title: '安土盛典',
      summary: '琵琶湖畔天守落成，秀吉奉命西征播州开拓新天地。',
      beats: mkBeats('千利休', 'assets/portraits/rikyu.jpg', 'tea',
        '仰望安土天守', '金光闪闪的新城，人人都在赞叹。',
        '领受西征军令', '出发前喝一碗热茶，定定心神。',
        '盛典英语茶话', '宾客来自四方，用对句答礼！',
        '西征誓师出发', '打通西行要道，进军播州！', '西边天地广阔，放手去闯吧！')
    },
    {
      id: 14, stageIdx: 1, cityId: 'himeji', title: '奇人官兵卫',
      summary: '播州结识智囊黑田官兵卫，获赠白鹭姬路城作西征基地。',
      beats: mkBeats('黑田官兵卫', 'assets/portraits/hanbei.jpg', 'speech',
        '初见官兵卫', '把自家城池直接让给您，可算胆大？',
        '共绘西征地图', '嘴上说得准，兵令才能传得快。',
        '城楼开口议兵', '大声读出这批军令词，全军齐响应！',
        '立营白鹭城', '稳住播州各路豪强，打开西征局面！', '有您在，我西边再无后顾之忧！')
    },
    {
      id: 15, stageIdx: 1, cityId: 'okayama', title: '禅高西洋风',
      summary: '《新史太阁记》下册精华！播州吹进欧罗巴新风，秀吉好奇学西洋话！',
      beats: mkBeats('宇喜多秀家', 'assets/portraits/toshiie.jpg', 'speech',
        '欧罗巴新奇物', '义父快看，商船带来了西洋怀表和书！',
        '跟商客学西洋话', '不懂西洋话怎么谈买卖？现在就学！',
        '开口练西洋句', '大胆开口读，连南蛮商人都夸你地道！',
        '打通播磨商路', '凭本事拿下要塞，通商大吉！', '原来学好外语，比多带一千兵还好用！')
    },
    {
      id: 16, stageIdx: 1, cityId: 'hiroshima', title: '高松筑水堤',
      summary: '巧计十日筑起长堤引水围高松城，不靠蛮力震动中国地方。',
      beats: mkBeats('毛利辉元', 'assets/portraits/shingen.jpg', 'castle',
        '勘察河流水势', '大雨快来了，在城外筑一道结实土堤！',
        '悬赏运土石', '人人搬土袋，谁都不敢偷懒。',
        '十日全拼筑堤', '一字不差拼出词砖，把长堤封口！',
        '水围高松城', '大水漫过洼地，迫使敌军求和！', '羽柴大人，您真成了天下栋梁！')
    },

    // --- 第三篇：羽柴筑前守 · 逆转天下 (17-24 幕，揭雾甲信·北陆 & 关东) ---
    {
      id: 17, stageIdx: 2, cityId: 'okayama', title: '本能寺变报',
      summary: '惊闻京都巨变，压住悲痛火速议和准备回师。',
      beats: mkBeats('黑田官兵卫', 'assets/portraits/hanbei.jpg', 'ninja',
        '深夜密使抵达', '出大事了！立刻稳住阵脚别露破绽。',
        '迅速签下和约', '跟毛利家爽快谈和，腾出手来！',
        '密令翻牌传讯', '把关键消息配对牢记，绝不泄密！',
        '整军待发', '收拢全部兵马，准备千里急行军！', '当机立断，全军听令东返！')
    },
    {
      id: 18, stageIdx: 2, cityId: 'himeji', title: '中国大返还',
      summary: '暴雨中十日急行军千里回师姬路直扑京都，抢占先机。',
      beats: mkBeats('羽柴秀长', 'assets/portraits/hidenaga.jpg', 'sword',
        '冒雨狂奔千里', '歇脚就喝口热水，天亮继续赶！',
        '姬路开仓发饷', '把金银全分给将士，士气涨到顶点！',
        '极速冲锋三十秒', '像急行军一样拼手速，连斩闯关！',
        '抵达京畿前沿', '敌人根本想不到我们这么快就到了！', '十天千里，载入史册！')
    },
    {
      id: 19, stageIdx: 2, cityId: 'kyoto', title: '山崎天王山',
      summary: '抢先登上天王山制高点，赢下决定天下的关键一战。',
      beats: mkBeats('千利休', 'assets/portraits/rikyu.jpg', 'bamboo',
        '抢占天王山', '谁先占住山顶，谁就能赢下全局！',
        '列阵迎敌锋', '暴雨停了，太阳照亮旗帜！',
        '竹林快刀突击', '刀锋不停，一口气劈开敌阵阻拦！',
        '天王山大决战', '破开敌军防线，掌控京都！', '胜负已分，天下目光全聚在您身上了！')
    },
    {
      id: 20, stageIdx: 2, cityId: 'kiyosu', title: '清洲大评定',
      summary: '老友旧臣齐聚清洲城，靠洞察力与口才赢得全场支持。',
      beats: mkBeats('前田利家', 'assets/portraits/toshiie.jpg', 'speech',
        '旧臣重聚清洲', '大伙各有主意，看你怎么开口说服他们！',
        '抱出幼主安人心', '说话坦荡诚恳，大家自然信服你。',
        '评定所大辩才', '大声读出关键句，压住全场质疑！',
        '赢得评定大势', '闯过唇枪舌剑，拿下织田家主导权！', '利家叹气笑说：真服了你这猴哥！')
    },
    {
      id: 21, stageIdx: 2, cityId: 'kanazawa', title: '十三里奔大垣',
      summary: '一夜急行军火速驰援近江，途中收服年轻智囊佐吉与纪之介。',
      beats: mkBeats('前田利家', 'assets/portraits/toshiie.jpg', 'gun',
        '夜行十三里', '路边点满火把，家家户户送热饭！',
        '大谷与石田同行', '年轻的纪之介和佐吉，做事真细心！',
        '夜路听音警戒', '黑灯瞎火别慌，听声辨敌最稳妥！',
        '抢回战机', '黎明赶到山脚，把敌人反包围！', '这股干劲，谁挡得住！')
    },
    {
      id: 22, stageIdx: 2, cityId: 'kanazawa', title: '贱岳七本枪',
      summary: '余吴湖畔逆转决战，宁宁亲手培养的清正与正则一战成名。',
      beats: mkBeats('前田利家', 'assets/portraits/toshiie.jpg', 'bamboo',
        '七本枪挺身而出', '虎之助、市松，该你们年轻一辈出场了！',
        '利家识时务退兵', '老友之间留点情面，不必拼个你死我活。',
        '七本枪划竹试合', '快刀如风，连斩面前所有障碍！',
        '贱岳总决战', '破开北陆坚阵，再无强敌挡路！', '从今天起，天下尽在掌握！')
    },
    {
      id: 23, stageIdx: 2, cityId: 'osaka', title: '大坂金天守',
      summary: '亲手筑起天下第一雄城大坂城，弟弟秀长镇守大和百万石。',
      beats: mkBeats('丰臣秀吉', 'assets/portraits/tokichiro.jpg', 'castle',
        '平整石山旧址', '我要造一座百年不倒的雄城！',
        '秀长坐镇后方', '哥哥尽管造城，钱粮内政包在弟弟身上！',
        '全拼筑金天守', '把每个字母砖砌牢，顶起黄金屋顶！',
        '大坂城落成庆典', '迎四方使者入城，开启全新时代！', '看看吧，这可是从草鞋干出来的！')
    },
    {
      id: 24, stageIdx: 2, cityId: 'edo', title: '尾张春风政略',
      summary: '在犬山油菜花田与家康斗智斗勇，最终化干戈为玉帛。',
      beats: mkBeats('德川家康', 'assets/portraits/hidenaga.jpg', 'tea',
        '犬山油菜花开', '故乡的春天还是这么亮堂，真让人怀念。',
        '以和为贵递橄榄', '光靠打打杀杀不行，能做朋友就别做敌人。',
        '握手奉茶论天下', '用得体的英语句子化解剑拔弩张！',
        '两雄和解大势定', '握手言和，准备一统东西南北！', '好气度，这下天下太平有望了！')
    },

    // --- 第四篇：丰臣秀吉 · 天下太阁 (25-32 幕，揭雾奥州·九州) ---
    {
      id: 25, stageIdx: 3, cityId: 'kochi', title: '四国九州远征',
      summary: '登顶丰臣秀吉！弟弟秀长统兵，一举平定南海四国与九州。',
      beats: mkBeats('长宗我部元亲', 'assets/portraits/masamune.jpg', 'gun',
        '渡海进军南海', '风浪虽大，弟弟秀长把阵脚稳得死死的。',
        '九州诸豪归心', '一路打通海港，把旗帜插上南端！',
        '海防听音炮战', '远距离听音辨靶，一发命中！',
        '平定高知与肥后', '拿下最后两处关口，天下只差东北！', '恭喜主公，正式登顶天下太阁！')
    },
    {
      id: 26, stageIdx: 3, cityId: 'kanazawa', title: '黑百合花一朵',
      summary: '《丰臣家族》名场面！宽容收服旧敌佐佐成政，获赠盛夏黑百合。',
      beats: mkBeats('前田利家', 'assets/portraits/toshiie.jpg', 'tea',
        '宽恕昔日劲敌', '留成政一命重用他，天下人都服你的气量！',
        '盛夏奇花礼单', '黑颜色的百合花？宁宁都听愣了！',
        '赏花茶席对答', '陪大家边赏花边用英语聊家常！',
        '群雄诚心归附', '以德服人，不用流血就收下城池！', '格局大了，对手也会变成朋友！')
    },
    {
      id: 27, stageIdx: 3, cityId: 'kyoto', title: '北野大茶会',
      summary: '携手茶圣千利休广邀天下人，不管贵贱都能来喝茶论英语。',
      bondReward: { generalId: '', cardId: 'c_rikyu', label: '获赠千利休「天下茶圣」名将札！' },
      beats: mkBeats('千利休', 'assets/portraits/rikyu.jpg', 'tea',
        '贴出茶会告示', '只要带一只碗来，人人都能坐下喝茶！',
        '金茶室迎远客', '茶香飘满北野松林，热闹非凡。',
        '天下第一茶席', '用最地道的英语应答四位名将宾客！',
        '礼成敬茶圣', '赢下雅致对答，留下千古佳话！', '好茶！这碗茶香足足能记一百年。')
    },
    {
      id: 28, stageIdx: 3, cityId: 'kyoto', title: '聚乐第盛景',
      summary: '京中聚乐第落成，天下和平安宁，百姓安居乐业。',
      beats: mkBeats('千利休', 'assets/portraits/rikyu.jpg', 'ninja',
        '百官齐聚聚乐第', '各地大名都来作客，城里张灯结彩。',
        '清点四海贡礼', '礼品单写得满满当当，一眼记全！',
        '雅室翻牌识宝', '把新词和意思全配对，丝毫不差！',
        '守望盛世京城', '护住这难得的和平气象！', '乱世快走到尽头了！')
    },
    {
      id: 29, stageIdx: 3, cityId: 'odawara', title: '小田原一夜城',
      summary: '山头一夜扒掉伪装显露石垣城，震服天下第一坚城小田原。',
      beats: mkBeats('北条氏政', 'assets/portraits/shingen.jpg', 'castle',
        '石垣山秘密筑城', '拿纸糊遮挡视线，夜里偷偷砌真墙！',
        '一夜揭幕震敌胆', '天亮一撕遮布，山顶冒出座大城！',
        '筑城全拼封顶', '一口气拼完单词墙，不战而胜！',
        '关东归于一统', '打开小田原大门，平定关东！', '北条氏政服了：真是神算！')
    },
    {
      id: 30, stageIdx: 3, cityId: 'sendai', title: '独眼龙归顺',
      summary: '奥州伊达政宗登门拜会，以机智与坦荡折服这位年轻霸主。',
      beats: mkBeats('伊达政宗', 'assets/portraits/masamune.jpg', 'speech',
        '白装束登营', '独眼龙果然够狂，敢只身来见我！',
        '共赏奥州飞雪', '若早生几年，你还真想争一争天下？',
        '太阁面前对答', '大声开口念准词句，赢下双方敬意！',
        '奥州全境归心', '至此日本列岛六十余州全部归顺！', '佩服！我政宗心服口服！')
    },
    {
      id: 31, stageIdx: 3, cityId: 'osaka', title: '伏见猜五刀',
      summary: '《丰臣家族》压轴奇趣！看一眼客厅五把佩刀，凭细节猜中五大老主人。',
      beats: mkBeats('宇喜多秀家', 'assets/portraits/toshiie.jpg', 'ninja',
        '长廊瞥见五把刀', '朴素的是家康、革柄重刀是利家……全中！',
        '细心洞察识人心', '原来背英语和看刀一样，抓细节就稳赢！',
        '五刀配对考验', '翻牌配对所有名刀与主人词卡！',
        '五大老心悦诚服', '守住最后一道考验，迎接终幕庆典！', '真不愧是太阁殿下，眼力太毒了！')
    },
    {
      id: 32, stageIdx: 3, cityId: 'osaka', title: '天下太阁',
      summary: '从没鞋穿的卖针小毛孩走成天下太阁，醍醐赏花功德圆满！',
      bondReward: { generalId: '', cardId: 'c_matsukaze', label: '全 32 幕通关！获赠名马松风典藏札！' },
      beats: mkBeats('丰臣秀吉', 'assets/portraits/tokichiro.jpg', 'sword',
        '回首草鞋之路', '卖针、暖鞋、筑城、交友，每一步都算数！',
        '醍醐樱花盛开', '宁宁和所有老友都笑盈盈站在花树下。',
        '巅峰三十秒试合', '秀出你练了四年的英语真功夫！',
        '终幕加冕太阁', '圆满通关 32 幕正传，永远保持好奇和闯劲！', '恭喜通关！你已是真正的太阁大人！')
    }
  ];
})();
