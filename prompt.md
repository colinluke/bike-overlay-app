Create a modern, high-contrast, dark-mode cycling HUD dashboard overlay built with React, Tailwind CSS, and lucide-react icons. 

The application needs to be divided into two structural sections:
1. BACKGROUND LAYER: A full-screen placeholder container designed to simulate a video feed (like a streaming YouTube bike trainer video). Make this container semi-transparent or use a backdrop blur effect so the HUD text floats clearly on top of moving video.
2. FOREGROUND LAYER: A absolute-positioned heads-up-display grid containing technical cycling metrics.

Apply a strict "Black and Red" aesthetic (deep charcoal/black panels, subtle dark borders, and bright neon-red/crimson accent colors for critical numbers, data points, and active states).

The HUD layout must feature:
- TOP BAR: A clean layout showing current connection states for "Bluetooth HRM" and "Cycling Speed/Cadence (CSC)" sensors with animated active pulse indicators. Also include a small clock and a custom video toggle button.
- MAIN DISPLAY PANELS (Data Cards with thin borders and minimal padding):
  - Heart Rate (BPM) with an active pulse icon and a small target zone indicator.
  - Cadence (RPM) with a smooth dial or percentage tracking element.
  - Current Speed (MPH) displayed in large, ultra-bold typography.
  - Elasped Time counter with a running stopwatch visual.
- BOTTOM LAYER: A minimalist horizontal progress track indicating interval completion or workout duration.

Ensure all component modules use standard Tailwind utility classes, look razor-sharp on an iPad or laptop screen viewed from a distance, and export clean, modular React component code.
