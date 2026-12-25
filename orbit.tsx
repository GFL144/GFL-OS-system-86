import { memo, useRef } from "react";

const LAND: [number, number][][] = [
  [
    [70, -165], [68, -138], [71, -100], [64, -70], [52, -56], [47, -53], [44, -66], [30, -81],
    [25, -80], [26, -97], [19, -96], [16, -88], [21, -106], [32, -117], [49, -125], [60, -140],
    [66, -168],
  ],
  [
    [12, -72], [8, -60], [4, -51], [-8, -35], [-18, -40], [-28, -48], [-40, -62], [-52, -70],
    [-55, -68], [-45, -74], [-22, -70], [-5, -81], [2, -78], [10, -76],
  ],
  [
    [32, -10], [36, -6], [36, 10], [32, 32], [20, 38], [10, 44], [-2, 42], [-15, 40], [-28, 32],
    [-34, 20], [-34, 18], [-18, 12], [4, 8], [5, -8], [16, -17], [22, -17], [32, -10],
  ],
  [
    [36, -9], [44, -9], [48, -5], [52, 2], [56, 8], [60, 5], [64, 12], [70, 26], [60, 28],
    [54, 14], [46, 14], [41, 28], [36, 22], [36, 0],
  ],
  [
    [8, 78], [22, 72], [28, 68], [22, 88], [8, 98], [1, 104], [12, 109], [22, 114], [40, 120],
    [52, 142], [60, 160], [66, 170], [70, 140], [72, 100], [66, 70], [60, 50], [50, 40],
    [40, 48], [30, 48], [26, 56], [22, 58], [12, 44], [8, 78],
  ],
  [
    [-14, 125], [-12, 136], [-14, 145], [-22, 150], [-32, 152], [-35, 140], [-34, 128],
    [-26, 114], [-18, 122],
  ],
  [
    [82, -55], [80, -22], [74, -20], [68, -28], [70, -50], [76, -68], [82, -62],
  ],
];

function rad(deg: number) {
  return (deg * Math.PI) / 180;
}

function project(lat: number, lon: number, lat0: number, lon0: number) {
  const φ = rad(lat);
  const λ = rad(lon - lon0);
  const φ0 = rad(lat0);
  const cosφ = Math.cos(φ);
  const sinφ = Math.sin(φ);
  const cosλ = Math.cos(λ);
  const sinλ = Math.sin(λ);
  return {
    x: cosφ * sinλ,
    y: Math.cos(φ0) * sinφ - Math.sin(φ0) * cosφ * cosλ,
    z: Math.sin(φ0) * sinφ + Math.cos(φ0) * cosφ * cosλ,
  };
}

function sunPosition(date: Date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = (date.getTime() - start) / 86_400_000;
  const decl = -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365);
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  let lon = 15 * (12 - hours);
  while (lon > 180) lon -= 360;
  while (lon < -180) lon += 360;
  return { lat: decl, lon };
}

function nightPath(lat0: number, lon0: number, cx: number, cy: number, radius: number) {
  const sun = sunPosition(new Date());
  const s = project(sun.lat, sun.lon, lat0, lon0);
  const cols = 56;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= cols; i += 1) {
    const x = -1 + (2 * i) / cols;
    const half = Math.sqrt(Math.max(0, 1 - x * x));
    let low = Number.POSITIVE_INFINITY;
    let high = Number.NEGATIVE_INFINITY;
    for (let k = 0; k <= 24; k += 1) {
      const y = -half + (2 * half * k) / 24;
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      if (x * s.x + y * s.y + z * s.z < 0) {
        low = Math.min(low, y);
        high = Math.max(high, y);
      }
    }
    if (!Number.isFinite(low)) continue;
    top.push(`${(cx + x * radius).toFixed(1)} ${(cy - high * radius).toFixed(1)}`);
    bot.push(`${(cx + x * radius).toFixed(1)} ${(cy - low * radius).toFixed(1)}`);
  }
  if (top.length < 2) return "";
  return `M ${top.join(" L ")} L ${bot.reverse().join(" L ")} Z`;
}

function projectPoint(
  lat: number,
  lon: number,
  lat0: number,
  lon0: number,
  cx: number,
  cy: number,
  radius: number,
) {
  const p = project(lat, lon, lat0, lon0);
  return { ...p, sx: cx + p.x * radius, sy: cy - p.y * radius };
}

