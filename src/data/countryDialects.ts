import type { DialectWord } from '../types/app';
import { normalizePlaceText, resolveCountryLocally } from './worldAtlas';

export interface LocalizedWordTranslation {
  targetWord: string;
  targetPronunciation?: string;
  targetExample: string;
  funTip?: string;
}

export interface LocalizedSituation {
  situation: string;
  egyptian: string;
  target: string;
  targetPronunciation?: string;
}

export interface CountryDialectMeta {
  countryName: string;
  comparisonTitle: string;
  targetBadgeLabel: string;
  targetLanguageLabel: string;
  speechLang: string;
  isArabicTarget: boolean;
  bannerSubtitle: string;
  words: Record<string, LocalizedWordTranslation>;
  situations: LocalizedSituation[];
}

export interface DynamicCountryDialectPack {
  countryName: string;
  targetBadgeLabel: string;
  targetLanguageLabel: string;
  speechLang: string;
  isArabicTarget: boolean;
  words: Record<string, LocalizedWordTranslation>;
  situations: LocalizedSituation[];
}

const COUNTRY_PACKS: Record<string, Omit<CountryDialectMeta, 'bannerSubtitle'>> = {
  اليابان: {
    countryName: 'اليابان',
    comparisonTitle: 'اللهجة المصرية واليابانية',
    targetBadgeLabel: 'في اليابان (بالياباني)',
    targetLanguageLabel: 'بالياباني',
    speechLang: 'ja-JP',
    isArabicTarget: false,
    words: {
      ezzayak: {
        targetWord: 'أوغينكي ديس كا؟ (お元気ですか)',
        targetPronunciation: 'أوغينكي ديس كا',
        targetExample: 'كونيتشيوا! أوغينكي ديس كا؟',
        funTip: 'في مصر بنقول إزيك، وفي اليابان بيقولوا أوغينكي ديس كا مع انحناءة احترام لطيفة!',
      },
      mashy: {
        targetWord: 'واكارِماشتا / هاي (分かりました)',
        targetPronunciation: 'واكارماشتا',
        targetExample: 'هاي، واكارماشتا! يلا نبدأ',
        funTip: 'زي «ماشي» في مصر، «هاي» و«واكارماشتا» في اليابان معناها تمام وفهمت!',
      },
      khalas: {
        targetWord: 'أوارِماشتا (終わりました)',
        targetPronunciation: 'أواريماشتا',
        targetExample: 'الواجب أواريماشتا خلاص!',
      },
      ayez: {
        targetWord: 'هوشي ديس / تاي (欲しい / たい)',
        targetPronunciation: 'هوشي ديس',
        targetExample: 'ميزو غا هوشي ديس (عايز مية)',
      },
      delwaqty: {
        targetWord: 'إيما (今)',
        targetPronunciation: 'إيما',
        targetExample: 'إيما تعالَ ناكل مع العيلة!',
      },
      awi: {
        targetWord: 'توتيمو / سوغوي (とても / すごい)',
        targetPronunciation: 'توتيمو',
        targetExample: 'الأكل ده توتيمو أويشي (جميل أوي)!',
      },
      shater: {
        targetWord: 'سوغوي / إراي (すごい / えらい)',
        targetPronunciation: 'سوغوي',
        targetExample: 'سوغوي! أنت بطل وشاطر جداً!',
      },
      'law-samaht': {
        targetWord: 'سوميماسين (すみません)',
        targetPronunciation: 'سوميماسين',
        targetExample: 'سوميماسين، ممكن الطريق من هنا؟',
      },
      mayya: {
        targetWord: 'أوميزو (お水)',
        targetPronunciation: 'أوميزو',
        targetExample: 'أوميزو كوداساي (مية لو سمحت)',
      },
      mabsout: {
        targetWord: 'أوريشي ديس (嬉しいです)',
        targetPronunciation: 'أوريشي ديس',
        targetExample: 'أنا أوريشي ديس إني شفتكم!',
      },
      shanta: {
        targetWord: 'كابان (かばん)',
        targetPronunciation: 'كابان',
        targetExample: 'شنطتي (كابان) جاهزة للمدرسة!',
      },
      'teslam-eedak': {
        targetWord: 'أريغاتو غوزايماس (ありがとうございます)',
        targetPronunciation: 'أريغاتو غوزايماس',
        targetExample: 'أريغاتو غوزايماس يا ماما على الأكل الحلو!',
      },
      yalla: {
        targetWord: 'إيكو زو / إيكيماتشو (行きましょう)',
        targetPronunciation: 'إيكيماتشو',
        targetExample: 'إيكيماتشو! يلا بينا نخرج!',
      },
      maalesh: {
        targetWord: 'دايجوبو ديس (大丈夫です)',
        targetPronunciation: 'دايجوبو ديس',
        targetExample: 'دايجوبو ديس، ولا يهمك!',
      },
      'eh-da': {
        targetWord: 'نان ديس كا؟ (何ですか)',
        targetPronunciation: 'نان ديس كا',
        targetExample: 'نان ديس كا؟ إيه الحاجة الحلوة دي؟',
      },
      shokran: {
        targetWord: 'أريغاتو (ありがとう)',
        targetPronunciation: 'أريغاتو',
        targetExample: 'أريغاتو على مساعدتك الجميلة!',
      },
      aywa: {
        targetWord: 'هاي (はい)',
        targetPronunciation: 'هاي',
        targetExample: 'هاي، أكيد موافق!',
      },
      la: {
        targetWord: 'إييه (いいえ)',
        targetPronunciation: 'إييه',
        targetExample: 'إييه، شكراً ليك!',
      },
      'sabah-elkhair': {
        targetWord: 'أوهايو غوزايماس (おはようございます)',
        targetPronunciation: 'أوهايو غوزايماس',
        targetExample: 'أوهايو غوزايماس، صباح الخير!',
      },
      ahlan: {
        targetWord: 'يوكوسو / كونيتشيوا (ようこそ)',
        targetPronunciation: 'يوكوسو',
        targetExample: 'يوكوسو! أهلاً بيكم في بيتنا!',
      },
    },
    situations: [
      {
        situation: 'التحية بين الأصدقاء',
        egyptian: 'إزيك يا صاحبي؟ عامل إيه النهارده؟',
        target: 'أوغينكي ديس كا؟ (お元気ですか)',
        targetPronunciation: 'كونيتشيوا، أوغينكي ديس كا',
      },
      {
        situation: 'الطلب بأدب في المطعم',
        egyptian: 'لو سمحت، عايز كوباية مية ساقعة',
        target: 'سوميماسين، أوميزو كوداساي (すみません、お水ください)',
        targetPronunciation: 'سوميماسين، أوميزو كوداساي',
      },
      {
        situation: 'تشجيع صديقك لما ينجح',
        egyptian: 'شاطر أوي! مبسوط بيك جداً',
        target: 'سوغوي! توتيمو أوريشي ديس (すごい！とても嬉しいです)',
        targetPronunciation: 'سوغوي! توتيمو أوريشي ديس',
      },
      {
        situation: 'شكر ماما بعد الأكل',
        egyptian: 'تسلم إيدك يا ماما، الأكل تحفة!',
        target: 'غوتشيسو ساما ديشتا / أريغاتو (ごちそうさまでした)',
        targetPronunciation: 'غوتشيسو ساما ديشتا، أريغاتو',
      },
    ],
  },
  'كوريا الجنوبية': {
    countryName: 'كوريا الجنوبية',
    comparisonTitle: 'اللهجة المصرية والكورية',
    targetBadgeLabel: 'في كوريا (بالكوري)',
    targetLanguageLabel: 'بالكوري',
    speechLang: 'ko-KR',
    isArabicTarget: false,
    words: {
      ezzayak: {
        targetWord: 'أنيونغ هاسيو / تشال جينيسويو؟ (안녕하세요)',
        targetPronunciation: 'أنيونغ هاسيو',
        targetExample: 'أنيونغ هاسيو! أخبارك إيه؟',
        funTip: 'في مصر نقول إزيك، وفي كوريا «أنيونغ هاسيو» معناها السلام عليك والترحيب الدافئ!',
      },
      mashy: {
        targetWord: 'أراسو / نيه (알았어 / 네)',
        targetPronunciation: 'أراسو',
        targetExample: 'نيه، أراسو! يلا بينا',
      },
      khalas: {
        targetWord: 'كِتّناسويو (끝났어요)',
        targetPronunciation: 'كتناسويو',
        targetExample: 'المذاكرة كتناسويو خلاص!',
      },
      ayez: {
        targetWord: 'وون هادا / جوسيو (주세요)',
        targetPronunciation: 'جوسيو',
        targetExample: 'مول جوسيو (عايز مية من فضلك)',
      },
      delwaqty: {
        targetWord: 'تشيغُم (지금)',
        targetPronunciation: 'تشيغم',
        targetExample: 'يلا بينا تشيغم (دلوقتي)!',
      },
      awi: {
        targetWord: 'تشينتشا / نومو (진짜 / 너무)',
        targetPronunciation: 'نومو',
        targetExample: 'الأكل ده نومو ماشيسويو (جميل أوي)!',
      },
      shater: {
        targetWord: 'تشال هيسّويو (잘했어요)',
        targetPronunciation: 'تشال هيسويو',
        targetExample: 'تشال هيسويو! شاطر جداً يا بطل!',
      },
      'law-samaht': {
        targetWord: 'تشويسونغ هامنيدا / تشوغيو (저기요)',
        targetPronunciation: 'تشوغيو',
        targetExample: 'تشوغيو، ممكن مساعدة لو سمحت؟',
      },
      mayya: {
        targetWord: 'مول (물)',
        targetPronunciation: 'مول',
        targetExample: 'مول هان كاب جوسيو (كوباية مية)',
      },
      mabsout: {
        targetWord: 'هينغبوك هيو (행복해요)',
        targetPronunciation: 'هينغبوك هيو',
        targetExample: 'أنا هينغبوك هيو أوي معاكم!',
      },
      shanta: {
        targetWord: 'كابانغ (가방)',
        targetPronunciation: 'كابانغ',
        targetExample: 'الكابانغ (الشنطة) مليانة كتب وحاجات حلوة!',
      },
      'teslam-eedak': {
        targetWord: 'كامساهامنيدا (감사합니다)',
        targetPronunciation: 'كامساهامنيدا',
        targetExample: 'كامساهامنيدا على تعبك الجميل!',
      },
      yalla: {
        targetWord: 'كاجا / كابشيدا (가자)',
        targetPronunciation: 'كاجا',
        targetExample: 'كاجا! يلا نتحرك!',
      },
      maalesh: {
        targetWord: 'كوينتشانايو (괜찮아요)',
        targetPronunciation: 'كوينتشانايو',
        targetExample: 'كوينتشانايو، ولا يهمك خالص!',
      },
      'eh-da': {
        targetWord: 'إيغو مويا؟ (이거 뭐예요)',
        targetPronunciation: 'إيغو موييو',
        targetExample: 'إيغو موييو؟ إيه الجمال ده؟',
      },
      shokran: {
        targetWord: 'كوماوو / كامساهامنيدا (고마워요)',
        targetPronunciation: 'كوماوو',
        targetExample: 'كوماوو أوي يا صاحبي!',
      },
      aywa: {
        targetWord: 'نيه (네)',
        targetPronunciation: 'نيه',
        targetExample: 'نيه، أيوه بالظبط!',
      },
      la: {
        targetWord: 'أنيو (아니요)',
        targetPronunciation: 'أنيو',
        targetExample: 'أنيو، شكراً ليك!',
      },
      'sabah-elkhair': {
        targetWord: 'تشوون أتشم إيه يو (좋은 아침이에요)',
        targetPronunciation: 'تشوون أتشم إيه يو',
        targetExample: 'تشوون أتشم إيه يو، صباح الفل!',
      },
      ahlan: {
        targetWord: 'هوانيونغ هامنيدا (환영합니다)',
        targetPronunciation: 'هوانيونغ هامنيدا',
        targetExample: 'هوانيونغ هامنيدا! نورتونا!',
      },
    },
    situations: [
      {
        situation: 'التحية في أول اليوم',
        egyptian: 'أهلاً بيك، إزيك عامل إيه؟',
        target: 'أنيونغ هاسيو! (안녕하세요)',
        targetPronunciation: 'أنيونغ هاسيو',
      },
      {
        situation: 'في المطعم أو الكافيه',
        egyptian: 'لو سمحت عايز مية ساقعة',
        target: 'تشوغيو، مول جوسيو (저기요، 물 주세요)',
        targetPronunciation: 'تشوغيو، مول جوسيو',
      },
      {
        situation: 'تقدير شخص بعد ما يساعدك',
        egyptian: 'تسلم إيدك وشكراً جداً',
        target: 'كامساهامنيدا! (감사합니다)',
        targetPronunciation: 'كامساهامنيدا',
      },
      {
        situation: 'تطمين حد زعلان',
        egyptian: 'معلش ولا يهمك، كله هيبقى تمام',
        target: 'كوينتشانايو، كوينتشانايو! (괜찮아요)',
        targetPronunciation: 'كوينتشانايو',
      },
    ],
  },
  تركيا: {
    countryName: 'تركيا',
    comparisonTitle: 'اللهجة المصرية والتركية',
    targetBadgeLabel: 'في تركيا (بالتركي)',
    targetLanguageLabel: 'بالتركي',
    speechLang: 'tr-TR',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'ناصِلْسِن؟ (Nasılsın?)', targetPronunciation: 'ناصِلْسِن', targetExample: 'مرحبا! ناصِلْسِن اليوم؟' },
      mashy: { targetWord: 'تامام (Tamam)', targetPronunciation: 'تامام', targetExample: 'تامام! متفقين على كده (زي «تمام» عندنا!)' },
      khalas: { targetWord: 'بيتي (Bitti)', targetPronunciation: 'بيتي', targetExample: 'الواجب بيتي خلاص!' },
      ayez: { targetWord: 'إيستيوروم (İstiyorum)', targetPronunciation: 'إيستيوروم', targetExample: 'سو إيستيوروم (عايز مية)' },
      delwaqty: { targetWord: 'شيمدي (Şimdi)', targetPronunciation: 'شيمدي', targetExample: 'شيمدي يلا نبدأ!' },
      awi: { targetWord: 'تشوك (Çok)', targetPronunciation: 'تشوك', targetExample: 'تشوك جوزيل (جميل أوي)!' },
      shater: { targetWord: 'أفيرين (Aferin)', targetPronunciation: 'أفيرين', targetExample: 'أفيرين يا بطل! (أصلها قريب من عفارم في مصر!)' },
      'law-samaht': { targetWord: 'لُوتْفَن (Lütfen)', targetPronunciation: 'لوتفن', targetExample: 'لوتفن، ممكن طلب صغير؟' },
      mayya: { targetWord: 'سو (Su)', targetPronunciation: 'سو', targetExample: 'بير سو لوتفن (كوباية مية لو سمحت)' },
      mabsout: { targetWord: 'موتلويوم (Mutluyum)', targetPronunciation: 'موتلويوم', targetExample: 'تشوك موتلويوم إني معاكم!' },
      shanta: { targetWord: 'تشانتا (Çanta)', targetPronunciation: 'تشانتا', targetExample: 'نفس الكلمة تقريباً: شنطة ↔ تشانتا!' },
      'teslam-eedak': { targetWord: 'إليريني ساغليك (Ellerine sağlık)', targetPronunciation: 'إليريني ساغليك', targetExample: 'إليريني ساغليك! معناها الحرفي: صحة لإيديك!' },
      yalla: { targetWord: 'هايدي (Haydi)', targetPronunciation: 'هايدي', targetExample: 'هايدي! يلا بينا!' },
      maalesh: { targetWord: 'أونيملي دييل (Önemli değil)', targetPronunciation: 'أونيملي دييل', targetExample: 'أونيملي دييل، ولا يهمك!' },
      'eh-da': { targetWord: 'بو ني؟ (Bu ne?)', targetPronunciation: 'بو ني', targetExample: 'بو ني؟ إيه الحاجة دي؟' },
      shokran: { targetWord: 'تيشيكّورلار (Teşekkürler)', targetPronunciation: 'تيشيكورلار', targetExample: 'تيشيكورلار أوي يا صديقي!' },
      aywa: { targetWord: 'إيفيت (Evet)', targetPronunciation: 'إيفيت', targetExample: 'إيفيت، أيوه!' },
      la: { targetWord: 'هاير (Hayır)', targetPronunciation: 'هاير', targetExample: 'هاير، لأ شكراً!' },
      'sabah-elkhair': { targetWord: 'غونايدِن (Günaydın)', targetPronunciation: 'غونايدن', targetExample: 'غونايدِن، صباح النور!' },
      ahlan: { targetWord: 'هوش جيلدينيز (Hoş geldiniz)', targetPronunciation: 'هوش جيلدينيز', targetExample: 'هوش جيلدينيز! نورتوا بيتنا!' },
    },
    situations: [
      { situation: 'كلمات مشتركة بين مصر وتركيا', egyptian: 'الشنطة على الترابيزة، عفارم عليك!', target: 'تشانتا، أفيرين! (Çanta, aferin!)', targetPronunciation: 'تشانتا، أفيرين' },
      { situation: 'شكر على الأكل', egyptian: 'تسلم إيدك يا ماما!', target: 'إليريني ساغليك! (Ellerine sağlık)', targetPronunciation: 'إليريني ساغليك' },
      { situation: 'السؤال عن الحال', egyptian: 'إزيك عامل إيه؟', target: 'ناصِلْسِن؟ (Nasılsın?)', targetPronunciation: 'ناصلسن' },
    ],
  },
  فرنسا: {
    countryName: 'فرنسا',
    comparisonTitle: 'اللهجة المصرية والفرنسية',
    targetBadgeLabel: 'في فرنسا (بالفرنساوي)',
    targetLanguageLabel: 'بالفرنساوي',
    speechLang: 'fr-FR',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'كومون سا فا؟ (Comment ça va ?)', targetPronunciation: 'كومون سا فا', targetExample: 'بونجور! كومون سا فا؟' },
      mashy: { targetWord: 'داكور (D’accord)', targetPronunciation: 'داكور', targetExample: 'داكور! ماشي يلا بينا' },
      khalas: { targetWord: 'سي فيني (C’est fini)', targetPronunciation: 'سي فيني', targetExample: 'سي فيني! خلصنا الواجب' },
      ayez: { targetWord: 'جو فو (Je veux)', targetPronunciation: 'جو فو', targetExample: 'جو فودري دو لو (عايز مية)' },
      delwaqty: { targetWord: 'مانتينون (Maintenant)', targetPronunciation: 'مانتينون', targetExample: 'يلا نلعب مانتينون!' },
      awi: { targetWord: 'تري / بوكو (Très / Beaucoup)', targetPronunciation: 'تري', targetExample: 'سي تري بون (حلو أوي)!' },
      shater: { targetWord: 'برافو! (Bravo !)', targetPronunciation: 'برافو', targetExample: 'برافو يا بطل! (تتقال في مصر وفرنسا!)' },
      'law-samaht': { targetWord: 'سيل فو بلي (S’il vous plaît)', targetPronunciation: 'سيل فو بلي', targetExample: 'سيل فو بلي، ممكن مية؟' },
      mayya: { targetWord: 'دو لو (De l’eau)', targetPronunciation: 'دو لو', targetExample: 'أون بوتيي دو لو (إزازة مية)' },
      mabsout: { targetWord: 'جو سوي كونتون (Je suis content)', targetPronunciation: 'جو سوي كونتون', targetExample: 'جو سوي تري كونتون معاكم!' },
      shanta: { targetWord: 'ساك (Sac)', targetPronunciation: 'ساك', targetExample: 'الساك (الشنطة) جاهزة!' },
      'teslam-eedak': { targetWord: 'ميرسي بوكو (Merci beaucoup)', targetPronunciation: 'ميرسي بوكو', targetExample: 'ميرسي بوكو! تسلم إيدك!' },
      yalla: { targetWord: 'أون إي فا (On y va)', targetPronunciation: 'أون إي فا', targetExample: 'أون إي فا! يلا بينا!' },
      maalesh: { targetWord: 'سو ني با غراف (Ce n’est pas grave)', targetPronunciation: 'سو ني با غراف', targetExample: 'معلش، سو ني با غراف!' },
      'eh-da': { targetWord: 'كيسكوسيه؟ (Qu’est-ce que c’est ?)', targetPronunciation: 'كيسكوسيه', targetExample: 'كيسكوسيه؟ إيه ده؟' },
      shokran: { targetWord: 'ميرسي (Merci)', targetPronunciation: 'ميرسي', targetExample: 'ميرسي أوي يا صاحبي!' },
      aywa: { targetWord: 'وي (Oui)', targetPronunciation: 'وي', targetExample: 'وي، بالظبط كده!' },
      la: { targetWord: 'نون (Non)', targetPronunciation: 'نون', targetExample: 'نون ميرسي!' },
      'sabah-elkhair': { targetWord: 'بونجور (Bonjour)', targetPronunciation: 'بونجور', targetExample: 'بونجور يا أصحابي!' },
      ahlan: { targetWord: 'بيانفينو (Bienvenue)', targetPronunciation: 'بيانفينو', targetExample: 'بيانفينو في بيتنا!' },
    },
    situations: [
      { situation: 'كلمة مشتركة في مصر وفرنسا', egyptian: 'برافو عليك وميرسي أوي!', target: 'برافو! ميرسي بوكو (Bravo ! Merci beaucoup)', targetPronunciation: 'برافو، ميرسي بوكو' },
      { situation: 'التحية الصباحية', egyptian: 'صباح الخير، إزيك؟', target: 'بونجور! كومون سا فا؟', targetPronunciation: 'بونجور، كومون سا فا' },
      { situation: 'طلب مية بأدب', egyptian: 'لو سمحت عايز مية', target: 'دو لو، سيل فو بلي', targetPronunciation: 'دو لو، سيل فو بلي' },
    ],
  },
  'المملكة المتحدة': {
    countryName: 'المملكة المتحدة',
    comparisonTitle: 'اللهجة المصرية والإنجليزية',
    targetBadgeLabel: 'في بريطانيا (بالإنجليزي)',
    targetLanguageLabel: 'بالإنجليزي',
    speechLang: 'en-GB',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'هاو آر يو؟ (How are you?)', targetPronunciation: 'هاو آر يو', targetExample: 'هيلو! هاو آر يو توداي؟' },
      mashy: { targetWord: 'أوكيه / آل رايت (Okay / Alright)', targetPronunciation: 'أوكيه', targetExample: 'أوكيه، يلا بينا!' },
      khalas: { targetWord: 'فينيشت / دن (Done)', targetPronunciation: 'دن', targetExample: 'آي أم دن خلاص!' },
      ayez: { targetWord: 'آي وود لايك (I would like)', targetPronunciation: 'آي وود لايك', targetExample: 'آي وود لايك سم ووتر بليز' },
      delwaqty: { targetWord: 'رايت ناو (Right now)', targetPronunciation: 'ناو', targetExample: 'ليتس جو رايت ناو!' },
      awi: { targetWord: 'فيري / سو ماتش (Very / So much)', targetPronunciation: 'فيري', targetExample: 'ثانك يو سو ماتش!' },
      shater: { targetWord: 'ويل دن! (Well done!)', targetPronunciation: 'ويل دن', targetExample: 'ويل دن يا بطل!' },
      'law-samaht': { targetWord: 'بليز / إكسكيوز مي (Excuse me / Please)', targetPronunciation: 'بليز', targetExample: 'إكسكيوز مي، ممكن مساعدة؟' },
      mayya: { targetWord: 'ووتر (Water)', targetPronunciation: 'ووتر', targetExample: 'أ جلاس أوف ووتر بليز' },
      mabsout: { targetWord: 'سو هابي (So happy)', targetPronunciation: 'هابي', targetExample: 'آي أم سو هابي توداي!' },
      shanta: { targetWord: 'باغ (Bag)', targetPronunciation: 'باغ', targetExample: 'جهزت الباغ (الشنطة) للرحلة!' },
      'teslam-eedak': { targetWord: 'ثانك يو سو ماتش (Thank you)', targetPronunciation: 'ثانك يو', targetExample: 'ثانك يو سو ماتش، تسلم إيدك!' },
      yalla: { targetWord: 'ليتس جو! (Let’s go!)', targetPronunciation: 'ليتس جو', targetExample: 'ليتس جو مع بعض!' },
      maalesh: { targetWord: 'نيفر مايند (Never mind)', targetPronunciation: 'نيفر مايند', targetExample: 'نيفر مايند، ولا يهمك!' },
      'eh-da': { targetWord: 'وات إز ذيس؟ (What is this?)', targetPronunciation: 'وات إز ذيس', targetExample: 'وات إز ذيس؟ إيه الجمال ده؟' },
      shokran: { targetWord: 'ثانكس (Thanks)', targetPronunciation: 'ثانكس', targetExample: 'ثانكس أوي يا صديقي!' },
      aywa: { targetWord: 'يس (Yes)', targetPronunciation: 'يس', targetExample: 'يس أوف كورس!' },
      la: { targetWord: 'نو (No)', targetPronunciation: 'نو', targetExample: 'نو ثانكس!' },
      'sabah-elkhair': { targetWord: 'جود مورنينج (Good morning)', targetPronunciation: 'جود مورنينج', targetExample: 'جود مورنينج للجميع!' },
      ahlan: { targetWord: 'ويلكم! (Welcome!)', targetPronunciation: 'ويلكم', targetExample: 'ويلكم في بيتنا!' },
    },
    situations: [
      { situation: 'السؤال عن الحال', egyptian: 'إزيك عامل إيه؟', target: 'How are you doing?', targetPronunciation: 'هاو آر يو دوينج' },
      { situation: 'طلب بأدب', egyptian: 'لو سمحت عايز مية', target: 'Water, please!', targetPronunciation: 'ووتر بليز' },
      { situation: 'تشجيع بطل', egyptian: 'شاطر أوي!', target: 'Well done!', targetPronunciation: 'ويل دن' },
    ],
  },
  'الولايات المتحدة': {
    countryName: 'الولايات المتحدة',
    comparisonTitle: 'اللهجة المصرية والأمريكية',
    targetBadgeLabel: 'في أمريكا (بالإنجليزي)',
    targetLanguageLabel: 'بالإنجليزي',
    speechLang: 'en-US',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'هاو آر يو / واتس أب؟ (How are you?)', targetPronunciation: 'هاو آر يو', targetExample: 'هاي! هاو آر يو؟' },
      mashy: { targetWord: 'ساوندز جود / أوكيه (Sounds good)', targetPronunciation: 'ساوندز جود', targetExample: 'ساوندز جود! ماشي يلا' },
      khalas: { targetWord: 'أول دن (All done)', targetPronunciation: 'أول دن', targetExample: 'آي أم أول دن!' },
      ayez: { targetWord: 'آي وونت (I want)', targetPronunciation: 'آي وونت', targetExample: 'آي وود لايك كوباية مية بليز' },
      delwaqty: { targetWord: 'رايت ناو (Right now)', targetPronunciation: 'رايت ناو', targetExample: 'ليتس دو إت ناو!' },
      awi: { targetWord: 'سو / ريلي (So / Really)', targetPronunciation: 'ريلي', targetExample: 'ذيس إز ريلي جود (حلو أوي)!' },
      shater: { targetWord: 'جريت جوب! (Great job!)', targetPronunciation: 'جريت جوب', targetExample: 'جريت جوب يا بطل!' },
      'law-samaht': { targetWord: 'بليز / إكسكيوز مي (Please)', targetPronunciation: 'بليز', targetExample: 'إكسكيوز مي، لو سمحت!' },
      mayya: { targetWord: 'ووتر (Water)', targetPronunciation: 'ووتر', targetExample: 'كولد ووتر بليز' },
      mabsout: { targetWord: 'سو إكسايتد / هابي (Happy)', targetPronunciation: 'هابي', targetExample: 'آي أم سو هابي!' },
      shanta: { targetWord: 'باكباك / باغ (Bag)', targetPronunciation: 'باغ', targetExample: 'حطينا الكتب في الباغ' },
      'teslam-eedak': { targetWord: 'ثانك يو سو ماتش (Thank you)', targetPronunciation: 'ثانك يو', targetExample: 'ثانك يو سو ماتش، تسلم إيدك!' },
      yalla: { targetWord: 'ليتس جو! (Let’s go!)', targetPronunciation: 'ليتس جو', targetExample: 'ليتس جو!' },
      maalesh: { targetWord: 'نو ووريز (No worries)', targetPronunciation: 'نو ووريز', targetExample: 'نو ووريز، معلش ولا يهمك!' },
      'eh-da': { targetWord: 'واتس ذات؟ (What is that?)', targetPronunciation: 'واتس ذات', targetExample: 'واو، واتس ذات؟' },
      shokran: { targetWord: 'ثانكس! (Thanks!)', targetPronunciation: 'ثانكس', targetExample: 'ثانكس أ لوت!' },
      aywa: { targetWord: 'يس / يب (Yes)', targetPronunciation: 'يس', targetExample: 'يس!' },
      la: { targetWord: 'نو / نوب (No)', targetPronunciation: 'نو', targetExample: 'نو، شكراً!' },
      'sabah-elkhair': { targetWord: 'جود مورنينج (Good morning)', targetPronunciation: 'جود مورنينج', targetExample: 'جود مورنينج!' },
      ahlan: { targetWord: 'ويلكم! (Welcome!)', targetPronunciation: 'ويلكم', targetExample: 'ويلكم إيفري ون!' },
    },
    situations: [
      { situation: 'تطمين حد بلطف', egyptian: 'معلش ولا يهمك', target: 'No worries!', targetPronunciation: 'نو ووريز' },
      { situation: 'الموافقة بسرعة', egyptian: 'ماشي كلام جميل', target: 'Sounds good!', targetPronunciation: 'ساوندز جود' },
      { situation: 'التشجيع', egyptian: 'شاطر جداً!', target: 'Great job!', targetPronunciation: 'جريت جوب' },
    ],
  },
  ألمانيا: {
    countryName: 'ألمانيا',
    comparisonTitle: 'اللهجة المصرية والألمانية',
    targetBadgeLabel: 'في ألمانيا (بالألماني)',
    targetLanguageLabel: 'بالألماني',
    speechLang: 'de-DE',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'في غيتس؟ (Wie geht’s?)', targetPronunciation: 'في غيتس', targetExample: 'هالو! في غيتس دير؟' },
      mashy: { targetWord: 'أليس كلار / أوكيه (Alles klar)', targetPronunciation: 'أليس كلار', targetExample: 'أليس كلار! ماشي تمام' },
      khalas: { targetWord: 'فيرتِغ (Fertig)', targetPronunciation: 'فيرتغ', targetExample: 'إيش بن فيرتغ (خلصت)!' },
      ayez: { targetWord: 'إيش موشته (Ich möchte)', targetPronunciation: 'إيش موشته', targetExample: 'إيش موشته فاسر بيته' },
      delwaqty: { targetWord: 'يتست (Jetzt)', targetPronunciation: 'يتست', targetExample: 'يتست يلا نبدأ!' },
      awi: { targetWord: 'زير (Sehr)', targetPronunciation: 'زير', targetExample: 'زير غوت (كويس أوي)!' },
      shater: { targetWord: 'زوبا / برافو (Super / Bravo)', targetPronunciation: 'زوبا', targetExample: 'زوبا! شاطر جداً!' },
      'law-samaht': { targetWord: 'بيته (Bitte)', targetPronunciation: 'بيته', targetExample: 'بيته، لو سمحت ممكن مية؟' },
      mayya: { targetWord: 'فاسر (Wasser)', targetPronunciation: 'فاسر', targetExample: 'آين غلاس فاسر بيته' },
      mabsout: { targetWord: 'غلوكليش (Glücklich)', targetPronunciation: 'غلوكليش', targetExample: 'إيش بن زير غلوكليش!' },
      shanta: { targetWord: 'تاشه (Tasche)', targetPronunciation: 'تاشه', targetExample: 'تاشه (الشنطة) على المكتب' },
      'teslam-eedak': { targetWord: 'فيلن دانك (Vielen Dank)', targetPronunciation: 'فيلن دانك', targetExample: 'فيلن دانك، تسلم إيدك!' },
      yalla: { targetWord: 'لوس غيتس! (Los geht’s!)', targetPronunciation: 'لوس غيتس', targetExample: 'لوس غيتس! يلا بينا!' },
      maalesh: { targetWord: 'كاين بروبليم (Kein Problem)', targetPronunciation: 'كاين بروبليم', targetExample: 'كاين بروبليم، ولا يهمك!' },
      'eh-da': { targetWord: 'فاس إست داس؟ (Was ist das?)', targetPronunciation: 'فاس إست داس', targetExample: 'فاس إست داس؟ إيه ده؟' },
      shokran: { targetWord: 'دانكه (Danke)', targetPronunciation: 'دانكه', targetExample: 'دانكه شون!' },
      aywa: { targetWord: 'يا (Ja)', targetPronunciation: 'يا', targetExample: 'يا، بالظبط!' },
      la: { targetWord: 'ناين (Nein)', targetPronunciation: 'ناين', targetExample: 'ناين دانكه!' },
      'sabah-elkhair': { targetWord: 'غوتن مورغن (Guten Morgen)', targetPronunciation: 'غوتن مورغن', targetExample: 'غوتن مورغن!' },
      ahlan: { targetWord: 'فيلكومن (Willkommen)', targetPronunciation: 'فيلكومن', targetExample: 'فيلكومن في بيتنا!' },
    },
    situations: [
      { situation: 'السؤال عن الحال', egyptian: 'إزيك عامل إيه؟', target: 'Wie geht’s?', targetPronunciation: 'في غيتس' },
      { situation: 'الشكر', egyptian: 'شكراً أوي تسلم إيدك', target: 'Vielen Dank!', targetPronunciation: 'فيلن دانك' },
      { situation: 'الموافقة', egyptian: 'ماشي تمام التمام', target: 'Alles klar!', targetPronunciation: 'أليس كلار' },
    ],
  },
  'جزر القمر': {
    countryName: 'جزر القمر',
    comparisonTitle: 'اللهجة المصرية والقمرية',
    targetBadgeLabel: 'في جزر القمر (شيقُمُري / عربي)',
    targetLanguageLabel: 'في جزر القمر',
    speechLang: 'ar-EG',
    isArabicTarget: true,
    words: {
      ezzayak: { targetWord: 'أخباري؟ / ييجي؟ (Habari / Yedje)', targetPronunciation: 'حَباري، ييجي؟', targetExample: 'كويزي، ييجي؟ (أهلاً، أخبارك إيه؟)' },
      mashy: { targetWord: 'إيوا / تمام (Ewa / Sawa)', targetPronunciation: 'ساوا، إيوا', targetExample: 'ساوا، يلا بينا نبدأ!' },
      khalas: { targetWord: 'باسي / خلص (Basi)', targetPronunciation: 'باسي، خلصت', targetExample: 'باسي! كله تمام' },
      ayez: { targetWord: 'نِتساكا (Nitsaka)', targetPronunciation: 'نتساكا', targetExample: 'نتساكا مية باردة من فضلك' },
      delwaqty: { targetWord: 'شاشا / دابا (Shasha)', targetPronunciation: 'شاشا، دلوقتي', targetExample: 'يلا شاشا مع العيلة!' },
      awi: { targetWord: 'مِينْغِي / هاليص (Mingi)', targetPronunciation: 'مِينغي أوي', targetExample: 'الأكل ده حلو مينغي (أوي)!' },
      shater: { targetWord: 'هونغيرا / ممتاز (Hongera)', targetPronunciation: 'هونغيرا يا بطل', targetExample: 'هونغيرا! أنت شاطر جداً' },
      'law-samaht': { targetWord: 'أفادهالي / من فضلك (Afadhali)', targetPronunciation: 'أفادهالي من فضلك', targetExample: 'أفادهالي، ممكن تساعدني؟' },
      mayya: { targetWord: 'ماجي (Maji)', targetPronunciation: 'ماجي، مية', targetExample: 'أعطني ماجي باردة من فضلك' },
      mabsout: { targetWord: 'فوراها (Furaha)', targetPronunciation: 'أنا فوراها ومبسوط', targetExample: 'عندي فوراها كبيرة إني معاكم!' },
      shanta: { targetWord: 'مكوبا / شنطة (Mkoba)', targetPronunciation: 'مكوبا، شنطة', targetExample: 'حطينا الكتب في المكوبا' },
      'teslam-eedak': { targetWord: 'باراكا لاهو / مرحبا (Barakallahu)', targetPronunciation: 'بارك الله فيك، تسلم إيدك', targetExample: 'ماراهابا! بارك الله في إيديك' },
      yalla: { targetWord: 'هيا بينا / توينديه (Twende)', targetPronunciation: 'توينديه، يلا بينا', targetExample: 'توينديه! يلا نخرج سوا!' },
      maalesh: { targetWord: 'بوليه / ولا يهمك (Pole)', targetPronunciation: 'بوليه، معلش', targetExample: 'بوليه، كله هيبقى كويس!' },
      'eh-da': { targetWord: 'إينو ني نيني؟ (Inu ni nini?)', targetPronunciation: 'إيه الحاجة دي؟', targetExample: 'إينو ني نيني؟ شكلها جميل!' },
      shokran: { targetWord: 'ماراهابا / شكراً (Marahaba)', targetPronunciation: 'ماراهابا، شكراً', targetExample: 'ماراهابا! كلمة «مرحباً» في القمرية معناها شكراً!' },
      aywa: { targetWord: 'إيوا / نعم (Ewa)', targetPronunciation: 'إيوا', targetExample: 'إيوا بالظبط!' },
      la: { targetWord: 'آنها / لا (Anha)', targetPronunciation: 'لا، شكراً', targetExample: 'آنها، شكراً لك' },
      'sabah-elkhair': { targetWord: 'صوبحي نجما (Subuhi njema)', targetPronunciation: 'صباح الخير', targetExample: 'صوبحي نجما! صباحك جميل!' },
      ahlan: { targetWord: 'كاريبو / أهلاً (Karibu)', targetPronunciation: 'كاريبو، أهلاً بيك', targetExample: 'كاريبو! البيت بيتكم!' },
    },
    situations: [
      { situation: 'كلمة لطيفة في جزر القمر', egyptian: 'شكراً أوي!', target: 'ماراهابا! (Marahaba — معناها شكراً في القمرية!)', targetPronunciation: 'ماراهابا' },
      { situation: 'التحية الدافئة', egyptian: 'إزيك عامل إيه؟ أهلاً بيك!', target: 'كويزي، كاريبو! حباري؟', targetPronunciation: 'كويزي، كاريبو' },
      { situation: 'طلب مية', egyptian: 'عايز شوية مية لو سمحت', target: 'أفادهالي ماجي (من فضلك مية)', targetPronunciation: 'أفادهالي ماجي' },
    ],
  },
  اليمن: {
    countryName: 'اليمن',
    comparisonTitle: 'اللهجة المصرية واليمنية',
    targetBadgeLabel: 'في اليمن',
    targetLanguageLabel: 'باليمني',
    speechLang: 'ar-SA',
    isArabicTarget: true,
    words: {
      ezzayak: { targetWord: 'كيف حالك / ما أخبارك؟ / مو حالك؟', targetExample: 'حياك الله، كيف حالك اليوم يا صاحبي؟' },
      mashy: { targetWord: 'طيب / حياك / ماشي', targetExample: 'طيب يا خوي، توكلنا على الله' },
      khalas: { targetWord: 'قضينا / كملنا', targetExample: 'الحمد لله، كملنا كل الواجبات' },
      ayez: { targetWord: 'أشتي', targetExample: 'أشتي كوب شاهي عدني بالهيل' },
      delwaqty: { targetWord: 'ذحين', targetExample: 'تعالَ ذحين نتغدى سوا!' },
      awi: { targetWord: 'قوي / واجد', targetExample: 'الزربيان هذا لذيذ قوي!' },
      shater: { targetWord: 'بطل / كفو عليك', targetExample: 'ما شاء الله عليك بطل!' },
      'law-samaht': { targetWord: 'لا هنت / من فضلك', targetExample: 'لا هنت ناولني القلم' },
      mayya: { targetWord: 'ماء / مية', targetExample: 'صبّ لي شوية ماء بارد' },
      mabsout: { targetWord: 'فرحان / مرتاح', targetExample: 'والله إني فرحان واجد بيكم' },
      shanta: { targetWord: 'شنطة / كيس', targetExample: 'حطيت الأغراض في الشنطة' },
      'teslam-eedak': { targetWord: 'سلمت يمينك / الله يعافيك', targetExample: 'سلمت يمينك يا غالي على السفرة!' },
      yalla: { targetWord: 'هيا بنا / سرينا', targetExample: 'هيا بنا نخرج للحديقة!' },
      maalesh: { targetWord: 'لا بأس / ما عليك', targetExample: 'ما عليك يا بطل، الجاية أحسن' },
      'eh-da': { targetWord: 'ما هذا؟ / إيش ذا؟', targetExample: 'إيش ذا الجمال كله؟' },
      shokran: { targetWord: 'مشكور / تسلم', targetExample: 'مشكور وما قصرت' },
      aywa: { targetWord: 'إيوه / أي', targetExample: 'إيوه، هذا المطلوب' },
      la: { targetWord: 'لا / ما شي', targetExample: 'لا والله تسلم' },
      'sabah-elkhair': { targetWord: 'صبحكم الله بالخير', targetExample: 'صبحكم الله بالخير والعافية!' },
      ahlan: { targetWord: 'حياكم الله ومرحباً الساع', targetExample: 'مرحباً الساع! البيت نور بيكم' },
    },
    situations: [
      { situation: 'لما تطلب حاجة', egyptian: 'عايز كوباية شاي دلوقتي', target: 'أشتي كوب شاهي ذحين', targetPronunciation: 'أشتي كوب شاهي ذحين' },
      { situation: 'مدح الأكل', egyptian: 'الأكل حلو أوي تسلم إيدك', target: 'الأكل لذيذ قوي سلمت يمينك', targetPronunciation: 'الأكل لذيذ قوي سلمت يمينك' },
      { situation: 'الترحيب الحار', egyptian: 'أهلاً بيكم نورتوا!', target: 'حياكم الله ومرحباً الساع!', targetPronunciation: 'حياكم الله ومرحباً الساع' },
    ],
  },
  العراق: {
    countryName: 'العراق',
    comparisonTitle: 'اللهجة المصرية والعراقية',
    targetBadgeLabel: 'في العراق',
    targetLanguageLabel: 'بالعراقي',
    speechLang: 'ar-SA',
    isArabicTarget: true,
    words: {
      ezzayak: { targetWord: 'شلونك؟ / شخبارك؟', targetExample: 'هلا عيني، شلونك اليوم؟' },
      mashy: { targetWord: 'خوش / ماشي', targetExample: 'خوش فكرة، يلا نبلش!' },
      khalas: { targetWord: 'خلصت / فضت', targetExample: 'خلصت الدراسة ورتبت أغراضي' },
      ayez: { targetWord: 'أريد', targetExample: 'أريد گلاص ماي بارد عيني' },
      delwaqty: { targetWord: 'هسه', targetExample: 'تعال هسه نلعب سوا!' },
      awi: { targetWord: 'كلش', targetExample: 'هذا المسگوف طيب كلش!' },
      shater: { targetWord: 'سبع / بطل', targetExample: 'عفيه عليك سبع!' },
      'law-samaht': { targetWord: 'فدوة / من رخصتك', targetExample: 'من رخصتك ممكن تمررلي الماي؟' },
      mayya: { targetWord: 'ماي', targetExample: 'شربت ماي بارد وارتويت' },
      mabsout: { targetWord: 'مرتاح / فرحان', targetExample: 'اني كلش فرحان بشوفتكم' },
      shanta: { targetWord: 'جنطة', targetExample: 'حطيت الدفاتر بالجنطة' },
      'teslam-eedak': { targetWord: 'عاشت إيدك', targetExample: 'عاشت إيدك على الأكل الطيب!' },
      yalla: { targetWord: 'يلا بينا / گوم', targetExample: 'يلا نطلع نتمشى على دجلة!' },
      maalesh: { targetWord: 'ميخالف / ولا يهمك', targetExample: 'ميخالف حبيبي، المرة الجاية أحلى!' },
      'eh-da': { targetWord: 'شنو هذا؟', targetExample: 'شنو هذا الشي الحلو؟' },
      shokran: { targetWord: 'ممنون / شكراً', targetExample: 'ممنون منك كلش!' },
      aywa: { targetWord: 'إي / طبعاً', targetExample: 'إي والله كلامك صحيح' },
      la: { targetWord: 'لا / ماكو', targetExample: 'لا، مشكور عيني' },
      'sabah-elkhair': { targetWord: 'صباح الخير عيني', targetExample: 'صباح العافية والورد عليكم!' },
      ahlan: { targetWord: 'كل الهلا بيكم', targetExample: 'كل الهلا ونورتوا البيت!' },
    },
    situations: [
      { situation: 'التحية العراقية الدافئة', egyptian: 'إزيك عامل إيه يا صاحبي؟', target: 'هلا عيني، شلونك شخبارك؟', targetPronunciation: 'هلا عيني، شلونك شخبارك' },
      { situation: 'لما تطلب حاجة دلوقتي', egyptian: 'عايز مية دلوقتي', target: 'أريد ماي هسه', targetPronunciation: 'أريد ماي هسه' },
      { situation: 'التشجيع والشكر', egyptian: 'شاطر أوي وتسلم إيدك', target: 'عفيه سبع، عاشت إيدك كلش!', targetPronunciation: 'عفيه سبع، عاشت إيدك كلش' },
    ],
  },
  سوريا: {
    countryName: 'سوريا',
    comparisonTitle: 'اللهجة المصرية والسورية',
    targetBadgeLabel: 'في سوريا',
    targetLanguageLabel: 'بالسوري',
    speechLang: 'ar-SA',
    isArabicTarget: true,
    words: {
      ezzayak: { targetWord: 'كيفك؟ شو أخبارك؟', targetExample: 'أهلين خيو، كيفك اليوم؟' },
      mashy: { targetWord: 'تم / ماشي الحال', targetExample: 'ماشي الحال، متل ما بدك' },
      khalas: { targetWord: 'خلصت / انتهيت', targetExample: 'خلصت كل دروسي بكير' },
      ayez: { targetWord: 'بدّي', targetExample: 'بدي كاسة مي باردة لو سمحت' },
      delwaqty: { targetWord: 'هلأ', targetExample: 'يلا تعال هلأ نقعد سوا' },
      awi: { targetWord: 'كتير', targetExample: 'الأكل الشامي طيب كتير!' },
      shater: { targetWord: 'شطور / قبضاي', targetExample: 'برافو عليك شطور!' },
      'law-samaht': { targetWord: 'بعد إذنك / لو سمحت', targetExample: 'بعد إذنك ممكن تساعدني؟' },
      mayya: { targetWord: 'ميّ', targetExample: 'جبتلك كاسة مي باردة' },
      mabsout: { targetWord: 'مبسوط / فرحان', targetExample: 'والله مبسوط كتير بجيتكم' },
      shanta: { targetWord: 'شنطة / حقيبة', targetExample: 'جهزت الشنطة للرحلة' },
      'teslam-eedak': { targetWord: 'يسلمو إيديك', targetExample: 'يسلمو إيديك يا أمي على السفرة!' },
      yalla: { targetWord: 'يلا مشينا', targetExample: 'يلا نطلع نتمشى شوي' },
      maalesh: { targetWord: 'مو مشكلة / ولا يهمك', targetExample: 'مو مشكلة أبداً، بسيطة!' },
      'eh-da': { targetWord: 'شو هاد؟', targetExample: 'شو هاد الجمال ما شاء الله!' },
      shokran: { targetWord: 'يسلمو / شكراً', targetExample: 'يسلمو كتير عالضيافة!' },
      aywa: { targetWord: 'إي / مزبوط', targetExample: 'إي تمام متل ما قلت' },
      la: { targetWord: 'لأ', targetExample: 'لأ، شكراً إلك' },
      'sabah-elkhair': { targetWord: 'يسعد صباحك', targetExample: 'يسعد صباحك بالخير والفل!' },
      ahlan: { targetWord: 'أهلين وسهلين ومية مرحبا', targetExample: 'أهلين وسهلين نورتونا!' },
    },
    situations: [
      { situation: 'الطلب دلوقتي', egyptian: 'عايز كوباية مية دلوقتي', target: 'بدي كاسة مي هلأ', targetPronunciation: 'بدي كاسة مي هلأ' },
      { situation: 'مدح الأكل', egyptian: 'حلو أوي تسلم إيدك', target: 'طيب كتير يسلمو إيديك', targetPronunciation: 'طيب كتير يسلمو إيديك' },
      { situation: 'الترحيب', egyptian: 'إزيك وأهلاً بيك', target: 'كيفك؟ أهلين وسهلين!', targetPronunciation: 'كيفك؟ أهلين وسهلين' },
    ],
  },
  الإمارات: {
    countryName: 'الإمارات',
    comparisonTitle: 'اللهجة المصرية والإماراتية',
    targetBadgeLabel: 'في الإمارات',
    targetLanguageLabel: 'بالإماراتي',
    speechLang: 'ar-SA',
    isArabicTarget: true,
    words: {
      ezzayak: { targetWord: 'شحالك؟ / عساك بخير؟', targetExample: 'مرحبا الساع، شحالك الغالي؟' },
      mashy: { targetWord: 'فالك طيب / تمام', targetExample: 'فالك طيب، الحين بسويها' },
      khalas: { targetWord: 'خلصت / تمّت', targetExample: 'تمت المهمة بنجاح!' },
      ayez: { targetWord: 'أبى / أبا', targetExample: 'أبا ماي بارد لو سمحت' },
      delwaqty: { targetWord: 'الحين', targetExample: 'يلا الحين بنروح سوا' },
      awi: { targetWord: 'وايد', targetExample: 'المجبوس اليوم لذيذ وايد!' },
      shater: { targetWord: 'كفو / شاطر', targetExample: 'كفو عليك يا البطل!' },
      'law-samaht': { targetWord: 'لو ما عليك أمر', targetExample: 'لو ما عليك أمر، ناولني الكتاب' },
      mayya: { targetWord: 'ماي', targetExample: 'اشرب ماي بارد في هالجو' },
      mabsout: { targetWord: 'مستانس', targetExample: 'وايد مستانس إني وياكم!' },
      shanta: { targetWord: 'شنطة', targetExample: 'شنطتي جاهزة للسفر لمصر' },
      'teslam-eedak': { targetWord: 'تسلم يمناك / لاهنت', targetExample: 'تسلم يمناك على القهوة والتمر!' },
      yalla: { targetWord: 'يلا مشينا', targetExample: 'يلا نطلع نتمشى عالكورنيش!' },
      maalesh: { targetWord: 'ما عليه / مسموح', targetExample: 'ما عليه، الأمر بسيط' },
      'eh-da': { targetWord: 'شو ها؟', targetExample: 'ما شاء الله شو ها الجمال!' },
      shokran: { targetWord: 'مشكور وما قصرت', targetExample: 'مشكور وايد الغالي!' },
      aywa: { targetWord: 'هي / إيه', targetExample: 'هي والله كلامك صح' },
      la: { targetWord: 'لا', targetExample: 'لا تسلم ما تقصر' },
      'sabah-elkhair': { targetWord: 'صبحكم الله بالخير', targetExample: 'صباح النور والسرور!' },
      ahlan: { targetWord: 'مرحبا الساع', targetExample: 'مرحبا الساع، حياكم الله في بيتنا!' },
    },
    situations: [
      { situation: 'الترحيب الإماراتي', egyptian: 'أهلاً بيك إزيك؟', target: 'مرحبا الساع! شحالك؟', targetPronunciation: 'مرحبا الساع شحالك' },
      { situation: 'الشكر بكرم', egyptian: 'تسلم إيدك أوي', target: 'مشكور وايد تسلم يمناك', targetPronunciation: 'مشكور وايد تسلم يمناك' },
      { situation: 'الفرحة', egyptian: 'أنا مبسوط أوي', target: 'أنا مستانس وايد', targetPronunciation: 'أنا مستانس وايد' },
    ],
  },
  المغرب: {
    countryName: 'المغرب',
    comparisonTitle: 'اللهجة المصرية والمغربية',
    targetBadgeLabel: 'في المغرب (بالدارجة)',
    targetLanguageLabel: 'بالمغربي',
    speechLang: 'ar-EG',
    isArabicTarget: true,
    words: {
      ezzayak: { targetWord: 'كيف داير؟ / لاباس عليك؟', targetExample: 'أهلين خويا، لاباس عليك؟' },
      mashy: { targetWord: 'واخا', targetExample: 'واخا صافي، نتافقو دابا!' },
      khalas: { targetWord: 'صافي / كملت', targetExample: 'صافي كملت الخدمة كاملة' },
      ayez: { targetWord: 'بغيت', targetExample: 'بغيت كاس ديال أتاي بالنعناع' },
      delwaqty: { targetWord: 'دابا', targetExample: 'يلا نجيو دابا ناكلو الطاجين' },
      awi: { targetWord: 'بزاف', targetExample: 'هاد الكسكس بنين بزاف!' },
      shater: { targetWord: 'تبارك الله عليك / مجتهد', targetExample: 'تبارك الله عليك بطل!' },
      'law-samaht': { targetWord: 'عافاك', targetExample: 'عافاك عطيني شوية د الما' },
      mayya: { targetWord: 'الما', targetExample: 'بغيت كاس د الما بارد عافاك' },
      mabsout: { targetWord: 'فرحان', targetExample: 'فرحان بزاف بلقياكم!' },
      shanta: { targetWord: 'صاك / شكارة', targetExample: 'درت الكتب في الصاك' },
      'teslam-eedak': { targetWord: 'الله يعطيك الصحة', targetExample: 'الله يعطيك الصحة يا ماما!' },
      yalla: { targetWord: 'يلا نمشيو', targetExample: 'يلا نمشيو نضربو دورة!' },
      maalesh: { targetWord: 'ماشي مشكل / هانية', targetExample: 'هانية أخويا، ماشي مشكل!' },
      'eh-da': { targetWord: 'شنو هادا؟', targetExample: 'شنو هادا الخير تبارك الله؟' },
      shokran: { targetWord: 'شكرا بزاف / بارك الله فيك', targetExample: 'شكراً بزاف على الضيافة!' },
      aywa: { targetWord: 'إيه / واخا', targetExample: 'إيه بصح كلامك زوين' },
      la: { targetWord: 'لا / والو', targetExample: 'لا شكراً بزاف' },
      'sabah-elkhair': { targetWord: 'صباح الخير والرباح', targetExample: 'صباح النور كيف صبحتي؟' },
      ahlan: { targetWord: 'مرحبا بيكم', targetExample: 'مرحبا بيكم الدار داركم!' },
    },
    situations: [
      { situation: 'التحية والاتفاق', egyptian: 'ماشي يا صاحبي، دلوقتي جاي', target: 'واخا خويا، دابا جاي', targetPronunciation: 'واخا خويا، دابا جاي' },
      { situation: 'طلب مية بأدب', egyptian: 'لو سمحت عايز مية أوي', target: 'عافاك بغيت الما بزاف', targetPronunciation: 'عافاك بغيت الما' },
      { situation: 'الشكر والتقدير', egyptian: 'تسلم إيدك، ولا يهمك', target: 'الله يعطيك الصحة، هانية!', targetPronunciation: 'الله يعطيك الصحة، هانية' },
    ],
  },
  كازاخستان: {
    countryName: 'كازاخستان',
    comparisonTitle: 'اللهجة المصرية والكازاخية',
    targetBadgeLabel: 'في كازاخستان (بالكازاخي)',
    targetLanguageLabel: 'بالكازاخي',
    speechLang: 'ru-RU',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'قالايسين؟ (Қалайсың?)', targetPronunciation: 'قالايسين', targetExample: 'سالم! قالايسين؟ (أهلاً إزيك؟)' },
      mashy: { targetWord: 'جارايدى / ماقُول (Жарайды)', targetPronunciation: 'جارايدى', targetExample: 'جارايدى، يلا بينا!' },
      khalas: { targetWord: 'بِيتّي (Бітті)', targetPronunciation: 'بيتي', targetExample: 'الدرس بيتي خلاص!' },
      ayez: { targetWord: 'كِيرِيك / قالايمِن (Керек)', targetPronunciation: 'كيريك', targetExample: 'سو كيريك (عايز مية)' },
      delwaqty: { targetWord: 'قازير (Қазір)', targetPronunciation: 'قازير', targetExample: 'قازير نخرج مع بعض!' },
      awi: { targetWord: 'أوتيه (Өте)', targetPronunciation: 'أوتيه', targetExample: 'أوتيه دامدي (جميل أوي)!' },
      shater: { targetWord: 'جارايسين! (Жарайсың!)', targetPronunciation: 'جارايسين', targetExample: 'جارايسين يا بطل!' },
      'law-samaht': { targetWord: 'أوتينيمين (Өтінемін)', targetPronunciation: 'أوتينيمين', targetExample: 'أوتينيمين، ممكن مساعدة؟' },
      mayya: { targetWord: 'سو (Су)', targetPronunciation: 'سو', targetExample: 'سو كيريك لو سمحت' },
      mabsout: { targetWord: 'قوانىشتىمِن (Қуаныштымын)', targetPronunciation: 'قوانيشتيمن', targetExample: 'أوتيه قوانيشتيمن بمعرفتكم!' },
      shanta: { targetWord: 'سومكه (Сөмке)', targetPronunciation: 'سومكه', targetExample: 'السومكه (الشنطة) جاهزة!' },
      'teslam-eedak': { targetWord: 'راخمِيت (Рахмет)', targetPronunciation: 'راخميت', targetExample: 'كوب راخميت! (كلمة عربية الأصل من رحمت!)' },
      yalla: { targetWord: 'كِيتّيك! (Кеттік!)', targetPronunciation: 'كيتيك', targetExample: 'كيتيك! يلا بينا!' },
      maalesh: { targetWord: 'إيشقيتپيدى (Ештеңе етпейді)', targetPronunciation: 'إيشتينغيه إتپيدي', targetExample: 'ولا يهمك، كله تمام!' },
      'eh-da': { targetWord: 'بُول نيه؟ (Бұл не?)', targetPronunciation: 'بول نيه', targetExample: 'بول نيه؟ إيه الحاجة دي؟' },
      shokran: { targetWord: 'راخميت (Рахмет)', targetPronunciation: 'راخميت', targetExample: 'راخميت! كلمة «رحمة» دخلت الكازاخية للشكر!' },
      aywa: { targetWord: 'يا (Иә)', targetPronunciation: 'يا', targetExample: 'يا، بالظبط!' },
      la: { targetWord: 'جوق (Жоқ)', targetPronunciation: 'جوق', targetExample: 'جوق، راخميت!' },
      'sabah-elkhair': { targetWord: 'قايرلى تان (Қайырлы таң)', targetPronunciation: 'قايرلي تان', targetExample: 'قايرلي تان! (فيها كلمة خير العربية!)' },
      ahlan: { targetWord: 'قوش كيلدينيز (Қош келдіңіз)', targetPronunciation: 'قوش كيلدينيز', targetExample: 'قوش كيلدينيز، أهلاً بكم!' },
    },
    situations: [
      { situation: 'كلمات عربية في كازاخستان', egyptian: 'صباح الخير يا صاحبي، شكراً!', target: 'قايرلي تان! راخميت! (من خير ورحمة)', targetPronunciation: 'قايرلي تان، راخميت' },
      { situation: 'التحية الدافئة', egyptian: 'أهلاً إزيك عامل إيه؟', target: 'سالم! قالايسين؟', targetPronunciation: 'سالم، قالايسين' },
      { situation: 'التشجيع', egyptian: 'شاطر أوي!', target: 'أوتيه جارايسين!', targetPronunciation: 'أوتيه جارايسين' },
    ],
  },
  إيطاليا: {
    countryName: 'إيطاليا',
    comparisonTitle: 'اللهجة المصرية والإيطالية',
    targetBadgeLabel: 'في إيطاليا (بالإيطالي)',
    targetLanguageLabel: 'بالإيطالي',
    speechLang: 'it-IT',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'كومي ستاي؟ (Come stai?)', targetPronunciation: 'تشاو كومي ستاي', targetExample: 'تشاو! كومي ستاي أوجي؟' },
      mashy: { targetWord: 'فا بيني / دافيرو (Va bene)', targetPronunciation: 'فا بيني', targetExample: 'فا بيني! ماشي يلا بينا' },
      khalas: { targetWord: 'إي فينيتو (È finito)', targetPronunciation: 'فينيتو', targetExample: 'توتو فينيتو (كله خلص)!' },
      ayez: { targetWord: 'فورّي (Vorrei)', targetPronunciation: 'فوري', targetExample: 'فوري أكوا فريسكي (عايز مية)' },
      delwaqty: { targetWord: 'أديسّو / أورا (Adesso)', targetPronunciation: 'أديسو', targetExample: 'أديسو يلا نبدأ!' },
      awi: { targetWord: 'مولتو / تانتو (Molto)', targetPronunciation: 'مولتو', targetExample: 'مولتو بونو (جميل أوي)!' },
      shater: { targetWord: 'برافو! (Bravo!)', targetPronunciation: 'برافو', targetExample: 'برافو! (مصر وإيطاليا بيقولوا برافو!)' },
      'law-samaht': { targetWord: 'بير فافوري (Per favore)', targetPronunciation: 'بير فافوري', targetExample: 'سكوزي، بير فافوري!' },
      mayya: { targetWord: 'أكوا (Acqua)', targetPronunciation: 'أكوا', targetExample: 'أونا بوتيليا دي أكوا بير فافوري' },
      mabsout: { targetWord: 'كونتينتو / فيليتشي (Felice)', targetPronunciation: 'كونتينتو', targetExample: 'سونو مولتو كونتينتو!' },
      shanta: { targetWord: 'بورسا (Borsa)', targetPronunciation: 'بورسا', targetExample: 'لا ميا بورسا جاهزة' },
      'teslam-eedak': { targetWord: 'غراتسي ميلّه (Grazie mille)', targetPronunciation: 'غراتسي ميله', targetExample: 'غراتسي ميله، تسلم إيدك!' },
      yalla: { targetWord: 'أنديامو! (Andiamo!)', targetPronunciation: 'أنديامو', targetExample: 'أنديامو! يلا بينا!' },
      maalesh: { targetWord: 'نون فا نينته (Non fa niente)', targetPronunciation: 'نون فا نينته', targetExample: 'معلش، نون فا نينته!' },
      'eh-da': { targetWord: 'كوزا إي؟ (Cos’è?)', targetPronunciation: 'كوزا إي', targetExample: 'ماما ميا، كوزا إي؟' },
      shokran: { targetWord: 'غراتسي (Grazie)', targetPronunciation: 'غراتسي', targetExample: 'غراتسي تانتو!' },
      aywa: { targetWord: 'سي (Sì)', targetPronunciation: 'سي', targetExample: 'سي، بالظبط!' },
      la: { targetWord: 'نو (No)', targetPronunciation: 'نو', targetExample: 'نو غراتسي!' },
      'sabah-elkhair': { targetWord: 'بونجورنو (Buongiorno)', targetPronunciation: 'بونجورنو', targetExample: 'بونجورنو للجميع!' },
      ahlan: { targetWord: 'بينفينوتو (Benvenuto)', targetPronunciation: 'بينفينوتو', targetExample: 'بينفينوتو في بيتنا!' },
    },
    situations: [
      { situation: 'التحية والأكل الحلو', egyptian: 'إزيك؟ البيتزا حلوة أوي!', target: 'Ciao! Come stai? Molto buono!', targetPronunciation: 'تشاو كومي ستاي مولتو بونو' },
      { situation: 'التشجيع والشكر', egyptian: 'برافو عليك وشكراً أوي!', target: 'Bravo! Grazie mille!', targetPronunciation: 'برافو غراتسي ميله' },
    ],
  },
  إسبانيا: {
    countryName: 'إسبانيا',
    comparisonTitle: 'اللهجة المصرية والإسبانية',
    targetBadgeLabel: 'في إسبانيا (بالإسباني)',
    targetLanguageLabel: 'بالإسباني',
    speechLang: 'es-ES',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'كومو إستاس؟ (¿Cómo estás?)', targetPronunciation: 'أولا كومو إستاس', targetExample: 'أولا! كومو إستاس؟' },
      mashy: { targetWord: 'فالي / دي أكويردو (Vale)', targetPronunciation: 'فالي', targetExample: 'فالي، ماشي بينا!' },
      khalas: { targetWord: 'يا إستا / تيرمينادو (Ya está)', targetPronunciation: 'يا إستا', targetExample: 'يا إستا! خلصنا!' },
      ayez: { targetWord: 'كييرو (Quiero)', targetPronunciation: 'كييرو', targetExample: 'كييرو أغوا بور فافور' },
      delwaqty: { targetWord: 'أورا (Ahora)', targetPronunciation: 'أورا', targetExample: 'أورا ميمو يلا نبدأ!' },
      awi: { targetWord: 'موي / موتشو (Muy / Mucho)', targetPronunciation: 'موتشو', targetExample: 'موي بوينو (حلو أوي)!' },
      shater: { targetWord: 'موي بيان! (¡Muy bien!)', targetPronunciation: 'موي بيان', targetExample: 'موي بيان يا بطل!' },
      'law-samaht': { targetWord: 'بور فافور (Por favor)', targetPronunciation: 'بور فافور', targetExample: 'أون أغوا بور فافور' },
      mayya: { targetWord: 'أغوا (Agua)', targetPronunciation: 'أغوا', targetExample: 'أغوا فريا (مية ساقعة)' },
      mabsout: { targetWord: 'فيليث / كونتينتو (Feliz)', targetPronunciation: 'فيليث', targetExample: 'إستوي موي فيليث!' },
      shanta: { targetWord: 'موتشيلا / بولسو (Mochila)', targetPronunciation: 'موتشيلا', targetExample: 'شنطتي جاهزة!' },
      'teslam-eedak': { targetWord: 'موتشاس غراثياس (Muchas gracias)', targetPronunciation: 'موتشاس غراثياس', targetExample: 'موتشاس غراثياس على تعبك!' },
      yalla: { targetWord: 'فاموس! (¡Vamos!)', targetPronunciation: 'فاموس', targetExample: 'فاموس يا شباب!' },
      maalesh: { targetWord: 'نو باسا نادا (No pasa nada)', targetPronunciation: 'نو باسا نادا', targetExample: 'معلش، نو باسا نادا!' },
      'eh-da': { targetWord: 'كيه إس إستو؟ (¿Qué es esto?)', targetPronunciation: 'كيه إس إستو', targetExample: 'كيه إس إستو؟ إيه ده؟' },
      shokran: { targetWord: 'غراثياس (Gracias)', targetPronunciation: 'غراثياس', targetExample: 'غراثياس أوي!' },
      aywa: { targetWord: 'سي (Sí)', targetPronunciation: 'سي', targetExample: 'سي كلارو!' },
      la: { targetWord: 'نو (No)', targetPronunciation: 'نو', targetExample: 'نو غراثياس!' },
      'sabah-elkhair': { targetWord: 'بوينوس دياس (Buenos días)', targetPronunciation: 'بوينوس دياس', targetExample: 'بوينوس دياس يا أصحابي!' },
      ahlan: { targetWord: 'بيانفينيدو (Bienvenido)', targetPronunciation: 'بيانفينيدو', targetExample: 'بيانفينيدو في بيتنا!' },
    },
    situations: [
      { situation: 'كلمة جميلة للتشجيع والحماس', egyptian: 'يلا بينا! معلش ولا يهمك', target: '¡Vamos! No pasa nada', targetPronunciation: 'فاموس، نو باسا نادا' },
      { situation: 'التحية والشكر', egyptian: 'إزيك وشكراً أوي', target: '¿Cómo estás? Muchas gracias', targetPronunciation: 'كومو إستاس، موتشاس غراثياس' },
    ],
  },
  الصين: {
    countryName: 'الصين',
    comparisonTitle: 'اللهجة المصرية والصينية',
    targetBadgeLabel: 'في الصين (بالصيني)',
    targetLanguageLabel: 'بالصيني',
    speechLang: 'zh-CN',
    isArabicTarget: false,
    words: {
      ezzayak: { targetWord: 'ني هاو ما؟ (你好吗)', targetPronunciation: 'ني هاو ما', targetExample: 'ني هاو! أخبارك إيه؟' },
      mashy: { targetWord: 'هاو دي (好的)', targetPronunciation: 'هاو دي', targetExample: 'هاو دي، ماشي تمام!' },
      khalas: { targetWord: 'وان تشينغ لا (完成了)', targetPronunciation: 'وان تشينغ لا', targetExample: 'وان تشينغ لا، خلصنا!' },
      ayez: { targetWord: 'وو شياو / ياو (我要)', targetPronunciation: 'وو ياو', targetExample: 'وو ياو شوي (عايز مية)' },
      delwaqty: { targetWord: 'شيانزاي (现在)', targetPronunciation: 'شيانزاي', targetExample: 'شيانزاي يلا نبدأ!' },
      awi: { targetWord: 'في تشانغ (非常)', targetPronunciation: 'في تشانغ', targetExample: 'في تشانغ هاو (حلو أوي)!' },
      shater: { targetWord: 'تاي بانغ لا! (太棒了)', targetPronunciation: 'تاي بانغ لا', targetExample: 'تاي بانغ لا يا بطل!' },
      'law-samaht': { targetWord: 'تشينغ وين (请问)', targetPronunciation: 'تشينغ وين', targetExample: 'تشينغ وين، ممكن مساعدة؟' },
      mayya: { targetWord: 'شوي (水)', targetPronunciation: 'شوي', targetExample: 'تشينغ غاي وو شوي (مية لو سمحت)' },
      mabsout: { targetWord: 'هين كاي شين (很开心)', targetPronunciation: 'هين كاي شين', targetExample: 'أنا هين كاي شين أوي معاكم!' },
      shanta: { targetWord: 'باو (包)', targetPronunciation: 'باو', targetExample: 'الشنطة (شوباو) جاهزة للمدرسة!' },
      'teslam-eedak': { targetWord: 'شييه شييه ني (谢谢你)', targetPronunciation: 'شييه شييه ني', targetExample: 'شييه شييه ني، تسلم إيدك!' },
      yalla: { targetWord: 'زو با! (走吧)', targetPronunciation: 'زو با', targetExample: 'زو با! يلا بينا!' },
      maalesh: { targetWord: 'مي غوان شي (没关系)', targetPronunciation: 'مي غوان شي', targetExample: 'مي غوان شي، ولا يهمك!' },
      'eh-da': { targetWord: 'تشيه شي شينما؟ (这是什么)', targetPronunciation: 'تشيه شي شينما', targetExample: 'تشيه شي شينما؟ إيه ده؟' },
      shokran: { targetWord: 'شييه شييه (谢谢)', targetPronunciation: 'شييه شييه', targetExample: 'شييه شييه أوي!' },
      aywa: { targetWord: 'شي دي (是的)', targetPronunciation: 'شي دي', targetExample: 'شي دي، أيوه!' },
      la: { targetWord: 'بو شي (不是)', targetPronunciation: 'بو شي', targetExample: 'بو شي، لأ شكراً!' },
      'sabah-elkhair': { targetWord: 'زاوشانغ هاو (早上好)', targetPronunciation: 'زاوشانغ هاو', targetExample: 'زاوشانغ هاو، صباح الخير!' },
      ahlan: { targetWord: 'هوان ينغ (欢迎)', targetPronunciation: 'هوان ينغ', targetExample: 'هوان ينغ بيكم في بيتنا!' },
    },
    situations: [
      { situation: 'التحية والشكر بالصيني', egyptian: 'إزيك وشكراً ليك', target: '你好吗？谢谢！(Ni hao ma? Xie xie)', targetPronunciation: 'ني هاو ما؟ شييه شييه' },
      { situation: 'تطمين حد', egyptian: 'معلش ولا يهمك', target: '没关系 (Mei guan xi)', targetPronunciation: 'مي غوان شي' },
    ],
  },
};

