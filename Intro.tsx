import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAudio } from '../context/AudioContext';
import { Button } from '../components/ui/Button';

export default function Intro() {
  const navigate = useNavigate();
  const { enabled, toggleEnabled } = useAudio();

  function handleStart() {
    // Browser hanya mengizinkan audio otomatis setelah ada interaksi
    // pengguna - klik MULAI ini adalah momen yang tepat untuk menyalakannya.
    if (!enabled) toggleEnabled();
    navigate('/home');
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-6 text-center">
      <div className="pointer-events-none absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-blue/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-1/4 h-64 w-64 rounded-full bg-blue-glow/10 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="mb-6 flex h-16 w-16 items-center justify-center border border-blue-glow/60 [clip-path:polygon(0_0,100%_0,100%_70%,80%_100%,0_100%)]">
          <span className="font-display text-xl font-bold text-blue-glow">SZ</span>
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-paper sm:text-5xl">
          Welcome to <span className="text-blue-glow">SHENZZSTORE</span>
        </h1>
        <p className="mt-3 text-sm text-muted sm:text-base">Owner By SHENZZSTORE</p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-10"
        >
          <Button variant="primary" className="px-10 py-4 text-base" onClick={handleStart}>
            MULAI
          </Button>
        </motion.div>
      </motion.div>

      <p className="absolute bottom-6 text-xs text-muted/60">Digital Store &middot; Roblox Services &middot; Cinematic Services</p>
    </div>
  );
}
