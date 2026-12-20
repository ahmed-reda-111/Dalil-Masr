import { useMemo, useState } from 'react';
import { BookOpen, Check, Music, Sparkles } from 'lucide-react';
import {
  fmt,
  getLocalizedMawlidSweets,
  getLocalizedTradition,
  useSiteLocale,
} from '../data/siteLocale';
import type { Tradition, UserProfile } from '../types/app';
import { playSuccessChime } from '../utils/soundFx';
import { IllustratedBanner } from './IllustratedBanner';
import { VideoStoryPlayer, type VideoScene } from './VideoStoryPlayer';

interface TraditionsViewProps {
  traditions: Tradition[];
  completedTraditionIds: string[];
  mawlidItems: string[];
  profile: UserProfile;
  onToggleMawlidItem: (item: string) => void;
  onCompleteTradition: (traditionId: string, points: number) => void;
}

interface TraditionRichMedia {
  heroImage: string;
  heroAlt: string;
  videoUrl: string;
  videoSubtitle: string;
  facts: Array<{ title: string; detail: string }>;
  scenes: VideoScene[];
}

const MAWLID_SWEET_PHOTOS: Record<string, { imgSrc: string; objectPos: string; legacyName: string }> = {
  simsimiyya: {
    imgSrc: '/src/assets/images/mawlid_simsimiyya_closeup_1797421707406.jpg',
    objectPos: 'object-center',
    legacyName: 'سمسمية',
  },
  hommosiyya: {
    imgSrc: '/src/assets/images/mawlid_hommosiyya_closeup_1797421707671.jpg',
    objectPos: 'object-center',
    legacyName: 'حمصية',
  },
  fouliyya: {
    imgSrc: '/src/assets/images/mawlid_fouliyya_closeup_1797421707097.jpg',
    objectPos: 'object-center',
    legacyName: 'فولية',
  },
  malban: {
    imgSrc: '/src/assets/images/mawlid_malban_walnuts_1797420363317.jpg',
    objectPos: 'object-center',
    legacyName: 'ملبن بالمكسرات',
  },
  arousa: {
    imgSrc: '/src/assets/images/mawlid_arousa_doll_1797420363375.jpg',
    objectPos: 'object-top',
    legacyName: 'عروسة المولد',
  },
  horse: {
    imgSrc: '/src/assets/images/mawlid_sugar_horse_1797420364090.jpg',
    objectPos: 'object-center',
    legacyName: 'حصان السكر',
  },
};

