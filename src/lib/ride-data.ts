'use client';

import { useEffect, useRef, useState } from 'react';

export type WorkoutSegment = {
  label: string;
  seconds: number;
  targetZone: 1 | 2 | 3 | 4 | 5;
  targetCadence: number;
};

export const MAX_HR = 190;

export const HR_ZONES = [
  { zone: 1, min: 0.5, max: 0.6, name: 'Recovery' },
  { zone: 2, min: 0.6, max: 0.7, name: 'Endurance' },
  { zone: 3, min: 0.7, max: 0.8, name: 'Tempo' },
  { zone: 4, min: 0.8, max: 0.9, name: 'Threshold' },
  { zone: 5, min: 0.9, max: 1, name: 'VO2 Max' },
] as const;

export function zoneForHr(hr: number) {
  const ratio = hr / MAX_HR;
  const match = HR_ZONES.find((z) => ratio < z.max);
  return match ? match.zone : 5;
}

function buildWorkout(): WorkoutSegment[] {
  const segments: WorkoutSegment[] = [
    { label: 'Warm-up', seconds: 300, targetZone: 2, targetCadence: 85 },
  ];
  for (let i = 1; i <= 4; i++) {
    segments.push(
      { label: `Interval ${i}`, seconds: 240, targetZone: 4, targetCadence: 95 },
      { label: `Recovery ${i}`, seconds: 120, targetZone: 2, targetCadence: 82 },
    );
  }
  segments.push({ label: 'Cool-down', seconds: 300, targetZone: 1, targetCadence: 78 });
  return segments;
}

export const WORKOUT = buildWorkout();
export const TOTAL_SECONDS = WORKOUT.reduce((sum, s) => sum + s.seconds, 0);

const ZONE_HR: Record<number, number> = { 1: 108, 2: 128, 3: 148, 4: 168, 5: 180 };

export function segmentAt(elapsed: number) {
  let start = 0;
  for (let i = 0; i < WORKOUT.length; i++) {
    const end = start + WORKOUT[i].seconds;
    if (elapsed < end) {
      return { index: i, segment: WORKOUT[i], start, end };
    }
    start = end;
  }
  const last = WORKOUT.length - 1;
  return { index: last, segment: WORKOUT[last], start: TOTAL_SECONDS - WORKOUT[last].seconds, end: TOTAL_SECONDS };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export type RideState = {
  elapsed: number;
  hr: number;
  cadence: number;
  speed: number;
  avgSpeed: number;
  samples: number;
  speedIsLive: boolean;
};

/** Readings from connected sensors. `null` means that sensor is not connected. */
export type LiveInputs = {
  hr: number | null;
  cadence: number | null;
  speed: number | null;
};

/**
 * Each metric uses only its own sensor's reading while that sensor is connected.
 * Metrics without a connected sensor fall back to simulated demo data.
 */
export function useRideData(startAt: number, live: LiveInputs) {
  const [state, setState] = useState<RideState>({
    elapsed: startAt,
    hr: 142,
    cadence: 88,
    speed: 19.4,
    avgSpeed: 19.4,
    samples: 1,
    speedIsLive: false,
  });
  const liveRef = useRef(live);

  useEffect(() => {
    liveRef.current = live;
  }, [live]);

  useEffect(() => {
    const id = setInterval(() => {
      setState((prev) => {
        const elapsed = Math.min(prev.elapsed + 1, TOTAL_SECONDS);
        const { segment } = segmentAt(elapsed);
        const targetHr = ZONE_HR[segment.targetZone];
        const hr = clamp(
          prev.hr + (targetHr - prev.hr) * 0.06 + (Math.random() - 0.5) * 2.2,
          80,
          MAX_HR,
        );
        const cadence = clamp(
          prev.cadence + (segment.targetCadence - prev.cadence) * 0.25 + (Math.random() - 0.5) * 4,
          0,
          130,
        );
        const speed = clamp(cadence * 0.22 + (Math.random() - 0.5) * 0.8, 0, 45);
        const liveSpeed = liveRef.current.speed;
        const speedIsLive = liveSpeed !== null;
        const effectiveSpeed = liveSpeed ?? speed;
        const sourceChanged = speedIsLive !== prev.speedIsLive;
        const samples = sourceChanged ? 1 : prev.samples + 1;
        const avgSpeed = sourceChanged
          ? effectiveSpeed
          : prev.avgSpeed + (effectiveSpeed - prev.avgSpeed) / samples;
        return { elapsed, hr, cadence, speed, avgSpeed, samples, speedIsLive };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return {
    elapsed: state.elapsed,
    avgSpeed: state.avgSpeed,
    hr: live.hr ?? state.hr,
    cadence: live.cadence ?? state.cadence,
    speed: live.speed ?? state.speed,
  };
}
