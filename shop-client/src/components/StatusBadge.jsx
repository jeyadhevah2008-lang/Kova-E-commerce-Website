const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  Shipped: 'bg-sky-50 text-sky-800 ring-sky-200',
  Delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 ring-rose-200',
};

const DOT_STYLES = {
  Pending: 'bg-amber-500',
  Shipped: 'bg-sky-500',
  Delivered: 'bg-emerald-500',
  Cancelled: 'bg-rose-500',
};

export default function StatusBadge({ status }) {
  const safeStatus = status || 'Pending';
  const style = STATUS_STYLES[safeStatus] || 'bg-zinc-100 text-zinc-700 ring-zinc-200';
  const dot = DOT_STYLES[safeStatus] || 'bg-zinc-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {safeStatus}
    </span>
  );
}
