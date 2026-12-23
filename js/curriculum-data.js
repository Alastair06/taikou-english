/**
 * 太阁英语立志传 v44 · 可扩展多册词句库 (Curriculum Store)
 * 结构：书册 (Book) -> 单元 (Unit) -> 单词 (words) + 情景问答/填空 (dialogues)
 * 后续拍摄整本教材后，只需按同样格式追加或替换书册对象即可零改代码接入。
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
    nurse: '/nɜːs/', big: '/bɪɡ/',
    run: '/rʌn/', jump: '/dʒʌmp/', fly: '/flaɪ/', swim: '/swɪm/',
    climb: '/klaɪm/', dance: '/dɑːns/', sing: '/sɪŋ/', sleep: '/sliːp/'
  };

  const SENTENCE_LOOKUP = {
    meet: 'Nice to meet you!',
    friend: 'She is my good friend.',
    nice: 'Have a nice day!',
    classroom: 'We are in the classroom.',
    hello: 'Hello, my friend!',
    boy: 'He is a happy boy.',
    girl: 'She is a nice girl.',
    apple: 'I have a red apple.',
    banana: 'The banana is sweet.',
    name: 'My name is Ken.',
    school: 'Let us go to school.',
    gate: 'Meet me at the school gate.',
    cat: 'Look at the cute cat.',
    dog: 'My dog is very big.',
    home: 'I go home now.',
    morning: 'Good morning, Miss Lin!',
    afternoon: 'Good afternoon, class!',
    egg: 'I have an egg.',
    fish: 'The fish is in the water.',
    goodbye: 'Goodbye, see you!',
    park: 'Let us play in the park!',
    duck: 'Look at the yellow duck.',
    kite: 'Fly a kite in the park.',
    lion: 'The lion is big.',
    monkey: 'That monkey is cute.',
    noodle: 'I like hot noodles.',
    orange: 'This is a big orange.',
    pig: 'The pink pig is fat.',
    color: 'What color is your book?',
    red: 'Stop at the red light.',
    blue: 'The sky is blue.',
    green: 'Go at the green light.',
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
    flower: 'What a colorful flower!',
    draw: 'Let us draw a cat.',
    family: 'I love my family.',
    father: 'He is my father.',
    mother: 'She is my mother.',
    brother: 'He is my little brother.',
    sister: 'She is my sister.',
    cake: 'Let us eat the cake.',
    happy: 'Happy birthday to you!',
    birthday: 'Today is my birthday.',
    present: 'This present is for you.',
    candle: 'Blow out the candles.',
    doctor: 'My uncle is a doctor.',
    farmer: 'My grandpa is a farmer.',
    cook: 'My dad is a cook.',
    nurse: 'My aunt is a nurse.',
    run: 'I can run fast!',
    jump: 'Look! The frog can jump.',
    fly: 'The bird can fly high.',
    swim: 'Fish can swim.',
    climb: 'The cat can climb.',
    dance: 'Let us sing and dance!',
    sing: 'She can sing well.',
    sleep: 'Time to sleep now.'
  };

  const DIALOGUES_PEP_3A = [
    // Unit 1
    {
      id: '3a-u1-1', unitIndex: 1, kind: 'qa',
      promptEn: "Hello! What's your name?", promptCn: '你好！你叫什么名字？',
      answerEn: 'My name is Mike.', answerCn: '我叫迈克。',
      distractors: ['I am nine.', 'It is red.', 'Five ducks.']
    },
    {
      id: '3a-u1-2', unitIndex: 1, kind: 'qa',
      promptEn: 'Nice to meet you!', promptCn: '很高兴见到你！',
      answerEn: 'Nice to meet you, too!', answerCn: '我也很高兴见到你！',
      distractors: ['Good morning!', 'I am sorry.', 'She is my mom.']
    },
    {
      id: '3a-u1-3', unitIndex: 1, kind: 'qa',
      promptEn: 'Good morning!', promptCn: '早上好！',
      answerEn: 'Good morning!', answerCn: '早上好！',
      distractors: ['Goodbye!', 'How old are you?', 'Here you are.']
    },
    {
      id: '3a-u1-4', unitIndex: 1, kind: 'qa',
      promptEn: 'How are you?', promptCn: '你好吗？',
      answerEn: "I'm fine, thank you.", answerCn: '我很好，谢谢你。',
      distractors: ['My name is Amy.', "It's a cat.", 'Red and blue.']
    },
    {
      id: '3a-u1-5', unitIndex: 1, kind: 'qa',
      promptEn: 'Goodbye!', promptCn: '再见！',
      answerEn: 'Bye!', answerCn: '拜拜！',
      distractors: ['Hello!', 'Good afternoon!', 'Nice to meet you!']
    },
    {
      id: '3a-u1-6', unitIndex: 1, kind: 'qa',
      promptEn: 'Good afternoon!', promptCn: '下午好！',
      answerEn: 'Good afternoon!', answerCn: '下午好！',
      distractors: ['Bye!', 'Five years old.', 'Happy birthday!']
    },
    {
      id: '3a-u1-7', unitIndex: 1, kind: 'blank',
      promptEn: 'We are in the ___.', promptCn: '我们在教室里。',
      answerEn: 'classroom', answerCn: '教室',
      distractors: ['banana', 'dog', 'fish']
    },
    {
      id: '3a-u1-8', unitIndex: 1, kind: 'blank',
      promptEn: 'Have a ___ day!', promptCn: '祝你度过愉快的一天！',
      answerEn: 'nice', answerCn: '愉快的',
      distractors: ['cat', 'gate', 'egg']
    },
    // Unit 2
    {
      id: '3a-u2-1', unitIndex: 2, kind: 'qa',
      promptEn: 'How old are you?', promptCn: '你多大了？',
      answerEn: "I'm nine years old.", answerCn: '我九岁了。',
      distractors: ["I'm fine, thank you.", "It's a kite.", 'Nice to meet you!']
    },
    {
      id: '3a-u2-2', unitIndex: 2, kind: 'qa',
      promptEn: 'How many ducks?', promptCn: '有多少只鸭子？',
      answerEn: 'Five ducks.', answerCn: '五只鸭子。',
      distractors: ['It is yellow.', 'Good morning!', 'He is my dad.']
    },
    {
      id: '3a-u2-3', unitIndex: 2, kind: 'qa',
      promptEn: "Let's play in the park!", promptCn: '我们去公园玩吧！',
      answerEn: 'OK! Great!', answerCn: '好呀！太棒了！',
      distractors: ['Goodbye!', 'No, it is red.', 'Five years old.']
    },
    {
      id: '3a-u2-4', unitIndex: 2, kind: 'qa',
      promptEn: 'Is that a kite?', promptCn: '那是一个风筝吗？',
      answerEn: "Yes, that's right.", answerCn: '是的，没错。',
      distractors: ['I am sorry.', 'Good afternoon!', 'Nice to meet you!']
    },
    {
      id: '3a-u2-5', unitIndex: 2, kind: 'qa',
      promptEn: "I'm sorry.", promptCn: '对不起。',
      answerEn: "That's OK.", answerCn: '没关系。',
      distractors: ['Happy birthday!', 'Show me your pen.', 'Ten ducks.']
    },
    {
      id: '3a-u2-6', unitIndex: 2, kind: 'qa',
      promptEn: 'How about you?', promptCn: '你呢？',
      answerEn: 'Me too!', answerCn: '我也是！',
      distractors: ["It's a pig.", 'Bye!', 'Good morning!']
    },
    {
      id: '3a-u2-7', unitIndex: 2, kind: 'blank',
      promptEn: "It's a cute ___.", promptCn: '它是一只可爱的猴子。',
      answerEn: 'monkey', answerCn: '猴子',
      distractors: ['noodle', 'jacket', 'phone']
    },
    // Unit 3
    {
      id: '3a-u3-1', unitIndex: 3, kind: 'qa',
      promptEn: 'What color is it?', promptCn: '它是什么颜色？',
      answerEn: "It's red and blue.", answerCn: '它是红蓝相间的。',
      distractors: ['Five ducks.', 'I am nine.', 'She is my sister.']
    },
    {
      id: '3a-u3-2', unitIndex: 3, kind: 'qa',
      promptEn: 'Show me your ruler.', promptCn: '把你的尺子给我看看。',
      answerEn: 'Here you are.', answerCn: '给你。',
      distractors: ['Goodbye!', "I'm fine.", 'Happy birthday!']
    },
    {
      id: '3a-u3-3', unitIndex: 3, kind: 'blank',
      promptEn: "Stop! It's a ___ light!", promptCn: '停！是红灯！',
      answerEn: 'red', answerCn: '红色',
      distractors: ['green', 'ruler', 'flower']
    },
    {
      id: '3a-u3-4', unitIndex: 3, kind: 'qa',
      promptEn: "What's in your schoolbag?", promptCn: '你的书包里有什么？',
      answerEn: 'A book and a pen.', answerCn: '一本书和一支钢笔。',
      distractors: ['Good morning!', "I'm ten years old.", "That's OK."]
    },
    {
      id: '3a-u3-5', unitIndex: 3, kind: 'blank',
      promptEn: 'Look at the colorful ___.', promptCn: '看那朵多彩的花。',
      answerEn: 'flower', answerCn: '花',
      distractors: ['stop', 'cut', 'now']
    },
    {
      id: '3a-u3-6', unitIndex: 3, kind: 'blank',
      promptEn: "Let's draw a ___.", promptCn: '我们来画一只兔子吧。',
      answerEn: 'rabbit', answerCn: '兔子',
      distractors: ['light', 'step', 'way']
    },
    // Unit 4
    {
      id: '3a-u4-1', unitIndex: 4, kind: 'qa',
      promptEn: 'Who is he?', promptCn: '他是谁？',
      answerEn: 'He is my father.', answerCn: '他是我的爸爸。',
      distractors: ['She is my sister.', "It's a cake.", "I'm nine."]
    },
    {
      id: '3a-u4-2', unitIndex: 4, kind: 'qa',
      promptEn: 'Who is she?', promptCn: '她是谁？',
      answerEn: 'She is my grandma.', answerCn: '她是我的奶奶。',
      distractors: ['He is my uncle.', 'Five ducks.', 'Red and pink.']
    },
    {
      id: '3a-u4-3', unitIndex: 4, kind: 'qa',
      promptEn: 'Happy birthday!', promptCn: '生日快乐！',
      answerEn: 'Thank you!', answerCn: '谢谢你！',
      distractors: ['Goodbye!', "I'm sorry.", 'Show me your pen.']
    },
    {
      id: '3a-u4-4', unitIndex: 4, kind: 'qa',
      promptEn: 'This present is for you.', promptCn: '这个礼物送给你。',
      answerEn: 'Thank you so much!', answerCn: '非常感谢你！',
      distractors: ['Good morning!', 'Who is he?', 'No, it is blue.']
    },
    {
      id: '3a-u4-5', unitIndex: 4, kind: 'blank',
      promptEn: 'Make a wish and ___ the candle.', promptCn: '许个愿并吹灭蜡烛。',
      answerEn: 'blow out', answerCn: '吹灭',
      distractors: ['family', 'nurse', 'photo']
    },
    {
      id: '3a-u4-6', unitIndex: 4, kind: 'qa',
      promptEn: 'What does your uncle do?', promptCn: '你的叔叔是做什么工作的？',
      answerEn: 'He is a doctor.', answerCn: '他是一名医生。',
      distractors: ['She is cute.', 'Ten candles.', 'Good afternoon!']
    },
    {
      id: '3a-u4-7', unitIndex: 4, kind: 'blank',
      promptEn: 'I love my ___.', promptCn: '我爱我的家人。',
      answerEn: 'family', answerCn: '家人',
      distractors: ['zoo', 'candle', 'here']
    }
  ];

  const DIALOGUES_PEP_3B_PREVIEW = [
    {
      id: '3b-u1-1', unitIndex: 1, kind: 'qa',
      promptEn: 'Can you swim?', promptCn: '你会游泳吗？',
      answerEn: 'Yes, I can.', answerCn: '是的，我会。',
      distractors: ['My name is Mike.', 'Five ducks.', 'Red and blue.']
    },
    {
      id: '3b-u1-2', unitIndex: 1, kind: 'blank',
      promptEn: 'Look! The bird can ___.', promptCn: '看！那只小鸟会飞。',
      answerEn: 'fly', answerCn: '飞翔',
      distractors: ['sleep', 'swim', 'climb']
    },
    {
      id: '3b-u1-3', unitIndex: 1, kind: 'blank',
      promptEn: "Let's ___ and dance!", promptCn: '我们来唱歌跳舞吧！',
      answerEn: 'sing', answerCn: '唱歌',
      distractors: ['sleep', 'fly', 'run']
    },
    {
      id: '3b-u1-4', unitIndex: 1, kind: 'qa',
      promptEn: 'Can the cat climb?', promptCn: '小猫会爬吗？',
      answerEn: 'Yes, it can.', answerCn: '是的，它会。',
      distractors: ['Thank you!', "I'm nine.", 'Bye!']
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

  function buildBooks() {
    const source = (typeof SENGOKU_UNITS !== 'undefined' && Array.isArray(SENGOKU_UNITS)) ? SENGOKU_UNITS : [];
    const u3a = source.slice(0, 4);
    const u3b = source.slice(4, 5);

    const book3a = {
      id: 'pep-3a',
      title: '2024 人教版三年级上册',
      shortTitle: '三年级上册',
      units: u3a.map((u, idx) => ({
        id: u.id,
        unitIndex: idx + 1,
        name: u.name.replace(/:\s*/, ' · '),
        words: u.words
      })),
      dialogues: DIALOGUES_PEP_3A
    };

    const book3b = {
      id: 'pep-3b-preview',
      title: '三年级下册预热 · 常用动作',
      shortTitle: '三年级下册预热',
      units: u3b.map((u, idx) => ({
        id: u.id,
        unitIndex: idx + 1,
        name: 'Unit 1 · 常用动作',
        words: u.words
      })),
      dialogues: DIALOGUES_PEP_3B_PREVIEW
    };

    return [book3a, book3b];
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
