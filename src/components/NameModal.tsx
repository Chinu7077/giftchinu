import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Sparkles } from "lucide-react";

type Props = {
  open: boolean;
  onSubmit: (name: string) => void;
};

export function NameModal({ open, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [shake, setShake] = useState(false);

  const handle = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 18 }}
            className={`w-full max-w-sm glass-gold rounded-3xl p-6 shadow-gold ${
              shake ? "animate-pulse" : ""
            }`}
            style={shake ? { animation: "shake 0.4s" } : undefined}
          >
            <div className="mb-4 flex items-center justify-center gap-2 text-gold">
              <Sparkles className="h-5 w-5" />
              <span className="text-xs uppercase tracking-[0.3em]">Almost there</span>
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-center text-2xl font-bold text-gradient-gold">
              Enter Your Name
            </h2>
            <p className="mt-2 text-center text-sm text-foreground/70">
              We'll add it to your gift card
            </p>

            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handle()}
              placeholder="Your name"
              className="mt-5 w-full rounded-xl bg-black/40 px-4 py-3 text-center text-lg text-foreground outline-none ring-1 ring-[var(--gold)]/30 transition focus:ring-2 focus:ring-[var(--gold)]"
              maxLength={30}
            />

            <button
              onClick={handle}
              className="mt-4 w-full rounded-xl bg-gradient-gold py-3 text-base font-bold text-black shadow-gold transition active:scale-[0.98]"
            >
              Let's Scratch ✨
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