function coast(
  poly: [number, number][],
  lat0: number,
  lon0: number,
  cx: number,
  cy: number,
  radius: number,
) {
  const pts = poly.map(([lat, lon]) => projectPoint(lat, lon, lat0, lon0, cx, cy, radius));
  if (pts.every((p) => p.z > 0.08)) {
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.sx.toFixed(1)} ${p.sy.toFixed(1)}`).join("");
    return { d: `${d}Z`, fill: true };
  }
  let d = "";
  let drawing = false;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    const prev = i > 0 ? pts[i - 1] : null;
    const near = prev ? prev.x * p.x + prev.y * p.y + prev.z * p.z > 0.92 : false;
    if (p.z <= 0.06 || (prev && !near)) {
      drawing = false;
      continue;
    }
    d += `${drawing ? "L" : "M"}${p.sx.toFixed(1)} ${p.sy.toFixed(1)}`;
    drawing = true;
  }
  return { d, fill: false };
}

function graticule(lat0: number, lon0: number, cx: number, cy: number, radius: number) {
  const lines: string[] = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const pts: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 8) pts.push([lat, lon]);
    lines.push(coast(pts, lat0, lon0, cx, cy, radius).d);
  }
  for (let lon = -180; lon < 180; lon += 30) {
    const pts: [number, number][] = [];
    for (let lat = -80; lat <= 80; lat += 8) pts.push([lat, lon]);
    lines.push(coast(pts, lat0, lon0, cx, cy, radius).d);
  }
  return lines;
}

function OrbitBase({ lat, lon }: { lat: number; lon: number }) {
  const trail = useRef<{ lat: number; lon: number }[]>([]);
  const last = trail.current.at(-1);
  if (!last || Math.abs(lat - last.lat) > 0.05 || Math.abs(lon - last.lon) > 0.05) {
    trail.current = [...trail.current, { lat, lon }].slice(-8);
  }

  const cx = 80;
  const cy = 80;
  const radius = 70;
  const night = nightPath(lat, lon, cx, cy, radius);
  const grid = graticule(lat, lon, cx, cy, radius);
  const lands = LAND.map((poly) => coast(poly, lat, lon, cx, cy, radius));
  const track = coast(
    trail.current.map((point) => [point.lat, point.lon]),
    lat,
    lon,
    cx,
    cy,
    radius,
  ).d;

  return (
    <svg viewBox="0 0 160 160" className="mx-auto h-52 w-52 max-w-full" role="img" aria-label="Tracking plot of the International Space Station">
      <defs>
        <radialGradient id="ocean" cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor="#2f6ea8" />
          <stop offset="58%" stopColor="#163e6b" />
          <stop offset="100%" stopColor="#071525" />
        </radialGradient>
        <clipPath id="disk">
          <circle cx={cx} cy={cy} r={radius} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={radius + 5} fill="none" stroke="var(--color-gold)" strokeOpacity="0.45" />
      <circle cx={cx} cy={cy} r={radius} fill="url(#ocean)" />
      <g clipPath="url(#disk)">
        {lands.map((land, index) => (
          <path
            key={index}
            d={land.d}
            fill={land.fill ? "#7d9a6a" : "none"}
            fillOpacity="0.92"
            stroke="#c5d7b0"
            strokeWidth="0.7"
          />
        ))}
        {night ? <path d={night} fill="#05060c" opacity="0.55" /> : null}
        {grid.map((d, index) => (
          <path key={index} d={d} fill="none" stroke="#d7e6f5" strokeOpacity="0.35" strokeWidth="0.45" />
        ))}
        {track ? (
          <path d={track} fill="none" stroke="var(--color-gold)" strokeOpacity="0.7" strokeWidth="0.8" />
        ) : null}
      </g>
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--color-gold)" strokeOpacity="0.8" />
      <path d={`M${cx - 7} ${cy}H${cx - 2}M${cx + 2} ${cy}H${cx + 7}M${cx} ${cy - 7}V${cy - 2}M${cx} ${cy + 2}V${cy + 7}`} stroke="var(--color-gold)" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r="2.4" fill="var(--color-gold)" />
      <text x={cx + 8} y={cy - 6} fill="var(--color-gold)" fontSize="7" fontFamily="ui-monospace, monospace">
        ISS
      </text>
    </svg>
  );
}

export const Orbit = memo(OrbitBase);
