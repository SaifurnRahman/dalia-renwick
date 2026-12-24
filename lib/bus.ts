// Shared state between the pages and the 3D map. No three.js in here, so pages stay light.
export type Cam = {
  x: number; z: number; y: number;
  dist: number; tilt: number; az: number;
  sx: number; sy: number;      // lens shift, share of the screen
  seam: number;                // how much of the portrait is photo (1.3 is all of it)
  fig: number;                 // is she on this part of the map at all (0 open water, 1 there)
  mist: number;                // haze over the land
  route: number;               // how far the magenta route is drawn
};
export type CamKey = Cam & { m?: Partial<Cam> };

const base: Cam = { x: 0, z: 45, y: 4, dist: 118, tilt: 0, az: 0, sx: 0, sy: 0, seam: 1.3, fig: 0, mist: 0.5, route: 0 };
const k = (c: Partial<CamKey>): CamKey => ({ ...base, ...c });

export const CAMS: Record<string, CamKey> = {
  hero:   k({ z: 40.5, dist: 110, tilt: 2, sx: 0.23, sy: 0.0, seam: 0.68, fig: 1, mist: 0.55, route: 0.04, m: { dist: 178, sx: 0.0, sy: 0.165, z: 41 } }),
  ridge:  k({ z: 38, dist: 84, tilt: 3, sx: 0.23, sy: -0.01, fig: 1, mist: 0.2, route: 0.14, m: { dist: 146, sx: 0, sy: 0.175, z: 38 } }),
  talk1:  k({ x: 30, z: -14, y: 5, dist: 62, tilt: 58, az: 16, sx: 0.2, sy: -0.02, mist: 0, route: 0.3, m: { dist: 84, sx: 0, sy: 0.22 } }),
  talk2:  k({ x: -32, z: -40, y: 6, dist: 62, tilt: 60, az: -14, sx: -0.2, sy: -0.02, mist: 0, route: 0.44, m: { dist: 86, sx: 0, sy: 0.22 } }),
  talk3:  k({ x: 28, z: -70, y: 5, dist: 64, tilt: 58, az: 20, sx: 0.2, sy: -0.02, mist: 0, route: 0.58, m: { dist: 86, sx: 0, sy: 0.22 } }),
  dates:  k({ x: -8, z: -62, y: 0, dist: 128, tilt: 16, az: 6, mist: 0.25, route: 0.64, m: { dist: 170 } }),
  about:  k({ x: -22, z: -2, y: 2, dist: 96, tilt: 34, az: -16, mist: 0.2, route: 0.7, m: { dist: 116 } }),
  end:    k({ z: 40.5, dist: 108, tilt: 0, az: 0, sx: 0.24, fig: 1, mist: 0.4, route: 0.74, m: { dist: 172, sx: 0, sy: 0.17 } }),
  // booking stops
  book:     k({ x: -46, z: 34, y: 2, dist: 72, tilt: 34, az: -12, sx: 0.12, mist: 0.15, route: 0.76, m: { dist: 96, sx: 0 } }),
  held:     k({ x: -50, z: 2, y: 3, dist: 56, tilt: 54, az: 22, sx: 0.24, sy: -0.03, mist: 0, route: 0.82, m: { dist: 80, sx: 0, sy: 0.2 } }),
  details:  k({ x: -54, z: -30, y: 2, dist: 70, tilt: 38, az: 8, sx: 0.2, mist: 0.1, route: 0.86, m: { dist: 96, sx: 0 } }),
  proposal: k({ x: -40, z: -64, y: 2, dist: 82, tilt: 24, az: -10, mist: 0.15, route: 0.9, m: { dist: 110 } }),
  agreement:k({ x: -6, z: -82, y: 2, dist: 78, tilt: 30, az: 12, mist: 0.15, route: 0.93, m: { dist: 110 } }),
  pay:      k({ x: 34, z: -86, y: 2, dist: 70, tilt: 36, az: -16, mist: 0.1, route: 0.96, m: { dist: 100 } }),
  booked:   k({ x: 54, z: -56, y: 4, dist: 58, tilt: 58, az: -26, sx: 0.24, sy: -0.03, mist: 0, route: 1.02, m: { dist: 84, sx: 0, sy: 0.22 } }),
};

export const NUM_KEYS = ["x", "z", "y", "dist", "tilt", "az", "sx", "sy", "seam", "fig", "mist", "route"] as const;

/** She fades before the camera leans over, and comes back only once it is level again, so her face is never seen at an angle. */
const figEase = (a: number, b: number, t: number) => { const u = b < a ? Math.min(1, t * 3.4) : Math.max(0, (t - 0.7) / 0.3); return u * u * (3 - 2 * u); };

type Listener = () => void;
export const bus = {
  target: { ...CAMS.hero } as CamKey,
  ready: false,
  listeners: new Set<Listener>(),
  set(c: CamKey) { bus.target = c; bus.listeners.forEach((l) => l()); },
  go(name: string) { if (CAMS[name]) bus.set(CAMS[name]); },
  mix(a: string, b: string, t: number) {
    const A = CAMS[a], B = CAMS[b]; if (!A || !B) return;
    const e = t * t * (3 - 2 * t);
    const out: any = {}, m: any = {};
    for (const n of NUM_KEYS) {
      out[n] = A[n] + (B[n] - A[n]) * (n === "fig" ? figEase(A.fig, B.fig, t) : e);
      const f = n === "fig" ? figEase(A.fig, B.fig, t) : e;
      const am = A.m?.[n] ?? A[n], bm = B.m?.[n] ?? B[n];
      m[n] = am + (bm - am) * f;
    }
    out.m = m; bus.set(out);
  },
};
