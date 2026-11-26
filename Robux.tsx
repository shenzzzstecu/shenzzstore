import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { fetchRobuxPrices, groupByTier } from '../lib/robux';
import { formatRupiah } from '../lib/format';
import { saveCheckoutDraft } from '../lib/checkoutDraft';
import type { RobuxPrice } from '../types';

type Mode = 'kelipatan_50' | 'kelipatan_500' | 'custom';

export default function Robux() {
  const navigate = useNavigate();
  const [prices, setPrices] = useState<RobuxPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('kelipatan_50');
  const [selected, setSelected] = useState<RobuxPrice | null>(null);
  const [customAmount, setCustomAmount] = useState('');

  useEffect(() => {
    fetchRobuxPrices()
      .then((data) => setPrices(data))
      .catch(() => setLoadError('Gagal memuat katalog harga. Coba muat ulang halaman.'))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => groupByTier(prices), [prices]);

  function handleContinue() {
    if (mode === 'custom') {
      const amount = parseInt(customAmount, 10);
      if (!amount || amount <= 0) return;
      saveCheckoutDraft({ service_type: 'robux', robux_amount: amount, robux_price_preview: null });
      navigate('/checkout');
      return;
    }

    if (!selected) return;
    saveCheckoutDraft({ service_type: 'robux', robux_amount: selected.amount, robux_price_preview: selected.price });
    navigate('/checkout');
  }

  const canContinue = mode === 'custom' ? parseInt(customAmount, 10) > 0 : Boolean(selected);

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-14">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Pembelian Robux</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-paper">Pilih Jumlah Robux</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Harga tetap sesuai katalog, otomatis muncul begitu kamu memilih jumlah. Butuh jumlah di luar daftar? Gunakan
          Custom Order di bawah.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {(['kelipatan_50', 'kelipatan_500', 'custom'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setSelected(null);
              }}
              className={`border px-4 py-2 text-sm font-display font-medium transition-colors ${
                mode === m ? 'border-blue-glow text-blue-glow' : 'border-surfaceline text-muted hover:text-paper'
              }`}
            >
              {m === 'kelipatan_50' ? 'Kelipatan 50' : m === 'kelipatan_500' ? 'Kelipatan 500' : 'Custom Order'}
            </button>
          ))}
        </div>

        {loading && <p className="mt-8 text-sm text-muted">Memuat katalog...</p>}
        {loadError && <p className="mt-8 text-sm text-red-400">{loadError}</p>}

        {!loading && !loadError && mode !== 'custom' && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {grouped[mode].map((item) => (
              <button
                key={item.id}
                onClick={() => setSelected(item)}
                className={`border p-4 text-left transition-colors ${
                  selected?.id === item.id
                    ? 'border-blue-glow bg-blue-dim/20'
                    : 'border-surfaceline bg-surface hover:border-blue-glow/60'
                }`}
              >
                <p className="font-display text-base font-semibold text-paper">
                  {item.amount.toLocaleString('id-ID')} Robux
                </p>
                <p className="mt-1 text-sm text-blue-glow">{formatRupiah(item.price)}</p>
              </button>
            ))}
            {grouped[mode].length === 0 && (
              <p className="col-span-full text-sm text-muted">Katalog belum tersedia untuk pilihan ini.</p>
            )}
          </div>
        )}

        {mode === 'custom' && (
          <div className="mt-6 max-w-sm border border-surfaceline bg-surface p-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-muted">Jumlah Robux yang diinginkan</span>
              <input
                type="number"
                min={1}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="border border-surfaceline bg-black px-3 py-2.5 text-sm text-paper outline-none focus:border-blue-glow"
                placeholder="Contoh: 1234"
              />
            </label>
            <p className="mt-3 text-xs text-muted">
              Harga untuk jumlah custom akan dikonfirmasi penjual secara manual sebelum kamu melakukan pembayaran.
            </p>
          </div>
        )}

        {mode !== 'custom' && selected && (
          <div className="mt-8 flex items-center justify-between border border-surfaceline bg-surface p-5">
            <div>
              <p className="text-xs text-muted">Total Pembayaran</p>
              <p className="font-display text-xl font-bold text-paper">{formatRupiah(selected.price)}</p>
            </div>
            <p className="text-sm text-muted">{selected.amount.toLocaleString('id-ID')} Robux</p>
          </div>
        )}

        <div className="mt-8">
          <Button variant="primary" disabled={!canContinue} onClick={handleContinue}>
            LANJUT PEMBELIAN
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
