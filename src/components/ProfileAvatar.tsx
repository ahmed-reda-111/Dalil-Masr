import { Compass, ChefHat, Leaf, Rocket, Sparkles, Star } from 'lucide-react';

export interface AvatarPreset {
  id: string;
  label: string;
  subtitle: string;
  bgClass: string;
  textClass: string;
  ringClass: string;
  kind: 'letter' | 'icon';
  iconName?: 'compass' | 'rocket' | 'chef' | 'leaf' | 'sparkles' | 'star';
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'pharaoh-explorer',
    label: 'مستكشف المعالم',
    subtitle: 'شارة المستكشف الذهبي',
    bgClass: 'bg-gradient-to-br from-amber-400 to-amber-600',
    textClass: 'text-[#0D2B30]',
    ringClass: 'ring-amber-300',
    kind: 'icon',
    iconName: 'compass',
  },
  {
    id: 'space-dreamer',
    label: 'رائد المستقبل',
    subtitle: 'نجم الإبداع والطموح',
    bgClass: 'bg-gradient-to-br from-sky-500 to-indigo-700',
    textClass: 'text-white',
    ringClass: 'ring-sky-300',
    kind: 'icon',
    iconName: 'rocket',
  },
  {
    id: 'little-chef',
    label: 'شيف العيلة',
    subtitle: 'بطل المطبخ المصري',
    bgClass: 'bg-gradient-to-br from-rose-500 to-orange-600',
    textClass: 'text-white',
    ringClass: 'ring-rose-300',
    kind: 'icon',
    iconName: 'chef',
  },
  {
    id: 'eco-hero',
    label: 'حارس مصر 2050',
    subtitle: 'صديق النيل والبيئة',
    bgClass: 'bg-gradient-to-br from-emerald-500 to-teal-700',
    textClass: 'text-white',
    ringClass: 'ring-emerald-300',
    kind: 'icon',
    iconName: 'leaf',
  },
  {
    id: 'star-scholar',
    label: 'نجم التراث',
    subtitle: 'خبير اللهجة والعادات',
    bgClass: 'bg-gradient-to-br from-violet-500 to-purple-700',
    textClass: 'text-white',
    ringClass: 'ring-violet-300',
    kind: 'icon',
    iconName: 'sparkles',
  },
  {
    id: 'letter-navy',
    label: 'الحرف الكلاسيكي',
    subtitle: 'كحلي أنيق',
    bgClass: 'bg-[#0E6870]',
    textClass: 'text-white',
    ringClass: 'ring-slate-300',
    kind: 'letter',
  },
  {
    id: 'letter-gold',
    label: 'الشارة الذهبية',
    subtitle: 'ذهبي مشرق',
    bgClass: 'bg-[#D19729]',
    textClass: 'text-[#0D2B30]',
    ringClass: 'ring-amber-300',
    kind: 'letter',
  },
  {
    id: 'letter-emerald',
    label: 'الشارة الخضراء',
    subtitle: 'أخضر النيل',
    bgClass: 'bg-emerald-600',
    textClass: 'text-white',
    ringClass: 'ring-emerald-300',
    kind: 'letter',
  },
];

interface ProfileAvatarProps {
  name: string;
  avatarId?: string;
  avatarImage?: string;
  sizeClass?: string;
  iconSizeClass?: string;
  textSizeClass?: string;
  className?: string;
}

export function ProfileAvatar({
  name,
  avatarId,
  avatarImage,
  sizeClass = 'h-10 w-10',
  iconSizeClass = 'h-5 w-5',
  textSizeClass = 'text-base',
  className = '',
}: ProfileAvatarProps) {
  const initial = name.trim().charAt(0) || 'م';

  if (avatarId === 'custom-photo' && avatarImage) {
    return (
      <span
        className={`relative inline-flex shrink-0 overflow-hidden rounded-full border-2 border-[#D19729] bg-slate-100 shadow-xs ${sizeClass} ${className}`}
      >
        <img
          src={avatarImage}
          alt={name}
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  const preset =
    AVATAR_PRESETS.find((p) => p.id === avatarId) ?? AVATAR_PRESETS[5];

  function renderIcon() {
    switch (preset.iconName) {
      case 'compass':
        return <Compass className={iconSizeClass} aria-hidden="true" />;
      case 'rocket':
        return <Rocket className={iconSizeClass} aria-hidden="true" />;
      case 'chef':
        return <ChefHat className={iconSizeClass} aria-hidden="true" />;
      case 'leaf':
        return <Leaf className={iconSizeClass} aria-hidden="true" />;
      case 'sparkles':
        return <Sparkles className={iconSizeClass} aria-hidden="true" />;
      default:
        return <Star className={iconSizeClass} aria-hidden="true" />;
    }
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold shadow-xs ${preset.bgClass} ${preset.textClass} ${sizeClass} ${textSizeClass} ${className}`}
    >
      {preset.kind === 'icon' ? renderIcon() : initial}
    </span>
  );
}
