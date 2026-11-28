'use client'

import { HudCard } from "./hud-card";
import { useSensors, liveValue } from "../../lib/ble/sensors";

export function CadenceCard({ cadence }: { cadence: number }) {
  const live = useSensors();
  const liveVal = liveValue(live.slots.cadence);
  const shown = liveVal != null ? liveVal : cadence;
  return (
    <HudCard>
      <span className="text-hud-text">{Math.round(shown)}</span>
      <span className="text-[10px] uppercase text-hud-line-muted">spm</span>
    </HudCard>
  );
}
