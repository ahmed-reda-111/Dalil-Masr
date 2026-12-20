export type SpeechDialect = 'eg' | 'sa' | 'en' | 'intl';
export type SpeechMode = 'phrase' | 'story';

export const SHARED_TTS_VOICE_NAME = 'ar-eg-tutor-5' as const;
export const ENGLISH_TTS_VOICE_NAME = 'Aoede' as const;

export interface TtsVoiceConfig {
  voiceName: typeof SHARED_TTS_VOICE_NAME | typeof ENGLISH_TTS_VOICE_NAME;
  style: string;
  liveInstruction: string;
}

export function describeLanguageCode(lang?: string): string {
  const raw = (lang || '').trim();
  const code = raw.toLowerCase();
  if (!code) return 'the phrase’s native language';
  if (code.startsWith('fr')) return 'French';
  if (code.startsWith('zh')) return 'Mandarin Chinese';
  if (code.startsWith('ja')) return 'Japanese';
  if (code.startsWith('ko')) return 'Korean';
  if (code.startsWith('es')) return 'Spanish';
  if (code.startsWith('de')) return 'German';
  if (code.startsWith('tr')) return 'Turkish';
  if (code.startsWith('it')) return 'Italian';
  if (code.startsWith('pt')) return 'Portuguese';
  if (code.startsWith('ru')) return 'Russian';
  try {
    const baseTag = raw.split('-')[0];
    if (/^[a-z]{2,3}$/i.test(baseTag)) {
      const displayNames = new Intl.DisplayNames(['en'], { type: 'language' });
      const resolved = displayNames.of(baseTag);
      if (resolved && resolved.toLowerCase() !== baseTag.toLowerCase()) {
        return resolved;
      }
    }
  } catch {
    // Fallback below if Intl.DisplayNames is unavailable for this tag
  }
  return 'the phrase’s native language';
}

export function getTtsVoiceConfig(
  dialect: SpeechDialect,
  mode: SpeechMode = 'phrase',
  targetLang?: string
): TtsVoiceConfig {
  if (dialect === 'intl') {
    const langLabel = describeLanguageCode(targetLang);
    return {
      voiceName: ENGLISH_TTS_VOICE_NAME,
      style:
        mode === 'story'
          ? `Warm, expressive native ${langLabel} storyteller with clear natural articulation.`
          : `Crisp, warm, friendly native ${langLabel} speaker with authentic pronunciation and zero extra words.`,
      liveInstruction: [
        `You are a friendly, natural native ${langLabel} voice narrator for an educational family app.`,
        `Speak ONLY the exact text provided by the user clearly, warmly, and natively in ${langLabel}—with zero intro, greeting, or translation.`,
        'Pronounce every word naturally at an easy-to-follow pace.',
      ].join('\n'),
    };
  }

  if (dialect === 'en') {
    return {
      voiceName: ENGLISH_TTS_VOICE_NAME,
      style:
        mode === 'story'
          ? 'Warm, expressive native American English storyteller with clear articulation and friendly conversational rhythm.'
          : 'Crisp, warm, friendly native American English narrator with clear pronunciation, natural intonation, and smooth pacing.',
      liveInstruction: [
        'You are a friendly, natural native American English voice narrator for an educational family app.',
        'Speak ONLY the exact English text provided by the user clearly, warmly, and naturally—with zero intro, greeting, or explanation.',
        'Pronounce every English word and consonant clearly at an easy-to-follow conversational pace.',
      ].join('\n'),
    };
  }
  if (mode === 'story') {
    return {
      voiceName: SHARED_TTS_VOICE_NAME,
      style:
        dialect === 'sa'
          ? 'Warm, expressive human Saudi Arabic storyteller with lively heartfelt emotion, gentle smiling warmth, natural breathing cadence, and zero robotic monotony.'
          : 'Warm, expressive human Egyptian Arabic storyteller with lively heartfelt emotion, gentle smiling warmth, natural breathing cadence, and zero robotic monotony.',
      liveInstruction:
        dialect === 'sa'
          ? [
              'أنت راوٍ سعودي دافئ الصوت وإنسان حقيقي تحكي حكاية جميلة لعيلة عربية بكل حب وبهجة.',
              'تحدّث بنبرة بشرية طبيعية مليئة بالحياة والمشاعر والابتسامة الدافئة، مع تنفّس مريح ووقفات لطيفة عند الفواصل وتنويع صوتي معبّر بين الجمل، بعيداً تماماً عن الإلقاء الآلي الرتيب.',
              'التزم بنص الحكاية بلهجة سعودية واضحة ومخارج حروف نقية دون زيادة كلام من خارج القصة.',
            ].join('\n')
          : [
              'أنت راوٍ مصري دافئ الصوت وإنسان حقيقي بتحكي حكاية جميلة لعيلة عربية بحب وبهجة.',
              'احكِ الكلام الجاي كإنك قاعد بتدردش مع أهلك وأصحابك في سهرة دافية: صوت بشري حي، دافئ ومعبّر، فيه مشاعر حقيقية وابتسامة لطيفة وتنفس طبيعي ووقفات خفيفة مريحة عند الفواصل — وابتعد تماماً عن القراءة الآلية أو النبرة الرتيبة.',
              'استخدم اللهجة المصرية القاهرية الطبيعية ومخارج حروف عربية سليمة وواضحة دون إضافة أي جمل من خارج الحكاية.',
            ].join('\n'),
    };
  }

  if (dialect === 'sa') {
    return {
      voiceName: SHARED_TTS_VOICE_NAME,
      style:
        'Crisp native Arabic young male voice (medium pitch, clear consonant articulation, smooth phrasing), speaking clear Saudi Arabian Najdi/Hijazi dialect.',
      liveInstruction: [
        'أنت قارئ صوتي عربي محترف، صوتك ودود وواضح ونقي بإيقاع طبيعي مريح.',
        'اقرأ النص المرسل فقط بالنص وبالتشكيل حرفاً بحرف دون أي كلمة إضافية أو ترحيب أو شرح.',
        'انطق مخارج الحروف العربية كلها بوضوح شديد ونقاء تام (خاصة القاف والعين والحاء والخاء والطاء والضاد والصاد والظاء والغين) مع وقفات طبيعية عند الفواصل والنقط.',
        'استخدم لهجة سعودية واضحة وطبيعية في النبرة والإيقاع والمدود.',
      ].join('\n'),
    };
  }
  return {
    voiceName: SHARED_TTS_VOICE_NAME,
    style:
      'Crisp native Arabic young male voice (medium pitch, clear consonant articulation, smooth phrasing), speaking clear Egyptian Cairo dialect.',
    liveInstruction: [
      'أنت قارئ صوتي عربي محترف، صوتك ودود وواضح ونقي بإيقاع طبيعي مريح.',
      'اقرأ النص المرسل فقط بالنص وبالتشكيل حرفاً بحرف دون أي كلمة إضافية أو ترحيب أو شرح.',
      'انطق مخارج الحروف العربية كلها بوضوح شديد ونقاء تام (خاصة العين والحاء والخاء والطاء والضاد والصاد والهمزة المصرية) مع وقفات طبيعية عند الفواصل والنقط.',
      'استخدم لهجة مصرية قاهرية واضحة وطبيعية في النبرة والإيقاع والجيم المصرية.',
    ].join('\n'),
  };
}

