import { useEffect, useState } from "react";

// Seeded PRNG so SSR & client produce identical particles (no hydration mismatch)
function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PARTICLES = (() => {
  const rnd = mulberry32(1337);
  return Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: rnd() * 100,
    size: rnd() * 4 + 2,
    delay: rnd() * 20,
    duration: rnd() * 15 + 15,
    color: rnd() > 0.5 ? "var(--gold)" : "var(--neon-2)",
  }));
})();

export function ParticleBackground() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[var(--neon-2)] opacity-20 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[var(--neon)] opacity-15 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--gold)] opacity-[0.07] blur-3xl" />

      {mounted &&
        PARTICLES.map((p) => (
          <span
            key={p.id}
            className="absolute bottom-0 rounded-full opacity-60 animate-float-up"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              background: p.color,
              boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}
    </div>
  );
}
