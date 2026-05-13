import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import type { Gift } from "@/lib/gifts";
import { RARITY_COLOR, RARITY_LABEL } from "@/lib/gifts";

type Props = {
  gift: Gift;
  index: number;
  number: number;
  locked: boolean;
  revealed: boolean;
  disabled: boolean;
  onReveal: (gift: Gift) => void;
  onScratchSound?: () => void;
};

export function ScratchCard({
  gift,
  index,
  number,
  locked,
  revealed,
  disabled,
  onReveal,
  onScratchSound,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [revealedLocal, setRevealedLocal] = useState(false);
  const lastSoundRef = useRef(0);

  const drawFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#f7e7a3");
    grad.addColorStop(0.3, "#c89b3c");
    grad.addColorStop(0.55, "#f9e8a0");
    grad.addColorStop(0.8, "#a87723");
    grad.addColorStop(1, "#e8c869");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Sparkles
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 25; i++) {
      const x = Math.random() * rect.width;
      const y = Math.random() * rect.height;
      const r = Math.random() * 1.4 + 0.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // "SCRATCH" text
    ctx.fillStyle = "rgba(60, 30, 0, 0.55)";
    ctx.font = "700 13px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SCRATCH ME", rect.width / 2, rect.height / 2 - 10);
    ctx.font = "800 28px 'Playfair Display', serif";
    ctx.fillText(`#${number}`, rect.width / 2, rect.height / 2 + 16);
  }, [number]);

  useEffect(() => {
    if (revealed || locked) return;
    drawFoil();
    const onResize = () => drawFoil();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [drawFoil, revealed, locked]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const scratchAt = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
  };

  const computePercent = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 0;
    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    const step = 32;
    let count = 0;
    for (let i = 3; i < data.length; i += step * 4) {
      if (data[i] < 50) cleared++;
      count++;
    }
    return cleared / count;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || revealed || locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScratching(true);
    const { x, y } = getPos(e);
    scratchAt(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isScratching || disabled) return;
    const { x, y } = getPos(e);
    scratchAt(x, y);
    const now = Date.now();
    if (now - lastSoundRef.current > 80) {
      lastSoundRef.current = now;
      onScratchSound?.();
    }
    if (computePercent() > 0.4 && !revealedLocal) {
      setRevealedLocal(true);
      try {
        navigator.vibrate?.([30, 40, 80]);
      } catch {}
      onReveal(gift);
    }
  };

  const handlePointerUp = () => setIsScratching(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.04, type: "spring", damping: 18 }}
      whileHover={{ scale: locked || revealed ? 1 : 1.03 }}
      whileTap={{ scale: locked || revealed ? 1 : 0.97 }}
      className="relative aspect-[3/4] select-none"
    >
      <div
        className={`relative h-full w-full overflow-hidden rounded-2xl glass-gold ${
          revealed ? "glow-gold" : ""
        }`}
      >
        {/* Reveal layer (under) */}
        <div className="absolute inset-0 flex flex-col bg-zinc-950">
          <div className="relative flex-1 overflow-hidden">
            <img
              src={gift.image}
              alt={gift.name}
              loading="lazy"
              width={512}
              height={512}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            <div className="absolute left-1.5 right-1.5 bottom-1.5 text-center">
              <div className="text-[11px] font-bold leading-tight text-white drop-shadow">
                {gift.emoji} {gift.name}
              </div>
              <div
                className={`mt-1 inline-block text-[9px] font-bold uppercase tracking-widest ${RARITY_COLOR[gift.rarity]} bg-black/60 rounded-full px-2 py-0.5`}
              >
                {RARITY_LABEL[gift.rarity]}
              </div>
            </div>
          </div>
        </div>

        {/* Scratch foil (top) */}
        {!revealed && !locked && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 h-full w-full touch-none"
            style={{ touchAction: "none" }}
          />
        )}

        {/* Locked overlay */}
        {locked && !revealed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 grid place-items-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 12 }}
              className="grid h-12 w-12 place-items-center rounded-full glass-gold"
            >
              <Lock className="h-5 w-5 text-gold" />
            </motion.div>
          </motion.div>
        )}

        {/* Number badge */}
        <div className="pointer-events-none absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-[10px] font-bold text-gold ring-1 ring-[var(--gold)]/40">
          {number}
        </div>

        {/* Shimmer */}
        {!revealed && !locked && (
          <div className="pointer-events-none absolute inset-0 animate-shimmer opacity-40" />
        )}
      </div>
    </motion.div>
  );
}
