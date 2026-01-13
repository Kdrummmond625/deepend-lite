export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 left-0 right-0 -mx-4 mt-6 border-t border-black/10 bg-white/90 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        {children}
      </div>
    </div>
  );
}
