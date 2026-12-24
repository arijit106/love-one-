"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { MusicMood } from "@/lib/types";

interface AmbientMusicPlayerProps {
  mood: MusicMood;
  enabled: boolean;
  isDark?: boolean;
  accent?: string;
  compact?: boolean;
}

// Gentle harmonic progressions in Hz
const PROGRESSIONS: Record<MusicMood, number[][]> = {
  piano: [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G
  ],
  dreamy: [
    [293.66, 349.23, 440.0, 523.25], // Dm7
    [233.08, 293.66, 349.23, 440.0], // Bbmaj7
    [174.61, 220.0, 261.63, 349.23], // F
    [261.63, 329.63, 392.0, 523.25], // C
  ],
  musicbox: [
    [523.25, 659.25, 783.99, 987.77],
    [440.0, 523.25, 659.25, 783.99],
    [349.23, 440.0, 523.25, 659.25],
    [392.0, 493.88, 587.33, 783.99],
  ],
};

export function AmbientMusicPlayer({
  mood,
  enabled,
  isDark = false,
  compact = false,
}: AmbientMusicPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const stopAudio = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setPlaying(false);
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  useEffect(() => {
    if (playing) {
      stopAudio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood, enabled]);

  if (!enabled) return null;

  const playChord = (ctx: AudioContext, notes: number[], activeMood: MusicMood) => {
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(activeMood === "musicbox" ? 0.06 : 0.08, now + 0.45);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
    masterGain.connect(ctx.destination);

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = activeMood === "dreamy" ? "sine" : activeMood === "musicbox" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);

      const offset = activeMood === "musicbox" ? idx * 0.24 : idx * 0.12;
      noteGain.gain.setValueAtTime(0.0001, now + offset);
      noteGain.gain.linearRampToValueAtTime(activeMood === "piano" ? 0.28 : 0.22, now + offset + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 2.8);

      osc.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 3.0);
    });
  };

  const togglePlay = () => {
    if (playing) {
      stopAudio();
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ctxRef.current = ctx;
    stepRef.current = 0;

    const prog = PROGRESSIONS[mood] || PROGRESSIONS.piano;
    playChord(ctx, prog[0], mood);
    stepRef.current = 1;

    timerRef.current = window.setInterval(() => {
      if (!ctxRef.current) return;
      const chord = prog[stepRef.current % prog.length];
      playChord(ctxRef.current, chord, mood);
      stepRef.current += 1;
    }, 3200);

    setPlaying(true);
  };

  return (
    <button
      type="button"
      onClick={togglePlay}
      aria-label={playing ? "Pause ambient music" : "Play ambient music"}
      className={`inline-flex items-center gap-2 rounded-full border backdrop-blur-md transition-all shadow-sm active:scale-95 ${
        compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-xs font-medium"
      } ${
        isDark
          ? "bg-white/12 border-white/20 text-white hover:bg-white/20"
          : "bg-white/80 border-rosewood-200/70 text-rosewood-900 hover:bg-white"
      }`}
    >
      {playing ? (
        <Pause className="w-3.5 h-3.5" />
      ) : (
        <Play className="w-3.5 h-3.5 fill-current" />
      )}
      {!compact && (
        <span className="inline-flex items-center gap-1.5">
          {playing ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
          {playing ? "Pause Music" : "Play Music"}
        </span>
      )}
    </button>
  );
}
