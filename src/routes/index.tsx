import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Gift as GiftIcon, RotateCcw } from "lucide-react";

import { ParticleBackground } from "@/components/ParticleBackground";
import { Footer } from "@/components/Footer";
import { Countdown } from "@/components/Countdown";
import { NameModal } from "@/components/NameModal";
import { ScratchCard } from "@/components/ScratchCard";
import { RevealModal } from "@/components/RevealModal";
import { OtherGifts } from "@/components/OtherGifts";
import { MusicToggle, useSound } from "@/components/sound";
import { GIFTS, shuffle, pickWeighted, type Gift } from "@/lib/gifts";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Choose a Gift for Chinu 🎉 — Birthday Mystery Reveal" },
      {
        name: "description",
        content:
          "Scratch one of 10 mystery cards and discover the surprise gift destiny picked for you on Chinu's birthday.",
      },
      { property: "og:title", content: "Choose a Gift for Chinu 🎉" },
      {
        property: "og:description",
        content: "A premium birthday scratch-card reveal for Chinu.",
      },
    ],
  }),
});

type Stage = "welcome" | "name" | "play" | "revealed";

const STORAGE_KEY = "chinu_bday_state_v1";

type Saved = {
  name: string;
  wonId: string;
  order: string[];
  at: number;
};

function loadSaved(): Saved | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