export function encodePcm24kMonoToWav(pcmChunks: Uint8Array[]): Uint8Array {
  let totalPcmBytes = 0;
  for (const chunk of pcmChunks) {
    totalPcmBytes += chunk.byteLength;
  }

  const wav = new Uint8Array(44 + totalPcmBytes);
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);

  // RIFF header
  wav.set([0x52, 0x49, 0x46, 0x46], 0); // "RIFF"
  view.setUint32(4, 36 + totalPcmBytes, true);
  wav.set([0x57, 0x41, 0x56, 0x45], 8); // "WAVE"

  // fmt chunk (PCM, 1 channel, 24000 Hz, 16-bit)
  wav.set([0x66, 0x6d, 0x74, 0x20], 12); // "fmt "
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 24000, true);
  view.setUint32(28, 48000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);

  // data chunk
  wav.set([0x64, 0x61, 0x74, 0x61], 36); // "data"
  view.setUint32(40, totalPcmBytes, true);

  let offset = 44;
  for (const chunk of pcmChunks) {
    wav.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return wav;
}

const EGYPTIAN_VOCALIZATIONS: Array<[string, string]> = [
  ['إزيكم', 'إِزَيُّكُمْ'],
  ['إزيك', 'إِزَيَّك'],
  ['عامل إيه', 'عَامِلْ إِيه'],
  ['النهارده', 'النَّهَارْدَه'],
  ['النهاردة', 'النَّهَارْدَه'],
  ['دلوقتي', 'دِلْوَقْتِي'],
  ['يلا بينا', 'يَلَّا بِينَا'],
  ['تسلم إيدك', 'تِسْلَمْ إِيدَك'],
  ['لو سمحت', 'لَوْ سَمَحْت'],
  ['مش فاهم', 'مِشْ فَاهِمْ'],
  ['عيش بلدي', 'عِيشْ بَلَدِي'],
  ['تيتة وجدو', 'تِيتَة وَجِدُّو'],
  ['لمة العيلة', 'لَمَّة الْعِيلَة'],
  ['ما تسقفش', 'مَا تِسَقَّفْش'],
  ['وحشتوني', 'وَحَشْتُونِي'],
  ['علشان', 'عَلَشَان'],
  ['عشان', 'عَشَان'],
  ['معلش', 'مَعْلِشّ'],
  ['مبسوط', 'مَبْسُوط'],
  ['عايزين', 'عَايْزِين'],
  ['عايز', 'عَايِز'],
  ['عاوز', 'عَاوِز'],
  ['تعالى', 'تَعَالَى'],
  ['ساقعة', 'سَقْعَة'],
  ['أزازة', 'إِزَازَة'],
  ['بتاعتي', 'بِتَاعْتِي'],
  ['بتاعي', 'بِتَاعِي'],
  ['ماشي', 'مَاشِي'],
  ['خلاص', 'خَلَاص'],
  ['شاطر', 'شَاطِر'],
  ['أبقى', 'أَبْقَى'],
  ['مية', 'مَيَّة'],
  ['أوي', 'أَوِي'],
  ['كده', 'كِدَه'],
  ['عيش', 'عِيشْ'],
  ['فطار', 'فِطَار'],
  ['بكرة', 'بُكْرَة'],
  ['أوضة', 'أُوضَة'],
  ['تيتة', 'تِيتَة'],
  ['جدو', 'جِدُّو'],
  ['شنطة', 'شَنْطَة'],
  ['كشري', 'كُشَرِي'],
  ['يلا', 'يَلَّا'],
  ['مش', 'مِشْ'],
  ['إيه', 'إِيه'],
  ['إيد', 'إِيد'],
  ['ده', 'دَه'],
  ['دي', 'دِي'],
];

