import { FormEvent, useState } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { trackOrder } from '../lib/orders';
import { formatDate, formatRupiah } from '../lib/format';
import { ORDER_STATUS_LABEL, ORDER_STATUS_SEQUENCE } from '../lib/orderStatus';
import type { OrderTrackResult } from '../types';

export default function Lacak() {
  const [orderNumber, setOrderNumber] = useState('');
  const [result, setResult] = useState<OrderTrackResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = orderNumber.trim().toUpperCase();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setNotFound(false);
    setResult(null);

    try {
      const data = await trackOrder(trimmed);
      if (!data) {
        setNotFound(true);
      } else {
        setResult(data);
      }
    } catch {
      setError('Gagal mengambil data. Coba lagi sebentar lagi.');
    } finally {
      setLoading(false);
    }
  }

  const statusIndex = result ? ORDER_STATUS_SEQUENCE.indexOf(result.status) : -1;

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar />
      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-14">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Lacak Pesanan</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-paper">Cek Status Pesananmu</h1>
        <p className="mt-2 text-sm text-muted">Masukkan nomor pesanan yang kamu terima setelah checkout.</p>

        <form onSubmit={handleSubmit} className="mt-6 flex gap-3">
          <input
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="SHZ-XXXXXXXX"
            className="flex-1 border border-surfaceline bg-black px-3 py-2.5 text-sm uppercase text-paper outline-none focus:border-blue-glow"
          />
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Mencari...' : 'LACAK'}
          </Button>
        </form>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
        {notFound && (
          <p className="mt-4 text-sm text-muted">
            Nomor pesanan tidak ditemukan. Periksa kembali atau hubungi penjual lewat WhatsApp.
          </p>
        )}

        {result && (
          <div className="mt-6 border border-surfaceline bg-surface p-6">
            <p className="text-xs text-muted">Nomor Pesanan</p>
            <p className="font-display text-lg font-semibold text-paper">{result.order_number}</p>

            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted">Username Roblox</p>
                <p className="text-paper">{result.roblox_username}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Layanan</p>
                <p className="text-paper">
                  {result.service_type === 'robux'
                    ? `${result.robux_amount?.toLocaleString('id-ID')} Robux`
                    : result.cinematic_package_name ?? 'Cinematic'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Total</p>
                <p className="text-paper">
                  {result.price_confirmed ? formatRupiah(result.total_price) : 'Menunggu konfirmasi'}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Dibuat</p>
                <p className="text-paper">{formatDate(result.created_at)}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs text-muted">Status</p>
              <p className="mt-1 font-display text-base font-semibold text-blue-glow">
                {ORDER_STATUS_LABEL[result.status]}
              </p>
              <div className="mt-3 flex gap-1">
                {ORDER_STATUS_SEQUENCE.map((s, i) => (
                  <div key={s} className={`h-1 flex-1 ${i <= statusIndex ? 'bg-blue-glow' : 'bg-surfaceline'}`} />
                ))}
              </div>
            </div>

            {result.service_type === 'cinematic' && (result.cinematic_queue_position || result.cinematic_estimate) && (
              <div className="mt-5 border-t border-surfaceline pt-4 text-sm">
                {result.cinematic_queue_position && (
                  <p className="text-muted">
                    Posisi antrean: <span className="text-paper">#{result.cinematic_queue_position}</span>
                  </p>
                )}
                {result.cinematic_estimate && (
                  <p className="mt-1 text-muted">
                    Estimasi: <span className="text-paper">{result.cinematic_estimate}</span>
                  </p>
                )}
              </div>
            )}

            {result.admin_note_for_buyer && (
              <div className="mt-5 border-t border-surfaceline pt-4 text-sm">
                <p className="text-xs text-muted">Catatan dari Penjual</p>
                <p className="mt-1 text-paper">{result.admin_note_for_buyer}</p>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
