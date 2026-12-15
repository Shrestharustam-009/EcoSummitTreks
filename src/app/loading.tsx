export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#ECF0EB]/88 backdrop-blur-md pointer-events-none">
      <div className="glass-sunset flex flex-col items-center gap-4 rounded-2xl px-8 py-6">
        <div className="h-9 w-9 rounded-full border-2 border-[#2D634E]/20 border-t-[#2D634E] animate-spin" />
        <div className="flex items-center gap-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.10em] text-[#3A4A42]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2D634E] animate-pulse" />
          <span>Preparing your route</span>
        </div>
      </div>
    </div>
  );
}