const SAUDI_VOCALIZATIONS: Array<[string, string]> = [
  ['كيف حالك', 'كَيْفْ حَالَكْ'],
  ['وش أخبارك', 'وِشّ أَخْبَارَكْ'],
  ['يا خوي', 'يَا خُوِي'],
  ['يلا مشينا', 'يَلَّا مِشِينَا'],
  ['تسلم يدينك', 'تِسْلَمْ يِدِينَكْ'],
  ['ما عليه', 'مَا عَلِيهْ'],
  ['مو فاهم', 'مُو فَاهِمْ'],
  ['لو سمحت', 'لَوْ سَمَحْتْ'],
  ['اشتقت لكم', 'اِشْتَقْت لِكُمْ'],
  ['جدي وجدتي', 'جَدِّي وَجَدَّتِي'],
  ['جمعة الأهل', 'جَمْعَة الأَهْلْ'],
  ['يدٍ وحدة ما تصفق', 'يَدٍ وَحْدَة مَا تِصَفِّقْ'],
  ['ما فهمت', 'مَا فِهِمْت'],
  ['هالحين', 'هَالْحِينْ'],
  ['الحين', 'الْحِينْ'],
  ['مستانس', 'مِسْتَانِسْ'],
  ['هالأكل', 'هَالْأَكِلْ'],
  ['بهالطريقة', 'بْهَالطَّرِيقَة'],
  ['يا جماعة', 'يَا جَمَاعَة'],
  ['التميس', 'التَّمِيسْ'],
  ['قارورة', 'قَارُورَة'],
  ['أبغى', 'أَبْغَى'],
  ['نبغى', 'نَبْغَى'],
  ['يبغى', 'يَبْغَى'],
  ['موية', 'مُويَة'],
  ['أبشر', 'أَبْشِرْ'],
  ['قضيت', 'قَضِيتْ'],
  ['طيب', 'طَيِّبْ'],
  ['خلاص', 'خَلَاصْ'],
  ['مرّة', 'مَرَّة'],
  ['مرة', 'مَرَّة'],
  ['عشان', 'عَشَانْ'],
  ['كذا', 'كِذَا'],
  ['مشينا', 'مِشِينَا'],
  ['قدام', 'قُدَّامْ'],
  ['يدينك', 'يِدِينَكْ'],
  ['بطل', 'بَطَلْ'],
  ['كاس', 'كَاسْ'],
  ['تميس', 'تَمِيسْ'],
  ['فطور', 'فِطُورْ'],
  ['بكرة', 'بُكْرَة'],
  ['طلعة', 'طَلْعَة'],
  ['غرفة', 'غُرْفَة'],
  ['زين', 'زِينْ'],
  ['حياك', 'حَيَّاكْ'],
  ['سوا', 'سَوَا'],
  ['وش', 'وِشّ'],
  ['مو', 'مُو'],
  ['سوِّ', 'سَوِّ'],
  ['سو', 'سَوِّ'],
  ['يلا', 'يَلَّا'],
];

const TOKEN_BOUNDARY = String.raw`(?:^|[\s،,.!؟؛:"«»()])`;
const TOKEN_END = String.raw`(?=$|[\s،,.!؟؛:"«»()])`;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function vocalizeArabicForTts(
  text: string,
  dialect: SpeechDialect
): string {
  let result = text.trim();
  if (!result || dialect === 'en' || dialect === 'intl') return result;

  const dictionary =
    dialect === 'sa' ? SAUDI_VOCALIZATIONS : EGYPTIAN_VOCALIZATIONS;

  for (const [plain, vocalized] of dictionary) {
    const pattern = new RegExp(
      `(${TOKEN_BOUNDARY})${escapeRegex(plain)}${TOKEN_END}`,
      'g'
    );
    result = result.replace(pattern, `$1${vocalized}`);
  }

  return result;
}
