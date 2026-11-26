import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { fetchCinematicPackages } from '../lib/cinematic';
import { formatRupiah } from '../lib/format';
import { saveCheckoutDraft } from '../lib/checkoutDraft';
import type { CinematicPackage } from '../types';

export default function Cinematic() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<CinematicPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetchCinematicPackages()
      .then(setPackages)
      .catch(() => setLoadError('Gagal memuat daftar paket. Coba muat ulang halaman.'))
      .finally(() => setLoading(false));
  }, []);

  function handleOrder(pkg: CinematicPackage) {
    saveCheckoutDraft({
      service_type: 'cinematic',
      cinematic_package_id: pkg.id,
      cinematic_package_name: pkg.name,
      cinematic_price_preview: pkg.price,
    });
    navigate('/checkout');
  }

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-14">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Jasa Cinematic</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-paper">Paket Cinematic Roblox</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">Pilih paket di bawah ini, lalu lanjutkan ke formulir pemesanan.</p>

        {loading && <p className="mt-8 text-sm text-muted">Memuat paket...</p>}
        {loadError && <p className="mt-8 text-sm text-red-400">{loadError}</p>}

        {!loading && !loadError && packages.length === 0 && (
          <div className="mt-8 border border-surfaceline bg-surface p-6 text-sm text-muted">
            <p className="text-paper">Belum ada paket Cinematic yang tersedia saat ini.</p>
            <p className="mt-2">Hubungi penjual lewat WhatsApp untuk konsultasi kebutuhan Cinematic kamu.</p>
            <a
              href="https://wa.me/6289526067787?s=t"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block font-display text-sm font-semibold text-blue-glow hover:underline"
            >
              Hubungi Penjual via WhatsApp
            </a>
          </div>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="flex flex-col justify-between border border-surfaceline bg-surface p-6">
              <div>
                {pkg.image_url && (
                  <img
                    src={pkg.image_url}
                    alt={pkg.name}
                    className="mb-4 h-40 w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <h2 className="font-display text-lg font-semibold text-paper">{pkg.name}</h2>
                {pkg.description && <p className="mt-2 text-sm leading-relaxed text-muted">{pkg.description}</p>}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="font-display text-base font-bold text-blue-glow">{formatRupiah(pkg.price)}</p>
                <Button variant="outline" onClick={() => handleOrder(pkg)}>
                  PESAN SEKARANG
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
