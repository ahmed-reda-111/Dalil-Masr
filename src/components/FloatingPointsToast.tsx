interface FloatingPointsToastProps {
  points: number | null;
  label?: string;
}

export function FloatingPointsToast({ points, label }: FloatingPointsToastProps) {
  if (!points || points <= 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-6 z-50 pointer-events-none animate-float-points"
    >
      <div className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-white shadow-lg shadow-emerald-900/15">
        <span className="font-display text-lg font-extrabold tabular-nums" dir="ltr">
          +{points}
        </span>
        <span className="text-sm font-medium">{label ?? 'نقطة جديدة!'}</span>
      </div>
    </div>
  );
}