// Dynamic in-memory + localStorage cache for countries generated by /api/country-dialect-pack
const DYNAMIC_PACK_STORAGE_KEY = 'shantet_masr_dynamic_dialect_packs_v1';
const dynamicPackMemory = new Map<string, DynamicCountryDialectPack>();

export function loadDynamicCountryDialectPack(countryName: string): DynamicCountryDialectPack | null {
  const norm = normalizePlaceText(countryName);
  if (!norm) return null;
  const mem = dynamicPackMemory.get(norm);
  if (mem) return mem;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(DYNAMIC_PACK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, DynamicCountryDialectPack>;
        if (parsed[norm]) {
          dynamicPackMemory.set(norm, parsed[norm]);
          return parsed[norm];
        }
      }
    } catch {
      // Ignore storage failures
    }
  }
  return null;
}

export function saveDynamicCountryDialectPack(pack: DynamicCountryDialectPack): void {
  const norm = normalizePlaceText(pack.countryName);
  if (!norm) return;
  dynamicPackMemory.set(norm, pack);
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(DYNAMIC_PACK_STORAGE_KEY);
      const parsed: Record<string, DynamicCountryDialectPack> = raw ? JSON.parse(raw) : {};
      parsed[norm] = pack;
      window.localStorage.setItem(DYNAMIC_PACK_STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // Ignore quota failures
    }
  }
}

