import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { playClick as playClickSound, playSuccess as playSuccessSound } from '../lib/sound';

interface AudioState {
  /** Backsound instrumental nyala/mati. */
  enabled: boolean;
  /** Volume backsound, 0 - 1. */
  volume: number;
  toggleEnabled: () => void;
  setVolume: (value: number) => void;
  /** Efek suara saat tombol diklik. */
  playClick: () => void;
  /** Efek suara saat transaksi/pembelian berhasil. */
  playSuccess: () => void;
}

const AudioCtx = createContext<AudioState | null>(null);

const STORAGE_KEY = 'shenzzstore_audio_pref_v1';

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(0.35);

  // Muat preferensi tersimpan (persist walau halaman di-refresh).
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as { enabled?: boolean; volume?: number };
      if (typeof parsed.enabled === 'boolean') setEnabled(parsed.enabled);
      if (typeof parsed.volume === 'number') setVolumeState(parsed.volume);
    } catch {
      // abaikan data tersimpan yang rusak
    }
  }, []);

  // Simpan preferensi + terapkan ke elemen <audio>.
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled, volume }));
    const el = audioRef.current;
    if (!el) return;
    el.volume = volume;
    if (enabled) {
      el.play().catch(() => {
        // Browser menolak autoplay tanpa gestur pengguna - akan jalan
        // begitu pengguna berinteraksi (mis. menekan tombol MULAI).
      });
    } else {
      el.pause();
    }
  }, [enabled, volume]);

  return (
    <AudioCtx.Provider
      value={{
        enabled,
        volume,
        toggleEnabled: () => setEnabled((v) => !v),
        setVolume: setVolumeState,
        playClick: playClickSound,
        playSuccess: playSuccessSound,
      }}
    >
      {/*
        File backsound belum disertakan di repo ini (lihat README bagian
        "Menambahkan Backsound") agar tidak mengklaim hak atas aset pihak
        ketiga. Elemen ini tetap aman dirender walau filenya belum ada.
      */}
      <audio ref={audioRef} src="/audio/backsound.mp3" loop preload="none" />
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio(): AudioState {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error('useAudio harus dipakai di dalam <AudioProvider>');
  return ctx;
}
