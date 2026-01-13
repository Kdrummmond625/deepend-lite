export function CardSurface({
  title,
  subtitle,
  children,
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-black/10 bg-white/70 p-5 shadow-sm backdrop-blur">
      {title ? <h1 className="text-xl font-semibold leading-tight">{title}</h1> : null}
      {subtitle ? <p className="mt-1 text-sm text-black/60">{subtitle}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}