function Index() {
  const [stage, setStage] = useState<Stage>("welcome");
  const [name, setName] = useState("");
  const [wonGift, setWonGift] = useState<Gift | null>(null);
  const [showReveal, setShowReveal] = useState(false);
  const [showOthers, setShowOthers] = useState(false);
  const [order, setOrder] = useState<string[]>(() => shuffle(GIFTS.map((g) => g.id)));

  const { musicOn, toggleMusic, playScratch, playReveal } = useSound();

  // Restore session
  useEffect(() => {
    const saved = loadSaved();
    if (saved) {
      const won = GIFTS.find((g) => g.id === saved.wonId);
      if (won) {
        setName(saved.name);
        setWonGift(won);
        setOrder(saved.order);
        setStage("revealed");
      }
    }
  }, []);

  const orderedGifts = useMemo(
    () => order.map((id) => GIFTS.find((g) => g.id === id)!).filter(Boolean),
    [order],
  );

  const handleStart = () => setStage("name");

  const handleNameSubmit = (n: string) => {
    setName(n);
    setStage("play");
  };

  const handleReveal = (cardGift: Gift) => {
    // Use weighted random for actual reward (rarity feel)
    const won = pickWeighted();
    // But if user scratches, show what they actually scratched? -> Spec says random,
    // and "rare gifts feel harder". We'll use weighted pick & override visual not needed
    // since the card they touched is the one revealed. Use card gift.
    void won;
    setWonGift(cardGift);
    setStage("revealed");
    playReveal();
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          name,
          wonId: cardGift.id,
          order,
          at: Date.now(),
        } satisfies Saved),
      );
    } catch {}
    setTimeout(() => setShowReveal(true), 600);
  };

  const handleResetForDev = () => {
    localStorage.removeItem(STORAGE_KEY);
    setWonGift(null);
    setName("");
    setStage("welcome");
    setShowReveal(false);
    setShowOthers(false);
    setOrder(shuffle(GIFTS.map((g) => g.id)));
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <ParticleBackground />
      <MusicToggle on={musicOn} onToggle={toggleMusic} />

      {/* Hidden dev reset (long-press footer area would be nicer, but tiny corner button) */}
      <button
        onClick={handleResetForDev}
        aria-label="Reset"
        className="fixed left-3 top-3 z-40 grid h-8 w-8 place-items-center rounded-full bg-black/30 text-foreground/40 backdrop-blur transition hover:text-gold"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>

      <AnimatePresence mode="wait">
        {stage === "welcome" && (
          <motion.section
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 py-16 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 12, delay: 0.1 }}
              className="mb-4 inline-flex items-center gap-2 rounded-full glass-gold px-4 py-1.5 text-[11px] uppercase tracking-[0.3em] text-gold"
            >
              <Sparkles className="h-3.5 w-3.5" /> Mystery Reveal
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-4xl font-bold leading-tight text-gradient-gold sm:text-5xl"
            >
              Choose a Gift for
              <br />
              Chinu's Birthday 🎂
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="mt-4 max-w-sm text-base text-foreground/75"
            >
              Scratch one mystery card and see what destiny picked for you…
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8"
            >
              <button
                onClick={handleStart}
                className="group relative inline-flex items-center gap-2 rounded-2xl bg-gradient-gold px-8 py-4 text-lg font-bold text-black shadow-gold animate-pulse-gold transition active:scale-95"
              >
                <GiftIcon className="h-5 w-5" />
                Start Scratching
                <Sparkles className="h-5 w-5" />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-10 w-full"
            >
              <div className="mb-2 text-[10px] uppercase tracking-[0.3em] text-foreground/50">
                Birthday in
              </div>
              <Countdown />
            </motion.div>

            <div className="mt-10 grid grid-cols-3 gap-2 text-center text-[10px] uppercase tracking-widest text-foreground/50">
              <div className="glass rounded-xl px-2 py-3">
                <div className="text-base font-bold text-gold">10</div>
                Cards
              </div>
              <div className="glass rounded-xl px-2 py-3">
                <div className="text-base font-bold text-gold">1</div>
                Chance
              </div>
              <div className="glass rounded-xl px-2 py-3">
                <div className="text-base font-bold text-gold">∞</div>
                Surprise
              </div>
            </div>
          </motion.section>
        )}

        {(stage === "play" || stage === "revealed") && (
          <motion.section
            key="play"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-md px-4 pb-10 pt-16"
          >
            <header className="mb-5 text-center">
              <div className="text-[11px] uppercase tracking-[0.3em] text-gold">
                {stage === "revealed" ? "Your reward is locked in" : `Hey ${name} 👋`}
              </div>
              <h2 className="mt-1 text-2xl font-bold text-gradient-gold">
                {stage === "revealed" ? `Congrats ${name}!` : "Pick one. Scratch it."}
              </h2>
              <p className="mt-1 text-xs text-foreground/60">
                {stage === "revealed"
                  ? "Tap your card to view your reward again."
                  : "Only ONE card can be scratched. Choose wisely ✨"}
              </p>
            </header>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {orderedGifts.map((g, i) => {
                const isWon = wonGift?.id === g.id;
                const revealed = stage === "revealed" && isWon;
                const locked = stage === "revealed" && !isWon;
                return (
                  <div
                    key={g.id}
                    onClick={() => {
                      if (revealed) setShowReveal(true);
                    }}
                  >
                    <ScratchCard
                      gift={g}
                      index={i}
                      number={i + 1}
                      locked={locked}
                      revealed={revealed}
                      disabled={stage === "revealed"}
                      onReveal={handleReveal}
                      onScratchSound={playScratch}
                    />
                  </div>
                );
              })}
            </div>

            {stage === "revealed" && (
              <div className="mt-6 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setShowReveal(true)}
                  className="rounded-xl bg-gradient-gold py-3 text-sm font-bold text-black shadow-gold active:scale-[0.98]"
                >
                  View My Card
                </button>
                <button
                  onClick={() => setShowOthers(true)}
                  className="rounded-xl glass-gold py-3 text-sm font-semibold text-gold active:scale-[0.98]"
                >
                  See Other Gifts
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <NameModal open={stage === "name"} onSubmit={handleNameSubmit} />

      <RevealModal
        open={showReveal && !!wonGift}
        gift={wonGift}
        userName={name}
        onClose={() => setShowReveal(false)}
        onViewOthers={() => {
          setShowReveal(false);
          setTimeout(() => setShowOthers(true), 200);
        }}
      />

      <OtherGifts
        open={showOthers}
        gifts={orderedGifts}
        wonId={wonGift?.id ?? ""}
        onClose={() => setShowOthers(false)}
      />

      <Footer />
    </main>
  );
}
