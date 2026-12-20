import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHARED_TTS_VOICE_NAME,
  encodePcm24kMonoToWav,
  getTtsVoiceConfig,
  vocalizeArabicForTts,
} from './ttsVocalizer';

test('Egyptian and Saudi dialects share the exact same native Arabic male voice', () => {
  const egConfig = getTtsVoiceConfig('eg');
  const saConfig = getTtsVoiceConfig('sa');

  assert.equal(egConfig.voiceName, 'ar-eg-tutor-5');
  assert.equal(egConfig.voiceName, SHARED_TTS_VOICE_NAME);
  assert.equal(saConfig.voiceName, SHARED_TTS_VOICE_NAME);
  assert.equal(egConfig.voiceName, saConfig.voiceName);
  assert.match(egConfig.liveInstruction, /مصرية/);
  assert.match(saConfig.liveInstruction, /سعودية/);
  assert.match(egConfig.liveInstruction, /مخارج/);
  assert.match(saConfig.liveInstruction, /مخارج/);
});

test('encodePcm24kMonoToWav builds a valid 44-byte RIFF/WAVE header around 24kHz mono PCM', () => {
  const chunkA = new Uint8Array([1, 2, 3, 4]);
  const chunkB = new Uint8Array([5, 6]);
  const wav = encodePcm24kMonoToWav([chunkA, chunkB]);

  assert.equal(wav.byteLength, 50);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
  assert.equal(String.fromCharCode(...wav.slice(36, 40)), 'data');
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  assert.equal(view.getUint32(4, true), 42);
  assert.equal(view.getUint32(24, true), 24000);
  assert.equal(view.getUint32(40, true), 6);
  assert.deepEqual(Array.from(wav.slice(44)), [1, 2, 3, 4, 5, 6]);
});

test('vocalizeArabicForTts adds accurate pronunciation diacritics for tricky Egyptian words', () => {
  assert.equal(
    vocalizeArabicForTts('عايز أشرب مية ساقعة أوي دلوقتي', 'eg'),
    'عَايِز أشرب مَيَّة سَقْعَة أَوِي دِلْوَقْتِي'
  );
  assert.equal(
    vocalizeArabicForTts('إزيك يا صاحبي؟ مش فاهم كده', 'eg'),
    'إِزَيَّك يا صاحبي؟ مِشْ فَاهِمْ كِدَه'
  );
});

test('vocalizeArabicForTts adds accurate pronunciation diacritics for tricky Saudi words', () => {
  assert.equal(
    vocalizeArabicForTts('كيف حالك يا خوي، وش أخبارك الحين؟', 'sa'),
    'كَيْفْ حَالَكْ يَا خُوِي، وِشّ أَخْبَارَكْ الْحِينْ؟'
  );
  assert.equal(
    vocalizeArabicForTts('أبغى موية باردة، هذا الأكل مرة زين', 'sa'),
    'أَبْغَى مُويَة باردة، هذا الأكل مَرَّة زِينْ'
  );
});

test('English TTS config uses dedicated English voice and leaves English phrases untouched', () => {
  const enConfig = getTtsVoiceConfig('en');
  assert.equal(enConfig.voiceName, 'Aoede');
  assert.match(enConfig.liveInstruction, /English/);
  assert.equal(
    vocalizeArabicForTts('How are you doing today?', 'en'),
    'How are you doing today?'
  );
});

test('International TTS config adapts cleanly to French and Mandarin Chinese phrases', () => {
  const frConfig = getTtsVoiceConfig('intl', 'phrase', 'fr-FR');
  assert.equal(frConfig.voiceName, 'Aoede');
  assert.match(frConfig.liveInstruction, /French/);
  assert.equal(
    vocalizeArabicForTts('Bonjour, je veux boire du thé à la menthe.', 'intl'),
    'Bonjour, je veux boire du thé à la menthe.'
  );

  const zhConfig = getTtsVoiceConfig('intl', 'story', 'zh-CN');
  assert.equal(zhConfig.voiceName, 'Aoede');
  assert.match(zhConfig.liveInstruction, /Mandarin Chinese/);
  assert.equal(
    vocalizeArabicForTts('我想喝一杯薄荷茶。', 'intl'),
    '我想喝一杯薄荷茶。'
  );

  const kzConfig = getTtsVoiceConfig('intl', 'phrase', 'kk-KZ');
  assert.match(kzConfig.liveInstruction, /Kazakh/);

  const jaConfig = getTtsVoiceConfig('intl', 'phrase', 'ja-JP');
  assert.match(jaConfig.liveInstruction, /Japanese/);

  const hiConfig = getTtsVoiceConfig('intl', 'phrase', 'hi-IN');
  assert.match(hiConfig.liveInstruction, /Hindi/);

  const idConfig = getTtsVoiceConfig('intl', 'phrase', 'id-ID');
  assert.match(idConfig.liveInstruction, /Indonesian/);
});

