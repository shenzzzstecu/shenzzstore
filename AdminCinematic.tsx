import { useEffect, useState } from 'react';
import { fetchAllOrders, updateCinematicProgress, type AdminOrder } from '../../lib/adminOrders';
import { ORDER_STATUS_LABEL } from '../../lib/orderStatus';
import { Button } from '../../components/ui/Button';
import type { OrderStatus } from '../../types';

const CINEMATIC_STATUSES: OrderStatus[] = [
  'PEMBAYARAN_DIKONFIRMASI',
  'MENUNGGU_RESPON_PENJUAL',
  'PESANAN_DIPROSES',
  'PESANAN_SELESAI',
];

interface Draft {
  queue: string;
  estimate: string;
  note: string;
}

export default function AdminCinematic() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const all = await fetchAllOrders();
    const list = all
      .filter(
        (o) =>
          o.service_type === 'cinematic' && o.status !== 'MENUNGGU_PEMBAYARAN' && o.status !== 'MENUNGGU_VERIFIKASI'
      )
      .sort((a, b) => (a.cinematic_queue_position ?? 999) - (b.cinematic_queue_position ?? 999));

    setOrders(list);
    setDrafts(
      Object.fromEntries(
        list.map((o) => [
          o.id,
          {
            queue: o.cinematic_queue_position?.toString() ?? '',
            estimate: o.cinematic_estimate ?? '',
            note: o.admin_note_for_buyer ?? '',
          },
        ])
      )
    );
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleStatusChange(id: string, status: OrderStatus) {
    setBusyId(id);
    try {
      await updateCinematicProgress(id, {
        status,
        completed_at: status === 'PESANAN_SELESAI' ? new Date().toISOString() : undefined,
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveDraft(id: string) {
    const draft = drafts[id];
    if (!draft) return;
    setBusyId(id);
    try {
      await updateCinematicProgress(id, {
        cinematic_queue_position: draft.queue ? parseInt(draft.queue, 10) : null,
        cinematic_estimate: draft.estimate || null,
        admin_note_for_buyer: draft.note || null,
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="text-sm text-muted">Memuat antrean Cinematic...</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-paper">Manajemen Antrean Cinematic</h1>

      <div className="mt-6 flex flex-col gap-4">
        {orders.map((order) => {
          const draft = drafts[order.id] ?? { queue: '', estimate: '', note: '' };
          return (
            <div key={order.id} className="border border-surfaceline bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-base font-semibold text-paper">{order.roblox_username}</p>
                  <p className="text-sm text-muted">
                    {order.cinematic_packages?.name ?? 'Cinematic'} - {order.order_number}
                  </p>
                </div>
                <select
                  value={order.status}
                  disabled={busyId === order.id}
                  onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                  className="border border-surfaceline bg-black px-3 py-2 text-sm text-paper outline-none focus:border-blue-glow"
                >
                  {CINEMATIC_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {ORDER_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1 text-xs text-muted">
                  Posisi Antrean
                  <input
                    type="number"
                    value={draft.queue}
                    onChange={(e) => setDrafts((d) => ({ ...d, [order.id]: { ...draft, queue: e.target.value } }))}
                    className="border border-surfaceline bg-black px-2 py-1.5 text-sm text-paper outline-none focus:border-blue-glow"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted">
                  Estimasi Pengerjaan
                  <input
                    value={draft.estimate}
                    onChange={(e) => setDrafts((d) => ({ ...d, [order.id]: { ...draft, estimate: e.target.value } }))}
                    placeholder="Contoh: 3-5 hari"
                    className="border border-surfaceline bg-black px-2 py-1.5 text-sm text-paper outline-none focus:border-blue-glow"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted">
                  Catatan untuk Pembeli
                  <input
                    value={draft.note}
                    onChange={(e) => setDrafts((d) => ({ ...d, [order.id]: { ...draft, note: e.target.value } }))}
                    className="border border-surfaceline bg-black px-2 py-1.5 text-sm text-paper outline-none focus:border-blue-glow"
                  />
                </label>
              </div>

              <Button
                variant="outline"
                className="mt-4 px-3 py-1.5 text-xs"
                disabled={busyId === order.id}
                onClick={() => handleSaveDraft(order.id)}
              >
                Simpan
              </Button>
            </div>
          );
        })}
        {orders.length === 0 && <p className="text-sm text-muted">Belum ada pesanan Cinematic yang perlu diproses.</p>}
      </div>
    </div>
  );
}
