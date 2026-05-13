import { useEffect, useState } from "react";

function getNextBirthday() {
  // Chinu's birthday: June 27
  const now = new Date();
  const target = new Date(now.getFullYear(), 5, 27, 0, 0, 0);
  if (target.getTime() < now.getTime()) target.setFullYear(target.getFullYear() + 1);
  return target;
}

export function Countdown() {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const target = getNextBirthday();
  const diff = mounted && now ? Math.max(0, target.getTime() - now.getTime()) : 0;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const mins = Math.floor((diff / 60000) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  const items: [string, number][] = [
    ["Days", days],
    ["Hrs", hours],
    ["Min", mins],
    ["Sec", secs],
  ];

  return (
    <div className="flex justify-center gap-2">
      {items.map(([label, val]) => (
        <div
          key={label}
          className="glass-gold min-w-[60px] rounded-xl px-3 py-2 text-center"
        >
          <div className="text-xl font-bold text-gradient-gold tabular-nums">
            {String(val).padStart(2, "0")}
          </div>
          <div className="text-[10px] uppercase tracking-widest text-foreground/60">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
