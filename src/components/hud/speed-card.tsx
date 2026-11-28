import { HudCard } from "./hud-card";
import { useHudSettings } from "../../lib/hud-settings";
import { Play/* , X */ } from "./icons";

export function SpeedCard({ speed }: { speed: number }) {
  const { accent } = useHudSettings();
  return (
    <HudCard className={`relative overflow-hidden ${accent}`}>
      <span className="text-hud-text">{speed.toFixed(1)}</span>
      <div className="absolute left-0 top-0 h-full w-1 animate-road" style={{ background: accent }} />
      <button type="button" onClick={() => useHudSettings().showDemoVideo()} className="absolute right-2 top-2 text-xs text-hud-text/70 hover:text-hud-accent">
        <Play />
        <span>{speed ? "Pause" : "Start demo"}</span>
      </button>
      <button type="button" onClick={() => useHudSettings().hideVideo()} className="absolute right-4 top-2 text-xs text-hud-text/70 hover:text-hud-accent">
       {/*  <X /> */}
      </button>
    </HudCard>
  );
}