const EXTRA_COUNTRY_WORDS: Record<string, Record<string, LocalizedWordTranslation>> = {
  اليابان: {
    alashan: { targetWord: 'تامي ني / كارا (ために / から)', targetPronunciation: 'تامي ني', targetExample: 'بذاكر كويس تامي ني (علشان) أنجح!' },
    keda: { targetWord: 'كو يوو ني (こういう風に)', targetPronunciation: 'كو يوو ني', targetExample: 'نعملها كو يوو ني (كده) بالظبط!' },
    'yalla-bina': { targetWord: 'إيكيماتشو! (行きましょう)', targetPronunciation: 'إيكيماتشو', targetExample: 'إيكيماتشو! يلا بينا نخرج!' },
    'mesh-fahem': { targetWord: 'واكارِماسين (分かりません)', targetPronunciation: 'واكاريماسين', targetExample: 'سوميماسين، واكاريماسين ممكن تشرح تاني؟' },
    eish: { targetWord: 'بان (パン)', targetPronunciation: 'بان', targetExample: 'الـ بان (العيش) الطازة على الفطار لذيذ!' },
    fetaar: { targetWord: 'أساغوهان (朝ごはん)', targetPronunciation: 'أساغوهان', targetExample: 'جهزنا أساغوهان (الفطار) مع العيلة!' },
    bokra: { targetWord: 'أشتا (明日)', targetPronunciation: 'أشتا', targetExample: 'أشتا (بكرة) هنتقابل في المدرسة!' },
    wahashtony: { targetWord: 'أيتاكاتا ديس (会いたかったです)', targetPronunciation: 'أيتاكاتا ديس', targetExample: 'أيتاكاتا ديس يا عيلتي!' },
    'teta-w-gedo': { targetWord: 'أوباتشان و أوجيتشان (おばあちゃん・おじいちゃん)', targetPronunciation: 'أوباتشان وأوجيتشان', targetExample: 'رحنا نزور أوباتشان وأوجيتشان النهارده!' },
    'lammet-el-eila': { targetWord: 'كازوكو دانران (家族団らん)', targetPronunciation: 'كازوكو دانران', targetExample: 'أحلى وقت هو كازوكو دانران (لمة العيلة)!' },
    ota: { targetWord: 'هيا (部屋)', targetPronunciation: 'هيا', targetExample: 'رتبت الـ هيا (الأوضة) بتاعتي!' },
  },
  'كوريا الجنوبية': {
    alashan: { targetWord: 'ويهايو / تيموني (위해 / 때문에)', targetPronunciation: 'ويهايو', targetExample: 'بنتعلم كل يوم ويهايو (علشان) نتطور!' },
    keda: { targetWord: 'إيروكي (이렇게)', targetPronunciation: 'إيروكي', targetExample: 'نرسمها إيروكي (كده) خطوة بخطوة!' },
    'yalla-bina': { targetWord: 'كاجا! (가자)', targetPronunciation: 'كاجا', targetExample: 'كاجا! يلا بينا نلعب بره!' },
    'mesh-fahem': { targetWord: 'إيهيه موتهيسويو (이해 못 했어요)', targetPronunciation: 'إيهيه موتهيسويو', targetExample: 'جويسونغهاميدا، إيهيه موتهيسويو!' },
    eish: { targetWord: 'بانغ (빵)', targetPronunciation: 'بانغ', targetExample: 'الـ بانغ (العيش) سخن ولذيذ!' },
    fetaar: { targetWord: 'آتشيم باب (아침밥)', targetPronunciation: 'آتشيم باب', targetExample: 'يلا ناكل آتشيم باب (الفطار)!' },
    bokra: { targetWord: 'نايل (내일)', targetPronunciation: 'نايل', targetExample: 'أشوفكم نايل (بكرة) الصبح!' },
    wahashtony: { targetWord: 'بوغو شيبوسويو (보고 싶었어요)', targetPronunciation: 'بوغو شيبوسويو', targetExample: 'بوغو شيبوسويو جداً يا أصحابي!' },
    'teta-w-gedo': { targetWord: 'هالموني و هارابوجي (할머니·할아버지)', targetPronunciation: 'هالموني وهارابوجي', targetExample: 'هالموني وهارابوجي بيحكوا حكايات جميلة!' },
    'lammet-el-eila': { targetWord: 'كاجوك مويم (가족 모임)', targetPronunciation: 'كاجوك مويم', targetExample: 'العيد أحلى مع كاجوك مويم (لمة العيلة)!' },
    ota: { targetWord: 'بانغ (방)', targetPronunciation: 'بانغ', targetExample: 'نضفت الـ بانغ (الأوضة) بتاعتي!' },
  },
  تركيا: {
    alashan: { targetWord: 'إيتشين (İçin)', targetPronunciation: 'إيتشين', targetExample: 'بذاكر كويس إيتشين (علشان) أنجح!' },
    keda: { targetWord: 'بويله (Böyle)', targetPronunciation: 'بويله', targetExample: 'اللعبة بتتلعب بويله (كده)!' },
    'yalla-bina': { targetWord: 'هايدي غيدليم! (Hadi gidelim)', targetPronunciation: 'هايدي غيدليم', targetExample: 'هايدي غيدليم! يلا بينا!' },
    'mesh-fahem': { targetWord: 'أنلاماديم (Anlamadım)', targetPronunciation: 'أنلاماديم', targetExample: 'عفواً، أنلاماديم ممكن تعيدها؟' },
    eish: { targetWord: 'إيكميك (Ekmek)', targetPronunciation: 'إيكميك', targetExample: 'اشترينا إيكميك (عيش) طازة!' },
    fetaar: { targetWord: 'كاهفالتي (Kahvaltı)', targetPronunciation: 'كاهفالتي', targetExample: 'كاهفالتي (الفطار) جاهز على السفرة!' },
    bokra: { targetWord: 'يارِن (Yarın)', targetPronunciation: 'يارن', targetExample: 'هنتقابل يارن (بكرة) إن شاء الله!' },
    wahashtony: { targetWord: 'سيني تشوك أوزليديم (Seni çok özledim)', targetPronunciation: 'سيني تشوك أوزليديم', targetExample: 'وحشتوني — سيني تشوك أوزليديم!' },
    'teta-w-gedo': { targetWord: 'نينه و ديده (Nine ve Dede)', targetPronunciation: 'نينه وديده', targetExample: 'بنحب قعدة نينه وديده (تيتة وجدو)!' },
    'lammet-el-eila': { targetWord: 'عائله بولوشماسي (Aile buluşması)', targetPronunciation: 'عائله بولوشماسي', targetExample: 'أجمل وقت عائله بولوشماسي (لمة العيلة)!' },
    ota: { targetWord: 'أودا (Oda)', targetPronunciation: 'أودا', targetExample: 'أوضتي — أودا منورة ونضيفة!' },
  },
  فرنسا: {
    alashan: { targetWord: 'بور / بارسكو (Pour / Parce que)', targetPronunciation: 'بور', targetExample: 'بتعلم بور (علشان) أسافر وأعرف أكتر!' },
    keda: { targetWord: 'كوم سا (Comme ça)', targetPronunciation: 'كوم سا', targetExample: 'بنعملها كوم سا (كده) بالظبط!' },
    'yalla-bina': { targetWord: 'أون إي فا! (On y va)', targetPronunciation: 'أون إي فا', targetExample: 'أون إي فا! يلا بينا نتحرك!' },
    'mesh-fahem': { targetWord: 'جو نيه با كومبري (Je n’ai pas compris)', targetPronunciation: 'جو نيه با كومبري', targetExample: 'بردون، جو نيه با كومبري!' },
    eish: { targetWord: 'بان (Pain)', targetPronunciation: 'بان', targetExample: 'الـ بان (العيش) الطازة ريحته جميلة!' },
    fetaar: { targetWord: 'بوتي ديجونيه (Petit-déjeuner)', targetPronunciation: 'بوتي ديجونيه', targetExample: 'جهزنا بوتي ديجونيه (فطار) خفيف!' },
    bokra: { targetWord: 'دومان (Demain)', targetPronunciation: 'دومان', targetExample: 'أشوفك دومان (بكرة) يا بطل!' },
    wahashtony: { targetWord: 'فو مو مونكيه (Vous me manquez)', targetPronunciation: 'فو مو مونكيه', targetExample: 'وحشتوني — فو مو مونكيه أوي!' },
    'teta-w-gedo': { targetWord: 'مامي و بابي (Mamie et Papi)', targetPronunciation: 'مامي وبابي', targetExample: 'رحنا نزور مامي وبابي (تيتة وجدو)!' },
    'lammet-el-eila': { targetWord: 'ريونيون دو فامي (Réunion de famille)', targetPronunciation: 'ريونيون دو فامي', targetExample: 'لمة العيلة — ريونيون دو فامي الدافية!' },
    ota: { targetWord: 'شامبر (Chambre)', targetPronunciation: 'شامبر', targetExample: 'شامبر (الأوضة) بتاعتي مترتبة!' },
  },
  'المملكة المتحدة': {
    alashan: { targetWord: 'Because / For', targetPronunciation: 'بيكوز / فور', targetExample: 'بقرأ كتب كتير بيكوز (علشان) بحب المعرفة!' },
    keda: { targetWord: 'Like this', targetPronunciation: 'لايك ذِس', targetExample: 'ارسمها لايك ذِس (كده)!' },
    'yalla-bina': { targetWord: 'Let’s go!', targetPronunciation: 'ليتس غو', targetExample: 'ليتس غو! يلا بينا نبدأ!' },
    'mesh-fahem': { targetWord: 'I don’t understand', targetPronunciation: 'آي دونت أندرستاند', targetExample: 'إكسكيوز مي، آي دونت أندرستاند!' },
    eish: { targetWord: 'Bread', targetPronunciation: 'بريد', targetExample: 'بريد (عيش) طازة مع الفول!' },
    fetaar: { targetWord: 'Breakfast', targetPronunciation: 'بريكفاست', targetExample: 'بريكفاست (فطار) العيلة جاهز!' },
    bokra: { targetWord: 'Tomorrow', targetPronunciation: 'تومورو', targetExample: 'سي يو تومورو (أشوفك بكرة)!' },
    wahashtony: { targetWord: 'I miss you all', targetPronunciation: 'آي ميس يو أول', targetExample: 'آي ميس يو أول — وحشتوني جداً!' },
    'teta-w-gedo': { targetWord: 'Grandma & Grandpa', targetPronunciation: 'غرانما وغرانبا', targetExample: 'غرانما وغرانبا (تيتة وجدو) في القلب!' },
    'lammet-el-eila': { targetWord: 'Family gathering', targetPronunciation: 'فاميلي غاذرينغ', targetExample: 'أجمل حاجة فاميلي غاذرينغ (لمة العيلة)!' },
    ota: { targetWord: 'Room', targetPronunciation: 'روم', targetExample: 'روم (أوضة) جميلة ومرتبة!' },
  },
  'الولايات المتحدة': {
    alashan: { targetWord: 'Because / So that', targetPronunciation: 'بيكوز', targetExample: 'بلعب رياضة بيكوز (علشان) أبقى قوي!' },
    keda: { targetWord: 'Like this / This way', targetPronunciation: 'لايك ذِس', targetExample: 'جربها لايك ذِس (كده)!' },
    'yalla-bina': { targetWord: 'Let’s roll / Let’s go!', targetPronunciation: 'ليتس غو', targetExample: 'ليتس غو! يلا بينا!' },
    'mesh-fahem': { targetWord: 'I didn’t catch that', targetPronunciation: 'آي ديدنت كاتش ذات', targetExample: 'آسف، آي ديدنت كاتش ذات!' },
    eish: { targetWord: 'Bread / Pita bread', targetPronunciation: 'بريد', targetExample: 'عيش — بيتا بريد دافي!' },
    fetaar: { targetWord: 'Breakfast', targetPronunciation: 'بريكفاست', targetExample: 'بريكفاست (فطار) لذيذ الصبح!' },
    bokra: { targetWord: 'Tomorrow', targetPronunciation: 'تومورو', targetExample: 'هنتقابل تومورو (بكرة)!' },
    wahashtony: { targetWord: 'I miss you guys!', targetPronunciation: 'آي ميس يو غايز', targetExample: 'آي ميس يو غايز — وحشتوني!' },
    'teta-w-gedo': { targetWord: 'Grandma & Grandpa', targetPronunciation: 'غرانما وغرانبا', targetExample: 'غرانما وغرانبا (تيتة وجدو) أحلى ناس!' },
    'lammet-el-eila': { targetWord: 'Family get-together', targetPronunciation: 'فاميلي غيت توغيذر', targetExample: 'لمة العيلة — فاميلي غيت توغيذر!' },
    ota: { targetWord: 'Room / Bedroom', targetPronunciation: 'روم', targetExample: 'رتبت الـ روم (الأوضة)!' },
  },
  ألمانيا: {
    alashan: { targetWord: 'Weil / Damit', targetPronunciation: 'فايل / داميت', targetExample: 'بنتعلم فايل (علشان) نفهم العالم!' },
    keda: { targetWord: 'So / Auf diese Weise', targetPronunciation: 'زو', targetExample: 'بنعملها زو (كده)!' },
    'yalla-bina': { targetWord: 'Los geht’s!', targetPronunciation: 'لوس غيتس', targetExample: 'لوس غيتس! يلا بينا!' },
    'mesh-fahem': { targetWord: 'Ich verstehe nicht', targetPronunciation: 'إيش فرشتيهي نيشْت', targetExample: 'إنتشولديغونغ، إيش فرشتيهي نيشْت!' },
    eish: { targetWord: 'Brot', targetPronunciation: 'بروت', targetExample: 'بروت (عيش) طازة على الفطار!' },
    fetaar: { targetWord: 'Frühstück', targetPronunciation: 'فروشتوك', targetExample: 'فروشتوك (الفطار) جاهز!' },
    bokra: { targetWord: 'Morgen', targetPronunciation: 'مورغن', targetExample: 'بيس مورغن (أشوفك بكرة)!' },
    wahashtony: { targetWord: 'Ich habe euch vermisst', targetPronunciation: 'إيش هابه أويش فرميست', targetExample: 'إيش هابه أويش فرميست — وحشتوني!' },
    'teta-w-gedo': { targetWord: 'Oma und Opa', targetPronunciation: 'أوما وأوبا', targetExample: 'أوما وأوبا (تيتة وجدو)!' },
    'lammet-el-eila': { targetWord: 'Familientreffen', targetPronunciation: 'فاميليين تريفن', targetExample: 'أحلى وقت فاميليين تريفن (لمة العيلة)!' },
    ota: { targetWord: 'Zimmer', targetPronunciation: 'تسيمر', targetExample: 'تسيمر (الأوضة) نضيفة ومرتبة!' },
  },
  'جزر القمر': {
    alashan: { targetWord: 'ماانا / علشان (Mana)', targetPronunciation: 'ماانا، علشان', targetExample: 'بنجتهد ماانا (علشان) ننجح!' },
    keda: { targetWord: 'هاو / كده (Hao)', targetPronunciation: 'هاو، كده', targetExample: 'بنعملها هاو (كده)!' },
    'yalla-bina': { targetWord: 'نا رونديه! (Na ronde)', targetPronunciation: 'نا رونديه، يلا بينا', targetExample: 'نا رونديه! يلا بينا ننطلق!' },
    'mesh-fahem': { targetWord: 'نتسي يليوا (Ntsi elewa)', targetPronunciation: 'نتسي يليوا، مش فاهم', targetExample: 'سامحني، نتسي يليوا ممكن توضح؟' },
    eish: { targetWord: 'مكاتي (Mkate)', targetPronunciation: 'مكاتي، عيش', targetExample: 'مكاتي (عيش) دافي من الفرن!' },
    fetaar: { targetWord: 'فطار الصباح / شاي الصبح', targetPronunciation: 'فطار الصباح', targetExample: 'اجتمعنا على فطار الصباح!' },
    bokra: { targetWord: 'ميسو / بكرة (Meso)', targetPronunciation: 'ميسو، بكرة', targetExample: 'نتلاقى ميسو (بكرة) بإذن الله!' },
    wahashtony: { targetWord: 'وحشتوني / نيميمِس (Nimemis)', targetPronunciation: 'وحشتوني أوي', targetExample: 'يا أهلي وحشتوني جداً!' },
    'teta-w-gedo': { targetWord: 'كوكو و مْباوا (Koko na Mbawa)', targetPronunciation: 'الجدة والجد', targetExample: 'زيارة الجدة والجد بركة كبيرة!' },
    'lammet-el-eila': { targetWord: 'جمعة العيلة (Djamia)', targetPronunciation: 'جمعة العيلة', targetExample: 'أجمل فرحة جمعة العيلة كلها!' },
    ota: { targetWord: 'شومبا / حجرة (Chumba)', targetPronunciation: 'شومبا، أوضة', targetExample: 'رتبت شومبا (الأوضة) بتاعتي!' },
  },
  اليمن: {
    alashan: { targetWord: 'عشان / على شأن', targetPronunciation: 'عشان', targetExample: 'بنتعلم عشان نفيد أهلنا!' },
    keda: { targetWord: 'هكذا / كذي', targetPronunciation: 'كذي', targetExample: 'نرتبها كذي بتطلع مظبوطة!' },
    'yalla-bina': { targetWord: 'يلا مشينا / هيا بنا', targetPronunciation: 'يلا مشينا', targetExample: 'يلا مشينا نبدأ رحلتنا!' },
    'mesh-fahem': { targetWord: 'ما فهمت / ما افتهم لي', targetPronunciation: 'ما افتهم لي', targetExample: 'معليش ما افتهم لي، ممكن تعيد؟' },
    eish: { targetWord: 'ملوح / روتي / خبز', targetPronunciation: 'روتي وخبز ملوح', targetExample: 'خبز ملوح سخن على الصبح!' },
    fetaar: { targetWord: 'صبوح', targetPronunciation: 'صبوح', targetExample: 'الصبوح (الفطار) جاهز مع العيلة!' },
    bokra: { targetWord: 'بكرة / غدوة', targetPronunciation: 'بكرة، غدوة', targetExample: 'نتقابل غدوة (بكرة) إن شاء الله!' },
    wahashtony: { targetWord: 'اشتقت لكم قوي', targetPronunciation: 'اشتقت لكم قوي', targetExample: 'يا أهلي اشتقت لكم قوي!' },
    'teta-w-gedo': { targetWord: 'جدي وحبابة (جدتي)', targetPronunciation: 'جدي وحبابة', targetExample: 'حكايات جدي وحبابة أحلى حكايات!' },
    'lammet-el-eila': { targetWord: 'جمعة الأهل', targetPronunciation: 'جمعة الأهل', targetExample: 'فرحة العيد في جمعة الأهل!' },
    ota: { targetWord: 'حجرة / غرفة', targetPronunciation: 'حجرة', targetExample: 'رتبت الحجرة بتاعتي!' },
  },
  العراق: {
    alashan: { targetWord: 'علمود / لخاطر', targetPronunciation: 'علمود', targetExample: 'نقرا زين علمود (علشان) ننجح!' },
    keda: { targetWord: 'هيجي / هيج', targetPronunciation: 'هيجي', targetExample: 'سويها هيجي (كده) وتصير تمام!' },
    'yalla-bina': { targetWord: 'يلا خل نروح', targetPronunciation: 'يلا خل نروح', targetExample: 'يلا خل نروح للمدرسة!' },
    'mesh-fahem': { targetWord: 'ما دا أفهم', targetPronunciation: 'ما دا أفهم', targetExample: 'عفواً ما دا أفهم، تكدر تعيد؟' },
    eish: { targetWord: 'صمون / خبز تنور', targetPronunciation: 'صمون وخبز تنور', targetExample: 'صمون عراقي حار ويه الفطور!' },
    fetaar: { targetWord: 'ريوك', targetPronunciation: 'ريوك', targetExample: 'الريوك (الفطار) جاهز تعالوا!' },
    bokra: { targetWord: 'باجر', targetPronunciation: 'باجر', targetExample: 'باجر (بكرة) نشوفكم إن شاء الله!' },
    wahashtony: { targetWord: 'مشتاقلكم هواية', targetPronunciation: 'مشتاقلكم هواية', targetExample: 'مشتاقلكم هواية يا أهلي!' },
    'teta-w-gedo': { targetWord: 'بيبي وجدي', targetPronunciation: 'بيبي وجدي', targetExample: 'بيبي وجدي (تيتة وجدو) نور البيت!' },
    'lammet-el-eila': { targetWord: 'لمة الأهل', targetPronunciation: 'لمة الأهل', targetExample: 'ماكو أحلى من لمة الأهل!' },
    ota: { targetWord: 'غرفة', targetPronunciation: 'غرفة', targetExample: 'نظفت غرفتي زين!' },
  },
  سوريا: {
    alashan: { targetWord: 'مشان', targetPronunciation: 'مشان', targetExample: 'بندرس منيح مشان (علشان) ننجح!' },
    keda: { targetWord: 'هيك', targetPronunciation: 'هيك', targetExample: 'اعملها هيك (كده) بتطلع روعة!' },
    'yalla-bina': { targetWord: 'يلا بينا / يلا خلينا نمشي', targetPronunciation: 'يلا خلينا نمشي', targetExample: 'يلا خلينا نمشي سوا!' },
    'mesh-fahem': { targetWord: 'مو فهمان', targetPronunciation: 'مو فهمان', targetExample: 'معلش مو فهمان، فيك تعيد؟' },
    eish: { targetWord: 'خبز / خبز بلدي', targetPronunciation: 'خبز طازة', targetExample: 'خبز سخن وطازة عالفطور!' },
    fetaar: { targetWord: 'فطور', targetPronunciation: 'فطور', targetExample: 'الفطور الشامي والمصري جاهز!' },
    bokra: { targetWord: 'بكرا', targetPronunciation: 'بكرا', targetExample: 'بشوفك بكرا بالمدرسة!' },
    wahashtony: { targetWord: 'اشتقتلكم كتير', targetPronunciation: 'اشتقتلكم كتير', targetExample: 'اشتقتلكم كتير يا رفقاتي!' },
    'teta-w-gedo': { targetWord: 'تيتة وجدو', targetPronunciation: 'تيتة وجدو', targetExample: 'تيتة وجدو نفس الكلام في مصر وسوريا!' },
    'lammet-el-eila': { targetWord: 'لمة العيلة', targetPronunciation: 'لمة العيلة', targetExample: 'لمة العيلة بتفرح القلب!' },
    ota: { targetWord: 'أوضة / غرفة', targetPronunciation: 'أوضة', targetExample: 'رتبت أوضتي من الصبح!' },
  },
  الإمارات: {
    alashan: { targetWord: 'عشان / عسب', targetPronunciation: 'عسب، عشان', targetExample: 'نجتهد عسب (علشان) نرفع راس أهلنا!' },
    keda: { targetWord: 'جيه / كذي', targetPronunciation: 'جيه', targetExample: 'سوها جيه (كده)!' },
    'yalla-bina': { targetWord: 'يلا سرينا / يلا بينا', targetPronunciation: 'يلا سرينا', targetExample: 'يلا سرينا يا شباب!' },
    'mesh-fahem': { targetWord: 'ما فهمت عليك', targetPronunciation: 'ما فهمت عليك', targetExample: 'السموحة ما فهمت عليك!' },
    eish: { targetWord: 'خبز رقاق / خبز', targetPronunciation: 'خبز رقاق', targetExample: 'خبز رقاق دافي على الفطور!' },
    fetaar: { targetWord: 'ريوق', targetPronunciation: 'ريوق', targetExample: 'الريوق (الفطار) جاهز تفضلوا!' },
    bokra: { targetWord: 'باجر', targetPronunciation: 'باجر', targetExample: 'نتلاقى باجر (بكرة) على خير!' },
    wahashtony: { targetWord: 'تولهت عليكم وايد', targetPronunciation: 'تولهت عليكم وايد', targetExample: 'تولهت عليكم وايد (وحشتوني)!' },
    'teta-w-gedo': { targetWord: 'يدوه ويدي', targetPronunciation: 'يدوه ويدي', targetExample: 'زيارة يدوه ويدي أحلى فرحة!' },
    'lammet-el-eila': { targetWord: 'يمعة الأهل', targetPronunciation: 'يمعة الأهل', targetExample: 'يمعة الأهل يوم الجمعة بركة!' },
    ota: { targetWord: 'حجرة / غرفة', targetPronunciation: 'حجرة', targetExample: 'رتبت حجرتي اليوم!' },
  },
  المغرب: {
    alashan: { targetWord: 'باش / على ود', targetPronunciation: 'باش', targetExample: 'كنقراو مزيان باش (علشان) ننجحو!' },
    keda: { targetWord: 'هاكا / هكذا', targetPronunciation: 'هاكا', targetExample: 'ديرها هاكا (كده)!' },
    'yalla-bina': { targetWord: 'يلا نمشيو', targetPronunciation: 'يلا نمشيو', targetExample: 'يلا نمشيو مجموعين!' },
    'mesh-fahem': { targetWord: 'ما فهمتش', targetPronunciation: 'ما فهمتش', targetExample: 'سمح لي، ما فهمتش مزيان!' },
    eish: { targetWord: 'خبز الدار', targetPronunciation: 'خبز الدار', targetExample: 'خبز الدار سخون على الفطور!' },
    fetaar: { targetWord: 'فطور', targetPronunciation: 'فطور', targetExample: 'الفطور المغربي والمصري شهي!' },
    bokra: { targetWord: 'غدا', targetPronunciation: 'غدا', targetExample: 'نتلاقاو غدا (بكرة) إن شاء الله!' },
    wahashtony: { targetWord: 'توحشتكم بزاف', targetPronunciation: 'توحشتكم بزاف', targetExample: 'توحشتكم بزاف (وحشتوني)!' },
    'teta-w-gedo': { targetWord: 'جدي ومي جدة', targetPronunciation: 'جدي ومي جدة', targetExample: 'دعوات جدي ومي جدة كلها خير!' },
    'lammet-el-eila': { targetWord: 'جمعة العائلة', targetPronunciation: 'جمعة العائلة', targetExample: 'أجمل إحساس جمعة العائلة!' },
    ota: { targetWord: 'بيت / غرفة', targetPronunciation: 'بيت', targetExample: 'رتبت البيت (الأوضة) ديالي!' },
  },
  كازاخستان: {
    alashan: { targetWord: 'أوشين (Үшін)', targetPronunciation: 'أوشين', targetExample: 'بنتعلم أوشين (علشان) نبقى شطار!' },
    keda: { targetWord: 'أوسولاي (Осылай)', targetPronunciation: 'أوسولاي', targetExample: 'نعملها أوسولاي (كده)!' },
    'yalla-bina': { targetWord: 'كيتيك! (Кеттік)', targetPronunciation: 'كيتيك', targetExample: 'كيتيك! يلا بينا ننطلق!' },
    'mesh-fahem': { targetWord: 'توسينبيديم (Түсінбедім)', targetPronunciation: 'توسينبيديم', targetExample: 'عفواً، توسينبيديم (مش فاهم)!' },
    eish: { targetWord: 'نان (Нан)', targetPronunciation: 'نان', targetExample: 'الـ نان (العيش) الكازاخي والمصري لذيذ!' },
    fetaar: { targetWord: 'تانغى آس (Таңғы ас)', targetPronunciation: 'تانغى آس', targetExample: 'تانغى آس (الفطار) جاهز!' },
    bokra: { targetWord: 'إيرتينغ (Ертең)', targetPronunciation: 'إيرتينغ', targetExample: 'أشوفك إيرتينغ (بكرة)!' },
    wahashtony: { targetWord: 'ساغينديم (Сағындым)', targetPronunciation: 'ساغينديم', targetExample: 'ساغينديم جداً (وحشتوني)!' },
    'teta-w-gedo': { targetWord: 'أجه و آتا (Әже мен Ата)', targetPronunciation: 'أجه وآتا', targetExample: 'أجه وآتا (تيتة وجدو) نور البيت!' },
    'lammet-el-eila': { targetWord: 'أوتباسي جيناليسي (Отбасы жиналысы)', targetPronunciation: 'أوتباسي جيناليسي', targetExample: 'لمة العيلة أجمل وقت!' },
    ota: { targetWord: 'بولمه (Бөлме)', targetPronunciation: 'بولمه', targetExample: 'نضفت الـ بولمه (الأوضة)!' },
  },
  إيطاليا: {
    alashan: { targetWord: 'بيركيه / بير (Perché / Per)', targetPronunciation: 'بيركيه', targetExample: 'بقرأ كتير بيركيه (علشان) بحب الفهم!' },
    keda: { targetWord: 'كوزي (Così)', targetPronunciation: 'كوزي', targetExample: 'نرسمها كوزي (كده)!' },
    'yalla-bina': { targetWord: 'أنديامو! (Andiamo)', targetPronunciation: 'أنديامو', targetExample: 'أنديامو! يلا بينا نتحرك!' },
    'mesh-fahem': { targetWord: 'نون كابيسكو (Non capisco)', targetPronunciation: 'نون كابيسكو', targetExample: 'سكوزا، نون كابيسكو (مش فاهم)!' },
    eish: { targetWord: 'بانيه (Pane)', targetPronunciation: 'بانيه', targetExample: 'بانيه (عيش) طازة على الفطار!' },
    fetaar: { targetWord: 'كولاتسيونيه (Colazione)', targetPronunciation: 'كولاتسيونيه', targetExample: 'كولاتسيونيه (الفطار) جاهز!' },
    bokra: { targetWord: 'دوماني (Domani)', targetPronunciation: 'دوماني', targetExample: 'أشوفك دوماني (بكرة)!' },
    wahashtony: { targetWord: 'مي مانكاتيه (Mi mancate)', targetPronunciation: 'مي مانكاتيه', targetExample: 'مي مانكاتيه أوي (وحشتوني)!' },
    'teta-w-gedo': { targetWord: 'نونا و نونو (Nonna e Nonno)', targetPronunciation: 'نونا ونونو', targetExample: 'نونا ونونو (تيتة وجدو) أحلى حكايات!' },
    'lammet-el-eila': { targetWord: 'ريونيونيه دي فاميليا (Riunione di famiglia)', targetPronunciation: 'فاميليا', targetExample: 'لمة العيلة أجمل حاجة!' },
    ota: { targetWord: 'كاميرّا (Camera)', targetPronunciation: 'كاميرّا', targetExample: 'كاميرّا (الأوضة) بتاعتي مترتبة!' },
  },
  إسبانيا: {
    alashan: { targetWord: 'بارا / بوركيه (Para / Porque)', targetPronunciation: 'بارا', targetExample: 'بتعلم بارا (علشان) أفيد الكل!' },
    keda: { targetWord: 'آسي (Así)', targetPronunciation: 'آسي', targetExample: 'نعملها آسي (كده) بالظبط!' },
    'yalla-bina': { targetWord: 'فاموس! (Vamos)', targetPronunciation: 'فاموس', targetExample: 'فاموس! يلا بينا!' },
    'mesh-fahem': { targetWord: 'نو إينتيندو (No entiendo)', targetPronunciation: 'نو إينتيندو', targetExample: 'بيردون، نو إينتيندو!' },
    eish: { targetWord: 'بان (Pan)', targetPronunciation: 'بان', targetExample: 'بان (عيش) سخن على الفطار!' },
    fetaar: { targetWord: 'ديسايونو (Desayuno)', targetPronunciation: 'ديسايونو', targetExample: 'ديسايونو (الفطار) جاهز!' },
    bokra: { targetWord: 'مانيانا (Mañana)', targetPronunciation: 'مانيانا', targetExample: 'أشوفك مانيانا (بكرة)!' },
    wahashtony: { targetWord: 'لوس إكسترانيو (Los extraño)', targetPronunciation: 'لوس إكسترانيو', targetExample: 'لوس إكسترانيو جداً (وحشتوني)!' },
    'teta-w-gedo': { targetWord: 'أبويلا و أبويلو (Abuela y Abuelo)', targetPronunciation: 'أبويلا وأبويلو', targetExample: 'أبويلا وأبويلو (تيتة وجدو)!' },
    'lammet-el-eila': { targetWord: 'ريونيون فاميليار (Reunión familiar)', targetPronunciation: 'ريونيون فاميليار', targetExample: 'أجمل فرحة لمة العيلة!' },
    ota: { targetWord: 'كوارتو (Cuarto)', targetPronunciation: 'كوارتو', targetExample: 'كوارتو (الأوضة) بتاعتي نضيفة!' },
  },
  الصين: {
    alashan: { targetWord: 'ويليه / يين وي (为了 / 因为)', targetPronunciation: 'ويليه', targetExample: 'بنتعلم ويليه (علشان) نبني مستقبل حلو!' },
    keda: { targetWord: 'تشيه يانغ (这样)', targetPronunciation: 'تشيه يانغ', targetExample: 'نعملها تشيه يانغ (كده)!' },
    'yalla-bina': { targetWord: 'تشو با! (走吧)', targetPronunciation: 'تشو با', targetExample: 'تشو با! يلا بينا ننطلق!' },
    'mesh-fahem': { targetWord: 'تينغ بو دونغ (听不懂)', targetPronunciation: 'تينغ بو دونغ', targetExample: 'معلش، تينغ بو دونغ (مش فاهم)!' },
    eish: { targetWord: 'ميان باو (面包)', targetPronunciation: 'ميان باو', targetExample: 'ميان باو (عيش) طازة على الفطار!' },
    fetaar: { targetWord: 'تساو فان (早饭)', targetPronunciation: 'تساو فان', targetExample: 'يلا ناكل تساو فان (الفطار)!' },
    bokra: { targetWord: 'مينغ تيان (明天)', targetPronunciation: 'مينغ تيان', targetExample: 'أشوفك مينغ تيان (بكرة)!' },
    wahashtony: { targetWord: 'وو شيانغ نيمن (我想你们)', targetPronunciation: 'وو شيانغ نيمن', targetExample: 'وو شيانغ نيمن (وحشتوني)!' },
    'teta-w-gedo': { targetWord: 'نايناي و يييي (奶奶和爷爷)', targetPronunciation: 'نايناي ويييي', targetExample: 'نايناي ويييي (تيتة وجدو) نور البيت!' },
    'lammet-el-eila': { targetWord: 'جياتينغ ت وانجيو (家庭团聚)', targetPronunciation: 'جياتينغ توانجيو', targetExample: 'لمة العيلة أجمل فرحة!' },
    ota: { targetWord: 'فانغ جيان (房间)', targetPronunciation: 'فانغ جيان', targetExample: 'رتبت الـ فانغ جيان (الأوضة)!' },
  },
};

