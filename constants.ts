import { ModuleConfig, CharacterId } from './types';

// Using a caching proxy (wsrv.nl) to access Fandom Wiki images reliably
// Note: These URLs point to the anime designs.
const getWikiImage = (filename: string, hash: string) => 
  `https://wsrv.nl/?url=https://static.wikia.nocookie.net/chiikawa/images/${hash}/${filename}&w=200&h=200&output=png`;

export const MODULES: ModuleConfig[] = [
  {
    id: 'hachiware',
    name: '小八',
    category: '政治理论',
    color: 'text-blue-600',
    bgGradient: 'from-blue-50 to-blue-100',
    textColor: 'text-blue-900',
    buttonColor: 'bg-blue-500 hover:bg-blue-600',
    description: '紧跟时事，考察政治素养与理论基础。',
    // Hachiware (Blue/White Cat)
    imageUrl: 'https://wsrv.nl/?url=https://static.wikia.nocookie.net/chiikawa/images/2/23/Hachiware_anime_design.png&w=256&h=256&output=png'
  },
  {
    id: 'chiikawa',
    name: '吉伊',
    category: '常识判断',
    color: 'text-pink-600',
    bgGradient: 'from-pink-50 to-pink-100',
    textColor: 'text-pink-900',
    buttonColor: 'bg-pink-500 hover:bg-pink-600',
    description: '包罗万象，法律、历史、科学无所不知。',
    // Chiikawa (White Bear/Mouse)
    imageUrl: 'https://wsrv.nl/?url=https://static.wikia.nocookie.net/chiikawa/images/5/5e/Chiikawa_anime_design.png&w=256&h=256&output=png'
  },
  {
    id: 'usagi',
    name: '乌萨奇',
    category: '言语理解',
    color: 'text-yellow-600',
    bgGradient: 'from-yellow-50 to-yellow-100',
    textColor: 'text-yellow-900',
    buttonColor: 'bg-yellow-500 hover:bg-yellow-600',
    description: '逻辑填空、片段阅读，考验你的语言天赋！',
    // Usagi (Yellow Rabbit)
    imageUrl: 'https://wsrv.nl/?url=https://static.wikia.nocookie.net/chiikawa/images/7/70/Usagi_anime_design.png&w=256&h=256&output=png'
  },
  {
    id: 'momonga',
    name: '莫莫咖',
    category: '判断推理',
    color: 'text-cyan-600',
    bgGradient: 'from-cyan-50 to-cyan-100',
    textColor: 'text-cyan-900',
    buttonColor: 'bg-cyan-500 hover:bg-cyan-600',
    description: '图形推理、逻辑判断，这是可爱的智慧。',
    // Momonga (Flying Squirrel)
    imageUrl: 'https://wsrv.nl/?url=https://static.wikia.nocookie.net/chiikawa/images/7/75/Momonga_anime_design.png&w=256&h=256&output=png'
  },
  {
    id: 'kurimanju',
    name: '栗子馒头',
    category: '资料分析',
    color: 'text-orange-700',
    bgGradient: 'from-orange-50 to-orange-100',
    textColor: 'text-orange-900',
    buttonColor: 'bg-orange-600 hover:bg-orange-700',
    description: '哈...喝杯茶，慢慢分析这些数据报表吧。',
    // Kurimanju (Otter)
    imageUrl: 'https://wsrv.nl/?url=https://static.wikia.nocookie.net/chiikawa/images/9/9f/Kurimanju_anime_design.png&w=256&h=256&output=png'
  },
  {
    id: 'guben',
    name: '古本',
    category: '数量关系',
    color: 'text-red-500',
    bgGradient: 'from-red-50 to-red-100',
    textColor: 'text-red-900',
    buttonColor: 'bg-red-500 hover:bg-red-600',
    description: '珍贵的古籍中藏着复杂的数学奥秘。',
    // Guben/Kani (Pink Crab/Bookstore owner) - Using Kani image
    imageUrl: 'https://wsrv.nl/?url=https://static.wikia.nocookie.net/chiikawa/images/8/86/Kani_anime_design.png&w=256&h=256&output=png'
  }
];

export const TOTAL_LEVELS = 6;
export const QUESTIONS_PER_LEVEL = 6;
export const PASSING_SCORE = 60; // Percent

export const INITIAL_PROGRESS: Record<CharacterId, number> = {
  hachiware: 1,
  chiikawa: 1,
  usagi: 1,
  momonga: 1,
  kurimanju: 1,
  guben: 1
};