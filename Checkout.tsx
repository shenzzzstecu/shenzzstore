import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Upload } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { useAudio } from '../context/AudioContext';
import { createOrder, submitPaymentProof, uploadPaymentProof, type CreatedOrder } from '../lib/orders';
import { fetchStoreSettings } from '../lib/storeSettings';
import { formatRupiah } from '../lib/format';
import { clearCheckoutDraft, loadCheckoutDraft } from '../lib/checkoutDraft';
import type { StoreSettings } from '../types';

type Step = 'form' | 'payment' | 'done';

const ACTIVE_ORDER_KEY = 'shenzzstore_active_order';

interface ActiveOrder {
  order_number: string;
  total_price: number | null;
  price_confirmed: boolean;
  label: string;
}

export default function Checkout() {
  const navigate = useNavigate();
  const { playSuccess } = useAudio();

  const [step, setStep] = useState<Step>('form');
  const [draft] = useState(() => loadCheckoutDraft());
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);

  const [buyerName, setBuyerName] = useState('');
  const [robloxUsername, setRobloxUsername] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Lanjutkan ke langkah pembayaran kalau sebelumnya sudah pernah membuat
  // pesanan tapi belum sempat upload bukti transfer (survive refresh).
  useEffect(() => {
    const raw = sessionStorage.getItem(ACTIVE_ORDER_KEY);
    if (!raw) return;
    try {
      setActiveOrder(JSON.parse(raw) as ActiveOrder);
      setStep('payment');
    } catch {
      sessionStorage.removeItem(ACTIVE_ORDER_KEY);
    }
  }, []);

  useEffect(() => {
    fetchStoreSettings()
      .then(setSettings)
      .catch(() => setSettings(null));
  }, []);

  if (!draft && !activeOrder) {
    return (
      <div className="flex min-h-screen flex-col bg-black">
        <Navbar />
        <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
          <h1 className="font-display text-xl font-bold text-paper">Belum ada layanan yang dipilih</h1>
          <p className="mt-2 text-sm text-muted">Silakan pilih Robux atau Cinematic terlebih dahulu dari Beranda.</p>
          <Button className="mt-6" variant="outline" onClick={() => navigate('/home')}>
            Kembali ke Beranda
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  async function handleSubmitOrder(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setFormError(null);

    if (!buyerName.trim() || !robloxUsername.trim()) {
      setFormError('Nama dan username Roblox wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const order: CreatedOrder = await createOrder({
        buyer_name: buyerName.trim(),
        roblox_username: robloxUsername.trim(),
        service_type: draft.service_type,
        robux_amount: draft.robux_amount,
        cinematic_package_id: draft.cinematic_package_id,
        notes: notes.trim() || undefined,
      });

      const label =
        draft.service_type === 'robux'
          ? `${draft.robux_amount?.toLocaleString('id-ID')} Robux`
          : draft.cinematic_package_name ?? 'Paket Cinematic';

      const next: ActiveOrder = {
        order_number: order.order_number,
        total_price: order.total_price,
        price_confirmed: order.price_confirmed,
        label,
      };

      sessionStorage.setItem(ACTIVE_ORDER_KEY, JSON.stringify(next));
      clearCheckoutDraft();
      setActiveOrder(next);
      setStep('payment');
    } catch {
      setFormError('Gagal membuat pesanan. Coba lagi sebentar lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setProofFile(event.target.files?.[0] ?? null);
    setUploadError(null);
  }

  async function handleUploadProof() {
    if (!activeOrder || !proofFile) return;
    setUploading(true);
    setUploadError(null);
    try {
      const path = await uploadPaymentProof(activeOrder.order_number, proofFile);
      const ok = await submitPaymentProof(activeOrder.order_number, path);
      if (!ok) {
        setUploadError('Pesanan tidak ditemukan atau sudah diproses sebelumnya.');
        return;
      }
      playSuccess();
      setStep('done');
    } catch {
      setUploadError('Gagal mengunggah bukti transfer. Pastikan ukuran file tidak terlalu besar, lalu coba lagi.');
    } finally {
      setUploading(false);
    }
  }

  function handleBackToHome() {
    sessionStorage.removeItem(ACTIVE_ORDER_KEY);
    navigate('/home');
  }

  const whatsappNumber = settings?.whatsapp_number ?? '6289526067787';
  const whatsappMessage = activeOrder
    ? encodeURIComponent(
        `Halo SHENZZSTORE, saya sudah transfer untuk pesanan ${activeOrder.order_number}. Mohon dicek ya, terima kasih.`
      )
    : '';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-14">
        {step === 'form' && draft && (
          <>
            <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Checkout</p>
            <h1 className="mt-3 font-display text-2xl font-bold text-paper">Konfirmasi Pesanan</h1>

            <div className="mt-6 border border-surfaceline bg-surface p-5">
              <p className="text-xs text-muted">Layanan</p>
              <p className="mt-1 font-display text-lg font-semibold text-paper">
                {draft.service_type === 'robux'
                  ? `${draft.robux_amount?.toLocaleString('id-ID')} Robux`
                  : draft.cinematic_package_name}
              </p>
              <p className="mt-2 text-sm text-muted">
                Total Pembayaran:{' '}
                <span className="text-blue-glow">
                  {draft.service_type === 'robux'
                    ? formatRupiah(draft.robux_price_preview ?? null)
                    : formatRupiah(draft.cinematic_price_preview ?? null)}
                </span>
              </p>
            </div>

            <form onSubmit={handleSubmitOrder} className="mt-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">Nama Pembeli</span>
                <input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="border border-surfaceline bg-black px-3 py-2.5 text-sm text-paper outline-none focus:border-blue-glow"
                  required
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">Username Roblox</span>
                <input
                  value={robloxUsername}
                  onChange={(e) => setRobloxUsername(e.target.value)}
                  className="border border-surfaceline bg-black px-3 py-2.5 text-sm text-paper outline-none focus:border-blue-glow"
                  required
                />
                <span className="text-xs text-muted/70">
                  Pastikan username benar - Robux dikirim sesuai username ini.
                </span>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">Catatan Tambahan (opsional)</span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="border border-surfaceline bg-black px-3 py-2.5 text-sm text-paper outline-none focus:border-blue-glow"
                />
              </label>

              {formError && <p className="text-xs text-red-400">{formError}</p>}

              <Button type="submit" variant="primary" disabled={submitting} className="mt-2 w-full">
                {submitting ? 'Memproses...' : 'LANJUT KE PEMBAYARAN'}
              </Button>
            </form>
          </>
        )}

        {step === 'payment' && activeOrder && (
          <>
            <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Pembayaran</p>
            <h1 className="mt-3 font-display text-2xl font-bold text-paper">Selesaikan Pembayaran</h1>
            <p className="mt-2 text-sm text-muted">
              Nomor Pesanan: <span className="text-paper">{activeOrder.order_number}</span>
            </p>

            <div className="mt-6 border border-surfaceline bg-surface p-5">
              <p className="text-xs text-muted">Total Pembayaran</p>
              <p className="mt-1 font-display text-2xl font-bold text-blue-glow">
                {activeOrder.price_confirmed ? formatRupiah(activeOrder.total_price) : 'Menunggu konfirmasi penjual'}
              </p>
              {!activeOrder.price_confirmed && (
                <p className="mt-2 text-xs text-muted">
                  Jumlah di luar katalog - penjual akan menghubungimu lewat WhatsApp untuk konfirmasi harga sebelum
                  kamu transfer.
                </p>
              )}
            </div>

            <div className="mt-5 border border-surfaceline bg-surface p-5">
              <p className="text-xs text-muted">Transfer ke DANA</p>
              <p className="mt-1 font-display text-lg font-semibold text-paper">
                {settings?.dana_number ?? 'Nomor DANA belum diatur owner'}
              </p>
              <p className="text-sm text-muted">a.n. {settings?.dana_account_name ?? '-'}</p>
            </div>

            <div className="mt-5 border border-surfaceline bg-surface p-5">
              <p className="text-xs text-muted">Unggah Bukti Transfer</p>
              <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-surfaceline py-6 text-sm text-muted hover:border-blue-glow/60">
                <Upload size={16} />
                {proofFile ? proofFile.name : 'Pilih gambar bukti transfer'}
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </label>
              {uploadError && <p className="mt-2 text-xs text-red-400">{uploadError}</p>}
              <Button
                variant="primary"
                className="mt-4 w-full"
                disabled={!proofFile || uploading}
                onClick={handleUploadProof}
              >
                {uploading ? 'Mengunggah...' : 'SAYA SUDAH TRANSFER'}
              </Button>
            </div>
          </>
        )}

        {step === 'done' && activeOrder && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center text-center"
          >
            <CheckCircle2 size={48} className="text-blue-glow" />
            <h1 className="mt-5 font-display text-2xl font-bold text-paper">
              TERIMA KASIH TELAH BERBELANJA DI SHENZZSTORE!
            </h1>
            <p className="mt-3 max-w-md text-sm text-muted">
              Terima kasih sudah mempercayakan kebutuhan Robux dan jasa Cinematic kepada kami.
            </p>
            <p className="mt-1 text-sm italic text-muted">Your satisfaction is our priority.</p>

            <div className="mt-6 w-full max-w-sm border border-surfaceline bg-surface p-5 text-left">
              <p className="text-xs text-muted">Nomor Pesanan</p>
              <p className="font-display text-lg font-semibold text-paper">{activeOrder.order_number}</p>
              <p className="mt-3 text-xs text-muted">Layanan</p>
              <p className="text-sm text-paper">{activeOrder.label}</p>
              <p className="mt-3 text-xs text-muted">Status</p>
              <p className="text-sm text-blue-glow">Menunggu Verifikasi</p>
            </div>

            <p className="mt-5 max-w-sm text-xs text-muted">
              Langkah terakhir: konfirmasi ke penjual lewat WhatsApp supaya pesananmu segera diperiksa.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-blue px-6 py-3 font-display text-sm font-semibold text-black [clip-path:polygon(0_0,100%_0,100%_70%,94%_100%,0_100%)] hover:bg-blue-glow"
              >
                Hubungi Penjual via WhatsApp
              </a>
              <Button variant="outline" onClick={handleBackToHome}>
                Kembali ke Beranda
              </Button>
            </div>
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
  );
}
