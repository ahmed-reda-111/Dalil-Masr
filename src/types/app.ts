export type AppTab =
  | 'home'
  | 'lahga'
  | 'akl'
  | 'adat'
  | 'amaken'
  | 'egypt2050'
  | 'mosa3ed'
  | 'me';

export type DialectCategory =
  | 'الكل'
  | 'كلمات يومية'
  | 'تحيات'
  | 'أكل وشرب'
  | 'مشاعر'
  | 'العيلة والبيت';

export interface DialectWord {
  id: string;
  word: string;
  saudiWord: string;
  category: Exclude<DialectCategory, 'الكل'>;
  egyptianExample: string;
  saudiExample: string;
  meaning: string;
  funTip: string;
}

export type DishVisualKey =
  | 'koshary'
  | 'molokhia'
  | 'foul'
  | 'feteer'
  | 'taameya'
  | 'omali'
  | 'hamam'
  | 'mahshi'
  | 'tarb';

export interface FamousFoodPlace {
  name: string;
  city: string;
  note: string;
  mapsUrl?: string;
}

export interface Dish {
  id: string;
  name: string;
  visualKey: DishVisualKey;
  prepTime: string;
  ingredients: string[];
  steps: string[];
  story: string;
  mission: string;
  saudiConnection: string;
  points: number;
  famousPlaces?: FamousFoodPlace[];
}

export type ActivityType = 'lantern' | 'kahk' | 'eggs' | 'mawlid';

export interface Tradition {
  id: string;
  season: string;
  title: string;
  shortDesc: string;
  story: string;
  audioPhrase: string;
  activityTitle: string;
  activityDesc: string;
  activityType: ActivityType;
  points: number;
  videoSubtitle?: string;
  facts?: Array<{ title: string; detail: string }>;
  scenes?: Array<{ id: string; caption: string; narrationText: string }>;
}

export interface Landmark {
  id: string;
  region: string;
  name: string;
  description: string;
  funFact: string;
  whyVisit: string;
  mapX: number;
  mapY: number;
  daysRecommended: number;
  scenes?: Array<{ id: string; caption: string }>;
}

export type EcoCategory =
  | 'المياه والنيل'
  | 'الطاقة النظيفة'
  | 'المدن والهواء'
  | 'البحار والشعاب';

export interface EcoIssue {
  id: string;
  title: string;
  category: EcoCategory;
  problem: string;
  impactStat: string;
  solutions: string[];
  egyptAction: string;
  saudiAction: string;
  future2050Outcome: string;
  quizQuestion: string;
  quizOptions: string[];
  correctOptionIndex: number;
  points: number;
}

export interface EcoSimState {
  solarPercent: number;
  recyclingPercent: number;
  greeneryPercent: number;
}

export interface DreamOption {
  id: string;
  title: string;
  roleDescription: string;
  iconKey: string;
}

export interface LanternColors {
  top: string;
  body: string;
  accent: string;
  base: string;
  lit: boolean;
  pattern?: 'crescent' | 'star' | 'pyramid';
}

export interface CountryOption {
  id: string;
  name: string;
  cities: string[];
  popularDishes: string;
  greetingWord: string;
}

export interface UserProfile {
  name: string;
  country?: string;
  saudiCity: string;
  egyptianOrigin: string;
  avatarId?: string;
  avatarImage?: string;
  dreamId: string;
  dreamNote: string;
}

export interface UserProgress {
  points: number;
  streakDays: number;
  learnedWordIds: string[];
  completedDishIds: string[];
  completedTraditionIds: string[];
  dreamTripPlaceIds: string[];
  completedEcoIds: string[];
  ecoSim: EcoSimState;
  lanternColors: LanternColors;
  kahkTopping: 'sugar' | 'walnut' | 'dates' | 'pistachio';
  kahkToppings?: Array<'sugar' | 'walnut' | 'dates' | 'pistachio'>;
  eggColors: [string, string, string];
  mawlidItems: string[];
  lastSection: AppTab;
  lastUpdatedIso: string;
}

export interface AssistantSource {
  url: string;
  title?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestions?: string[];
  sources?: AssistantSource[];
  timestamp: string;
  isError?: boolean;
  imageUrl?: string;
  imagePrompt?: string;
}

export interface LevelInfo {
  level: number;
  title: string;
  nextTitle: string | null;
  minPoints: number;
  nextLevelPoints: number;
  progressPercent: number;
}

export interface BadgeInfo {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unlocked: boolean;
  tone: 'amber' | 'emerald' | 'sky' | 'slate';
}
