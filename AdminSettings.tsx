import { FormEvent, useEffect, useState } from 'react';
import {
  createCinematicPackage,
  deleteCinematicPackage,
  fetchAllCinematicPackages,
  fetchAllRobuxPrices,
  updateCinematicPackage,
  updateRobuxPrice,
  updateStoreSettings,
} from '../../lib/adminSettings';
import { fetchStoreSettings } from '../../lib/storeSettings';
import { formatRupiah } from '../../lib/format';
import { Button } from '../../components/ui/Button';
import type { CinematicPackage, RobuxPrice, StoreSettings } from '../../types';

export default function AdminSettings() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [settingsForm, setSettingsForm] = useState({
    dana_number: '',
    dana_account_name: '',
    store_info: '',
    whatsapp_number: '',
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const [prices, setPrices] = useState<RobuxPrice[]>([]);
  const [packages, setPackages] = useState<CinematicPackage[]>([]);
  const [newPackage, setNewPackage] = useState({ name: '', description: '', price: '', image_url: '' });
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const [s, p, c] = await Promise.all([fetchStoreSettings(), fetchAllRobuxPrices(), fetchAllCinematicPackages()]);
    if (s) {
      setSettings(s);
      setSettingsForm({
        dana_number: s.dana_number ?? '',
        dana_account_name: s.dana_account_name ?? '',
        store_info: s.store_info ?? '',
        whatsapp_number: s.whatsapp_number ?? '',
      });
    }
    setPrices(p);
    setPackages(c);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSaveSettings(event: FormEvent) {
    event.preventDefault();
    setSavingSettings(true);
    try {
      await updateStoreSettings(settingsForm);
      await loadAll();
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleTogglePrice(id: string, isActive: boolean) {
    await updateRobuxPrice(id, { is_active: !isActive });
    await loadAll();
  }

  async function handlePriceChange(id: string, price: number) {
    await updateRobuxPrice(id, { price });
    await loadAll();
  }

  async function handleCreatePackage(event: FormEvent) {
    event.preventDefault();
    if (!newPackage.name.trim()) return;
    await createCinematicPackage({
      name: newPackage.name.trim(),
      description: newPackage.description.trim() || null,
      price: newPackage.price ? parseFloat(newPackage.price) : null,
      image_url: newPackage.image_url.trim() || null,
      display_order: packages.length,
      is_active: true,
    });
    setNewPackage({ name: '', description: '', price: '', image_url: '' });
    await loadAll();
  }

  async function handleTogglePackage(pkg: CinematicPackage) {
    await updateCinematicPackage(pkg.id, { is_active: !pkg.is_active });
    await loadAll();
  }

  async function handleDeletePackage(id: string) {
    await deleteCinematicPackage(id);
    await loadAll();
  }

  if (loading) return <p className="text-sm text-muted">Memuat pengaturan...</p>;

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h1 className="font-display text-2xl font-bold text-paper">Pengaturan Toko</h1>
        <p className="mt-1 text-sm text-muted">Nama Toko: {settings?.store_name ?? 'SHENZZSTORE'}</p>

        <form onSubmit={handleSaveSettings} className="mt-5 grid gap-4 border border-surfaceline bg-surface p-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-muted">Nomor DANA</span>
            <input
              value={settingsForm.dana_number}
              onChange={(e) => setSettingsForm((f) => ({ ...f, dana_number: e.target.value }))}
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-muted">Nama Pemilik Rekening DANA</span>
            <input
              value={settingsForm.dana_account_name}
              onChange={(e) => setSettingsForm((f) => ({ ...f, dana_account_name: e.target.value }))}
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-muted">Nomor WhatsApp (format 62xxxx)</span>
            <input
              value={settingsForm.whatsapp_number}
              onChange={(e) => setSettingsForm((f) => ({ ...f, whatsapp_number: e.target.value }))}
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
            <span className="text-xs text-muted">Info Toko (opsional)</span>
            <textarea
              rows={2}
              value={settingsForm.store_info}
              onChange={(e) => setSettingsForm((f) => ({ ...f, store_info: e.target.value }))}
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" disabled={savingSettings}>
              {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </Button>
          </div>
        </form>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold text-paper">Harga Robux</h2>
        <p className="mt-1 text-sm text-muted">Nonaktifkan atau ubah harga per nominal. Perubahan langsung berlaku di Katalog.</p>
        <div className="mt-4 overflow-x-auto border border-surfaceline">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2">Tier</th>
                <th className="px-4 py-2">Jumlah</th>
                <th className="px-4 py-2">Harga</th>
                <th className="px-4 py-2">Aktif</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((price) => (
                <tr key={price.id} className="border-t border-surfaceline">
                  <td className="px-4 py-2 text-xs text-muted">{price.tier}</td>
                  <td className="px-4 py-2">{price.amount.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      defaultValue={price.price}
                      onBlur={(e) => {
                        const value = parseFloat(e.target.value);
                        if (!Number.isNaN(value) && value !== price.price) handlePriceChange(price.id, value);
                      }}
                      className="w-28 border border-surfaceline bg-black px-2 py-1 text-paper outline-none focus:border-blue-glow"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => handleTogglePrice(price.id, price.is_active)}
                      className={price.is_active ? 'text-blue-glow' : 'text-muted'}
                    >
                      {price.is_active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold text-paper">Paket Cinematic</h2>

        <div className="mt-4 flex flex-col gap-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-surfaceline bg-surface p-4"
            >
              <div>
                <p className="font-display text-sm font-semibold text-paper">{pkg.name}</p>
                <p className="text-xs text-muted">{formatRupiah(pkg.price)}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => handleTogglePackage(pkg)} className="text-xs text-blue-glow hover:underline">
                  {pkg.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
                <button onClick={() => handleDeletePackage(pkg.id)} className="text-xs text-red-400 hover:underline">
                  Hapus
                </button>
              </div>
            </div>
          ))}
          {packages.length === 0 && <p className="text-sm text-muted">Belum ada paket Cinematic.</p>}
        </div>

        <form
          onSubmit={handleCreatePackage}
          className="mt-5 grid gap-3 border border-surfaceline bg-surface p-5 sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-muted">Nama Paket</span>
            <input
              value={newPackage.name}
              onChange={(e) => setNewPackage((f) => ({ ...f, name: e.target.value }))}
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-muted">Harga (Rp)</span>
            <input
              type="number"
              value={newPackage.price}
              onChange={(e) => setNewPackage((f) => ({ ...f, price: e.target.value }))}
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
            <span className="text-xs text-muted">Deskripsi</span>
            <textarea
              rows={2}
              value={newPackage.description}
              onChange={(e) => setNewPackage((f) => ({ ...f, description: e.target.value }))}
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
            <span className="text-xs text-muted">URL Gambar Contoh (opsional)</span>
            <input
              value={newPackage.image_url}
              onChange={(e) => setNewPackage((f) => ({ ...f, image_url: e.target.value }))}
              placeholder="https://..."
              className="border border-surfaceline bg-black px-3 py-2 text-paper outline-none focus:border-blue-glow"
            />
          </label>
          <div className="sm:col-span-2">
            <Button type="submit" variant="outline">
              Tambah Paket
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
