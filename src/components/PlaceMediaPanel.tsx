import { Camera, Compass, Info } from 'lucide-react';
import { fmt, useSiteLocale } from '../data/siteLocale';
import { VideoStoryPlayer, type VideoScene } from './VideoStoryPlayer';

export interface CustomPlaceMedia {
  title: string;
  address: string;
  editorialSummary?: string;
  photos: Array<{
    url: string;
    attribution?: string;
  }>;
}

interface PlaceMediaPanelProps {
  placeId: string;
  placeName: string;
  region: string;
  description: string;
  funFact: string;
  whyVisit: string;
  localizedScenes?: Array<{ id: string; caption: string }>;
  customPlace?: CustomPlaceMedia | null;
}

const LANDMARK_GALLERIES: Record<string, VideoScene[]> = {
  pyramids: [
    {
      id: 'pyr-1',
      imageUrl: '/src/assets/images/place_pyramids_giza_1797423254156.jpg',
      caption: 'أهرامات الجيزة وأبو الهول عند الغروب',
      narrationText: '',
    },
    {
      id: 'pyr-2',
      imageUrl: '/src/assets/images/banner_nile_landmarks_1796897475059.jpg',
      caption: 'نهر النيل وحضارة مصر القديمة',
      narrationText: '',
    },
    {
      id: 'pyr-3',
      imageUrl: '/src/assets/images/hero_masr_saudi_bridge_1796897474335.jpg',
      caption: 'المتحف المصري الكبير واستقبال الزوار',
      narrationText: '',
    },
  ],
  alexandria: [
    {
      id: 'alex-1',
      imageUrl: '/src/assets/images/place_alexandria_qaitbay_1797423254731.jpg',
      caption: 'قلعة قايتباي على البحر المتوسط',
      narrationText: '',
    },
    {
      id: 'alex-2',
      imageUrl: '/src/assets/images/banner_egypt_2050_eco_1796938984785.jpg',
      caption: 'مكتبة الإسكندرية والكورنيش الحديث',
      narrationText: '',
    },
    {
      id: 'alex-3',
      imageUrl: '/src/assets/images/place_mansoura_nile_1797423269247.jpg',
      caption: 'فسحة الكورنيش والهوا البحري الجميل',
      narrationText: '',
    },
  ],
  mansoura: [
    {
      id: 'mans-1',
      imageUrl: '/src/assets/images/place_mansoura_nile_1797423269247.jpg',
      caption: 'كورنيش النيل وجزيرة الورد بالمنصورة',
      narrationText: '',
    },
    {
      id: 'mans-2',
      imageUrl: '/src/assets/images/banner_nile_landmarks_1796897475059.jpg',
      caption: 'جمال الدلتا والطبيعة الخضراء',
      narrationText: '',
    },
    {
      id: 'mans-3',
      imageUrl: '/src/assets/images/tradition_sham_elnessim_1797423254682.jpg',
      caption: 'الجناين والحدائق على ضفاف النيل',
      narrationText: '',
    },
  ],
  sinai: [
    {
      id: 'sinai-1',
      imageUrl: '/src/assets/images/place_sinai_catherine_1797423267408.jpg',
      caption: 'جبال سانت كاترين والبحر الأحمر في سيناء',
      narrationText: '',
    },
    {
      id: 'sinai-2',
      imageUrl: '/src/assets/images/egypt_2050_vision_1796939647691.jpg',
      caption: 'سياحة خضراء وطاقة شمسية صديقة للبيئة',
      narrationText: '',
    },
    {
      id: 'sinai-3',
      imageUrl: '/src/assets/images/place_alexandria_qaitbay_1797423254731.jpg',
      caption: 'المياه الصافية والغوص وسط الشعاب',
      narrationText: '',
    },
  ],
  luxor: [
    {
      id: 'lux-1',
      imageUrl: '/src/assets/images/place_luxor_karnak_1797423266864.jpg',
      caption: 'أعمدة معبد الكرنك وطريق الكباش بالأقصر',
      narrationText: '',
    },
    {
      id: 'lux-2',
      imageUrl: '/src/assets/images/banner_nile_landmarks_1796897475059.jpg',
      caption: 'وادي الملوك والضفة الغربية للنيل',
      narrationText: '',
    },
    {
      id: 'lux-3',
      imageUrl: '/src/assets/images/place_aswan_nubia_1797423267635.jpg',
      caption: 'ركوب الفلوكة على النيل وقت الغروب',
      narrationText: '',
    },
  ],
  aswan: [
    {
      id: 'asw-1',
      imageUrl: '/src/assets/images/place_aswan_nubia_1797423267635.jpg',
      caption: 'القرية النوبية الملونة على ضفاف النيل',
      narrationText: '',
    },
    {
      id: 'asw-2',
      imageUrl: '/src/assets/images/banner_nile_landmarks_1796897475059.jpg',
      caption: 'معبد فيلة والسد العالي في أسوان',
      narrationText: '',
    },
    {
      id: 'asw-3',
      imageUrl: '/src/assets/images/place_luxor_karnak_1797423266864.jpg',
      caption: 'شمس الجنوب وتاريخ النوبة العريق',
      narrationText: '',
    },
  ],
};

export function PlaceMediaPanel({
  placeId,
  placeName,
  region,
  description,
  funFact,
  whyVisit,
  localizedScenes,
  customPlace,
}: PlaceMediaPanelProps) {
  const locale = useSiteLocale();
  const t = locale.ui.map;

  const playerKey = customPlace ? `custom:${customPlace.title}` : `${placeId}-${locale.key}`;
  const activeTitle = customPlace ? customPlace.title : placeName;

  let scenes: VideoScene[];

  if (customPlace && customPlace.photos.length > 0) {
    scenes = customPlace.photos.slice(0, 4).map((photo, idx) => ({
      id: `custom-${idx}`,
      imageUrl: photo.url,
      attribution: photo.attribution,
      caption: `${customPlace.title} (${idx + 1})`,
      narrationText: '',
    }));
  } else {
    const baseScenes = LANDMARK_GALLERIES[placeId] ?? LANDMARK_GALLERIES.pyramids;
    scenes = baseScenes.map((sc, idx) => ({
      ...sc,
      caption: localizedScenes?.[idx]?.caption || sc.caption,
    }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E6EFEF] text-[#0E6870]">
            <Camera className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-extrabold text-[#0E6870]">
              {customPlace ? t.customPlaceBadge : region}
            </p>
            <h3 className="font-display text-lg font-extrabold text-[#0D2B30]">
              {activeTitle}
            </h3>
          </div>
        </div>
      </div>

      {/* Silent Animated Multi-Scene Gallery */}
      <VideoStoryPlayer
        key={playerKey}
        title={activeTitle}
        subtitle={t.gallerySubtitle}
        scenes={scenes}
        silentMode={true}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#0D2B30]">
            <Info className="h-3.5 w-3.5 text-[#0E6870]" aria-hidden="true" />
            <span>{customPlace ? t.searchDescHeading : t.aboutPlaceHeading}</span>
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            {customPlace
              ? customPlace.editorialSummary || customPlace.address
              : description}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E4E0] bg-[#F7F6F2] p-4">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#0D2B30]">
            <Compass className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>{customPlace ? t.readyHeading : t.whyVisitHeading}</span>
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            {customPlace ? fmt(t.readyNote, { name: activeTitle }) : `${funFact} ${whyVisit}`}
          </p>
        </div>
      </div>
    </div>
  );
}
