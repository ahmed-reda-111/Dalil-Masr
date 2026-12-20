import type { SiteLocaleKey } from './siteLocaleTypes';

const COUNTRY_NAME_BY_LOCALE: Record<string, Partial<Record<SiteLocaleKey, string>>> = {
  السعودية: { eg: 'السعودية', sa: 'السعودية', zh: '沙特阿拉伯', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  مصر: { eg: 'مصر', sa: 'مصر', zh: '埃及', fr: 'Égypte', en: 'Egypt' },
  الصين: { eg: 'الصين', sa: 'الصين', zh: '中国', fr: 'Chine', en: 'China' },
  فرنسا: { eg: 'فرنسا', sa: 'فرنسا', zh: '法国', fr: 'France', en: 'France' },
  'الولايات المتحدة': { eg: 'أمريكا', sa: 'أمريكا', zh: '美国', fr: 'États-Unis', en: 'United States' },
  'المملكة المتحدة': { eg: 'بريطانيا', sa: 'بريطانيا', zh: '英国', fr: 'Royaume-Uni', en: 'United Kingdom' },
  اليابان: { eg: 'اليابان', sa: 'اليابان', zh: '日本', fr: 'Japon', en: 'Japan' },
  'كوريا الجنوبية': { eg: 'كوريا الجنوبية', sa: 'كوريا الجنوبية', zh: '韩国', fr: 'Corée du Sud', en: 'South Korea' },
  ألمانيا: { eg: 'ألمانيا', sa: 'ألمانيا', zh: '德国', fr: 'Allemagne', en: 'Germany' },
  تركيا: { eg: 'تركيا', sa: 'تركيا', zh: '土耳其', fr: 'Turquie', en: 'Turkey' },
  كازاخستان: { eg: 'كازاخستان', sa: 'كازاخستان', zh: '哈萨克斯坦', fr: 'Kazakhstan', en: 'Kazakhstan' },
  إسبانيا: { eg: 'إسبانيا', sa: 'إسبانيا', zh: '西班牙', fr: 'Espagne', en: 'Spain' },
  إيطاليا: { eg: 'إيطاليا', sa: 'إيطاليا', zh: '意大利', fr: 'Italie', en: 'Italy' },
  الإمارات: { eg: 'الإمارات', sa: 'الإمارات', zh: '阿联酋', fr: 'Émirats arabes unis', en: 'UAE' },
  اليونان: { eg: 'اليونان', sa: 'اليونان', zh: '希腊', fr: 'Grèce', en: 'Greece' },
  روسيا: { eg: 'روسيا', sa: 'روسيا', zh: '俄罗斯', fr: 'Russie', en: 'Russia' },
  البرازيل: { eg: 'البرازيل', sa: 'البرازيل', zh: '巴西', fr: 'Brésil', en: 'Brazil' },
  البرتغال: { eg: 'البرتغال', sa: 'البرتغال', zh: '葡萄牙', fr: 'Portugal', en: 'Portugal' },
  هولندا: { eg: 'هولندا', sa: 'هولندا', zh: '荷兰', fr: 'Pays-Bas', en: 'Netherlands' },
  بولندا: { eg: 'بولندا', sa: 'بولندا', zh: '波兰', fr: 'Pologne', en: 'Poland' },
  السويد: { eg: 'السويد', sa: 'السويد', zh: '瑞典', fr: 'Suède', en: 'Sweden' },
  الهند: { eg: 'الهند', sa: 'الهند', zh: '印度', fr: 'Inde', en: 'India' },
  إندونيسيا: { eg: 'إندونيسيا', sa: 'إندونيسيا', zh: '印度尼西亚', fr: 'Indonésie', en: 'Indonesia' },
  باكستان: { eg: 'باكستان', sa: 'باكستان', zh: '巴基斯坦', fr: 'Pakistan', en: 'Pakistan' },
  إيران: { eg: 'إيران', sa: 'إيران', zh: '伊朗', fr: 'Iran', en: 'Iran' },
  تايلاند: { eg: 'تايلاند', sa: 'تايلاند', zh: '泰国', fr: 'Thaïlande', en: 'Thailand' },
  فيتنام: { eg: 'فيتنام', sa: 'فيتنام', zh: '越南', fr: 'Viêt Nam', en: 'Vietnam' },
  أوكرانيا: { eg: 'أوكرانيا', sa: 'أوكرانيا', zh: '乌克兰', fr: 'Ukraine', en: 'Ukraine' },
  اليمن: { eg: 'اليمن', sa: 'اليمن', zh: '也门', fr: 'Yémen', en: 'Yemen' },
  العراق: { eg: 'العراق', sa: 'العراق', zh: '伊拉克', fr: 'Irak', en: 'Iraq' },
  الكويت: { eg: 'الكويت', sa: 'الكويت', zh: '科威特', fr: 'Koweït', en: 'Kuwait' },
  قطر: { eg: 'قطر', sa: 'قطر', zh: '卡塔尔', fr: 'Qatar', en: 'Qatar' },
  الأردن: { eg: 'الأردن', sa: 'الأردن', zh: '约旦', fr: 'Jordanie', en: 'Jordan' },
  فلسطين: { eg: 'فلسطين', sa: 'فلسطين', zh: '巴勒斯坦', fr: 'Palestine', en: 'Palestine' },
  سوريا: { eg: 'سوريا', sa: 'سوريا', zh: '叙利亚', fr: 'Syrie', en: 'Syria' },
  لبنان: { eg: 'لبنان', sa: 'لبنان', zh: '黎巴嫩', fr: 'Liban', en: 'Lebanon' },
  السودان: { eg: 'السودان', sa: 'السودان', zh: '苏丹', fr: 'Soudan', en: 'Sudan' },
  'المغرب العربي': { eg: 'المغرب العربي', sa: 'المغرب العربي', zh: '马格里布', fr: 'Maghreb', en: 'Maghreb' },
  'جزر القمر': { eg: 'جزر القمر', sa: 'جزر القمر', zh: '科摩罗', fr: 'Comores', en: 'Comoros' },
  مصر_default: { eg: 'مصر', sa: 'مصر', zh: '埃及', fr: 'Égypte', en: 'Egypt' },
};

export function localizeCountryDisplayName(country: string, localeKey: SiteLocaleKey): string {
  const clean = country.trim();
  const entry = COUNTRY_NAME_BY_LOCALE[clean];
  if (entry && entry[localeKey]) return entry[localeKey]!;
  return clean;
}

const ORIGIN_NAME_BY_LOCALE: Record<string, Partial<Record<SiteLocaleKey, string>>> = {
  القاهرة: { eg: 'القاهرة', sa: 'القاهرة', en: 'Cairo', zh: '开罗', fr: 'Le Caire' },
  المنصورة: { eg: 'المنصورة', sa: 'المنصورة', en: 'Mansoura', zh: '曼苏拉', fr: 'Mansourah' },
  أسيوط: { eg: 'أسيوط', sa: 'أسيوط', en: 'Assiut', zh: '阿斯尤特', fr: 'Assiout' },
  الإسكندرية: { eg: 'الإسكندرية', sa: 'الإسكندرية', en: 'Alexandria', zh: '亚历山大', fr: 'Alexandrie' },
  أسوان: { eg: 'أسوان', sa: 'أسوان', en: 'Aswan', zh: '阿斯旺', fr: 'Assouan' },
  طنطا: { eg: 'طنطا', sa: 'طنطا', en: 'Tanta', zh: '坦塔', fr: 'Tanta' },
};

export function localizeOriginDisplayName(origin: string, localeKey: SiteLocaleKey): string {
  const clean = origin.trim();
  const entry = ORIGIN_NAME_BY_LOCALE[clean];
  if (entry && entry[localeKey]) return entry[localeKey]!;
  return clean;
}

export interface NativeDialectWordView {
  targetWord: string;
  targetExample: string;
  meaning: string;
  funTip: string;
}

export const PURE_ZH_WORDS: Record<string, NativeDialectWordView> = {
  ezzayak: { targetWord: '你好吗？', targetExample: '朋友你好！今天过得怎么样？', meaning: 'How are you?', funTip: '埃及人见面爱说 «إزيك»，中文里是亲切的 «你好吗»。' },
  mashy: { targetWord: '好的', targetExample: '好的，我们下午一起见！', meaning: 'Okay', funTip: '«ماشي» 在埃及代表同意与爽快答应，相当于 «好的»。' },
  khalas: { targetWord: '完成了', targetExample: '我已经写完作业了！', meaning: 'All done', funTip: '事情办完或结束时，埃及人会说 «خلاص»。' },
  ayez: { targetWord: '我想要', targetExample: '我想喝一杯冰水，谢谢。', meaning: 'I want', funTip: '«عايز» 在埃及就像中文说 «我想/我要»。' },
  delwaqty: { targetWord: '现在', targetExample: '快过来，我们现在就开始！', meaning: 'Right now', funTip: '«دلوقتي» 源自“此时此刻”，是非常高频的埃及口语。' },
  awi: { targetWord: '非常', targetExample: '这道埃及菜非常好吃！', meaning: 'Very / So much', funTip: '埃及人喜欢在句尾加上 «أوي» 来加强语气，就像中文的 «很/非常»。' },
  alashan: { targetWord: '为了 / 因为', targetExample: '我努力学习，为了实现未来的梦想！', meaning: 'Because / So that', funTip: '«علشان» 在口语中表达目的或原因。' },
  keda: { targetWord: '像这样', targetExample: '就像这样把灯笼画得漂亮！', meaning: 'Like this', funTip: '边比划动作边说 «كده»，立刻让交流更生动。' },
  'yalla-bina': { targetWord: '我们走吧！', targetExample: '准备好了吗？我们出发吧！', meaning: 'Let’s go!', funTip: '埃及充满活力的口头禅 «يلا بينا»，表示一起出发！' },
  'teslam-eedak': { targetWord: '辛苦了 / 谢谢你', targetExample: '谢谢妈妈做出这么美味的科沙里！', meaning: 'Thank you kindly', funTip: '称赞厨师或帮忙的人时，埃及人最爱说 «تسلم إيدك»。' },
  maalesh: { targetWord: '没关系', targetExample: '别难过，下次一定会更棒！', meaning: 'No worries', funTip: '«معلش» 是埃及最具人情味的安慰用语，表达包容与鼓励。' },
  shater: { targetWord: '真棒！', targetExample: '太厉害了，你学得又快又好！', meaning: 'Well done', funTip: '表扬朋友进步时大声说一句 «شاطر»！' },
  'mesh-fahem': { targetWord: '我没听懂', targetExample: '请问能再慢一点说一次吗？', meaning: 'I do not understand', funTip: '问路或上课时非常实用的礼貌表达。' },
  'law-samaht': { targetWord: '请问 / 劳驾', targetExample: '请问可以给我一杯鲜榨甘蔗汁吗？', meaning: 'Excuse me', funTip: '开口请求帮忙前先说 «لو سمحت» 最得体。' },
  mayya: { targetWord: '水', targetExample: '请给我一瓶冰水。', meaning: 'Water', funTip: '尼罗河畔必不可少的日常词汇！' },
  eish: { targetWord: '大饼 / 面包', targetExample: '刚出炉的埃及热大饼配蚕豆泥真香！', meaning: 'Bread', funTip: '在埃及大饼叫 «عيش»，原意正是“生命与生活”。' },
  fetaar: { targetWord: '早餐', targetExample: '周末和家人一起准备丰盛早餐吧！', meaning: 'Breakfast', funTip: '埃及家庭最重视的热闹晨间时光。' },
  mabsout: { targetWord: '很开心', targetExample: '今天和朋友见面我特别开心！', meaning: 'So happy', funTip: '心情愉悦时常挂在嘴边的词。' },
  bokra: { targetWord: '明天', targetExample: '明天我们有一次精彩的博物馆之旅！', meaning: 'Tomorrow', funTip: '表达充满期待的计划时就会用到 «بكرة»。' },
  wahashtony: { targetWord: '我想念你们', targetExample: '爷爷奶奶，我好想念你们！', meaning: 'I miss you all', funTip: '见不到亲友时充满思念的暖心问候。' },
  'teta-w-gedo': { targetWord: '奶奶和爷爷', targetExample: '假期我们一起去看望奶奶和爷爷。', meaning: 'Grandma & Grandpa', funTip: '埃及孩子最亲切的家庭称呼。' },
  'lammet-el-eila': { targetWord: '家庭团聚', targetExample: '节日最幸福的时刻就是全家团圆。', meaning: 'Family gathering', funTip: '体现埃及与中华文化同样珍视的团圆情感。' },
  ota: { targetWord: '房间', targetExample: '出发前我已经把房间整理干净了！', meaning: 'Room', funTip: '日常居家常说的词汇。' },
  shanta: { targetWord: '旅行包 / 书包', targetExample: '收拾好行囊，准备开启探索之旅！', meaning: 'Bag / Suitcase', funTip: '开启埃及指南文化之旅时的常用词！' },
};

export const PURE_FR_WORDS: Record<string, NativeDialectWordView> = {
  ezzayak: { targetWord: 'Comment ça va ?', targetExample: 'Salut l’ami, comment vas-tu aujourd’hui ?', meaning: 'How are you?', funTip: 'L’expression la plus chaleureuse au Caire pour prendre des nouvelles.' },
  mashy: { targetWord: 'D’accord', targetExample: 'D’accord, on se retrouve cet après-midi !', meaning: 'Okay', funTip: 'Mot court et convivial utilisé partout en Égypte.' },
  khalas: { targetWord: 'C’est fini', targetExample: 'J’ai déjà terminé tous mes devoirs !', meaning: 'All done', funTip: 'Indique qu’une tâche est bien accomplie.' },
  ayez: { targetWord: 'Je voudrais', targetExample: 'Je voudrais un grand verre d’eau fraîche.', meaning: 'I want', funTip: 'Indispensable au marché ou au café.' },
  delwaqty: { targetWord: 'Maintenant', targetExample: 'Viens vite, on commence maintenant !', meaning: 'Right now', funTip: 'Signifie littéralement « en cet instant même ».' },
  awi: { targetWord: 'Très / Beaucoup', targetExample: 'Ce plat égyptien est très délicieux !', meaning: 'Very / So much', funTip: 'Ajouté en fin de phrase pour souligner l’enthousiasme.' },
  alashan: { targetWord: 'Pour / Parce que', targetExample: 'J’apprends avec curiosité pour bâtir demain.', meaning: 'Because', funTip: 'Relie facilement cause et objectif dans la conversation.' },
  keda: { targetWord: 'Comme ça', targetExample: 'Dessine la lanterne exactement comme ça !', meaning: 'Like this', funTip: 'S’accompagne souvent d’un geste amical de la main.' },
  'yalla-bina': { targetWord: 'On y va !', targetExample: 'Tous prêts ? On y va ensemble !', meaning: 'Let’s go!', funTip: 'Invite joyeusement tout le groupe à partir.' },
  'teslam-eedak': { targetWord: 'Merci beaucoup !', targetExample: 'Merci maman pour ce délicieux Koshary !', meaning: 'Thank you', funTip: 'Signifie littéralement « bénies soient tes mains ».' },
  maalesh: { targetWord: 'Ce n’est pas grave', targetExample: 'Ne t’en fais pas, la prochaine sera meilleure !', meaning: 'No worries', funTip: 'Symbole de patience, de pardon et de bienveillance.' },
  shater: { targetWord: 'Bravo !', targetExample: 'Bravo ! Tu progresses à toute vitesse !', meaning: 'Well done', funTip: 'Fait curieux : « Bravo » s’utilise autant en Égypte qu’en France !' },
  'mesh-fahem': { targetWord: 'Je n’ai pas compris', targetExample: 'Pardon, peux-tu répéter un peu plus lentement ?', meaning: 'I don’t understand', funTip: 'Parfait pour apprendre sans hésiter.' },
  'law-samaht': { targetWord: 'S’il vous plaît', targetExample: 'S’il vous plaît, puis-je avoir un jus frais ?', meaning: 'Please', funTip: 'La formule de politesse la plus répandue.' },
  mayya: { targetWord: 'De l’eau', targetExample: 'Apportez une bouteille d’eau bien fraîche.', meaning: 'Water', funTip: 'Un mot simple et vital sous le soleil du Nil.' },
  eish: { targetWord: 'Pain chaud', targetExample: 'Le pain chaud égyptien est irrésistible le matin !', meaning: 'Bread', funTip: 'En Égypte, le pain s’appelle « vie » (eish) tant il est précieux.' },
  fetaar: { targetWord: 'Petit-déjeuner', targetExample: 'Préparons le petit-déjeuner du week-end en famille !', meaning: 'Breakfast', funTip: 'Un moment convivial plein d’énergie.' },
  mabsout: { targetWord: 'Très content', targetExample: 'Je suis très content de vous retrouver !', meaning: 'Happy', funTip: 'Exprime la joie simple et sincère.' },
  bokra: { targetWord: 'Demain', targetExample: 'Demain nous visitons le Grand Musée !', meaning: 'Tomorrow', funTip: 'Présent dans tous les beaux projets à venir.' },
  wahashtony: { targetWord: 'Vous me manquez', targetExample: 'Mamie et Papi, vous me manquez tellement !', meaning: 'Miss you', funTip: 'Une expression pleine d’affection pour les proches.' },
  'teta-w-gedo': { targetWord: 'Mamie et Papi', targetExample: 'Nous rendons visite à Mamie et Papi ce soir.', meaning: 'Grandparents', funTip: 'Mots tendres utilisés par tous les enfants égyptiens.' },
  'lammet-el-eila': { targetWord: 'Réunion de famille', targetExample: 'Le plus beau moment reste la grande tablée familiale.', meaning: 'Family time', funTip: 'Au cœur des traditions du Caire comme de Paris.' },
  ota: { targetWord: 'Chambre', targetExample: 'J’ai bien rangé ma chambre avant de sortir.', meaning: 'Room', funTip: 'Vocabulaire quotidien très pratique.' },
  shanta: { targetWord: 'Sac / Valise', targetExample: 'Notre valise est prête pour le voyage !', meaning: 'Bag / Suitcase', funTip: 'Le mot essentiel avant de partir explorer avec Dalil Masr !' },
};

export const PURE_EN_WORDS: Record<string, NativeDialectWordView> = {
  ezzayak: { targetWord: 'How are you?', targetExample: 'Hey friend, how are you doing today?', meaning: 'Greeting', funTip: 'Egypt’s warmest everyday way to ask how someone is doing.' },
  mashy: { targetWord: 'Okay / Sounds good', targetExample: 'Sounds good, see you later today!', meaning: 'Agreement', funTip: 'A friendly green light for any plan.' },
  khalas: { targetWord: 'All done / Finished', targetExample: 'I am all done with my homework!', meaning: 'Completion', funTip: 'Used whenever something is wrapped up.' },
  ayez: { targetWord: 'I would like', targetExample: 'I would like a glass of cold water please.', meaning: 'Desire', funTip: 'Great when ordering food or drinks in Egypt.' },
  delwaqty: { targetWord: 'Right now', targetExample: 'Come join us right now!', meaning: 'Time', funTip: 'Literally comes from “at this very moment.”' },
  awi: { targetWord: 'Very / So much', targetExample: 'This Egyptian meal is so delicious!', meaning: 'Emphasis', funTip: 'Tucked at the end of sentences for extra enthusiasm.' },
  alashan: { targetWord: 'Because / So that', targetExample: 'I learn every day so I can build green cities.', meaning: 'Reason', funTip: 'Connects cause and goal smoothly.' },
  keda: { targetWord: 'Like this', targetExample: 'Sketch the lantern pattern just like this!', meaning: 'Manner', funTip: 'Almost always paired with a helpful hand gesture.' },
  'yalla-bina': { targetWord: 'Let’s go!', targetExample: 'Ready everyone? Let’s go explore!', meaning: 'Action', funTip: 'Energetic invitation to start moving together.' },
  'teslam-eedak': { targetWord: 'Thank you kindly!', targetExample: 'Thank you Mom for making delicious Koshary!', meaning: 'Gratitude', funTip: 'Literally means “bless your hands.”' },
  maalesh: { targetWord: 'No worries', targetExample: 'No worries at all, next time will be even better!', meaning: 'Comfort', funTip: 'Egypt’s signature word of empathy and patience.' },
  shater: { targetWord: 'Well done!', targetExample: 'Well done, you learned that so quickly!', meaning: 'Praise', funTip: 'Used to celebrate effort and achievement.' },
  'mesh-fahem': { targetWord: 'I don’t understand', targetExample: 'Could you repeat that slowly, please?', meaning: 'Clarify', funTip: 'Helpful whenever practicing a new expression.' },
  'law-samaht': { targetWord: 'Excuse me / Please', targetExample: 'Excuse me, may I have fresh sugarcane juice?', meaning: 'Polite request', funTip: 'A polite opener anywhere in Egypt.' },
  mayya: { targetWord: 'Water', targetExample: 'Bring a bottle of cool water please.', meaning: 'Drink', funTip: 'Essential vocabulary along the sunny Nile!' },
  eish: { targetWord: 'Fresh bread', targetExample: 'Warm Egyptian bread out of the oven tastes amazing!', meaning: 'Food', funTip: 'In Egypt bread is called “eish,” meaning “life.”' },
  fetaar: { targetWord: 'Breakfast', targetExample: 'Let’s make family breakfast together!', meaning: 'Meal', funTip: 'The lively morning meal.' },
  mabsout: { targetWord: 'So happy', targetExample: 'I am so happy to be visiting with you!', meaning: 'Emotion', funTip: 'Expresses warm, cheerful happiness.' },
  bokra: { targetWord: 'Tomorrow', targetExample: 'Tomorrow we visit the Grand Museum!', meaning: 'Time', funTip: 'Used for exciting plans ahead.' },
  wahashtony: { targetWord: 'I miss you all', targetExample: 'I miss you all so much, Grandma and Grandpa!', meaning: 'Affection', funTip: 'Warm expression for loved ones far away.' },
  'teta-w-gedo': { targetWord: 'Grandma & Grandpa', targetExample: 'We love visiting Grandma and Grandpa.', meaning: 'Family', funTip: 'Affectionate family names across Egypt.' },
  'lammet-el-eila': { targetWord: 'Family gathering', targetExample: 'The best part of holidays is the family gathering.', meaning: 'Tradition', funTip: 'Reflects Cairo’s lively family spirit.' },
  ota: { targetWord: 'Room', targetExample: 'I tidied my room before heading out.', meaning: 'Home', funTip: 'Common everyday household word.' },
  shanta: { targetWord: 'Travel bag', targetExample: 'Our travel bag is packed for Egypt!', meaning: 'Travel', funTip: 'Pack your bag and explore Egypt with Dalil Masr!' },
};

export const PURE_SITUATIONS_BY_LOCALE: Partial<
  Record<
    SiteLocaleKey,
    Array<{ situation: string; egyptian: string; target: string }>
  >
> = {
  zh: [
    { situation: '朋友问候', egyptian: 'إزيك يا صاحبي؟ عامل إيه؟', target: '你好吗，朋友？今天怎么样？' },
    { situation: '礼貌点餐', egyptian: 'لو سمحت عايز كوباية مية ساقعة', target: '请问可以给我一杯冰水吗？' },
    { situation: '暖心致谢', egyptian: 'تسلم إيدك يا ماما، الأكل تحفة!', target: '辛苦了妈妈，这顿饭真好吃！' },
    { situation: '鼓励好友', egyptian: 'شاطر أوي! مبسوط بيك جداً', target: '太棒了！我真为你感到开心！' },
  ],
  fr: [
    { situation: 'Saluer un ami', egyptian: 'إزيك يا صاحبي؟ عامل إيه النهارده؟', target: 'Salut l’ami ! Comment ça va aujourd’hui ?' },
    { situation: 'Commander poliment', egyptian: 'لو سمحت عايز كوباية مية ساقعة', target: 'S’il vous plaît, un verre d’eau fraîche.' },
    { situation: 'Remercier chaleureusement', egyptian: 'تسلم إيدك، الأكل تحفة!', target: 'Merci beaucoup, ce plat est délicieux !' },
    { situation: 'Encourager', egyptian: 'معلش، المرة الجاية أحسن!', target: 'Ce n’est pas grave, Bravo pour ton effort !' },
  ],
  en: [
    { situation: 'Greeting a friend', egyptian: 'إزيك يا صاحبي؟ عامل إيه؟', target: 'Hey friend, how are you doing today?' },
    { situation: 'Ordering politely', egyptian: 'لو سمحت عايز كوباية مية ساقعة', target: 'Excuse me, cold water please!' },
    { situation: 'Thanking family', egyptian: 'تسلم إيدك، الأكل تحفة!', target: 'Thank you so much, this meal is amazing!' },
    { situation: 'Cheering someone on', egyptian: 'شاطر أوي! مبسوط بيك جداً', target: 'Well done! I am so happy for you!' },
  ],
};
