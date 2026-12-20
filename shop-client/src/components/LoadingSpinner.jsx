import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const wrapperClass = fullScreen
    ? 'flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4'
    : 'flex flex-col items-center justify-center gap-3 py-16 px-4';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <Loader2 className="h-7 w-7 animate-spin text-zinc-800" strokeWidth={1.75} />
      <p className="text-sm font-medium text-zinc-500">{label}</p>
    </div>
  );
}
