import { useEffect, useState } from 'react';
import { fetchAllOrders, markRobuxSent, type AdminOrder } from '../../lib/adminOrders';
import { Button } from '../../components/ui/Button';

export default function AdminRobux() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const all = await fetchAllOrders();
    setOrders(
      all.filter(
        (o) =>
          o.service_type === 'robux' &&
          ['PEMBAYARAN_DIKONFIRMASI', 'MENUNGGU_RESPON_PENJUAL', 'PESANAN_DIPROSES'].includes(o.status)
      )
    );
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleMarkSent(id: string) {
    setBusyId(id);
    try {
      await markRobuxSent(id);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="text-sm text-muted">Memuat daftar pengiriman...</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-paper">Manajemen Pengiriman Robux</h1>
      <p className="mt-2 text-sm text-muted">
        Pesanan yang pembayarannya sudah dikonfirmasi dan menunggu Robux dikirim.
      </p>

      <div className="mt-6 flex flex-col gap-3">
        {orders.map((order) => (
          <div
            key={order.id}
            className="flex flex-wrap items-center justify-between gap-3 border border-surfaceline bg-surface p-4"
          >
            <div>
              <p className="font-display text-base font-semibold text-paper">{order.roblox_username}</p>
              <p className="text-sm text-muted">
                {order.robux_amount?.toLocaleString('id-ID')} Robux - {order.order_number}
              </p>
            </div>
            <Button variant="outline" disabled={busyId === order.id} onClick={() => handleMarkSent(order.id)}>
              TANDAI SUDAH DIKIRIM
            </Button>
          </div>
        ))}
        {orders.length === 0 && <p className="text-sm text-muted">Tidak ada pengiriman Robux yang tertunda.</p>}
      </div>
    </div>
  );
}