export function resolveCountryDialectPack(countryInput: string | undefined): {
  canonicalCountry: string;
  pack: Omit<CountryDialectMeta, 'bannerSubtitle'> | null;
  isSaudi: boolean;
} {
  const raw = (countryInput || 'السعودية').trim();
  const atlas = resolveCountryLocally(raw);
  const canonical = atlas?.name || raw;
  const normCanonical = normalizePlaceText(canonical);
  const isEgypt =
    normCanonical === normalizePlaceText('مصر') ||
    /^(?:egypt|égypte|egypte|埃及)$/i.test(raw);
  const isSaudi = normCanonical === normalizePlaceText('السعودية') || isEgypt;
  if (isSaudi) {
    return { canonicalCountry: 'السعودية', pack: null, isSaudi: true };
  }

  if (COUNTRY_PACKS[canonical]) {
    const basePack = COUNTRY_PACKS[canonical];
    const extras = EXTRA_COUNTRY_WORDS[canonical];
    return {
      canonicalCountry: canonical,
      pack: extras
        ? { ...basePack, words: { ...extras, ...basePack.words } }
        : basePack,
      isSaudi: false,
    };
  }

  const dyn = loadDynamicCountryDialectPack(canonical);
  if (dyn) {
    return {
      canonicalCountry: canonical,
      isSaudi: false,
      pack: {
        countryName: canonical,
        comparisonTitle: `اللهجة المصرية ولغة ${canonical}`,
        targetBadgeLabel: dyn.targetBadgeLabel || `في ${canonical}`,
        targetLanguageLabel: dyn.targetLanguageLabel || `في ${canonical}`,
        speechLang: dyn.speechLang || 'en-US',
        isArabicTarget: dyn.isArabicTarget,
        words: dyn.words,
        situations: dyn.situations,
      },
    };
  }

  return { canonicalCountry: canonical, pack: null, isSaudi: false };
}

