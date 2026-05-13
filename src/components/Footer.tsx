import { Instagram, Github, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative mt-16 px-6 py-10 text-center">
      <div className="mx-auto max-w-md glass rounded-2xl px-6 py-6">
        <p className="text-sm text-foreground/80">
          Made with <span className="text-rose-400">❤️</span> for{" "}
          <span className="text-gradient-gold font-semibold">Chinu's Birthday</span>
        </p>
        <div className="mt-4 flex justify-center gap-4">
          {[
            { Icon: Instagram, href: "#", label: "Instagram" },
            { Icon: Github, href: "#", label: "GitHub" },
            { Icon: Linkedin, href: "#", label: "LinkedIn" },
          ].map(({ Icon, href, label }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              className="grid h-10 w-10 place-items-center rounded-full glass-gold text-gold transition hover:scale-110 hover:glow-gold"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
