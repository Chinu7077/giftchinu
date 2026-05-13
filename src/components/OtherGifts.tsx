import { motion, AnimatePresence } from "framer-motion";
import { X, Lock } from "lucide-react";
import type { Gift } from "@/lib/gifts";
import { RARITY_COLOR, RARITY_LABEL } from "@/lib/gifts";

type Props = {
  open: boolean;
  gifts: Gift[];
  wonId: string;
  onClose: () => void;
};

export function OtherGifts({ open, gifts, wonId, onClose }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-xl"
        >
          <div className="mx-auto min-h-full max-w-md px-4 pb-10 pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-[0.3em] text-gold">
                  Behind the curtain
                </div>
                <h2 className="mt-1 text-xl font-bold text-gradient-gold">
                  You could have received these too 👀
                </h2>
              </div>
              <button
                onClick={onClose}
                className="grid h-10 w-10 place-items-center rounded-full glass text-foreground/80 transition active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-2 text-xs text-foreground/60">
              Only your won gift can be shared. Others stay locked forever ✨
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {gifts.map((g, i) => {
                const isWon = g.id === wonId;
                return (
                  <motion.div
                    key={g.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`relative aspect-[3/4] overflow-hidden rounded-2xl ${
                      isWon ? "glass-gold glow-gold" : "glass"
                    }`}
                  >
                    <div className={`relative h-full w-full ${isWon ? "" : "opacity-80"}`}>
                      <img
                        src={g.image}
                        alt={g.name}
                        loading="lazy"
                        width={512}
                        height={512}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                      <div className="absolute left-1.5 right-1.5 bottom-1.5 text-center">
                        <div className="text-[11px] font-bold leading-tight text-white">
                          {g.emoji} {g.name}
                        </div>
                        <div
                          className={`mt-1 inline-block text-[9px] font-bold uppercase tracking-widest ${RARITY_COLOR[g.rarity]} bg-black/60 rounded-full px-2 py-0.5`}
                        >
                          {RARITY_LABEL[g.rarity]}
                        </div>
                      </div>
                    </div>
                    {isWon ? (
                      <div className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-gold">
                        ★ Yours
                      </div>
                    ) : (
                      <div className="absolute inset-0 grid place-items-center bg-black/40 backdrop-blur-[1px]">
                        <div className="grid h-10 w-10 place-items-center rounded-full bg-black/70 ring-1 ring-white/10">
                          <Lock className="h-4 w-4 text-foreground/60" />
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <button
              onClick={onClose}
              className="mt-6 w-full rounded-xl glass-gold py-3 font-semibold text-gold transition active:scale-[0.98]"
            >
              Back to my gift
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
