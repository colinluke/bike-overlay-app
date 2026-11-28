import { HudCard, HudButton } from "./hud-card";
import { useSensors, liveValue } from "../../lib/ble/sensors";
import { useRideData, HR_ZONES, zoneForHr } from "../../lib/ride-data";
import { Settings, Video } from "./icons";
import { useHudSettings } from "../../lib/hud-settings";


export function TopBar() {
  const { hr } = useRideData(0, { hr: null, cadence: null, speed: null });
  const zone = zoneForHr(hr);
  const zoneName = HR_ZONES[zone - 1].name;
  const { slots, connect, disconnect, supported } = useSensors();
  const { setIsSettingsOpen, setIsVideoOpen } = useHudSettings();

  return (
    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex w-full max-w-7xl items-center justify-between gap-2 px-2 py-2">
      <div className="flex items-center gap-1">
        {supported && (
          <>
            <SensorTile kind="hrm" status={slots.hrm.status} connected={liveValue(slots.hrm)} />
            <SensorTile kind="speed" status={slots.speed.status} connected={liveValue(slots.speed)} />
            <SensorTile kind="cadence" status={slots.cadence.status} connected={liveValue(slots.cadence)} />
          </>
        )}
      </div>

      <HudCard>
        <span className="text-hud-text">{Math.round(hr)}</span>
        <span className="text-[10px] uppercase text-hud-line-muted">BPM · {zoneName}</span>
      </HudCard>

      <div className="flex items-center gap-1">
        <HudButton size="sm" onClick={() => setIsSettingsOpen(true)} title="Settings">
          <Settings />
        </HudButton>
        <HudButton size="sm" onClick={() => setIsVideoOpen(true)} title="Video">
          <Video />
        </HudButton>
        <HudButton size="sm" disabled={!supported} onClick={() => connect("hrm")}>HR</HudButton>
        <HudButton size="sm" disabled={!supported} onClick={() => disconnect("hrm")}>HR Off</HudButton>
        <HudButton size="sm" disabled={!supported} onClick={() => connect("cadence")}>CAD</HudButton>
        <HudButton size="sm" disabled={!supported} onClick={() => connect("speed")}>SPD</HudButton>
      </div>
    </div>
  );
}

function SensorTile({ kind, status, connected }: { kind: "hrm" | "speed" | "cadence"; status: string; connected: number | null }) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-hud-line bg-black/50 px-2 py-1 text-xs backdrop-blur-md">
      <span className="uppercase text-hud-text/80">{kind}</span>
      <span className="w-2 h-2 rounded-full" data-status={status} />
      <span className="text-hud-text/70">{connected == null ? "—" : `${connected}`}</span>
    </div>
  );
}
