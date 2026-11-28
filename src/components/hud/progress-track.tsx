import { HudCard, cn } from "./hud-card";
import { useRideData } from "../../lib/ride-data";

export function ProgressTrack({ elapsed }: { elapsed: number }) {
  const { avgSpeed } = useRideData(elapsed, { hr: null, cadence: null, speed: null });
  const pct = Math.min(100, (elapsed / 1500) * 100);
  return (
    <HudCard className={cn("flex flex-col gap-1", "w-3/4")}>
      <span className="text-hud-text/70 text-xs uppercase">{elapsed}s · avg</span>
      <div className="relative h-2 rounded-full bg-hud-line/20">
        <div className="absolute inset-y-0 left-0 rounded-full bg-hud-accent transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-hud-text/70 text-xs">avg · {avgSpeed.toFixed(1)} mph</span>
    </HudCard>
  );
}
