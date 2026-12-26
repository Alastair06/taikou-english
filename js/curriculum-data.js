/**
 * 太阁英语立志传 v50 · 闽教版小学英语三~六年级全套 8 册词句库 (Curriculum Store)
 * 三上/三下共 290 词 + 64 题；四上~六下由 curriculum-extra.js 提供（576 词 + 144 题）
 * 合计 8 册 / 32 座战国名城 / 866 核心词 / 208 条情景问答与填空
 */

(function() {
  const IPA_LOOKUP = {
    meet: '/miːt/', friend: '/frend/', nice: '/naɪs/', to: '/tuː/', you: '/juː/',
    in: '/ɪn/', the: '/ðə/', classroom: '/ˈklɑːsruːm/', hello: '/həˈləʊ/',
    boy: '/bɔɪ/', and: '/ænd/', girl: '/ɡɜːl/', i: '/aɪ/', am: '/æm/',
    "i'm": '/aɪm/', miss: '/mɪs/', too: '/tuː/', a: '/ə/', apple: '/ˈæpl/',
    banana: '/bəˈnɑːnə/', what: '/wɒt/', is: '/ɪz/', "what's": '/wɒts/',
    your: '/jɔː/', name: '/neɪm/', please: '/pliːz/', at: '/æt/', school: '/skuːl/',
    gate: '/ɡeɪt/', hi: '/haɪ/', my: '/maɪ/', cat: '/kæt/', dog: '/dɒɡ/',
    how: '/haʊ/', are: '/ɑː/', home: '/həʊm/', good: '/ɡʊd/', morning: '/ˈmɔːnɪŋ/',
    mom: '/mɒm/', woof: '/wʊf/', fine: '/faɪn/', thank: '/θæŋk/',
    afternoon: '/ˌɑːftəˈnuːn/', egg: '/eɡ/', fish: '/fɪʃ/', have: '/hæv/',
    day: '/deɪ/', street: '/striːt/', this: '/ðɪs/', goodbye: '/ˌɡʊdˈbaɪ/',
    bye: '/baɪ/', hen: '/hen/',
    fun: '/fʌn/', number: '/ˈnʌmbə/', let: '/let/', us: '/ʌs/', "let's": '/lets/',
    play: '/pleɪ/', park: '/pɑːk/', ok: '/ˌəʊˈkeɪ/', one: '/wʌn/', two: '/tuː/',
    three: '/θriː/', four: '/fɔː/', five: '/faɪv/', six: '/sɪks/', seven: '/ˈsevn/',
    eight: '/eɪt/', nine: '/naɪn/', ten: '/ten/', great: '/ɡreɪt/',
    'ice cream': '/ˌaɪs ˈkriːm/', jacket: '/ˈdʒækɪt/', 'how many': '/haʊ ˈmeni/',
    duck: '/dʌk/', look: '/lʊk/', many: '/ˈmeni/', really: '/ˈrɪəli/',
    yes: '/jes/', that: '/ðæt/', "that's": '/ðæts/', right: '/raɪt/',
    kite: '/kaɪt/', lion: '/ˈlaɪən/', 'how old': '/haʊ əʊld/', go: '/ɡəʊ/',
    old: '/əʊld/', year: '/jɪə/', oh: '/əʊ/', sorry: '/ˈsɒri/',
    'how about': '/haʊ əˈbaʊt/', yeah: '/jeə/', monkey: '/ˈmʌŋki/',
    noodle: '/ˈnuːdl/', phone: '/fəʊn/', it: '/ɪt/', "it's": '/ɪts/',
    pet: '/pet/', orange: '/ˈɒrɪndʒ/', pig: '/pɪɡ/',
    color: '/ˈkʌlə/', around: '/əˈraʊnd/', green: '/ɡriːn/', on: '/ɒn/',
    way: '/weɪ/', stop: '/stɒp/', light: '/laɪt/', red: '/red/', now: '/naʊ/',
    question: '/ˈkwestʃən/', rabbit: '/ˈræbɪt/', art: '/ɑːt/', class: '/klɑːs/',
    game: '/ɡeɪm/', blue: '/bluː/', yellow: '/ˈjeləʊ/', wow: '/waʊ/',
    white: '/waɪt/', pink: '/pɪŋk/', star: '/stɑː/', teacher: '/ˈtiːtʃə/',
    show: '/ʃəʊ/', me: '/miː/', schoolbag: '/ˈskuːlbæɡ/',
    'pencil box': '/ˈpensl bɒks/', black: '/blæk/', pen: '/pen/',
    pencil: '/ˈpensl/', ruler: '/ˈruːlə/', book: '/bʊk/', eraser: '/ɪˈreɪzə/',
    umbrella: '/ʌmˈbrelə/', violin: '/ˌvaɪəˈlɪn/', they: '/ðeɪ/',
    colorful: '/ˈkʌləfl/', flower: '/ˈflaʊə/', after: '/ˈɑːftə/',
    step: '/step/', draw: '/drɔː/', cut: '/kʌt/', make: '/meɪk/',
    window: '/ˈwɪndəʊ/', 'x-ray': '/ˈeks reɪ/',
    love: '/lʌv/', family: '/ˈfæməli/', father: '/ˈfɑːðə/', brother: '/ˈbrʌðə/',
    sister: '/ˈsɪstə/', welcome: '/ˈwelkəm/', mother: '/ˈmʌðə/', here: '/hɪə/',
    cake: '/keɪk/', zoo: '/zuː/', who: '/huː/', he: '/hiː/', happy: '/ˈhæpi/',
    birthday: '/ˈbɜːθdeɪ/', we: '/wiː/', present: '/ˈpreznt/', for: '/fɔː/',
    grandpa: '/ˈɡrænpɑː/', she: '/ʃiː/', grandma: '/ˈɡrænmɑː/', wish: '/wɪʃ/',
    'blow out': '/bləʊ aʊt/', candle: '/ˈkændl/', photo: '/ˈfəʊtəʊ/', so: '/səʊ/',
    cute: '/kjuːt/', doctor: '/ˈdɒktə/', english: '/ˈɪŋɡlɪʃ/', farmer: '/ˈfɑːmə/',
    cook: '/kʊk/', uncle: '/ˈʌŋkl/', worker: '/ˈwɜːkə/', aunt: '/ɑːnt/',
    nurse: '/nɜːs/', big: '/bɪɡ/'
  };

  const SENTENCE_LOOKUP = {
    meet: 'Nice to meet you!',
    friend: 'She is my good friend.',
    nice: 'Nice to meet you, too.',
    classroom: 'We are in the classroom.',
    hello: 'Hello, boys and girls!',
    boy: 'He is a happy boy.',
    girl: 'She is a nice girl.',
    apple: 'I have a red apple.',
    banana: 'The banana is sweet.',
    name: 'My name is Li Li.',
    school: 'Let us go to school.',
    gate: 'Meet me at the school gate.',
    cat: 'Look at the cute cat.',
    dog: 'My dog is very big.',
    home: 'I go home now.',
    morning: 'Good morning, Miss Gao!',
    afternoon: 'Good afternoon, class!',
    egg: 'I have an egg.',
    fish: 'The fish is in the water.',
    goodbye: 'Goodbye, Miss Gao!',
    park: 'Let us play in the park!',
    duck: 'How many ducks?',
    kite: 'Fly a kite in the park.',
    lion: 'The lion is big.',
    monkey: 'That monkey is cute.',
    noodle: 'I like hot noodles.',
    orange: 'This is a big orange.',
    pig: 'The pink pig is fat.',
    color: 'What color is it?',
    red: 'Show me red, please.',
    blue: 'It is blue.',
    green: 'It is green. Go!',
    yellow: 'The duck is yellow.',
    white: 'The rabbit is white.',
    black: 'My pen is black.',
    pink: 'I like the pink flower.',
    rabbit: 'Look at the white rabbit.',
    teacher: 'She is my English teacher.',
    schoolbag: 'This is my schoolbag.',
    ruler: 'Show me your ruler.',
    book: 'Open your English book.',
    pencil: 'I have a long pencil.',
    eraser: 'Here is my eraser.',
    flower: 'They are colorful flowers.',
    draw: 'Let us draw a cat.',
    family: 'I love my family.',
    father: 'This is my father.',
    mother: 'This is my mother.',
    brother: 'He is my brother.',
    sister: 'She is my sister.',
    cake: 'Let us eat the cake.',
    happy: 'We are a happy family.',
    birthday: 'Happy birthday to you!',
    present: 'This present is for you.',
    candle: 'Blow out the candles.',
    doctor: 'My uncle is a doctor.',
    farmer: 'My grandpa is a farmer.',
    cook: 'My dad is a cook.',
    nurse: 'My aunt is a nurse.'
  };

  // 2024 闽教版三上 4 单元 16 课官方核心句型与情景问答（每单元 8 题，共 32 题）
  const DIALOGUES_MINJIAO_3A = [
    // Unit 1 Meeting Friends (L1~L4)
    {
      id: 'mj3a-u1-1', unitIndex: 1, kind: 'qa',
      promptEn: 'Nice to meet you.', promptCn: 'L1：很高兴认识你。',
      answerEn: 'Nice to meet you, too.', answerCn: '认识你我也很高兴。',
      distractors: ['Good morning!', 'I am sorry.', 'She is my mom.']
    },
    {
      id: 'mj3a-u1-2', unitIndex: 1, kind: 'qa',
      promptEn: "Hello, boys and girls! I'm Miss Gao.", promptCn: 'L1：同学们好！我是高老师。',
      answerEn: "Hello, Miss Gao. I'm Wang Tao.", answerCn: '高老师好，我是王涛。',
      distractors: ['Goodbye!', 'Five ducks.', 'It is green.']
    },
    {
      id: 'mj3a-u1-3', unitIndex: 1, kind: 'qa',
      promptEn: "What's your name, please?", promptCn: 'L2：请问你叫什么名字？',
      answerEn: 'My name is Li Li.', answerCn: '我的名字叫李莉。',
      distractors: ["I'm eight years old.", 'It is red.', 'Five ducks.']
    },
    {
      id: 'mj3a-u1-4', unitIndex: 1, kind: 'qa',
      promptEn: 'How are you?', promptCn: 'L3：你好吗？',
      answerEn: "I'm fine, thank you.", answerCn: '我很好，谢谢你。',
      distractors: ['My name is Li Li.', "It's a cat.", 'Red and blue.']
    },
    {
      id: 'mj3a-u1-5', unitIndex: 1, kind: 'qa',
      promptEn: 'Good morning!', promptCn: 'L3：早上好！',
      answerEn: 'Good morning!', answerCn: '早上好！',
      distractors: ['Goodbye!', 'How old are you?', 'Here you are.']
    },
    {
      id: 'mj3a-u1-6', unitIndex: 1, kind: 'qa',
      promptEn: 'Good afternoon!', promptCn: 'L3：下午好！',
      answerEn: 'Good afternoon!', answerCn: '下午好！',
      distractors: ['Bye!', 'Five years old.', 'Happy birthday!']
    },
    {
      id: 'mj3a-u1-7', unitIndex: 1, kind: 'qa',
      promptEn: 'Have a good day!', promptCn: 'L4：祝你今天过得愉快！',
      answerEn: 'Thank you, you too.', answerCn: '谢谢，你也是。',
      distractors: ['I am sorry.', 'My name is Wang Tao.', 'It is blue.']
    },
    {
      id: 'mj3a-u1-8', unitIndex: 1, kind: 'blank',
      promptEn: 'Mom, ___ is Li Li.', promptCn: 'L4：妈妈，这是李莉。',
      answerEn: 'this', answerCn: '这（位）',
      distractors: ['banana', 'dog', 'fish']
    },

    // Unit 2 Fun Numbers (L1~L4)
    {
      id: 'mj3a-u2-1', unitIndex: 2, kind: 'qa',
      promptEn: "Let's play!", promptCn: 'L1：让我们一起玩吧！',
      answerEn: 'OK! Great!', answerCn: '好呀！太棒了！',
      distractors: ['Goodbye!', 'No, it is red.', 'I am sorry.']
    },
    {
      id: 'mj3a-u2-2', unitIndex: 2, kind: 'qa',
      promptEn: 'How many ducks?', promptCn: 'L2：有多少只鸭子？',
      answerEn: 'Five ducks.', answerCn: '五只鸭子。',
      distractors: ['It is yellow.', 'Good morning!', 'He is my father.']
    },
    {
      id: 'mj3a-u2-3', unitIndex: 2, kind: 'qa',
      promptEn: 'Five ducks! Right?', promptCn: 'L2：五只鸭子！对吗？',
      answerEn: "Yes, that's right.", answerCn: '是的，答对了。',
      distractors: ['Good afternoon!', 'Nice to meet you.', 'Show me red.']
    },
    {
      id: 'mj3a-u2-4', unitIndex: 2, kind: 'qa',
      promptEn: 'How old are you?', promptCn: 'L3：你几岁了？',
      answerEn: "I'm eight years old.", answerCn: '我八岁了。',
      distractors: ["I'm fine, thank you.", "It's a kite.", 'Nice to meet you.']
    },
    {
      id: 'mj3a-u2-5', unitIndex: 2, kind: 'qa',
      promptEn: "What's your phone number?", promptCn: 'L4：你的电话号码是多少？',
      answerEn: "It's 87654321.", answerCn: '它是 87654321。',
      distractors: ['My name is Li Li.', "It's green.", 'Five ducks.']
    },
    {
      id: 'mj3a-u2-6', unitIndex: 2, kind: 'qa',
      promptEn: "I'm sorry.", promptCn: '对不起。',
      answerEn: "That's OK.", answerCn: '没关系。',
      distractors: ['Happy birthday!', 'Show me red.', 'Ten ducks.']
    },
    {
      id: 'mj3a-u2-7', unitIndex: 2, kind: 'qa',
      promptEn: 'How about you?', promptCn: '你呢？',
      answerEn: 'Me too!', answerCn: '我也是！',
      distractors: ["It's a pig.", 'Bye!', 'Good morning!']
    },
    {
      id: 'mj3a-u2-8', unitIndex: 2, kind: 'blank',
      promptEn: 'Look! How many ___?', promptCn: 'L2：看！有多少只鸭子？',
      answerEn: 'ducks', answerCn: '鸭子',
      distractors: ['phone', 'jacket', 'noodle']
    },

    // Unit 3 Colors Around Us (L1~L4)
    {
      id: 'mj3a-u3-1', unitIndex: 3, kind: 'qa',
      promptEn: "It's green.", promptCn: 'L1：它是绿灯（绿色）。',
      answerEn: 'Go!', answerCn: '通行 / 走！',
      distractors: ['Goodbye!', 'Thank you.', 'Five ducks.']
    },
    {
      id: 'mj3a-u3-2', unitIndex: 3, kind: 'blank',
      promptEn: "Stop! It's a ___ light!", promptCn: 'L1：停！是红灯！',
      answerEn: 'red', answerCn: '红色',
      distractors: ['green', 'ruler', 'flower']
    },
    {
      id: 'mj3a-u3-3', unitIndex: 3, kind: 'qa',
      promptEn: 'What color is it?', promptCn: 'L2：它是什么颜色的？',
      answerEn: "It's red and blue.", answerCn: '它是红蓝相间的。',
      distractors: ['Five ducks.', 'I am nine.', 'She is my sister.']
    },
    {
      id: 'mj3a-u3-4', unitIndex: 3, kind: 'qa',
      promptEn: 'Show me red, please.', promptCn: 'L3：请给我看看红色。',
      answerEn: 'OK. Here you are.', answerCn: '好的，给你。',
      distractors: ['Goodbye!', "I'm fine.", 'Happy birthday!']
    },
    {
      id: 'mj3a-u3-5', unitIndex: 3, kind: 'qa',
      promptEn: 'Show me your ruler.', promptCn: 'L3：把你的尺子给我看看。',
      answerEn: 'Here you are.', answerCn: '给你。',
      distractors: ['Good morning!', 'My name is Li Li.', 'He is my dad.']
    },
    {
      id: 'mj3a-u3-6', unitIndex: 3, kind: 'qa',
      promptEn: 'What are they?', promptCn: 'L4：它们是什么？',
      answerEn: 'They are colorful flowers.', answerCn: '它们是五颜六色的花朵。',
      distractors: ['I am eight.', "That's OK.", 'Nice to meet you.']
    },
    {
      id: 'mj3a-u3-7', unitIndex: 3, kind: 'blank',
      promptEn: 'They are colorful ___.', promptCn: 'L4：它们是多彩的花朵。',
      answerEn: 'flowers', answerCn: '花朵',
      distractors: ['stop', 'cut', 'now']
    },
    {
      id: 'mj3a-u3-8', unitIndex: 3, kind: 'blank',
      promptEn: "Let's draw a ___.", promptCn: '我们来画一只兔子吧。',
      answerEn: 'rabbit', answerCn: '兔子',
      distractors: ['light', 'step', 'way']
    },

    // Unit 4 Loving My Family (L1~L4)
    {
      id: 'mj3a-u4-1', unitIndex: 4, kind: 'qa',
      promptEn: 'This is my father.', promptCn: 'L1：这是我的爸爸。',
      answerEn: 'Nice to meet you.', answerCn: '很高兴见到你。',
      distractors: ['Five ducks.', 'It is yellow.', 'Stop!']
    },
    {
      id: 'mj3a-u4-2', unitIndex: 4, kind: 'qa',
      promptEn: 'Who is he?', promptCn: 'L2：他是谁？',
      answerEn: 'He is my brother.', answerCn: '他是我的哥哥/弟弟。',
      distractors: ['She is my sister.', "It's a cake.", "I'm nine."]
    },
    {
      id: 'mj3a-u4-3', unitIndex: 4, kind: 'qa',
      promptEn: 'Who is she?', promptCn: 'L2：她是谁？',
      answerEn: 'She is my grandma.', answerCn: '她是我的奶奶。',
      distractors: ['He is my uncle.', 'Five ducks.', 'Red and pink.']
    },
    {
      id: 'mj3a-u4-4', unitIndex: 4, kind: 'qa',
      promptEn: 'Who are they?', promptCn: 'L3：他们是谁？',
      answerEn: 'They are my grandpa and grandma.', answerCn: '他们是我的爷爷和奶奶。',
      distractors: ['He is my father.', 'It is blue.', 'Good morning!']
    },
    {
      id: 'mj3a-u4-5', unitIndex: 4, kind: 'qa',
      promptEn: 'Happy birthday!', promptCn: '生日快乐！',
      answerEn: 'Thank you!', answerCn: '谢谢你！',
      distractors: ['Goodbye!', "I'm sorry.", 'Show me red.']
    },
    {
      id: 'mj3a-u4-6', unitIndex: 4, kind: 'qa',
      promptEn: 'What does your uncle do?', promptCn: '你的叔叔是做什么工作的？',
      answerEn: 'He is a doctor.', answerCn: '他是一名医生。',
      distractors: ['She is cute.', 'Ten candles.', 'Good afternoon!']
    },
    {
      id: 'mj3a-u4-7', unitIndex: 4, kind: 'blank',
      promptEn: 'I love my ___.', promptCn: 'L4：我爱我的家庭。',
      answerEn: 'family', answerCn: '家庭',
      distractors: ['zoo', 'candle', 'here']
    },
    {
      id: 'mj3a-u4-8', unitIndex: 4, kind: 'qa',
      promptEn: 'We are a happy family.', promptCn: 'L4：我们是一个幸福的家庭。',
      answerEn: 'I love my family!', answerCn: '我爱我的家庭！',
      distractors: ['Go!', 'It is red.', 'Five ducks.']
    }
  ];

  const OFFICIAL_UNIT_NAMES = [
    'Unit 1 · Meeting Friends（结识朋友）',
    'Unit 2 · Fun Numbers（有趣的数字）',
    'Unit 3 · Colors Around Us（身边的颜色）',
    'Unit 4 · Loving My Family（热爱家庭）'
  ];

  // 2025 新改版闽教版三年级下册（4 单元 / 16 课 / 112 核心词）
  const MINJIAO_3B_UNITS = [
    {
      id: 'mj3b-u1',
      unitIndex: 1,
      name: 'Unit 1 · Our Animal Friends（动物朋友）',
      words: [
        { en: 'our', cn: '我们的', emoji: '🤝', ipa: '/ˈaʊə/', sent: 'These are our animal friends.' },
        { en: 'animal', cn: '动物', emoji: '🐾', ipa: '/ˈænɪml/', sent: 'I love cute animals.' },
        { en: 'friend', cn: '朋友', emoji: '🧑‍🤝‍🧑', ipa: '/frend/', sent: 'The dog is my good friend.' },
        { en: 'bear', cn: '熊', emoji: '🐻', ipa: '/beə/', sent: 'This is a big bear.' },
        { en: 'panda', cn: '大熊猫', emoji: '🐼', ipa: '/ˈpændə/', sent: 'These are pandas.' },
        { en: 'horse', cn: '马', emoji: '🐴', ipa: '/hɔːs/', sent: 'Look at the brown horse.' },
        { en: 'bird', cn: '鸟', emoji: '🐦', ipa: '/bɜːd/', sent: 'The bird can fly high.' },
        { en: 'tiger', cn: '老虎', emoji: '🐯', ipa: '/ˈtaɪɡə/', sent: 'The tiger can run fast.' },
        { en: 'monkey', cn: '猴子', emoji: '🐵', ipa: '/ˈmʌŋki/', sent: 'That monkey is very lovely.' },
        { en: 'elephant', cn: '大象', emoji: '🐘', ipa: '/ˈelɪfənt/', sent: 'The elephant has big ears.' },
        { en: 'dog', cn: '狗', emoji: '🐶', ipa: '/dɒɡ/', sent: 'I have a little dog.' },
        { en: 'cat', cn: '猫', emoji: '🐱', ipa: '/kæt/', sent: "Look! It's a cute cat." },
        { en: 'rabbit', cn: '兔子', emoji: '🐰', ipa: '/ˈræbɪt/', sent: 'The rabbit has long ears.' },
        { en: 'this', cn: '这，这个', emoji: '👇', ipa: '/ðɪs/', sent: 'This is a bear.' },
        { en: 'these', cn: '这些', emoji: '🙌', ipa: '/ðiːz/', sent: 'These are pandas.' },
        { en: 'look', cn: '看', emoji: '👀', ipa: '/lʊk/', sent: 'Look at the baby panda!' },
        { en: 'have', cn: '有', emoji: '🤲', ipa: '/hæv/', sent: 'I have an animal friend.' },
        { en: 'long', cn: '长的', emoji: '📏', ipa: '/lɒŋ/', sent: 'It has a long tail.' },
        { en: 'short', cn: '短的', emoji: '↔️', ipa: '/ʃɔːt/', sent: 'The rabbit has a short tail.' },
        { en: 'leg', cn: '腿', emoji: '🦵', ipa: '/leɡ/', sent: 'The horse has long legs.' },
        { en: 'ear', cn: '耳朵', emoji: '👂', ipa: '/ɪə/', sent: 'Its ears are big.' },
        { en: 'eye', cn: '眼睛', emoji: '👁️', ipa: '/aɪ/', sent: 'Look at its big eyes.' },
        { en: 'tail', cn: '尾巴', emoji: '🦊', ipa: '/teɪl/', sent: 'The monkey has a long tail.' },
        { en: 'run', cn: '跑', emoji: '🏃', ipa: '/rʌn/', sent: 'The dog can run fast.' },
        { en: 'jump', cn: '跳', emoji: '🦘', ipa: '/dʒʌmp/', sent: 'The rabbit can jump.' },
        { en: 'fly', cn: '飞', emoji: '🕊️', ipa: '/flaɪ/', sent: 'The bird can fly.' },
        { en: 'ride', cn: '骑', emoji: '🐎', ipa: '/raɪd/', sent: 'I can ride a horse.' },
        { en: 'lovely', cn: '可爱的', emoji: '🥰', ipa: '/ˈlʌvli/', sent: 'The panda is so lovely.' },
        { en: 'beautiful', cn: '美丽的', emoji: '🌸', ipa: '/ˈbjuːtɪfl/', sent: 'It is a beautiful bird.' },
        { en: 'cool', cn: '酷的，凉爽的', emoji: '😎', ipa: '/kuːl/', sent: 'This tiger is very cool!' }
      ]
    },
    {
      id: 'mj3b-u2',
      unitIndex: 2,
      name: 'Unit 2 · My Clothes（我的衣服）',
      words: [
        { en: 'clothes', cn: '衣服', emoji: '👕', ipa: '/kləʊðz/', sent: 'Put away your clothes.' },
        { en: 'size', cn: '尺码，尺寸', emoji: '📐', ipa: '/saɪz/', sent: 'What size do you wear?' },
        { en: 'wear', cn: '穿，戴', emoji: '🧥', ipa: '/weə/', sent: 'I wear a blue shirt.' },
        { en: 'whose', cn: '谁的', emoji: '❓', ipa: '/huːz/', sent: 'Whose shirt is this?' },
        { en: 'shirt', cn: '衬衫', emoji: '👔', ipa: '/ʃɜːt/', sent: 'It is my white shirt.' },
        { en: 'T-shirt', cn: 'T恤衫', emoji: '👕', ipa: '/ˈtiː ʃɜːt/', sent: 'I like this red T-shirt.' },
        { en: 'sweater', cn: '毛衣', emoji: '🧶', ipa: '/ˈswetə/', sent: 'Where is my sweater?' },
        { en: 'skirt', cn: '短裙', emoji: '👗', ipa: '/skɜːt/', sent: 'She wears a pink skirt.' },
        { en: 'shorts', cn: '短裤', emoji: '🩳', ipa: '/ʃɔːts/', sent: 'These are my blue shorts.' },
        { en: 'dress', cn: '连衣裙', emoji: '👗', ipa: '/dres/', sent: 'This dress is beautiful.' },
        { en: 'coat', cn: '外套', emoji: '🧥', ipa: '/kəʊt/', sent: 'Put on your warm coat.' },
        { en: 'hat', cn: '帽子', emoji: '👒', ipa: '/hæt/', sent: 'That is a yellow hat.' },
        { en: 'shoe', cn: '鞋', emoji: '👟', ipa: '/ʃuː/', sent: 'Where is my left shoe?' },
        { en: 'sports shoes', cn: '运动鞋', emoji: '👟', ipa: '/spɔːts ʃuːz/', sent: 'Put on your sports shoes.' },
        { en: 'put on', cn: '穿上', emoji: '✅', ipa: '/pʊt ɒn/', sent: 'Put on your hat, please.' },
        { en: 'put away', cn: '收拾好', emoji: '🧺', ipa: '/pʊt əˈweɪ/', sent: 'Put away your clothes.' },
        { en: 'where', cn: '在哪里', emoji: '📍', ipa: '/weə/', sent: 'Where is my sweater?' },
        { en: 'under', cn: '在……下面', emoji: '⬇️', ipa: '/ˈʌndə/', sent: 'It is under the bed.' },
        { en: 'bed', cn: '床', emoji: '🛏️', ipa: '/bed/', sent: 'The box is under the bed.' },
        { en: 'chair', cn: '椅子', emoji: '🪑', ipa: '/tʃeə/', sent: 'My coat is on the chair.' },
        { en: 'box', cn: '盒子', emoji: '📦', ipa: '/bɒks/', sent: 'Your hat is in the box.' },
        { en: 'room', cn: '房间', emoji: '🏠', ipa: '/ruːm/', sent: 'Clean your room, please.' },
        { en: 'swim', cn: '游泳', emoji: '🏊', ipa: '/swɪm/', sent: 'We can swim today.' },
        { en: 'sport', cn: '运动', emoji: '⚽', ipa: '/spɔːt/', sent: 'I like sports very much.' },
        { en: 'team', cn: '队伍', emoji: '🏆', ipa: '/tiːm/', sent: 'We are a great team.' },
        { en: 'small', cn: '小的，小号', emoji: '🔹', ipa: '/smɔːl/', sent: 'I wear size Small.' },
        { en: 'medium', cn: '中号的', emoji: '🔸', ipa: '/ˈmiːdiəm/', sent: 'This shirt is Medium.' },
        { en: 'large', cn: '大的，大号', emoji: '🔶', ipa: '/lɑːdʒ/', sent: 'Dad wears size Large.' }
      ]
    },
    {
      id: 'mj3b-u3',
      unitIndex: 3,
      name: 'Unit 3 · Time（时间）',
      words: [
        { en: 'time', cn: '时间', emoji: '⏰', ipa: '/taɪm/', sent: "What's the time?" },
        { en: 'clock', cn: '时钟', emoji: '🕰️', ipa: '/klɒk/', sent: 'Look at the clock.' },
        { en: "o'clock", cn: '……点钟', emoji: '🕛', ipa: '/əˈklɒk/', sent: "It's eleven o'clock in Beijing." },
        { en: 'eleven', cn: '十一', emoji: '🔢', ipa: '/ɪˈlevn/', sent: "It's eleven o'clock." },
        { en: 'twelve', cn: '十二', emoji: '🕛', ipa: '/twelv/', sent: "It's twelve o'clock now." },
        { en: 'thirteen', cn: '十三', emoji: '🔢', ipa: '/ˌθɜːˈtiːn/', sent: 'I see thirteen birds.' },
        { en: 'fifteen', cn: '十五', emoji: '🔢', ipa: '/ˌfɪfˈtiːn/', sent: "It's eight fifteen." },
        { en: 'twenty', cn: '二十', emoji: '🔢', ipa: '/ˈtwenti/', sent: "It's five twenty." },
        { en: 'thirty', cn: '三十', emoji: '🔢', ipa: '/ˈθɜːti/', sent: "It's six thirty." },
        { en: 'forty', cn: '四十', emoji: '🔢', ipa: '/ˈfɔːti/', sent: "It's seven forty." },
        { en: 'fifty', cn: '五十', emoji: '🔢', ipa: '/ˈfɪfti/', sent: "It's nine fifty." },
        { en: 'early', cn: '早的', emoji: '🌅', ipa: '/ˈɜːli/', sent: 'You are so early today!' },
        { en: 'late', cn: '迟到的，晚的', emoji: '😅', ipa: '/leɪt/', sent: "Sorry, I'm late." },
        { en: 'sorry', cn: '对不起', emoji: '🙏', ipa: '/ˈsɒri/', sent: 'Sorry, I am late for class.' },
        { en: 'so', cn: '如此，这么', emoji: '✨', ipa: '/səʊ/', sent: 'There are so many clocks.' },
        { en: 'many', cn: '许多', emoji: '🔢', ipa: '/ˈmeni/', sent: 'How many clocks?' },
        { en: 'so many', cn: '这么多', emoji: '🤩', ipa: '/səʊ ˈmeni/', sent: 'So many stars in the sky!' },
        { en: 'story', cn: '故事', emoji: '📚', ipa: '/ˈstɔːri/', sent: 'It is time for a story.' },
        { en: 'homework', cn: '家庭作业', emoji: '📝', ipa: '/ˈhəʊmwɜːk/', sent: "It's time to do my homework." },
        { en: 'do', cn: '做', emoji: '✍️', ipa: '/duː/', sent: 'I do my homework at home.' },
        { en: 'home', cn: '家', emoji: '🏡', ipa: '/həʊm/', sent: 'Let us go home.' },
        { en: 'Beijing', cn: '北京', emoji: '🇨🇳', ipa: '/ˌbeɪˈdʒɪŋ/', sent: "It's eleven o'clock in Beijing." },
        { en: 'London', cn: '伦敦', emoji: '🇬🇧', ipa: '/ˈlʌndən/', sent: "It's three o'clock in London." },
        { en: 'New York', cn: '纽约', emoji: '🗽', ipa: '/njuː jɔːk/', sent: "What's the time in New York?" },
        { en: 'get up', cn: '起床', emoji: '🌞', ipa: '/ɡet ʌp/', sent: 'It is time to get up.' },
        { en: 'go to bed', cn: '去睡觉', emoji: '🌙', ipa: '/ɡəʊ tə bed/', sent: "It's time to go to bed." }
      ]
    },
    {
      id: 'mj3b-u4',
      unitIndex: 4,
      name: 'Unit 4 · Healthy Eating（健康饮食）',
      words: [
        { en: 'healthy', cn: '健康的', emoji: '🥗', ipa: '/ˈhelθi/', sent: 'Fruit is healthy food.' },
        { en: 'eat', cn: '吃', emoji: '🍽️', ipa: '/iːt/', sent: 'I eat eggs every morning.' },
        { en: 'breakfast', cn: '早餐', emoji: '🍳', ipa: '/ˈbrekfəst/', sent: 'What do you like for breakfast?' },
        { en: 'lunch', cn: '午餐', emoji: '🍱', ipa: '/lʌntʃ/', sent: "It's time for lunch." },
        { en: 'dinner', cn: '晚餐', emoji: '🍲', ipa: '/ˈdɪnə/', sent: "What's for dinner?" },
        { en: 'food', cn: '食物', emoji: '🥘', ipa: '/fuːd/', sent: 'I like healthy food.' },
        { en: 'rice', cn: '米饭', emoji: '🍚', ipa: '/raɪs/', sent: 'We have rice for dinner.' },
        { en: 'bread', cn: '面包', emoji: '🍞', ipa: '/bred/', sent: 'I like bread and milk.' },
        { en: 'noodle', cn: '面条', emoji: '🍜', ipa: '/ˈnuːdl/', sent: 'Would you like some noodles?' },
        { en: 'egg', cn: '鸡蛋', emoji: '🥚', ipa: '/eɡ/', sent: 'I have an egg for breakfast.' },
        { en: 'milk', cn: '牛奶', emoji: '🥛', ipa: '/mɪlk/', sent: 'Milk is good for us.' },
        { en: 'juice', cn: '果汁', emoji: '🧃', ipa: '/dʒuːs/', sent: 'Do you want some apple juice?' },
        { en: 'water', cn: '水', emoji: '💧', ipa: '/ˈwɔːtə/', sent: 'Drink more water, please.' },
        { en: 'tea', cn: '茶', emoji: '🍵', ipa: '/tiː/', sent: 'Grandpa likes green tea.' },
        { en: 'drink', cn: '喝，饮料', emoji: '🥤', ipa: '/drɪŋk/', sent: "What's your favorite drink?" },
        { en: 'favorite', cn: '最喜欢的', emoji: '⭐', ipa: '/ˈfeɪvərɪt/', sent: 'My favorite drink is milk.' },
        { en: 'want', cn: '想要', emoji: '🙏', ipa: '/wɒnt/', sent: 'I want some orange juice.' },
        { en: 'some', cn: '一些', emoji: '➕', ipa: '/sʌm/', sent: 'Have some bread, please.' },
        { en: 'chicken', cn: '鸡肉', emoji: '🍗', ipa: '/ˈtʃɪkɪn/', sent: 'I like chicken and rice.' },
        { en: 'fish', cn: '鱼，鱼肉', emoji: '🐟', ipa: '/fɪʃ/', sent: 'We have fish for lunch.' },
        { en: 'meat', cn: '肉', emoji: '🥩', ipa: '/miːt/', sent: 'Some meat and vegetables, please.' },
        { en: 'vegetable', cn: '蔬菜', emoji: '🥦', ipa: '/ˈvedʒtəbl/', sent: 'Eat more vegetables.' },
        { en: 'fruit', cn: '水果', emoji: '🍇', ipa: '/fruːt/', sent: 'Fresh fruit is yummy.' },
        { en: 'apple', cn: '苹果', emoji: '🍎', ipa: '/ˈæpl/', sent: 'An apple a day!' },
        { en: 'banana', cn: '香蕉', emoji: '🍌', ipa: '/bəˈnɑːnə/', sent: 'I want a sweet banana.' },
        { en: 'orange', cn: '橙子', emoji: '🍊', ipa: '/ˈɒrɪndʒ/', sent: 'I like orange juice.' },
        { en: 'hamburger', cn: '汉堡包', emoji: '🍔', ipa: '/ˈhæmbɜːɡə/', sent: 'Do you want a hamburger?' },
        { en: 'soup', cn: '汤', emoji: '🥣', ipa: '/suːp/', sent: 'The hot soup is nice.' }
      ]
    }
  ];

  // 2025 闽教版三下 4 单元 16 课官方核心句型与情景问答（每单元 8 题，共 32 题）
  const DIALOGUES_MINJIAO_3B = [
    // Unit 1 Our Animal Friends (L1~L4)
    {
      id: 'mj3b-u1-1', unitIndex: 1, kind: 'qa',
      promptEn: 'What animal is this?', promptCn: 'L1：这是什么动物？',
      answerEn: 'This is a bear.', answerCn: '这是一只熊。',
      distractors: ["It's eleven o'clock.", 'I wear size Small.', 'Some milk, please.']
    },
    {
      id: 'mj3b-u1-2', unitIndex: 1, kind: 'qa',
      promptEn: 'What are these?', promptCn: 'L2：这些是什么？',
      answerEn: 'These are pandas.', answerCn: '这些是大熊猫。',
      distractors: ['It is under the bed.', 'Yes, I do.', 'Good morning!']
    },
    {
      id: 'mj3b-u1-3', unitIndex: 1, kind: 'qa',
      promptEn: 'Do you have an animal friend?', promptCn: 'L3：你有动物朋友吗？',
      answerEn: 'Yes, I have an animal friend.', answerCn: '是的，我有一个动物朋友。',
      distractors: ["It's five twenty.", 'Size Medium.', 'Nice to meet you.']
    },
    {
      id: 'mj3b-u1-4', unitIndex: 1, kind: 'qa',
      promptEn: 'Look! What is it?', promptCn: 'L4：看！它是什么？',
      answerEn: "Look! It's a cat.", answerCn: '看！它是一只猫。',
      distractors: ['In the box.', "I'm sorry.", 'Bread and eggs.']
    },
    {
      id: 'mj3b-u1-5', unitIndex: 1, kind: 'qa',
      promptEn: 'Can a bird fly?', promptCn: '小鸟会飞吗？',
      answerEn: 'Yes, it can fly.', answerCn: '是的，它会飞。',
      distractors: ['My favorite drink is milk.', "It's a T-shirt.", 'Eleven o\'clock.']
    },
    {
      id: 'mj3b-u1-6', unitIndex: 1, kind: 'qa',
      promptEn: 'What can a horse do?', promptCn: '马会做什么？',
      answerEn: 'It can run fast.', answerCn: '它会跑得很快。',
      distractors: ['Put on your shoes.', 'Apple juice, please.', 'It is my sweater.']
    },
    {
      id: 'mj3b-u1-7', unitIndex: 1, kind: 'blank',
      promptEn: 'The rabbit has ___ ears.', promptCn: '兔子有一双长耳朵。',
      answerEn: 'long', answerCn: '长的',
      distractors: ['late', 'sweet', 'medium']
    },
    {
      id: 'mj3b-u1-8', unitIndex: 1, kind: 'blank',
      promptEn: 'The monkey has a long ___.', promptCn: '猴子有一条长尾巴。',
      answerEn: 'tail', answerCn: '尾巴',
      distractors: ['shirt', 'clock', 'bread']
    },

    // Unit 2 My Clothes (L1~L4)
    {
      id: 'mj3b-u2-1', unitIndex: 2, kind: 'qa',
      promptEn: 'What size do you wear?', promptCn: 'L1：你穿多大码？',
      answerEn: 'I wear size Medium.', answerCn: '我穿中号。',
      distractors: ['These are pandas.', "It's six thirty.", 'Yes, it can fly.']
    },
    {
      id: 'mj3b-u2-2', unitIndex: 2, kind: 'qa',
      promptEn: 'Whose shirt is this?', promptCn: 'L2：这是谁的衬衫？',
      answerEn: "It's my brother's shirt.", answerCn: '这是我哥哥/弟弟的衬衫。',
      distractors: ['I want some milk.', 'It is in Beijing.', 'This is a tiger.']
    },
    {
      id: 'mj3b-u2-3', unitIndex: 2, kind: 'qa',
      promptEn: 'Where is my sweater?', promptCn: 'L3：我的毛衣在哪里？',
      answerEn: 'It is under the bed.', answerCn: '它在床下面。',
      distractors: ["It's twelve o'clock.", 'I like apples.', 'Very lovely!']
    },
    {
      id: 'mj3b-u2-4', unitIndex: 2, kind: 'qa',
      promptEn: 'Let us go to play sports.', promptCn: 'L4：我们去运动吧。',
      answerEn: 'OK. Put on your sports shoes.', answerCn: '好的，穿上你的运动鞋。',
      distractors: ['Good night.', 'Rice and fish.', 'Look at the panda.']
    },
    {
      id: 'mj3b-u2-5', unitIndex: 2, kind: 'qa',
      promptEn: 'Your room is messy.', promptCn: '你的房间有点乱。',
      answerEn: 'Let me put away my clothes.', answerCn: '我来收拾好我的衣服。',
      distractors: ['How many bears?', "It's five twenty.", 'No, thank you.']
    },
    {
      id: 'mj3b-u2-6', unitIndex: 2, kind: 'qa',
      promptEn: 'Are these your shorts?', promptCn: '这是你的短裤吗？',
      answerEn: 'Yes, they are.', answerCn: '是的，它们是。',
      distractors: ['At seven forty.', 'Milk is healthy.', 'Go to bed.']
    },
    {
      id: 'mj3b-u2-7', unitIndex: 2, kind: 'blank',
      promptEn: 'The box is ___ the chair.', promptCn: 'L3：盒子在椅子下面。',
      answerEn: 'under', answerCn: '在……下面',
      distractors: ['early', 'juice', 'tail']
    },
    {
      id: 'mj3b-u2-8', unitIndex: 2, kind: 'blank',
      promptEn: 'What ___ do you wear?', promptCn: 'L1：你穿什么尺码？',
      answerEn: 'size', answerCn: '尺码',
      distractors: ['time', 'soup', 'bird']
    },

    // Unit 3 Time (L1~L4)
    {
      id: 'mj3b-u3-1', unitIndex: 3, kind: 'qa',
      promptEn: "What's the time in Beijing?", promptCn: 'L1：北京现在几点了？',
      answerEn: "It's eleven o'clock in Beijing.", answerCn: '北京现在十一点整。',
      distractors: ['I wear size Small.', 'This is a bear.', 'Some bread, please.']
    },
    {
      id: 'mj3b-u3-2', unitIndex: 3, kind: 'qa',
      promptEn: "What's the time in New York?", promptCn: 'L2：纽约现在几点了？',
      answerEn: "It's ten o'clock in New York.", answerCn: '纽约现在十点整。',
      distractors: ['Under the bed.', 'They are monkeys.', 'Yes, I want juice.']
    },
    {
      id: 'mj3b-u3-3', unitIndex: 3, kind: 'qa',
      promptEn: "What's the time now?", promptCn: 'L3：现在几点了？',
      answerEn: "It's five twenty.", answerCn: '现在五点二十分。',
      distractors: ['It is a skirt.', 'I like bananas.', 'Put on your hat.']
    },
    {
      id: 'mj3b-u3-4', unitIndex: 3, kind: 'qa',
      promptEn: "It's five twenty.", promptCn: 'L4：五点二十分了。',
      answerEn: "It's time to do my homework.", answerCn: '到做家庭作业的时间了。',
      distractors: ['This is a horse.', 'Size Large.', 'Apple juice.']
    },
    {
      id: 'mj3b-u3-5', unitIndex: 3, kind: 'qa',
      promptEn: "It's nine fifty.", promptCn: '九点五十分了。',
      answerEn: "It's time to go to bed.", answerCn: '到去睡觉的时间了。',
      distractors: ['These are dogs.', 'On the chair.', 'What size?']
    },
    {
      id: 'mj3b-u3-6', unitIndex: 3, kind: 'qa',
      promptEn: 'You are late!', promptCn: '你迟到了！',
      answerEn: "Sorry, I'm late.", answerCn: '对不起，我迟到了。',
      distractors: ['It can jump.', 'Bread and milk.', 'Great team!']
    },
    {
      id: 'mj3b-u3-7', unitIndex: 3, kind: 'blank',
      promptEn: "It's twelve ___.", promptCn: 'L1：现在十二点整。',
      answerEn: "o'clock", answerCn: '……点钟',
      distractors: ['shorts', 'animal', 'dinner']
    },
    {
      id: 'mj3b-u3-8', unitIndex: 3, kind: 'blank',
      promptEn: 'You are so ___ today!', promptCn: '你今天来得这么早！',
      answerEn: 'early', answerCn: '早的',
      distractors: ['meat', 'shoe', 'horse']
    },

    // Unit 4 Healthy Eating (L1~L4)
    {
      id: 'mj3b-u4-1', unitIndex: 4, kind: 'qa',
      promptEn: 'What do you like for breakfast?', promptCn: 'L1：早餐你喜欢吃什么？',
      answerEn: 'I like bread and milk.', answerCn: '我喜欢面包和牛奶。',
      distractors: ["It's eleven o'clock.", 'It is under the bed.', 'This is a rabbit.']
    },
    {
      id: 'mj3b-u4-2', unitIndex: 4, kind: 'qa',
      promptEn: 'Do you want some apple juice?', promptCn: 'L2：你想要一些苹果汁吗？',
      answerEn: 'Yes, please.', answerCn: '好的，谢谢。',
      distractors: ['Size Small.', "I'm late.", 'These are pandas.']
    },
    {
      id: 'mj3b-u4-3', unitIndex: 4, kind: 'qa',
      promptEn: "What's your favorite drink?", promptCn: 'L3：你最喜欢的饮料是什么？',
      answerEn: 'My favorite drink is milk.', answerCn: '我最喜欢的饮料是牛奶。',
      distractors: ['Do my homework.', 'Whose shirt is this?', 'Look at the bear.']
    },
    {
      id: 'mj3b-u4-4', unitIndex: 4, kind: 'qa',
      promptEn: "What's for dinner?", promptCn: 'L4：晚餐吃什么？',
      answerEn: 'Rice, fish and vegetables.', answerCn: '米饭、鱼肉和蔬菜。',
      distractors: ['It is five twenty.', 'Put on your coat.', 'Go to bed.']
    },
    {
      id: 'mj3b-u4-5', unitIndex: 4, kind: 'qa',
      promptEn: 'Would you like some noodles?', promptCn: '你想来点面条吗？',
      answerEn: 'Yes, thank you.', answerCn: '好的，谢谢你。',
      distractors: ['It is in London.', 'I wear size Large.', 'It has a long tail.']
    },
    {
      id: 'mj3b-u4-6', unitIndex: 4, kind: 'blank',
      promptEn: 'Fruit and vegetables are ___ food.', promptCn: '水果和蔬菜是健康食物。',
      answerEn: 'healthy', answerCn: '健康的',
      distractors: ['late', 'short', 'large']
    },
    {
      id: 'mj3b-u4-7', unitIndex: 4, kind: 'blank',
      promptEn: 'I have an egg for ___.', promptCn: 'L1：我早餐吃一个鸡蛋。',
      answerEn: 'breakfast', answerCn: '早餐',
      distractors: ['sweater', 'story', 'monkey']
    },
    {
      id: 'mj3b-u4-8', unitIndex: 4, kind: 'blank',
      promptEn: 'Do you want some orange ___?', promptCn: 'L2：你想要一些橙汁吗？',
      answerEn: 'juice', answerCn: '果汁',
      distractors: ['clock', 'chair', 'tiger']
    }
  ];

  function enrichWord(raw, unitMeta, globalIndex) {
    const key = String(raw.en || '').trim().toLowerCase();
    return {
      en: raw.en,
      cn: raw.cn,
      emoji: raw.emoji || '📖',
      ipa: raw.ipa || IPA_LOOKUP[key] || '',
      sent: raw.sent || SENTENCE_LOOKUP[key] || `I know "${raw.en}".`,
      unitIndex: unitMeta.unitIndex,
      unitName: unitMeta.name,
      unitId: unitMeta.id,
      globalIndex
    };
  }

  const CASTLES_3A = ['清洲城', '墨俣城', '岐阜城', '小谷城'];
  const CASTLES_3B = ['安土城', '长浜城', '姬路城', '大坂城'];

  function buildBooks() {
    const source = (typeof SENGOKU_UNITS !== 'undefined' && Array.isArray(SENGOKU_UNITS)) ? SENGOKU_UNITS : [];
    const u3a = source.slice(0, 4);

    const baseBooks = [
      {
        id: 'minjiao-3a',
        grade: '3',
        term: 'a',
        title: '2024 闽教版三年级上册',
        shortTitle: '闽教版三上',
        pillLabel: '闽教三上',
        shortUnitLabels: ['U1 结识', 'U2 数字', 'U3 颜色', 'U4 家庭'],
        units: u3a.map((u, idx) => ({
          id: u.id,
          unitIndex: idx + 1,
          name: OFFICIAL_UNIT_NAMES[idx] || u.name,
          castleName: CASTLES_3A[idx] || `第${idx + 1}城`,
          words: u.words
        })),
        dialogues: DIALOGUES_MINJIAO_3A
      },
      {
        id: 'minjiao-3b',
        grade: '3',
        term: 'b',
        title: '2025 闽教版三年级下册',
        shortTitle: '闽教版三下',
        pillLabel: '闽教三下',
        shortUnitLabels: ['U1 动物', 'U2 衣服', 'U3 时间', 'U4 饮食'],
        units: MINJIAO_3B_UNITS.map((u, idx) => ({
          ...u,
          castleName: CASTLES_3B[idx] || `第${idx + 1}城`
        })),
        dialogues: DIALOGUES_MINJIAO_3B
      }
    ];
    const extras = (typeof window !== 'undefined' && Array.isArray(window.MINJIAO_EXTRA_BOOKS))
      ? window.MINJIAO_EXTRA_BOOKS
      : [];
    return baseBooks.concat(extras);
  }

  const STAGE_SIZE = 6;
  const books = buildBooks();
  window.TAIKOU_BOOKS = books;

  function shuffleArr(arr) {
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

  window.curriculumStore = {
    getStageSize() {
      return STAGE_SIZE;
    },

    getBooks() {
      return books;
    },

    getBook(bookId) {
      return books.find(b => b.id === bookId) || books[0];
    },

    getBookByGradeTerm(grade, term) {
      const g = String(grade || '3');
      const t = String(term || 'a');
      return books.find(b => b.grade === g && b.term === t)
        || books.find(b => b.grade === g)
        || books[0];
    },

    getFlatWords(bookId) {
      const book = this.getBook(bookId);
      const list = [];
      book.units.forEach(u => {
        u.words.forEach(w => {
          list.push(enrichWord(w, u, list.length + 1));
        });
      });
      return list;
    },

    getUnitRanges(bookId) {
      const book = this.getBook(bookId);
      let cursor = 0;
      return book.units.map(u => {
        const start = cursor;
        const count = u.words.length;
        cursor += count;
        return {
          id: u.id,
          unitIndex: u.unitIndex,
          name: u.name,
          castleName: u.castleName || `第${u.unitIndex}城`,
          start,
          count,
          end: cursor - 1
        };
      });
    },

    getStageDialogues(bookId, unitIndex, count = 3) {
      const book = this.getBook(bookId);
      const primary = book.dialogues.filter(d => d.unitIndex === unitIndex);
      const others = book.dialogues.filter(d => d.unitIndex !== unitIndex);
      const picked = shuffleArr(primary).slice(0, count);
      if (picked.length < count) {
        const extra = shuffleArr(others).slice(0, count - picked.length);
        picked.push(...extra);
      }
      return picked.slice(0, count);
    }
  };
})();
