import type { SiteLocaleKey } from '../data/siteLocaleTypes';

export interface VoiceMicLabels {
  startLabel: string;
  stopLabel: string;
  listeningLabel: string;
  transcribingLabel: string;
  permissionDenied: string;
  permissionResetTitle: string;
  permissionResetNote: string;
  permissionResetSteps: [string, string];
  tryAgainLabel: string;
  noSpeech: string;
  unsupported: string;
  failed: string;
}

export function getVoiceMicLabels(localeKey: SiteLocaleKey): VoiceMicLabels {
  if (localeKey === 'en') {
    return {
      startLabel: 'Speak with mic',
      stopLabel: 'Stop recording',
      listeningLabel: 'Listening...',
      transcribingLabel: 'Converting speech...',
      permissionDenied: 'Please allow microphone access to speak.',
      permissionResetTitle: 'Microphone is blocked by your browser',
      permissionResetNote:
        'After choosing "Block", browsers do not show the prompt again automatically.',
      permissionResetSteps: [
        'Click the lock or settings icon next to the website address bar, then change Microphone to "Allow" (or reset permissions).',
        'Refresh the page if asked, then tap "Try again" below.',
      ],
      tryAgainLabel: 'Try again',
      noSpeech: 'No clear speech heard. Try again.',
      unsupported: 'Voice input is not supported in this browser.',
      failed: 'Could not transcribe audio. Try again.',
    };
  }
  if (localeKey === 'fr') {
    return {
      startLabel: 'Parler au micro',
      stopLabel: 'Arrêter',
      listeningLabel: 'Écoute...',
      transcribingLabel: 'Transcription...',
      permissionDenied: "Autorisez l'accès au micro pour parler.",
      permissionResetTitle: 'Le micro est bloqué par le navigateur',
      permissionResetNote:
        'Après un refus, le navigateur ne réaffiche plus la demande automatiquement.',
      permissionResetSteps: [
        "Cliquez sur l'icône de cadenas ou de réglages à côté de l'adresse du site, puis passez Micro sur « Autoriser » (ou réinitialisez).",
        'Actualisez la page si nécessaire, puis appuyez sur « Réessayer ».',
      ],
      tryAgainLabel: 'Réessayer',
      noSpeech: 'Aucune voix détectée. Réessayez.',
      unsupported: "La dictée vocale n'est pas prise en charge ici.",
      failed: 'Impossible de transcrire la voix.',
    };
  }
  if (localeKey === 'zh') {
    return {
      startLabel: '语音输入',
      stopLabel: '停止录音',
      listeningLabel: '正在聆听...',
      transcribingLabel: '正在识别...',
      permissionDenied: '请允许访问麦克风后再使用语音输入。',
      permissionResetTitle: '浏览器已阻止麦克风权限',
      permissionResetNote: '点击“不允许”后，浏览器不会自动再次弹出权限提示。',
      permissionResetSteps: [
        '点击地址栏左侧的锁或设置图标，将“麦克风”改为“允许”（或重置权限）。',
        '如提示请刷新页面，然后点击下方“重试”。',
      ],
      tryAgainLabel: '重试',
      noSpeech: '未听到清晰语音，请重试。',
      unsupported: '当前浏览器不支持语音输入。',
      failed: '语音识别失败，请重试。',
    };
  }
  if (localeKey === 'sa') {
    return {
      startLabel: 'تكلم بالمايك',
      stopLabel: 'إيقاف التسجيل',
      listeningLabel: 'أسمعك...',
      transcribingLabel: 'جاري تحويل الصوت...',
      permissionDenied: 'اسمح باستخدام المايك عشان تقدر تتكلم.',
      permissionResetTitle: 'المايك محظور من المتصفح',
      permissionResetNote:
        'لأنك اخترت «لا»، المتصفح يمنع إظهار الرسالة مرة ثانية تلقائياً.',
      permissionResetSteps: [
        'اضغط على أيقونة القفل أو الإعدادات جنب رابط الموقع فوق، وغيّر «الميكروفون» إلى «سماح» (أو إعادة ضبط الأذونات).',
        'إذا طُلب منك حدّث الصفحة، وبعدها اضغط «جرّب مرة ثانية».',
      ],
      tryAgainLabel: 'جرّب مرة ثانية',
      noSpeech: 'ما سمعت كلام واضح، جرب مرة ثانية.',
      unsupported: 'المايك غير مدعوم في هذا المتصفح.',
      failed: 'تعذر تحويل الصوت لنص، جرب مرة ثانية.',
    };
  }
  return {
    startLabel: 'اتكلم بالمايك',
    stopLabel: 'إيقاف التسجيل',
    listeningLabel: 'سامعك...',
    transcribingLabel: 'بيحوّل كلامك...',
    permissionDenied: 'اسمح للموقع باستخدام المايك عشان تقدر تتكلم.',
    permissionResetTitle: 'المايك مقفول من المتصفح',
    permissionResetNote:
      'عشان دوست «لا»، المتصفح مش بيقدر يبعت الرسالة تاني لوحده لحماية خصوصيتك.',
    permissionResetSteps: [
      'اضغط على علامة القفل أو الإعدادات جنب رابط الموقع فوق، وغيّر «الميكروفون» لـ «سماح» (أو امسح الإذن).',
      'لو طلب منك اعمل تحديث للصفحة، وبعدين اضغط «جرّب تاني».',
    ],
    tryAgainLabel: 'جرّب تاني',
    noSpeech: 'مسمعتش كلام واضح، جرب تاني.',
    unsupported: 'المايك مش مدعوم في المتصفح ده.',
    failed: 'معرفناش نحوّل الصوت لنص دلوقتي، جرب تاني.',
  };
}

export function formatRecordingTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function normalizeRecordedMimeType(rawMime: string | undefined): string {
  const base = (rawMime ?? '').split(';')[0].trim().toLowerCase();
  if (
    base === 'audio/webm' ||
    base === 'audio/mp4' ||
    base === 'audio/ogg' ||
    base === 'audio/wav' ||
    base === 'audio/mp3' ||
    base === 'audio/mpeg' ||
    base === 'audio/aac'
  ) {
    return base;
  }
  return 'audio/webm';
}
