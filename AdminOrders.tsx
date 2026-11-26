import { useEffect, useState } from 'react';
import { confirmPayment, fetchAllOrders, getSignedProofUrl, type AdminOrder } from '../../lib/adminOrders';
import { formatDate, formatRupiah } from '../../lib/format';
import { ORDER_STATUS_LABEL } from '../../lib/orderStatus';
import { Button } from '../../components/ui/Button';

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setOrders(await fetchAllOrders());
    } catch {
      setError('Gagal memuat data pesanan.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleConfirm(id: string) {
    setBusyId(id);
    try {
      await confirmPayment(id);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function handleViewProof(path: string) {
    const url = await getSignedProofUrl(path);
    if (url) window.open(url, '_blank', 'noopener');
  }

  if (loading) return <p className="text-sm text-muted">Memuat data pesanan...</p>;
  if (error) return <p className="text-sm text-red-400">{error}</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-paper">Data Pembeli</h1>
      <div className="mt-6 overflow-x-auto border border-surfaceline">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Nomor Pesanan</th>
              <th className="px-4 py-3">Pembeli</th>
              <th className="px-4 py-3">Roblox</th>
              <th className="px-4 py-3">Layanan</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Bukti</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-surfaceline">
                <td className="px-4 py-3 text-paper">{order.order_number}</td>
                <td className="px-4 py-3">{order.buyer_name}</td>
                <td className="px-4 py-3">{order.roblox_username}</td>
                <td className="px-4 py-3">
                  {order.service_type === 'robux'
                    ? `${order.robux_amount?.toLocaleString('id-ID')} Robux`
                    : order.cinematic_packages?.name ?? 'Cinematic'}
                </td>
                <td className="px-4 py-3">{order.price_confirmed ? formatRupiah(order.total_price) : 'Belum'}</td>
                <td className="px-4 py-3">
                  {order.payment_proof_url ? (
                    <button
                      onClick={() => handleViewProof(order.payment_proof_url as string)}
                      className="text-blue-glow hover:underline"
                    >
                      Lihat
                    </button>
                  ) : (
                    <span className="text-muted">-</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-muted">{formatDate(order.created_at)}</td>
                <td className="px-4 py-3 text-xs">{ORDER_STATUS_LABEL[order.status]}</td>
                <td className="px-4 py-3">
                  {order.status === 'MENUNGGU_VERIFIKASI' && (
                    <Button
                      variant="outline"
                      className="px-3 py-1.5 text-xs"
                      disabled={busyId === order.id}
                      onClick={() => handleConfirm(order.id)}
                    >
                      Konfirmasi Pembayaran
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-muted">
                  Belum ada pesanan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
