'use client'

import { useHudSettings, type VideoSource } from "../../lib/hud-settings";
import { Play, Trash } from "../hud/icons";

export function videoLabel(video: VideoSource) {
  switch (video.kind) {
    case 'demo':
      return 'Demo'
    case 'none':
      return 'Off'
    default:
      return 'Custom'
  }
}

export function VideoDialog({ triggerClassName }: { triggerClassName?: string }) {
  const { video, showDemoVideo, hideVideo } = useHudSettings();
  return (
    <dialog>
      <button type="button" className={triggerClassName} aria-haspopup="dialog">
        {video.kind === 'none' ? <Trash className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        Video
        <span>{videoLabel(video)}</span>
      </button>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/10 backdrop-blur-xs">
        <div className="mt-8 mx-auto max-h-[calc(100%-var(--spacing))] w-full max-w-md rounded-2xl border border-hud-line p-6 text-zinc-100 shadow-lg transition-all">
          <h3 className="font-mono text-sm uppercase tracking-[0.2em]">Background video</h3>

          <ul className="mt-4 flex flex-col gap-2">
            {[
              { icon: 'Clapperboard', selected: video.kind === 'demo', onClick: () => { showDemoVideo() } },
              { icon: 'No video', selected: video.kind === 'none', onClick: () => { hideVideo() } },
              { icon: 'File', selected: video.kind === 'file', onClick: () => {} },
            ].map((row) => (
              <li key={row.icon}>
                <button type="button" onClick={row.onClick} disabled={!row.selected || row.icon !== 'No video'}>
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">{row.icon}</span>
                  <span className={row.selected ? 'text-hud-accent' : 'text-zinc-500'}>{row.icon}</span>
                </button>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-sm text-zinc-500">{videoLabel(video)}</p>
        </div>
      </div>
    </dialog>
  );
}
