/**
 * Efek suara SHENZZSTORE.
 *
 * Dibuat murni dengan Web Audio API (osilator), BUKAN file audio pihak ketiga,
 * sehingga 100% legal digunakan tanpa lisensi apa pun - tidak ada aset yang
 * perlu diunduh atau dikreditkan.
 */

type AnyWindow = typeof window & { webkitAudioContext?: typeof AudioContext };

function getCtx(): AudioContext | null {
  try {
    const w = window as AnyWindow;
    const Ctx = w.AudioContext || w.webkitAudioContext;
    if (!Ctx) return null;
    return new Ctx();
  } catch {
    return null;
  }
}

/** Bunyi klik singkat untuk tombol. */
export function playClick() {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(680, ctx.currentTime);
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.13);
  osc.onended = () => ctx.close();
}

/** Arpeggio pendek untuk menandai pembelian/transaksi berhasil. */
export function playSuccess() {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
  notes.forEach((freq, i) => {
    const start = ctx.currentTime + i * 0.1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.32);
  });
  setTimeout(() => ctx.close(), notes.length * 100 + 400);
}
