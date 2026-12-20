import { useSiteLocale } from '../data/siteLocale';
import type { AppTab } from '../types/app';
import { ShantetBrandMark } from './CulturalShapes';
import { ProfileAvatar } from './ProfileAvatar';

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  userName: string;
  avatarId?: string;
  avatarImage?: string;
}

const TAB_ORDER: AppTab[] = [
  'home',
  'lahga',
  'akl',
  'adat',
  'amaken',
  'egypt2050',
  'mosa3ed',
  'me',
];

export function HeaderNav({
  activeTab,
  onSelectTab,
  userName,
  avatarId,
  avatarImage,
}: HeaderNavProps) {
  const locale = useSiteLocale();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E4E0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 sm:py-3">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex shrink-0 items-center gap-2.5 rounded-xl px-1 py-0.5 text-start transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C98E24]"
        >
          <span className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center overflow-hidden rounded-xl border border-[#E6D5B4] bg-[#F8F1E3] p-1 shadow-xs">
            <ShantetBrandMark className="h-full w-full" />
          </span>
          <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#0D2B30] whitespace-nowrap">
            {locale.ui.brandName}
          </span>
        </button>

        {/* Zone 2: Primary Navigation Tabs (Desktop) */}
        <nav
          aria-label={locale.ui.brandName}
          className="no-scrollbar hidden md:flex items-center gap-1 overflow-x-auto"
        >
          {TAB_ORDER.map((tabId) => {
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => onSelectTab(tabId)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 rounded-xl px-3 lg:px-3.5 py-2 text-xs lg:text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C98E24] ${
                  isActive
                    ? 'bg-[#0E6870] text-white shadow-xs'
                    : 'text-[#28484D] hover:bg-[#F0F4F4] hover:text-[#0E6870]'
                }`}
              >
                {locale.ui.nav[tabId]}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Customizable Profile Avatar Button */}
        <button
          type="button"
          onClick={() => onSelectTab('me')}
          aria-label={`${locale.ui.nav.me} (${userName})`}
          className={`rounded-full transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C98E24] ${
            activeTab === 'me' ? 'ring-2 ring-[#C98E24] ring-offset-2' : ''
          }`}
        >
          <ProfileAvatar
            name={userName}
            avatarId={avatarId}
            avatarImage={avatarImage}
            sizeClass="h-9 w-9 sm:h-10 sm:w-10"
            iconSizeClass="h-4 w-4 sm:h-5 sm:w-5"
            textSizeClass="text-sm sm:text-base"
          />
        </button>
      </div>

      {/* Mobile Navigation Row */}
      <nav
        aria-label={locale.ui.brandName}
        className="no-scrollbar flex md:hidden items-center gap-1.5 overflow-x-auto border-t border-[#E6E8E5] px-4 py-2"
      >
        {TAB_ORDER.map((tabId) => {
          const isActive = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => onSelectTab(tabId)}
              aria-current={isActive ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                isActive
                  ? 'bg-[#0E6870] text-white'
                  : 'text-[#28484D] hover:bg-[#F0F4F4] hover:text-[#0E6870]'
              }`}
            >
              {locale.ui.nav[tabId]}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
