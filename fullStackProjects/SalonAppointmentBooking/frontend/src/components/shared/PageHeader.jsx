export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-4xl font-serif font-bold tracking-tight text-charcoal">{title}</h1>
        {subtitle && (
          <p className="mt-1.5 text-base text-charcoal/60">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