export function hasBuiltInCountryDialect(countryInput: string | undefined): boolean {
  const res = resolveCountryDialectPack(countryInput);
  return res.isSaudi || Boolean(res.pack);
}

export function localizeDialectWordsForCountry(
  baseWords: DialectWord[],
  countryInput: string | undefined
): {
  canonicalCountry: string;
  isSaudi: boolean;
  comparisonTitle: string;
  targetBadgeLabel: string;
  targetLanguageLabel: string;
  speechLang: string;
  isArabicTarget: boolean;
  words: Array<DialectWord & { targetPronunciation?: string }>;
  situations: LocalizedSituation[] | null;
} {
  const { canonicalCountry, pack, isSaudi } = resolveCountryDialectPack(countryInput);
  if (isSaudi || !pack) {
    return {
      canonicalCountry,
      isSaudi,
      comparisonTitle: isSaudi ? 'اللهجة المصرية والسعودية' : `اللهجة المصرية و${canonicalCountry}`,
      targetBadgeLabel: isSaudi ? 'في السعودية' : `في ${canonicalCountry}`,
      targetLanguageLabel: isSaudi ? 'بالسعودي' : `في ${canonicalCountry}`,
      speechLang: isSaudi ? 'ar-SA' : 'ar-EG',
      isArabicTarget: true,
      words: baseWords,
      situations: null,
    };
  }

  const localizedWords = baseWords.map((w) => {
    const trans = pack.words[w.id];
    if (!trans) {
      return {
        ...w,
        targetPronunciation: w.saudiWord,
      };
    }
    const cleanFunTip =
      trans.funTip ??
      (w.funTip.includes('السعود')
        ? `في مصر بنقول «${w.word}»، وفي ${canonicalCountry} بيقولوا «${trans.targetPronunciation ?? trans.targetWord}».`
        : w.funTip);
    return {
      ...w,
      saudiWord: trans.targetWord,
      saudiExample: trans.targetExample,
      targetPronunciation: trans.targetPronunciation ?? trans.targetWord,
      funTip: cleanFunTip,
    };
  });

  return {
    canonicalCountry,
    isSaudi: false,
    comparisonTitle: pack.comparisonTitle,
    targetBadgeLabel: pack.targetBadgeLabel,
    targetLanguageLabel: pack.targetLanguageLabel,
    speechLang: pack.speechLang,
    isArabicTarget: pack.isArabicTarget,
    words: localizedWords,
    situations: pack.situations,
  };
}

