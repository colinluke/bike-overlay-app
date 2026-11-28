'use client'

import { HudCard } from "./hud-card";
import { useHudSettings } from "../../lib/hud-settings";
import { Play, Trash } from "./icons";

export function BackgroundFeed() {
  const { showDemoVideo, hideVideo } = useHudSettings();
  return (
    <HudCard className="relative overflow-hidden h-32">
      <div className="absolute left-0 top-0 h-full w-2 animate-road" style={{ background: "#c9a7ff" }} />
      <div className="absolute right-0 top-0 h-full w-2 animate-road" style={{ background: "#ff6ec7" }} />
      <button type="button" onClick={() => showDemoVideo()} className="absolute left-4 top-4 text-hud-text/70 hover:text-hud-accent">
        <Play />
      </button>
      <button type="button" onClick={() => hideVideo()} className="absolute right-4 top-4 text-hud-text/70 hover:text-hud-accent">
        <Trash />
      </button>
    </HudCard>
  );
}
