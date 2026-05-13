import ipadImg from "@/assets/gifts/ipad.jpg";
import djiImg from "@/assets/gifts/dji.jpg";
import ktmImg from "@/assets/gifts/ktm.jpg";
import nikeImg from "@/assets/gifts/nike.jpg";
import axorImg from "@/assets/gifts/axor.jpg";
import nothingImg from "@/assets/gifts/nothing.jpg";
import blessingImg from "@/assets/gifts/blessing.jpg";
import goaImg from "@/assets/gifts/goa.jpg";
import ps5Img from "@/assets/gifts/ps5.jpg";
import secretImg from "@/assets/gifts/secret.jpg";

export type Gift = {
  id: string;
  name: string;
  emoji: string;
  image: string;
  tagline: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  weight: number;
  gradient: string;
};

export const GIFTS: Gift[] = [
  { id: "ipad", name: "iPad A16", emoji: "📱", image: ipadImg, tagline: "Power in your hands", rarity: "epic", weight: 4, gradient: "from-slate-300 to-slate-500" },
  { id: "dji", name: "DJI Osmo Action 6", emoji: "🎥", image: djiImg, tagline: "Capture every adventure", rarity: "epic", weight: 4, gradient: "from-orange-400 to-rose-500" },
  { id: "ktm", name: "KTM Duke 250", emoji: "🏍️", image: ktmImg, tagline: "Ready to race", rarity: "legendary", weight: 1, gradient: "from-orange-500 to-red-600" },
  { id: "nike", name: "Nike Dunk Low Retro", emoji: "👟", image: nikeImg, tagline: "Step in style", rarity: "rare", weight: 8, gradient: "from-red-400 to-pink-500" },
  { id: "axor", name: "Axor Helmet", emoji: "🪖", image: axorImg, tagline: "Ride protected", rarity: "rare", weight: 10, gradient: "from-zinc-400 to-zinc-700" },
  { id: "nothing", name: "Nothing… Better Luck Next Time", emoji: "😭", image: nothingImg, tagline: "Empty box, full heart", rarity: "common", weight: 12, gradient: "from-zinc-600 to-zinc-900" },
  { id: "blessing", name: "Blessing", emoji: "❤️", image: blessingImg, tagline: "Worth more than anything", rarity: "common", weight: 25, gradient: "from-rose-400 to-pink-600" },
  { id: "goa", name: "Goa Trip", emoji: "🌴", image: goaImg, tagline: "Sun, sand & memories", rarity: "epic", weight: 6, gradient: "from-cyan-400 to-emerald-500" },
  { id: "ps5", name: "PlayStation 5", emoji: "🎮", image: ps5Img, tagline: "Play has no limits", rarity: "legendary", weight: 2, gradient: "from-blue-400 to-indigo-600" },
  { id: "secret", name: "Secret Surprise Box", emoji: "🎁", image: secretImg, tagline: "Mystery awaits...", rarity: "rare", weight: 15, gradient: "from-fuchsia-400 to-purple-600" },
];

export const RARITY_LABEL: Record<Gift["rarity"], string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

export const RARITY_COLOR: Record<Gift["rarity"], string> = {
  common: "text-zinc-300",
  rare: "text-cyan-300",
  epic: "text-fuchsia-300",
  legendary: "text-amber-300",
};

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickWeighted(): Gift {
  const total = GIFTS.reduce((s, g) => s + g.weight, 0);
  let r = Math.random() * total;
  for (const g of GIFTS) {
    if ((r -= g.weight) <= 0) return g;
  }
  return GIFTS[0];
}
