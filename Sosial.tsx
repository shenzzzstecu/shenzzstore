import { Gamepad2, Music2, MessageCircle } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

const links = [
  {
    name: 'Roblox',
    url: 'https://www.roblox.com/share?code=14f580526a864f4da5749f26a07ea7ed&type=Profile&source=ProfileShare&stamp=1795661161820',
    cta: 'Kunjungi Roblox',
    icon: Gamepad2,
    note: 'Lihat profil Roblox resmi SHENZZSTORE.',
  },
  {
    name: 'TikTok',
    url: 'https://www.tiktok.com/@shenzstecu?_r=1&_t=ZS-9BiRWOmJtcF',
    cta: 'Kunjungi TikTok',
    icon: Music2,
    note: 'Follow TikTok kami bersifat sukarela, bukan syarat transaksi.',
  },
  {
    name: 'WhatsApp',
    url: 'https://wa.me/6289526067787?s=t',
    cta: 'Hubungi Penjual',
    icon: MessageCircle,
    note: 'Jalur utama konfirmasi pesanan dan komunikasi dengan penjual.',
  },
];

export default function Sosial() {
  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-16">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Media Sosial</p>
        <h1 className="mt-4 font-display text-3xl font-bold text-paper">Terhubung dengan SHENZZSTORE</h1>
        <p className="mt-3 max-w-xl text-sm text-muted">
          WhatsApp adalah jalur utama komunikasi pembeli dengan penjual. Mengikuti akun media sosial kami bersifat
          sukarela.
        </p>

        <div className="mt-10 flex flex-col gap-4">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 border border-surfaceline bg-surface p-5 transition-colors hover:border-blue-glow/70"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-surfaceline text-blue-glow [clip-path:polygon(0_0,100%_0,100%_70%,80%_100%,0_100%)]">
                    <Icon size={20} />
                  </div>
                  <div>
                    <p className="font-display text-base font-semibold text-paper">{link.name}</p>
                    <p className="mt-0.5 text-xs text-muted">{link.note}</p>
                  </div>
                </div>
                <span className="whitespace-nowrap font-display text-sm font-semibold text-blue-glow">{link.cta}</span>
              </a>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
