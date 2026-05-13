import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/** Lightweight ambient music + scratch SFX via WebAudio (no asset files needed). */
export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const musicNodesRef = useRef<{ gain: GainNode; oscs: OscillatorNode[] } | null>(null);
  const [musicOn, setMusicOn] = useState(false);

  const ensureCtx = () => {
    if (!ctxRef.current) {
      const Ctor =
        (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
      ctxRef.current = new Ctor();
    }
    return ctxRef.current!;
  };

  const startMusic = () => {
    const ctx = ensureCtx();
    if (musicNodesRef.current) return;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    gain.connect(ctx.destination);
    // Soft chord pad (Cmaj7-ish)
    const freqs = [261.63, 329.63, 392.0, 493.88];
    const oscs = freqs.map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 === 0 ? "sine" : "triangle";
      o.frequency.value = f;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.1 + i * 0.05;
      lfoGain.gain.value = 1.5;
      lfo.connect(lfoGain).connect(o.frequency);
      lfo.start();
      o.connect(gain);
      o.start();
      return o;
    });
    musicNodesRef.current = { gain, oscs };
  };

  const stopMusic = () => {
    if (!musicNodesRef.current) return;
    musicNodesRef.current.oscs.forEach((o) => {
      try { o.stop(); } catch {}
    });
    try { musicNodesRef.current.gain.disconnect(); } catch {}
    musicNodesRef.current = null;
  };

  const toggleMusic = () => {
    if (musicOn) { stopMusic(); setMusicOn(false); }
    else { startMusic(); setMusicOn(true); }
  };

  const playScratch = () => {
    const ctx = ensureCtx();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.07, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1500;
    const g = ctx.createGain();
    g.gain.value = 0.25;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start();
  };

  const playReveal = () => {
    const ctx = ensureCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.type = "triangle";
      g.gain.setValueAtTime(0, now + i * 0.08);
      g.gain.linearRampToValueAtTime(0.15, now + i * 0.08 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.08);
      o.stop(now + i * 0.08 + 0.45);
    });
  };

  useEffect(() => () => stopMusic(), []);

  return { musicOn, toggleMusic, playScratch, playReveal };
}

export function MusicToggle({
  on,
  onToggle,
}: {
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      aria-label={on ? "Mute music" : "Play music"}
      className="fixed right-4 top-4 z-40 grid h-11 w-11 place-items-center rounded-full glass-gold text-gold shadow-gold transition active:scale-95"
    >
      {on ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
    </button>
  );
}