const TRADITION_MEDIA: Record<string, TraditionRichMedia> = {
  ramadan: {
    heroImage: '/src/assets/images/tradition_fanous_cairo_1797423254418.jpg',
    heroAlt: 'فوانيس رمضان المضيئة في شارع المعز بالقاهرة',
    videoUrl: '/videos/ramadan.mp4',
    videoSubtitle: 'فيديو بصوت الراوي المصري · ٢٥ ثانية',
    facts: [
      {
        title: 'بداية الحكاية في القاهرة',
        detail: 'ظهر الفانوس في العصر الفاطمي لإضاءة شوارع القاهرة ليلاً واستقبال شهر رمضان.',
      },
      {
        title: 'صناعة النحاس والزجاج الملون',
        detail: 'أمهر الصنايعية في السيدة زينب وشارع المعز يجمعون النحاس بالزجاج الملون يدوياً.',
      },
      {
        title: 'أشهر نداء تراثي: وحوي يا وحوي',
        detail: 'نداء رمضاني مصري أصيل يردده الأطفال وهم يحملون فوانيسهم المضيئة.',
      },
    ],
    scenes: [
      {
        id: 'fanous-1',
        imageUrl: '/src/assets/images/tradition_fanous_cairo_1797423254418.jpg',
        caption: 'شارع المعز يتزين بفوانيس النحاس المضيئة',
        narrationText:
          'مع هلال رمضان، شارع المعز في القاهرة بيتزين بفوانيس النحاس والزجاج الملون اللي بتنوّر الليل.',
      },
      {
        id: 'fanous-2',
        imageUrl: '/src/assets/images/banner_ramadan_nights_1796897475757.jpg',
        caption: 'لمة العيلة وأجواء السحور والإفطار',
        narrationText:
          'والتراث الشعبي «وحوي يا وحوي» معناه أهلاً بالهلال، وبيردده الأطفال بالفوانيس من مئات السنين.',
      },
      {
        id: 'fanous-3',
        imageUrl: '/src/assets/images/hero_masr_saudi_bridge_1796897474335.jpg',
        caption: 'فرحة رمضان تجمع بيوت مصر وكل العالم',
        narrationText:
          'وعلى سفرة الإفطار والسحور بتجتمع العيلة كلها على الفرحة والكرم ولمة الأحباب.',
      },
    ],
  },
  eid: {
    heroImage: '/src/assets/images/kahk_eid_platter_1797420361986.jpg',
    heroAlt: 'طبق كحك العيد المصري بالسكر البودرة والمنقاش',
    videoUrl: '/videos/eid.mp4',
    videoSubtitle: 'فيديو بصوت الراوي المصري · ٢٢ ثانية',
    facts: [
      {
        title: 'نقشة المنقاش التراثية',
        detail: 'الستات في مصر بينقشوا عجينة الكحك بالمنقاش بنقوش هندسية عشان يمسك فيها السكر.',
      },
      {
        title: 'أشهر الحشوات المصرية',
        detail: 'الكحك بيتحشى بالعجوة أو الملبن أو عين الجمل، أو يتقدم سادة بالسكر البودرة.',
      },
      {
        title: 'فرحة ليلة العيد',
        detail: 'البيت كله بيتجمع حوالين صواني الكحك والبسكويت والغريبة في جو عائلي دافي.',
      },
    ],
    scenes: [
      {
        id: 'kahk-1',
        imageUrl: '/src/assets/images/kahk_eid_platter_1797420361986.jpg',
        caption: 'صواني كحك العيد بالسكر البودرة الناعم',
        narrationText:
          'قبل عيد الفطر، بتتجمع العيلة عشان تنقش كحك العيد بالمنقاش ويترش عليه السكر البودرة الناعم.',
      },
      {
        id: 'kahk-2',
        imageUrl: '/src/assets/images/banner_egyptian_kitchen_1796897474967.jpg',
        caption: 'تجمع العيلة في المطبخ المصري',
        narrationText:
          'وبنحشي الكحك بالعجوة والملبن وعين الجمل، ونخبز معاه البسكويت والغريبة في جو عائلي دافي.',
      },
      {
        id: 'kahk-3',
        imageUrl: '/src/assets/images/banner_ramadan_nights_1796897475757.jpg',
        caption: 'صباح العيد والشاي باللبن والكحك',
        narrationText:
          'وفي صباح العيد بيتقدم الكحك مع الشاي باللبن لاستقبال الأهل والجيران وتوزيع العيدية.',
      },
    ],
  },
  'sham-elnessim': {
    heroImage: '/src/assets/images/tradition_sham_elnessim_1797423254682.jpg',
    heroAlt: 'عائلة مصرية تحتفل بشم النسيم في حديقة على النيل',
    videoUrl: '/videos/sham-elnessim.mp4',
    videoSubtitle: 'فيديو بصوت الراوي المصري · ٢٢ ثانية',
    facts: [
      {
        title: 'أقدم احتفال ربيعي في التاريخ',
        detail: 'يمتد لأكثر من 4500 سنة من أيام الفراعنة وكان يُعرف بعيد «شمو» أي بعث الحياة.',
      },
      {
        title: 'الخروج للجناين وضفاف النيل',
        detail: 'تخرج العائلات المصرية للحدائق العامة والمراكب في النيل للاستمتاع بزهور الربيع.',
      },
      {
        title: 'سفرة الربيع المصرية',
        detail: 'يجمع البيض المبهج والعيش البلدي والخس والبصل الأخضر في نزهة عائلية مشمسة.',
      },
    ],
    scenes: [
      {
        id: 'sham-1',
        imageUrl: '/src/assets/images/tradition_sham_elnessim_1797423254682.jpg',
        caption: 'فسحة الربيع المصرية على ضفاف النيل',
        narrationText:
          'شم النسيم هو أقدم عيد ربيعي في التاريخ، بدأ من أيام الفراعنة للاحتفال بتفتح الزهور.',
      },
      {
        id: 'sham-2',
        imageUrl: '/src/assets/images/place_mansoura_nile_1797423269247.jpg',
        caption: 'المراكب والحدائق الخضراء في الدلتا والنيل',
        narrationText:
          'من الصبح بتخرج العائلات للحدائق والمراكب في النيل للاستمتاع بنسيم الربيع والشمس الدافية.',
      },
      {
        id: 'sham-3',
        imageUrl: '/src/assets/images/banner_nile_landmarks_1796897475059.jpg',
        caption: 'احتفال يجمع الأجيال منذ آلاف السنين',
        narrationText:
          'والكل بيتجمع على سفرة بسيطة فيها العيش البلدي والخس والبصل الأخضر والبيض الملون.',
      },
    ],
  },
  mawlid: {
    heroImage: '/src/assets/images/mawlid_grand_stage_hero_1797421707321.jpg',
    heroAlt: 'شادر حلاوة المولد المزخرف في خان الخليلي',
    videoUrl: '/videos/mawlid.mp4',
    videoSubtitle: 'فيديو بصوت الراوي المصري · ٢٢ ثانية',
    facts: [
      {
        title: 'شوادر خان الخليلي المضيئة',
        detail: 'تتزين الأحياء التاريخية بأنوار الزينة وعروض عروسة وحصان السكر.',
      },
      {
        title: 'حلويات المقرمشات والعسل',
        detail: 'السمسمية والحمصية والفولية بتتحمص مع العسل عشان تطلع خفيفة ومقرمشة.',
      },
      {
        title: 'هدية المحبة بين العائلات',
        detail: 'يتبادل المصريون علبة حلاوة المولد كهدايا تبهج الكبار والأطفال.',
      },
    ],
    scenes: [
      {
        id: 'maw-1',
        imageUrl: '/src/assets/images/mawlid_grand_stage_hero_1797421707321.jpg',
        caption: 'شادر حلاوة المولد التراثي في خان الخليلي',
        narrationText:
          'شوارع القاهرة وخان الخليلي بتتزين بشوادر حلاوة المولد المضيئة وريحة السمسم وماء الورد.',
      },
      {
        id: 'maw-2',
        imageUrl: '/src/assets/images/mawlid_box_open_1797420363444.jpg',
        caption: 'علبة حلاوة المولد بالمكسرات والمقرمشات',
        narrationText:
          'علبة حلاوة المولد مليانة سمسمية وحمصية وفولية مقرمشة وملبن طري بالمكسرات.',
      },
      {
        id: 'maw-3',
        imageUrl: '/src/assets/images/mawlid_arousa_doll_1797420363375.jpg',
        caption: 'عروسة المولد وحصان السكر التراثي',
        narrationText:
          'وعروسة المولد وحصان السكر المبهج بيفضلوا أحلى هدية تفرح قلوب الأطفال والعائلات.',
      },
    ],
  },
};

