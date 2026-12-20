import test from 'node:test';
import assert from 'node:assert/strict';
import { splitTextForSpeech, extractNativeScriptPhrase } from './speechPlayer';
import {
  formatRecordingTime,
  getVoiceMicLabels,
  normalizeRecordedMimeType,
} from './voiceLabels';

test('voiceLabels provides localized labels, timer formatting, and safe MIME normalization', () => {
  assert.equal(getVoiceMicLabels('eg').startLabel, 'اتكلم بالمايك');
  assert.equal(getVoiceMicLabels('sa').startLabel, 'تكلم بالمايك');
  assert.equal(getVoiceMicLabels('en').startLabel, 'Speak with mic');
  assert.equal(getVoiceMicLabels('fr').startLabel, 'Parler au micro');
  assert.equal(getVoiceMicLabels('zh').startLabel, '语音输入');
  assert.equal(formatRecordingTime(0), '0:00');
  assert.equal(formatRecordingTime(65), '1:05');
  assert.equal(normalizeRecordedMimeType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(normalizeRecordedMimeType('audio/mp4'), 'audio/mp4');
  assert.equal(normalizeRecordedMimeType('unknown/type'), 'audio/webm');

  for (const key of ['eg', 'sa', 'en', 'fr', 'zh'] as const) {
    const labels = getVoiceMicLabels(key);
    assert.ok(labels.permissionResetTitle.trim().length > 0);
    assert.ok(labels.permissionResetNote.trim().length > 0);
    assert.equal(labels.permissionResetSteps.length, 2);
    assert.ok(labels.permissionResetSteps[0].trim().length > 0);
    assert.ok(labels.permissionResetSteps[1].trim().length > 0);
    assert.ok(labels.tryAgainLabel.trim().length > 0);
  }
});

test('splitTextForSpeech breaks long Egypt 2050 answers cleanly on sentence boundaries', () => {
  const longText =
    'محطة بنبان في أسوان هي من أكبر مشاريع الطاقة الشمسية في العالم. ' +
    'تساعد هذه المحطة العملاقة مصر في توليد كهرباء نظيفة لملايين الأسر وتقليل انبعاثات الكربون بشكل كبير. ' +
    'كما تعتمد خطة مصر 2050 على الهيدروجين الأخضر والمونوريل الكهربائي للحفاظ على سماء القاهرة والجيزة نقية. ' +
    'ومع تنظيف نهر النيل وتقليل البلاستيك ستصبح المدن المصرية نموذجاً للاستدامة الخضراء في المنطقة.';

  const chunks = splitTextForSpeech(longText, 180);
  assert.ok(chunks.length >= 2, 'Expected long text to split into multiple chunks');
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 220, `Chunk too long: ${chunk.length}`);
    assert.ok(chunk.length > 0);
  }
});

test('extractNativeScriptPhrase extracts French native phrase over Arabic transliteration', () => {
  assert.equal(
    extractNativeScriptPhrase('كومون سا فا؟ (Comment ça va ?)'),
    'Comment ça va ?'
  );
  assert.equal(
    extractNativeScriptPhrase("Je voudrais boire de l'eau"),
    "Je voudrais boire de l'eau"
  );
});
