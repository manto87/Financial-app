export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-brand-500" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  const isKeyError = /FMP_API_KEY/i.test(message);
  return (
    <div className="card border-rose-500/30 bg-rose-500/5">
      <div className="text-sm font-semibold text-rose-300">Unable to load data</div>
      <p className="mt-1 text-sm text-slate-300">{message}</p>
      {isKeyError && (
        <p className="mt-2 text-xs text-slate-400">
          Add your key to <code className="rounded bg-black/40 px-1">backend/.env</code> as{" "}
          <code className="rounded bg-black/40 px-1">FMP_API_KEY=…</code> and restart the API server.
        </p>
      )}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <div className="card text-sm text-slate-400">{message}</div>;
}
