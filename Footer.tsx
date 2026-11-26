export function Footer() {
  return (
    <footer className="border-t border-surfaceline/80 bg-black">
      <div className="mx-auto max-w-6xl px-5 py-10 text-sm text-muted">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-base font-semibold text-paper">SHENZZSTORE</p>
            <p className="mt-1 max-w-xs">Digital Store untuk kebutuhan Robux dan jasa Cinematic Roblox.</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-paper/80">Owner By SHENZZSTORE</p>
            <p className="text-paper/80">Created By SHENZZSTORE</p>
            <p>Kategori: Digital Store &middot; Roblox Services &middot; Cinematic Services</p>
          </div>
        </div>
        <p className="mt-8 text-xs text-muted/70">
          Seluruh transaksi diproses melalui konfirmasi penjual secara manual. &copy; {new Date().getFullYear()} SHENZZSTORE.
        </p>
      </div>
    </footer>
  );
}