export function TraditionsView({
  traditions,
  completedTraditionIds,
  mawlidItems,
  profile,
  onToggleMawlidItem,
  onCompleteTradition,
}: TraditionsViewProps) {
  const locale = useSiteLocale();
  const t = locale.ui.traditions;
  const common = locale.ui.common;

  const localizedTraditions = useMemo(
    () => traditions.map((item) => getLocalizedTradition(item, locale)),
    [traditions, locale]
  );

  const mawlidSweets = useMemo(() => getLocalizedMawlidSweets(locale), [locale]);

  const [selectedId, setSelectedId] = useState<string>(traditions[0]?.id ?? 'ramadan');

  const selected =
    localizedTraditions.find((item) => item.id === selectedId) ?? localizedTraditions[0];
  const isCompleted = selected ? completedTraditionIds.includes(selected.id) : false;
  const baseMedia = (selected && TRADITION_MEDIA[selected.id]) ?? TRADITION_MEDIA.ramadan;

  const activeFacts =
    selected?.facts && selected.facts.length > 0 ? selected.facts : baseMedia.facts;

  const activeScenes: VideoScene[] = useMemo(() => {
    if (selected?.scenes && selected.scenes.length > 0) {
      return selected.scenes.map((sc, idx) => ({
        id: sc.id,
        imageUrl: baseMedia.scenes[idx]?.imageUrl ?? baseMedia.heroImage,
        caption: sc.caption,
        narrationText: sc.narrationText,
      }));
    }
    return baseMedia.scenes;
  }, [selected, baseMedia]);

  const activeVideoSubtitle = selected?.videoSubtitle || baseMedia.videoSubtitle;

  return (
    <div className="space-y-6">
      <IllustratedBanner
        src="/src/assets/images/banner_ramadan_nights_1796897475757.jpg"
        alt={t.title}
        heightClass="h-44 sm:h-52"
        eyebrow={t.eyebrow}
        title={t.title}
        subtitle={t.subtitle}
      />

      {/* Occasions Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {localizedTraditions.map((trad) => {
          const isSelected = trad.id === selected?.id;
          const done = completedTraditionIds.includes(trad.id);
          const cardMedia = TRADITION_MEDIA[trad.id];
          return (
            <button
              key={trad.id}
              type="button"
              onClick={() => setSelectedId(trad.id)}
              aria-pressed={isSelected}
              className={`group relative overflow-hidden rounded-3xl border bg-white text-start transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                isSelected
                  ? 'border-[#D19729] ring-2 ring-[#0E6870]/25 shadow-sm'
                  : 'border-[#E2E4E0] hover:border-[#0E6870]/25'
              }`}
            >
              {cardMedia && (
                <div className="relative h-28 w-full overflow-hidden bg-slate-100">
                  <img
                    src={cardMedia.heroImage}
                    alt={trad.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 start-2.5 rounded-lg bg-[#0D2B30]/75 px-2 py-0.5 text-[11px] font-bold text-amber-200 backdrop-blur-xs">
                    {trad.season}
                  </span>
                  {done && (
                    <span
                      aria-label={t.doneBtn}
                      className="absolute top-2.5 end-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              )}
              <div className="p-4">
                <h2 className="font-display text-lg font-extrabold text-[#0D2B30]">
                  {trad.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{trad.shortDesc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Tradition Showcase: <=30s Video + Localized AI Storyteller */}
      {selected && (
        <section
          aria-labelledby="tradition-activity-title"
          className="space-y-6 rounded-3xl border border-[#E2E4E0] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6E8E5] pb-5">
            <div>
              <p className="text-xs font-extrabold text-[#0E6870]">{selected.season}</p>
              <h2
                id="tradition-activity-title"
                className="mt-1 font-display text-2xl font-extrabold text-[#0D2B30]"
              >
                {selected.activityTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{selected.activityDesc}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isCompleted) playSuccessChime();
                onCompleteTradition(selected.id, selected.points);
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-colors whitespace-nowrap ${
                isCompleted
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#0E6870] text-white hover:bg-[#094F56]'
              }`}
            >
              {isCompleted && <Check className="h-4 w-4" aria-hidden="true" />}
              <span>
                {isCompleted
                  ? t.doneBtn
                  : fmt(t.recordPointsBtn, { points: selected.points })}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <VideoStoryPlayer
                key={`${selected.id}-${locale.key}`}
                title={selected.title}
                subtitle={activeVideoSubtitle}
                videoUrl={baseMedia.videoUrl}
                scenes={activeScenes}
                aiVoiceNarration={true}
                narrationDialect={locale.ttsDialect}
                narrationLang={locale.ttsLang}
              />
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#0E6870]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{t.historyLabel}</span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{selected.story}</p>
              </div>

              <div className="space-y-2.5">
                {activeFacts.map((fact) => (
                  <div
                    key={fact.title}
                    className="rounded-2xl border border-[#E2E4E0] bg-white p-3.5"
                  >
                    <h3 className="flex items-center gap-1.5 font-display text-xs font-extrabold text-[#0D2B30]">
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                      <span>{fact.title}</span>
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{fact.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {selected.id === 'ramadan' && (
            <div className="rounded-3xl border border-[#EFE2B8] bg-gradient-to-br from-[#FCF6E7] to-[#F8F1E3] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E6EFEF] text-[#0E6870]">
                  <Music className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#0D2B30]">
                    {t.whawiHeading}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-[#0E6870]">{t.whawiSub}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[#E2E4E0] bg-white p-4">
                  <h4 className="font-display text-sm font-extrabold text-emerald-800">
                    {t.whawiPart1Title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {t.whawiPart1Body}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E4E0] bg-white p-4">
                  <h4 className="font-display text-sm font-extrabold text-[#0E6870]">
                    {t.whawiPart2Title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {t.whawiPart2Body}
                  </p>
                </div>
              </div>
            </div>
          )}

          {selected.id === 'mawlid' && (
            <div className="space-y-4 border-t border-[#E6E8E5] pt-6">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#0D2B30]">
                  {t.mawlidHeading}
                </h3>
                <p className="text-xs text-slate-500">
                  {fmt(t.mawlidSubFmt, {
                    name: profile.name,
                    count: mawlidItems.length,
                    total: mawlidSweets.length,
                  })}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {mawlidSweets.map((sweet) => {
                  const photo = MAWLID_SWEET_PHOTOS[sweet.key];
                  const legacyName = photo?.legacyName ?? sweet.name;
                  const isFav =
                    mawlidItems.includes(sweet.key) ||
                    mawlidItems.includes(sweet.name) ||
                    mawlidItems.includes(legacyName);

                  return (
                    <div
                      key={sweet.key}
                      className={`overflow-hidden rounded-2xl border transition-all ${
                        isFav
                          ? 'border-[#0E6870] bg-[#FFFDF7] ring-1 ring-[#0E6870]/25'
                          : 'border-[#E2E4E0] bg-white'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F6F2]">
                        <img
                          src={photo?.imgSrc ?? baseMedia.heroImage}
                          alt={sweet.name}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover ${photo?.objectPos ?? 'object-center'}`}
                        />
                      </div>
                      <div className="space-y-2 p-4">
                        <div>
                          <h4 className="font-display text-base font-extrabold text-[#0D2B30]">
                            {sweet.name}
                          </h4>
                          <p className="text-[11px] font-bold text-[#0E6870]">{sweet.subtitle}</p>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600">{sweet.fact}</p>
                        <button
                          type="button"
                          onClick={() => {
                            if (!isFav) playSuccessChime();
                            onToggleMawlidItem(sweet.key);
                          }}
                          className={`min-h-[40px] w-full rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
                            isFav
                              ? 'bg-emerald-600 text-white'
                              : 'border border-[#E2E4E0] bg-[#F7F6F2] text-slate-700 hover:border-[#0E6870]/45'
                          }`}
                        >
                          {isFav ? t.addedFavBtn : t.addFavBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
