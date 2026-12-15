export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F4E9E0]/88 backdrop-blur-md pointer-events-none">
      <div className="glass-sunset flex flex-col items-center gap-4 rounded-2xl px-8 py-6">
        <div className="h-9 w-9 rounded-full border-2 border-[#A8432E]/20 border-t-[#A8432E] animate-spin" />
        <div className="flex items-center gap-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.10em] text-[#4A3C37]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A8432E] animate-pulse" />
          <span>Preparing your route</span>
        </div>
      </div>
    </div>
  );
}
