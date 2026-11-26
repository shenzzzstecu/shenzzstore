import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

/** Tombol ON/OFF backsound + slider volume. */
export function VolumeControl() {
  const { enabled, volume, toggleEnabled, setVolume } = useAudio();

  return (
    <div className="flex items-center gap-3 border border-surfaceline px-3 py-2 [clip-path:polygon(0_0,100%_0,100%_70%,94%_100%,0_100%)]">
      <button
        type="button"
        onClick={toggleEnabled}
        aria-pressed={enabled}
        aria-label={enabled ? 'Matikan backsound' : 'Nyalakan backsound'}
        className="text-muted transition-colors hover:text-blue-glow"
      >
        {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(event) => setVolume(parseFloat(event.target.value))}
        className="w-20 accent-blue"
        aria-label="Volume backsound"
      />
    </div>
  );
}
