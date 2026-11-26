import { ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { LinkButton } from '../components/ui/LinkButton';

interface ComingSoonProps {
  title: string;
  description: string;
}

/**
 * Halaman penanda tahap pengerjaan berikutnya (bukan tombol palsu - ini
 * halaman sungguhan yang menjelaskan status dengan jujur ke pembeli/owner).
 */
export default function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar />
      <main className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-5 py-24 text-center">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Tahap Berikutnya</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-paper sm:text-3xl">{title}</h1>
        <p className="mt-3 text-sm text-muted">{description}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <LinkButton to="/home" variant="outline">
            <ArrowLeft size={16} />
            Kembali ke Beranda
          </LinkButton>
          <a
            href="https://wa.me/6289526067787?s=t"
            target="_blank"
            rel="noreferrer"
            className="font-display text-sm font-semibold text-blue-glow underline-offset-4 hover:underline"
          >
            Hubungi Penjual via WhatsApp
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
