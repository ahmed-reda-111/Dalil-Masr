export const DALIL_LOGO_SRC = '/assets/aistudio/Screenshot_2026-12-20_124028_fc6aa940.png';

export function DalilBrandLogo({
  className = 'h-9 w-9',
  alt = 'دليل مصر',
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src={DALIL_LOGO_SRC}
      alt={alt}
      className={`object-contain mix-blend-multiply ${className}`}
    />
  );
}

export function ShantetBrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return <DalilBrandLogo className={className} />;
}

export function NileOrnamentDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 py-1 text-[#C98E24]/80 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-l from-[#E6D9C2] to-transparent" />
      <svg viewBox="0 0 80 18" fill="none" className="h-4 w-20 shrink-0">
        <path
          d="M4 9C10 4 16 14 22 9C28 4 34 14 40 9C46 4 52 14 58 9C64 4 70 14 76 9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <polygon points="40,2 44,9 40,16 36,9" fill="currentColor" opacity="0.85" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-r from-[#E6D9C2] to-transparent" />
    </div>
  );
}

export function SectionCornerGeometry({
  variant,
  className = '',
}: {
  variant: 'pyramids' | 'lantern' | 'dome' | 'waves' | 'sun';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {variant === 'pyramids' && (
        <>
          <circle cx="92" cy="22" r="11" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M12 72L52 18L92 72" stroke="currentColor" strokeWidth="1.8" />
          <path d="M62 72L86 38L110 72" stroke="currentColor" strokeWidth="1.5" />
        </>
      )}
      {variant === 'lantern' && (
        <>
          <path d="M75 6V16" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M58 28L75 16L92 28L87 56L75 66L63 56L58 28Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="75" cy="39" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M18 52C26 42 36 42 44 52" stroke="currentColor" strokeWidth="1.4" />
        </>
      )}
      {variant === 'dome' && (
        <>
          <path
            d="M20 70C20 42 40 24 62 24C84 24 104 42 104 70"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M34 70C34 50 47 36 62 36C77 36 90 50 90 70"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="62" cy="14" r="4" stroke="currentColor" strokeWidth="1.6" />
        </>
      )}
      {variant === 'waves' && (
        <>
          <path
            d="M10 30C22 22 34 38 46 30C58 22 70 38 82 30C94 22 106 38 116 30"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M10 48C22 40 34 56 46 48C58 40 70 56 82 48C94 40 106 56 116 48"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}
      {variant === 'sun' && (
        <>
          <circle cx="88" cy="32" r="16" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="88" cy="32" r="25" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" />
          <path d="M18 66C36 52 54 52 72 66" stroke="currentColor" strokeWidth="1.6" />
        </>
      )}
    </svg>
  );
}
