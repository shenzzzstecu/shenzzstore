import { useEffect, useMemo, useState } from 'react';
import { fetchAllOrders, type AdminOrder } from '../../lib/adminOrders';
import { formatRupiah } from '../../lib/format';

export default function AdminOverview() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAllOrders()
      .then(setOrders)
      .catch(() => setError('Gagal memuat data. Coba muat ulang halaman.'))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== 'MENUNGGU_PEMBAYARAN' && o.status !== 'MENUNGGU_VERIFIKASI' && o.total_price)
      .reduce((sum, o) => sum + (o.total_price ?? 0), 0);

    const uniqueBuyers = new Set(orders.map((o) => o.roblox_username)).size;
    const count = (status: AdminOrder['status']) => orders.filter((o) => o.status === status).length;

    return {
      totalTransaksi: orders.length,
      totalPendapatan: totalRevenue,
      totalPembeli: uniqueBuyers,
      menungguPembayaran: count('MENUNGGU_PEMBAYARAN'),
      menungguVerifikasi: count('MENUNGGU_VERIFIKASI'),
      diproses: orders.filter((o) =>
        ['PEMBAYARAN_DIKONFIRMASI', 'MENUNGGU_RESPON_PENJUAL', 'PESANAN_DIPROSES'].includes(o.status)
      ).length,
      selesai: count('PESANAN_SELESAI'),
    };
  }, [orders]);

  const cards = [
    { label: 'Total Transaksi', value: stats.totalTransaksi },
    { label: 'Total Pendapatan', value: formatRupiah(stats.totalPendapatan) },
    { label: 'Total Pembeli', value: stats.totalPembeli },
    { label: 'Menunggu Pembayaran', value: stats.menungguPembayaran },
    { label: 'Menunggu Verifikasi', value: stats.menungguVerifikasi },
    { label: 'Sedang Diproses', value: stats.diproses },
    { label: 'Pesanan Selesai', value: stats.selesai },
  ];

  if (loading) return <p className="text-sm text-muted">Memuat ringkasan...</p>;
  if (error) return <p className="text-sm text-red-400">{error}</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-paper">Ringkasan</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="border border-surfaceline bg-surface p-5">
            <p className="text-xs text-muted">{card.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-paper">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
