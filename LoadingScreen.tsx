/** Animasi loading singkat (garis pindai biru) dipakai saat transisi awal. */
export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <div className="relative h-px w-48 overflow-hidden bg-surfaceline">
        <div className="absolute inset-y-0 w-1/3 animate-scan bg-blue-glow" />
      </div>
    </div>
  );
}
