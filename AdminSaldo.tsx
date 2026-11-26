import { useEffect, useState } from 'react';
import { fetchAllOrders, type AdminOrder } from '../../lib/adminOrders';
import { formatDate, formatRupiah } from '../../lib/format';

function SaldoTable({ rows, emptyText }: { rows: AdminOrder[]; emptyText: string }) {
  return (
    <div className="overflow-x-auto border border-surfaceline">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3">Pembeli</th>
            <th className="px-4 py-3">Nominal</th>
            <th className="px-4 py-3">Tanggal</th>
            <th className="px-4 py-3">Nomor Pesanan</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((order) => (
            <tr key={order.id} className="border-t border-surfaceline">
              <td className="px-4 py-3">{order.buyer_name}</td>
              <td className="px-4 py-3">{formatRupiah(order.total_price)}</td>
              <td className="px-4 py-3 text-xs text-muted">{formatDate(order.created_at)}</td>
              <td className="px-4 py-3 text-paper">{order.order_number}</td>
              <td className="px-4 py-3 text-xs">{order.status}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-muted">
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminSaldo() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllOrders()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-muted">Memuat data saldo...</p>;

  const confirmed = orders.filter((o) => o.status !== 'MENUNGGU_PEMBAYARAN' && o.status !== 'MENUNGGU_VERIFIKASI');
  const pending = orders.filter((o) => o.status === 'MENUNGGU_VERIFIKASI');

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-paper">Manajemen Saldo Masuk</h1>

      <div className="mt-6">
        <h2 className="font-display text-sm font-semibold text-blue-glow">Sudah Dikonfirmasi</h2>
        <div className="mt-3">
          <SaldoTable rows={confirmed} emptyText="Belum ada pembayaran terkonfirmasi." />
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-display text-sm font-semibold text-muted">Menunggu Verifikasi</h2>
        <div className="mt-3">
          <SaldoTable rows={pending} emptyText="Tidak ada pembayaran yang menunggu verifikasi." />
        </div>
      </div>
    </div>
  );
}
