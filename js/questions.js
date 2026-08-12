const IDENTITY_OPTIONS = [
  "大帅哥.阿政的第七只猫.阿政拥有者.可爱瞳",
  "大帅哥.二胡高手.七只猫拥有者.高智商阿政",
  "其他"
];

const QUESTIONS = [
  {
    id: "q1",
    number: 1,
    title: "找“报备”小游戏到底是不是一种小情趣？",
    type: "single",
    options: ["是", "不是", "不告知（小方回答，不建议选）", "玩弄小枕头（过分回答，不建议选）", "其他"],
    hasOther: true
  },
  {
    id: "q2",
    number: 2,
    title: "小贝现在有安全感么？1到10分有几分安全感。",
    type: "scale",
    min: 1,
    max: 10
  },
  {
    id: "q3",
    number: 3,
    title: "在彼此身边时，哪一瞬间会觉得当下是最幸福的时刻？",
    type: "pairedText",
    fields: ["孙小方回答", "吕小贝回答"]
  },
  {
    id: "q4",
    number: 4,
    title: "除了10.10还有别的纪念日吗？",
    type: "single",
    options: ["有", "没有", "不告知", "其他"],
    hasOther: true
  },
  {
    id: "q5",
    number: 5,
    title: "谁的酒量更好？",
    type: "single",
    options: ["孙大帅哥", "吕大帅哥", "都很好", "都很差"]
  },
  {
    id: "q6",
    number: 6,
    title: "最想对对方说的一句话",
    type: "pairedText",
    fields: ["孙小方回答", "吕小贝回答"]
  },
  {
    id: "q7",
    number: 7,
    title: "如果身上只能戴一件配饰，吕小贝会给孙大帅哥留下什么？",
    type: "single",
    options: ["项链", "戒指", "手链", "其他"],
    hasOther: true
  },
  {
    id: "q8",
    number: 8,
    title: "如果身上只能戴一件配饰，孙小方会给瞳瞳宝贝留下什么？",
    type: "single",
    options: ["项链", "戒指", "手链", "其他"],
    hasOther: true
  },
  {
    id: "q9",
    number: 9,
    title: "异地时用微信聊天还是打视频电话？",
    type: "single",
    options: ["微信聊天", "视频电话", "其他"],
    hasOther: true
  },
  {
    id: "q10",
    number: 10,
    title: "孙.二胡高手.小方.帅哥自己觉得除了大家说的koda，瞳瞳更像哪只猫？",
    type: "single",
    options: ["GORO", "KORO", "KOJI", "TORO", "ZORO", "小贝就是小贝", "其他"],
    hasOther: true
  },
  {
    id: "q11",
    number: 11,
    title: "小贝觉得除了帅，阿政哥哥排在第二位的优点是什么？",
    type: "single",
    options: ["高智商", "可依靠", "只对小贝一个人好", "还是帅", "其他"],
    hasOther: true
  },
  {
    id: "q12",
    number: 12,
    title: "结局不重要曾经拥有重要 or 过程不重要最后的结果重要？",
    type: "single",
    options: ["结局不重要曾经拥有重要", "过程不重要最后的结果重要"]
  },
  {
    id: "q13",
    number: 13,
    title: "塞汉堡那一天到底因为啥吵架？",
    type: "single",
    options: ["小贝累了不想工作", "小贝和朋友见面", "工作意见不合", "孙政夸别人了", "都不对，不告知", "其他"],
    hasOther: true
  },
  {
    id: "q14",
    number: 14,
    title: "阿政做什么会扣分？",
    type: "text"
  },
  {
    id: "q15",
    number: 15,
    title: "阿政做什么会加分？",
    type: "text"
  },
  {
    id: "q16",
    number: 16,
    title: "下次拥抱时，希望持续多少秒？",
    type: "single",
    options: ["0s-60s", "60s-120s", "希望时间暂停", "其他"],
    hasOther: true
  },
  {
    id: "q17",
    number: 17,
    title: "吕小贝二选一：阿政哥哥的大膀子还是阿政哥哥的脸？",
    type: "single",
    options: ["大肌肉，多帅", "脸，天下第一", "都喜欢", "都不喜欢"]
  },
  {
    id: "q18",
    number: 18,
    title: "两个人认为感情升温的节点是什么时候？",
    type: "text"
  },
  {
    id: "q19",
    number: 19,
    title: "有没有“吵完反而更亲近”的时刻？",
    type: "single",
    options: ["Yes！吵吵更升温，打是情，骂是爱", "NO！", "其他"],
    hasOther: true
  },
  {
    id: "q20",
    number: 20,
    title: "沈阳早上谁先起来的？",
    type: "single",
    options: ["小贝", "阿政"]
  },
  {
    id: "q21",
    number: 21,
    title: "最想对对方说的一句话",
    type: "text"
  },
  {
    id: "q22",
    number: 22,
    title: "小纸条是只写了一次吗，为什么不给大家看？",
    type: "single",
    options: ["问就是小方", "其他"],
    hasOther: true
  },
  {
    id: "q23",
    number: 23,
    title: "双方其中一方犯了错误，是会公事公办处理，还是会代入私人情绪就此揭过？",
    type: "single",
    options: ["公事公办处理", "代入私人情绪就此揭过", "其他"],
    hasOther: true
  },
  {
    id: "q24",
    number: 24,
    title: "戒指vlog的re啥时候录？",
    type: "single",
    options: ["录了", "没录，不计划录", "没录，计划录", "其他"],
    hasOther: true
  },
  {
    id: "q25",
    number: 25,
    title: "动物园vlog的re啥时候录？",
    type: "single",
    options: ["录了", "没录，不计划录", "没录，计划录", "其他"],
    hasOther: true
  },
  {
    id: "q26",
    number: 26,
    title: "啥时候二搭？",
    type: "single",
    options: ["计划中/看剧本", "暂时没有计划", "工作不好找啊", "其他"],
    hasOther: true
  },
  {
    id: "q27",
    number: 27,
    title: "遇见对方后觉得两人之间最有缘分的事情是什么？",
    type: "text"
  },
  {
    id: "q28",
    number: 28,
    title: "如果用一首歌来形容对方你会选哪首（不包括你们自己的歌）？",
    type: "text"
  },
  {
    id: "q29",
    number: 29,
    title: "关于欧洲行的小纸条是谁想的？",
    type: "single",
    options: ["瞳瞳", "阿政"]
  }
];
