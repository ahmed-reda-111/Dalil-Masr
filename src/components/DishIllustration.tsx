import { useState } from 'react';
import type { DishVisualKey } from '../types/app';

interface DishIllustrationProps {
  visualKey: DishVisualKey;
  sizeClass?: string;
  alt?: string;
}

const DISH_PHOTOS: Partial<Record<DishVisualKey, { src: string; alt: string }>> = {
  koshary: {
    src: '/src/assets/images/dish_koshary_bowl_1797590992048.jpg',
    alt: 'طبق كشري مصري',
  },
  molokhia: {
    src: '/src/assets/images/dish_molokhia_pot_1797590992583.jpg',
    alt: 'طاجن ملوخية مصرية',
  },
  feteer: {
    src: '/src/assets/images/dish_feteer_honey_1797590993144.jpg',
    alt: 'فطير مشلتت بالعسل الأبيض',
  },
  omali: {
    src: '/src/assets/images/dish_omali_dessert_1797590992058.jpg',
    alt: 'طاجن أم علي بالمكسرات',
  },
  hamam: {
    src: '/src/assets/images/dish_hamam_mahshi_1797671359122.jpg',
    alt: 'حمام محشي مصري بالفريك',
  },
  mahshi: {
    src: '/src/assets/images/dish_egyptian_mahshi_1797671358735.jpg',
    alt: 'طبق محشي مصري مشكل',
  },
  tarb: {
    src: '/src/assets/images/dish_egyptian_tarb_1797671359731.jpg',
    alt: 'طرب مشوي مصري على الفحم',
  },
};

