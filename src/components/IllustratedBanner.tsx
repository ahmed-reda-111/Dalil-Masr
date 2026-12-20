import { useState, type ReactNode } from 'react';

interface IllustratedBannerProps {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  eyebrow?: string;
  heightClass?: string;
  fallbackGradient?: string;
  action?: ReactNode;
}

export function IllustratedBanner({
  src,
  alt,
  title,
  subtitle,
  eyebrow,
  heightClass = 'h-48 sm:h-56',
  fallbackGradient = 'from-[#0E6870] via-[#27384F] to-[#8C5E12]',
  action,
}: IllustratedBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative flex flex-col justify-end overflow-hidden rounded-3xl border border-[#E2E4E0] bg-gradient-to-l ${fallbackGradient} ${heightClass.replaceAll('h-56 sm:h-64', 'min-h-[256px] sm:min-h-[256px]').replaceAll('h-48 sm:h-56', 'min-h-[210px] sm:min-h-[224px]').replaceAll('h-44 sm:h-52', 'min-h-[196px] sm:min-h-[208px]')}`}
    >
      {!imgFailed && (
        <img
          src={src}
          alt={alt}
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/65 to-slate-950/25" />
      <div className="relative z-10 p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl text-white">
            {eyebrow && (
              <p className="text-xs font-extrabold text-amber-200">{eyebrow}</p>
            )}
            <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-white text-balance sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-100/90 sm:text-sm">
              {subtitle}
            </p>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </div>
  );
}
