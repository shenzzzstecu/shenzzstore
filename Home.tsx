import { Gamepad2, Clapperboard, ShieldCheck } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { LinkButton } from '../components/ui/LinkButton';

const services = [
  {
    to: '/robux',
    icon: Gamepad2,
    title: 'Pembelian Robux',
    desc: 'Top up Robux kelipatan 50 dan 500 dengan harga tetap sesuai katalog, diproses setelah pembayaran diverifikasi.',
  },
  {
    to: '/cinematic',
    icon: Clapperboard,
    title: 'Jasa Cinematic',
    desc: 'Pembuatan video cinematic untuk kebutuhan konten Roblox-mu, dari paket ringan hingga premium.',
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar />

      <section className="mx-auto max-w-6xl px-5 pb-10 pt-16 text-center sm:pt-24">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Digital Store</p>
        <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-paper sm:text-5xl">
          Satu tempat untuk Robux
          <br className="hidden sm:block" /> dan karya Cinematic Roblox-mu
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-muted sm:text-base">
          Pilih layanan di bawah ini. Setiap pesanan diproses secara manual oleh penjual untuk memastikan keamanan dan
          ketepatan pengiriman.
        </p>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-5 px-5 pb-10 sm:grid-cols-2">
        {services.map((service) => {
          const Icon = service.icon;
          return (
            <div
              key={service.to}
              className="flex flex-col justify-between border border-surfaceline bg-surface p-7 transition-colors duration-200 hover:border-blue-glow/70"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center border border-surfaceline text-blue-glow [clip-path:polygon(0_0,100%_0,100%_70%,80%_100%,0_100%)]">
                  <Icon size={20} />
                </div>
                <h2 className="mt-5 font-display text-xl font-semibold text-paper">{service.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{service.desc}</p>
              </div>
              <div className="mt-6">
                <LinkButton to={service.to} variant="outline">
                  PILIH LAYANAN
                </LinkButton>
              </div>
            </div>
          );
        })}
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-20">
        <div className="flex items-start gap-4 border border-surfaceline bg-surface p-6">
          <ShieldCheck className="mt-1 shrink-0 text-blue-glow" size={22} />
          <p className="text-sm leading-relaxed text-muted">
            Seluruh transaksi diproses melalui <span className="text-paper">konfirmasi penjual</span> secara manual -
            mulai dari verifikasi pembayaran hingga pengiriman Robux atau progres Cinematic. Kami tidak pernah meminta
            password Roblox atau kode OTP kamu.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
