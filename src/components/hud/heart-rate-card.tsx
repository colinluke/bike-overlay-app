'use client'

import { HudCard } from "./hud-card";
import { useHudSettings } from "../../lib/hud-settings";

export function HeartRateCard({ hr }: { hr: number }) {
  const { accent } = useHudSettings();
  return (
    <HudCard className={`flex items-center gap-3 text-xl font-bold ${accent}`}>
      <span className="text-hud-text">{Math.round(hr)}</span>
      <div className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
    </HudCard>
  );
}
