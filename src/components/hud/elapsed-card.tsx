import { HudCard } from "./hud-card";

export function ElapsedCard({ elapsed, remaining }: { elapsed: number; remaining: number }) {
  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = Math.floor(elapsed % 60);
  return (
    <HudCard>
      <span className="text-hud-text">
        {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </span>
      <span className="text-[10px] uppercase text-hud-line-muted">Elapsed · {remaining}s left</span>
    </HudCard>
  );
}
