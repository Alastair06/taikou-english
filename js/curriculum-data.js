/**
 * 太阁英语立志传 v46 · 2024 闽教版三年级上册词句库 (Curriculum Store)
 * 唯一书册：2024 福建教育出版社（闽教版）三年级上册（4 单元 / 16 课 / 178 词 + 32 条官方情景问答与填空）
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

  function buildBooks() {
    const source = (typeof SENGOKU_UNITS !== 'undefined' && Array.isArray(SENGOKU_UNITS)) ? SENGOKU_UNITS : [];
    const u3a = source.slice(0, 4);

    return [{
      id: 'minjiao-3a',
      title: '2024 闽教版三年级上册',
      shortTitle: '闽教版三上',
      units: u3a.map((u, idx) => ({
        id: u.id,
        unitIndex: idx + 1,
        name: OFFICIAL_UNIT_NAMES[idx] || u.name,
        words: u.words
      })),
      dialogues: DIALOGUES_MINJIAO_3A
    }];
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
