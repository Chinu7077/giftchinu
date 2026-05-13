import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Share2, Eye, Download, Sparkles, X } from "lucide-react";
import confetti from "canvas-confetti";
import { toPng } from "html-to-image";
import type { Gift } from "@/lib/gifts";
import { RARITY_COLOR, RARITY_LABEL } from "@/lib/gifts";

type Props = {
  open: boolean;
  gift: Gift | null;
  userName: string;
  onViewOthers: () => void;
  onClose: () => void;
};

export function RevealModal({ open, gift, userName, onViewOthers, onClose }: Props) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !gift) return;
    try {
      navigator.vibrate?.([60, 40, 120, 40, 200]);
    } catch {}
    const fire = (opts: confetti.Options) =>
      confetti({
        spread: 90,
        ticks: 200,
        gravity: 0.9,
        startVelocity: 45,
        colors: ["#f7e7a3", "#c89b3c", "#ff6ec7", "#6ee7ff", "#ffffff"],
        ...opts,
      });
    fire({ particleCount: 120, origin: { x: 0.5, y: 0.4 } });
    setTimeout(() => fire({ particleCount: 80, angle: 60, origin: { x: 0, y: 0.7 } }), 250);
    setTimeout(() => fire({ particleCount: 80, angle: 120, origin: { x: 1, y: 0.7 } }), 450);
  }, [open, gift]);

  const generateImage = async () => {
    if (!cardRef.current) return null;
    return await toPng(cardRef.current, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: "#0b0a14",
    });
  };

  const handleDownload = async () => {
    if (!gift) return;
    setBusy(true);
    try {
      const dataUrl = await generateImage();
      if (!dataUrl) return;
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `chinu-bday-${gift.id}.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    if (!gift) return;
    setBusy(true);
    try {
      const dataUrl = await generateImage();
      const text = `🎉 I got ${gift.emoji} ${gift.name} for Chinu's Birthday!`;
      const url = window.location.href;

      if (dataUrl && navigator.canShare) {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `chinu-bday-${gift.id}.png`, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: "Chinu's Birthday Gift", text });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title: "Chinu's Birthday Gift", text, url });
        return;
      }
      // Fallback: WhatsApp
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
        "_blank",
      );
    } catch {
      // user cancelled
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && gift && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xl"
        >
          <div className="relative min-h-full flex flex-col items-center justify-start px-4 py-8">
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full glass text-foreground/80 transition active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="mb-3 flex items-center gap-2 text-gold"
            >
              <Sparkles className="h-4 w-4" />
              <span className="text-[11px] uppercase tracking-[0.3em]">
                Destiny picked
              </span>
              <Sparkles className="h-4 w-4" />
            </motion.div>

            {/* Shareable card */}
            <motion.div
              initial={{ scale: 0.7, rotate: -6, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", damping: 14, delay: 0.05 }}
              className="w-full max-w-sm"
            >
              <div
                ref={cardRef}
                className="relative overflow-hidden rounded-3xl p-6 text-center"
                style={{
                  background:
                    "linear-gradient(135deg, #1a0b2e 0%, #2d0a3e 50%, #0a1a2e 100%)",
                  boxShadow: "0 30px 80px -20px rgba(255, 200, 80, 0.4)",
                  aspectRatio: "9/16",
                  maxHeight: "70vh",
                }}
              >
                {/* Decorative glows */}
                <div
                  className="absolute -top-20 -right-20 h-60 w-60 rounded-full opacity-40 blur-3xl"
                  style={{ background: "#ff6ec7" }}
                />
                <div
                  className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full opacity-40 blur-3xl"
                  style={{ background: "#6ee7ff" }}
                />
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 30%, rgba(255,215,128,0.3), transparent 60%)",
                  }}
                />

                <div className="relative flex h-full flex-col">
                  <div className="text-[10px] font-bold uppercase tracking-[0.4em] text-amber-300/80">
                    Chosen for Chinu's Birthday
                  </div>
                  <div className="mt-2 text-3xl">🎂🎉</div>

                  <div className="mt-4 text-xs uppercase tracking-widest text-white/60">
                    Congratulations
                  </div>
                  <div
                    className="mt-1 text-2xl font-bold"
                    style={{
                      background:
                        "linear-gradient(135deg, #fff5c0, #f7c948, #ff9b3d)",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }}
                  >
                    {userName}!
                  </div>

                  <div className="my-4 flex flex-1 items-center justify-center">
                    <div className="relative h-40 w-40 overflow-hidden rounded-2xl shadow-2xl ring-2 ring-amber-300/40">
                      <img
                        src={gift.image}
                        alt={gift.name}
                        width={512}
                        height={512}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute right-1 bottom-1 text-2xl drop-shadow">
                        {gift.emoji}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs uppercase tracking-widest text-white/60">
                    You won
                  </div>
                  <div className="mt-1 text-xl font-bold text-white">
                    {gift.name}
                  </div>
                  <div
                    className={`mx-auto mt-2 inline-block rounded-full bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${RARITY_COLOR[gift.rarity]}`}
                  >
                    ★ {RARITY_LABEL[gift.rarity]} ★
                  </div>
                  <div className="mt-2 text-[11px] italic text-white/50">
                    "{gift.tagline}"
                  </div>

                  <div className="mt-3 text-[9px] uppercase tracking-[0.3em] text-amber-300/60">
                    chinu.birthday • mystery reveal
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Action buttons */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-5 grid w-full max-w-sm grid-cols-2 gap-2"
            >
              <button
                onClick={handleShare}
                disabled={busy}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-gold py-3 font-bold text-black shadow-gold transition active:scale-[0.98] disabled:opacity-50"
              >
                <Share2 className="h-4 w-4" />
                Share Result
              </button>
              <button
                onClick={handleDownload}
                disabled={busy}
                className="flex items-center justify-center gap-2 rounded-xl glass-gold py-3 text-sm font-semibold text-gold transition active:scale-[0.98] disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
              <button
                onClick={onViewOthers}
                className="flex items-center justify-center gap-2 rounded-xl glass py-3 text-sm font-semibold text-foreground/90 transition active:scale-[0.98]"
              >
                <Eye className="h-4 w-4" />
                View Others
              </button>
              <button
                disabled
                className="col-span-2 rounded-xl border border-foreground/10 py-2.5 text-xs font-medium text-foreground/40"
              >
                Try Again — Disabled (one chance only)
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