export const ENGLISH_WORD_TRANSLATIONS: Record<
  string,
  { word: string; example: string }
> = {
  ezzayak: {
    word: 'How are you?',
    example: 'Hey friend, how are you doing today?',
  },
  mashy: {
    word: 'Okay / Sounds good',
    example: 'Sounds good, see you after afternoon!',
  },
  khalas: {
    word: 'All done / Finished',
    example: 'I am all done with my homework now.',
  },
  ayez: {
    word: 'I want / I would like',
    example: 'I would like to drink some water please.',
  },
  delwaqty: {
    word: 'Right now',
    example: 'Come join us right now!',
  },
  awi: {
    word: 'Very / So much',
    example: 'This food is so delicious!',
  },
  alashan: {
    word: 'Because / So that',
    example: 'I study hard so that I become super smart!',
  },
  keda: {
    word: 'Like this',
    example: 'Draw the Ramadan lantern just like this.',
  },
  'yalla-bina': {
    word: "Let's go!",
    example: "Let's go to the club together!",
  },
  'teslam-eedak': {
    word: 'Bless your hands / Thank you',
    example: 'Thank you so much, Mom, for the delicious Koshary!',
  },
  maalesh: {
    word: 'No worries / Cheer up',
    example: 'No worries, you will win next time!',
  },
  shater: {
    word: 'Well done / Brilliant',
    example: 'Bravo, you are such a smart and hardworking kid!',
  },
  'mesh-fahem': {
    word: "I don't understand",
    example: "Could you repeat that please? I don't understand the question.",
  },
  'law-samaht': {
    word: 'Excuse me / Please',
    example: 'Excuse me, could I have a glass of sugarcane juice please?',
  },
  mayya: {
    word: 'Water',
    example: 'Bring a bottle of cold water please.',
  },
  eish: {
    word: 'Fresh pita bread',
    example: 'Warm Egyptian bread with foul tastes amazing!',
  },
  fetaar: {
    word: 'Breakfast',
    example: "Let's prepare Friday breakfast together!",
  },
  mabsout: {
    word: 'So happy',
    example: 'I am so happy because we are visiting Egypt!',
  },
  bokra: {
    word: 'Tomorrow',
    example: 'Tomorrow we have a wonderful family trip!',
  },
  wahashtony: {
    word: 'I miss you all',
    example: 'I miss you so much, Grandma and Grandpa!',
  },
  'teta-w-gedo': {
    word: 'Grandma and Grandpa',
    example: 'We will travel to visit Grandma and Grandpa during the break.',
  },
  'lammet-el-eila': {
    word: 'Family gathering',
    example: 'The best thing about Ramadan is the warm family gathering.',
  },
  ota: {
    word: 'Room',
    example: 'I cleaned and tidied my room before playing.',
  },
  shanta: {
    word: 'Suitcase / Travel bag',
    example: 'We packed our travel bag and are heading to the airport!',
  },
};

export function getEnglishForDialectWord(
  wordId: string,
  fallbackMeaning?: string
): { word: string; example: string } {
  return (
    ENGLISH_WORD_TRANSLATIONS[wordId] ?? {
      word: fallbackMeaning || 'Egyptian phrase',
      example: fallbackMeaning || 'Let us practice this phrase in English.',
    }
  );
}