function DishFallbackSvg({ visualKey }: { visualKey: DishVisualKey }) {
  switch (visualKey) {
    case 'koshary':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="96" fill="#FAF6EE" />
          <circle cx="48" cy="48" r="36" fill="#E9DEC9" />
          <circle cx="48" cy="48" r="31" fill="#FBF8F1" stroke="#D5C7AC" strokeWidth="2" />
          <circle cx="48" cy="48" r="24" fill="#E8C99B" />
          <path d="M27 50 Q48 34 69 50 Q58 67 38 67 Z" fill="#C97D42" opacity="0.88" />
          <circle cx="48" cy="46" r="11" fill="#B91C1C" />
          <circle cx="41" cy="43" r="2.6" fill="#FDE68A" />
          <circle cx="54" cy="49" r="2.6" fill="#FDE68A" />
          <circle cx="49" cy="39" r="2.3" fill="#78350F" />
          <circle cx="38" cy="54" r="2.3" fill="#78350F" />
        </svg>
      );
    case 'molokhia':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="96" fill="#F5F8F2" />
          <circle cx="48" cy="48" r="35" fill="#C87E45" />
          <circle cx="48" cy="48" r="30" fill="#14532D" />
          <circle cx="48" cy="48" r="25" fill="#15803D" />
          <circle cx="48" cy="48" r="18" fill="#16A34A" />
          <circle cx="42" cy="42" r="3.5" fill="#FEF08A" opacity="0.92" />
          <circle cx="55" cy="49" r="3" fill="#FEF08A" opacity="0.9" />
          <circle cx="47" cy="56" r="2.6" fill="#D97706" />
        </svg>
      );
    case 'foul':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="foulBowl" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#9A532C" />
              <stop offset="65%" stopColor="#6E351B" />
              <stop offset="100%" stopColor="#4A2010" />
            </radialGradient>
            <radialGradient id="foulRim" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#EFE6D5" />
              <stop offset="100%" stopColor="#D3C4A8" />
            </radialGradient>
          </defs>
          <rect width="96" height="96" fill="#FAF6EC" />
          {/* Wooden coaster shadow */}
          <circle cx="48" cy="50" r="38" fill="#D6C6A8" opacity="0.45" />
          {/* Ceramic bowl */}
          <circle cx="48" cy="48" r="35" fill="url(#foulRim)" stroke="#BFA982" strokeWidth="1.5" />
          <circle cx="48" cy="48" r="28" fill="url(#foulBowl)" />
          {/* Golden olive oil & cumin sheen */}
          <ellipse cx="47" cy="47" rx="22" ry="19" fill="#C98A2B" opacity="0.22" />
          {/* Tahini swirl */}
          <path
            d="M36 44 C41 37, 55 38, 56 46 C57 54, 42 56, 40 49 C38 45, 45 42, 49 46"
            fill="none"
            stroke="#F8EDD6"
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.92"
          />
          {/* Rich fava beans */}
          <ellipse cx="35" cy="54" rx="4.6" ry="3.1" transform="rotate(-18 35 54)" fill="#522613" />
          <ellipse cx="59" cy="41" rx="4.4" ry="3" transform="rotate(24 59 41)" fill="#4D210F" />
          <ellipse cx="55" cy="58" rx="4.6" ry="3.1" transform="rotate(-12 55 58)" fill="#5B2B17" />
          <ellipse cx="41" cy="36" rx="4" ry="2.7" transform="rotate(14 41 36)" fill="#5A2A15" />
          {/* Dice tomatoes & fresh parsley flecks */}
          <rect x="44" y="54" width="4" height="4" rx="1" fill="#DC2626" opacity="0.9" />
          <rect x="33" y="42" width="3.5" height="3.5" rx="1" fill="#DC2626" opacity="0.85" />
          <circle cx="51" cy="39" r="2.2" fill="#22C55E" />
          <circle cx="39" cy="59" r="2.1" fill="#16A34A" />
          <circle cx="60" cy="51" r="2" fill="#22C55E" />
          {/* Fresh lemon wedge on side */}
          <path d="M62 60 A10 10 0 0 0 74 48 Z" fill="#E3B448" stroke="#FEF9C3" strokeWidth="1.5" />
          <path d="M64 58 A7.5 7.5 0 0 0 72 50 Z" fill="#FEF08A" />
        </svg>
      );
    case 'feteer':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="96" fill="#FAF6EC" />
          <circle cx="48" cy="48" r="35" fill="#EDE4D2" stroke="#D5C5A6" strokeWidth="1.5" />
          <circle cx="48" cy="48" r="28" fill="#F6D58E" />
          <path d="M48 22 L48 74 M22 48 L74 48 M30 30 L66 66 M66 30 L30 66" stroke="#C88A2E" strokeWidth="2" opacity="0.7" />
          <circle cx="48" cy="48" r="8" fill="#F59E0B" opacity="0.4" />
        </svg>
      );
    case 'taameya':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="taameyaPatty" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#B86B21" />
              <stop offset="70%" stopColor="#8A4613" />
              <stop offset="100%" stopColor="#5C2A09" />
            </radialGradient>
            <radialGradient id="tahiniCup" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFFDF5" />
              <stop offset="100%" stopColor="#EDE2C5" />
            </radialGradient>
          </defs>
          <rect width="96" height="96" fill="#F7F5EE" />
          {/* Warm handmade ceramic platter */}
          <circle cx="48" cy="49" r="38" fill="#D5C8AE" opacity="0.42" />
          <circle cx="48" cy="48" r="35" fill="#F9F5EB" stroke="#CEBFA2" strokeWidth="1.8" />
          <circle cx="48" cy="48" r="30" fill="#F1EADC" />
          {/* Fresh herb bed */}
          <ellipse cx="32" cy="57" rx="11" ry="7" fill="#22C55E" opacity="0.32" />
          <ellipse cx="56" cy="36" rx="12" ry="7" fill="#16A34A" opacity="0.28" />
          {/* Small ceramic tahini bowl */}
          <circle cx="62" cy="60" r="11" fill="#D8CCB5" stroke="#B7A789" strokeWidth="1.2" />
          <circle cx="62" cy="60" r="8.5" fill="url(#tahiniCup)" />
          <circle cx="62" cy="60" r="2.2" fill="#DC2626" opacity="0.65" />
          {/* 3 Golden crispy Egyptian fava-bean taameya patties */}
          <circle cx="41" cy="34" r="12" fill="url(#taameyaPatty)" stroke="#5E2D0C" strokeWidth="1" />
          <circle cx="58" cy="42" r="11.5" fill="url(#taameyaPatty)" stroke="#5E2D0C" strokeWidth="1" />
          <circle cx="37" cy="56" r="12.5" fill="url(#taameyaPatty)" stroke="#5E2D0C" strokeWidth="1" />
          {/* Herb hints inside crispy crust + white sesame seeds */}
          <circle cx="38" cy="32" r="1.4" fill="#FEF3C7" />
          <circle cx="44" cy="35" r="1.3" fill="#FEF3C7" />
          <circle cx="40" cy="38" r="1.2" fill="#4ADE80" opacity="0.7" />
          <circle cx="56" cy="40" r="1.4" fill="#FEF3C7" />
          <circle cx="61" cy="44" r="1.3" fill="#FEF3C7" />
          <circle cx="34" cy="53" r="1.5" fill="#FEF3C7" />
          <circle cx="41" cy="56" r="1.4" fill="#FEF3C7" />
          <circle cx="36" cy="60" r="1.3" fill="#FEF3C7" />
          <circle cx="42" cy="52" r="1.3" fill="#4ADE80" opacity="0.75" />
          {/* Fresh mint leaf */}
          <ellipse cx="26" cy="40" rx="5.5" ry="3" transform="rotate(-35 26 40)" fill="#16A34A" />
        </svg>
      );
    case 'omali':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="96" fill="#FAF6EE" />
          <circle cx="48" cy="48" r="34" fill="#9A3412" />
          <circle cx="48" cy="48" r="27" fill="#FEF3C7" />
          <ellipse cx="42" cy="44" rx="5" ry="3" fill="#B45309" opacity="0.72" />
          <ellipse cx="55" cy="51" rx="5" ry="3" fill="#92400E" opacity="0.78" />
          <circle cx="50" cy="39" r="2.6" fill="#16A34A" />
          <circle cx="40" cy="54" r="2.4" fill="#78350F" />
        </svg>
      );
    case 'hamam':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="96" fill="#FAF6EE" />
          <circle cx="48" cy="48" r="35" fill="#E7D8B9" />
          <ellipse cx="48" cy="48" rx="22" ry="16" fill="#B45309" />
          <circle cx="38" cy="48" r="5" fill="#FDE68A" />
        </svg>
      );
    case 'mahshi':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="96" fill="#F6F7EE" />
          <circle cx="48" cy="48" r="35" fill="#D4C5A9" />
          <rect x="26" y="34" width="44" height="10" rx="5" fill="#3F6212" />
          <rect x="26" y="48" width="44" height="10" rx="5" fill="#65A30D" />
          <rect x="30" y="62" width="36" height="8" rx="4" fill="#DC2626" opacity="0.85" />
        </svg>
      );
    case 'tarb':
      return (
        <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden="true">
          <rect width="96" height="96" fill="#FAF6EE" />
          <circle cx="48" cy="48" r="35" fill="#DFD5C3" />
          <rect x="22" y="38" width="52" height="10" rx="5" fill="#7C2D12" />
          <rect x="24" y="52" width="48" height="10" rx="5" fill="#9A3412" />
        </svg>
      );
  }
}

export function DishIllustration({
  visualKey,
  sizeClass = 'h-16 w-16',
  alt,
}: DishIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = DISH_PHOTOS[visualKey];

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl border border-[#E6D9C2] bg-[#F8F1E3] ${sizeClass}`}
    >
      {photo && !imgFailed ? (
        <img
          src={photo.src}
          alt={alt || photo.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <DishFallbackSvg visualKey={visualKey} />
      )}
    </div>
  );
}
