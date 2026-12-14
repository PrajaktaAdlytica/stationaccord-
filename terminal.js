// A parallel projection lets the construction lines stay on the same axes as the model.
// X crosses the track, Y is up, +Z goes into the shed.
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
const pi = Math.PI;
const ink = "#0e2825",
  glass = "#20403b",
  pine = "#15342f",
  edge = "#97afa0",
  chalk = "#ffefd0",
  gold = "#ff9650";
export function terminal(section, request, signal) {
  const el = section.querySelector("canvas"),
    ctx = el.getContext("2d");
  if (!ctx) return () => false;
  const replay = section.querySelector(".redraw");
  let began = 0,
    last = 0,
    phase = -1,
    x = 0,
    y = 0,
    u = 0,
    v = 0,
    prior = "",
    paused = false;
  const opts = { signal, passive: true };
  section.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || paused) return;
      const b = section.getBoundingClientRect();
      u = clamp((e.clientX - b.left) / b.width) * 2 - 1;
      v = 2 * clamp((e.clientY - b.top) / b.height) - 1;
      request();
    },
    opts,
  );
  section.addEventListener(
    "pointerleave",
    () => {
      u = v = 0;
      request();
    },
    opts,
  );
  replay.addEventListener(
    "click",
    () => {
      began = performance.now();
      prior = "";
      request();
    },
    { signal },
  );
  return (t, still) => {
    const b = el.getBoundingClientRect();
    paused = still;
    if (replay.hidden !== still) replay.hidden = still;
    if (b.top >= innerHeight || b.bottom < 0 || !b.width) return false;
    const vis = clamp((innerHeight - b.top) / b.height);
    if (!began && vis > 0.22) began = t;
    const mix = 1 - Math.exp(-Math.min(75, t - last) / 115);
    last = t;
    x += mix * (u - x);
    y += mix * (v - y);
    const scroll = clamp((innerHeight - b.top) / (innerHeight + b.height));
    phase = still ? 1 : began ? clamp((t - began) / 2850) : 0;
    const yaw = still
      ? 0.674
      : 0.5 + 0.36 * scroll + 0.073 * x - 0.14 * (1 - smooth(phase));
    const pitch = still
      ? 0.35
      : 0.43 - 0.15 * scroll - 0.044 * y + 0.13 * (1 - smooth(phase));
    const dpr = Math.min(2, devicePixelRatio || 1, 2200 / b.width);
    const size = [Math.round(b.width * dpr), Math.round(b.height * dpr)];
    const stamp = [
      ...size,
      phase.toFixed(4),
      yaw.toFixed(4),
      pitch.toFixed(4),
    ].join("/");
    if (stamp !== prior) {
      prior = stamp;
      if (el.width !== size[0] || el.height !== size[1]) {
        el.width = size[0];
        el.height = size[1];
      }
      draw(ctx, size[0], size[1], phase, yaw, pitch, dpr);
    }
    return (
      !still &&
      ((began && phase < 1) || Math.abs(x - u) + Math.abs(y - v) > 0.002)
    );
  };
}
function draw(c, w, h, t, angle, pitch, dpr) {
  const C = Math.cos(angle),
    S = Math.sin(angle),
    D = Math.cos(pitch),
    H = Math.sin(pitch);
  const unit = Math.min(w / 18.5, h / (15.9 + 2.8 * (1 - smooth(t)))),
    hair = Math.max(0.55 * dpr, 0.018 * unit);
  const project = ([x, y, z]) => [
    w * 0.485 + unit * (C * x + S * z),
    h * 0.51 + unit * ((x * S - z * C) * H + (3.15 - y) * D),
  ];
  const map = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const arc = (r, z, from = 0, to = pi, cy = 3.55, num = 40, cx = 0) =>
    map(num + 1, (i) => {
      const a = from + ((to - from) * i) / num;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a), z];
    });
  const flat = (x, X, z, Z, y) => [
    [x, y, z],
    [X, y, z],
    [X, y, Z],
    [x, y, Z],
  ];
  const front = (x, X, y, Y, z) => [
    [x, y, z],
    [X, y, z],
    [X, Y, z],
    [x, Y, z],
  ];
  const wall = (x, y, Y, z, Z) => [
    [x, y, z],
    [x, y, Z],
    [x, Y, Z],
    [x, Y, z],
  ];
  c.clearRect(0, 0, w, h);
  c.lineJoin = "round";
  c.lineCap = "round";
  let opacity = 1,
    material = 1,
    lift = 0;
  function stage(at, travel = 0, duration = 0.22) {
    opacity = smooth((t - at) / 0.107);
    material = smooth((t - at - 0.076) / duration);
    lift = travel * (1 - material) ** 2;
  }
  function pen(
    points,
    stroke = edge,
    weight = 1,
    alpha = 1,
    fill = null,
    close = false,
  ) {
    if (!opacity || !points.length) return;
    c.beginPath();
    for (let i = 0; i < points.length; i++) {
      const [a, b] = project(points[i]);
      if (i) c.lineTo(a, b - lift * unit);
      else c.moveTo(a, b - lift * unit);
    }
    if (close) c.closePath();
    if (fill && material) {
      c.globalAlpha = opacity * material * alpha;
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = hair * weight;
      c.globalAlpha = opacity * alpha;
      c.stroke();
    }
  }
  const line = (a, b, col, k, alpha) => pen([a, b], col, k, alpha);
  const face = (pts, fill, col = edge, weight = 1, alpha = 1) =>
    pen(pts, col, weight, alpha, fill, true);
  const box = (x, X, y, Y, z, Z, main = glass, rim = edge, roof = pine) => {
    face(wall(X, y, Y, z, Z), main, rim);
    face(front(x, X, y, Y, z), ink, rim);
    face(flat(x, X, z, Z, Y), roof, rim);
  };
  function spot(pt, r, fill, edge = null, a = 1) {
    const [x, y] = project(pt);
    c.beginPath();
    c.arc(x, y - unit * lift, r * unit, 0, pi * 2);
    c.globalAlpha = opacity * a;
    c.fillStyle = fill;
    c.fill();
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = hair * 1.4;
      c.stroke();
    }
  }
  // Datum lines, compass construction and gauge ticks remain visible beyond the model.
  for (let i = -13; i <= 13; i++) {
    line([i, 0, -16], [i, 0, 16], edge, 0.8, i % 5 ? 0.14 : 0.28);
    line([-16, 0, i], [16, 0, i], edge, 0.8, i % 5 ? 0.14 : 0.28);
  }
  for (let z of [-2.7, 6.9]) {
    c.setLineDash([4 * hair, 6 * hair]);
    for (let x of [-4.8, 0, 4.8]) line([x, -1, z], [x, 10, z], edge, 1, 0.54);
    for (let y of [0, 3.55, 8.35]) line([-8, y, z], [8, y, z], edge, 1, 0.55);
    pen(arc(4.8, z, -0.5, pi + 0.5), edge, 1, 0.72);
    c.setLineDash([]);
    for (let x of [-4.8, 4.8, 0]) {
      line([x - 0.13, 8.35, z], [x + 0.13, 8.35, z], chalk, 1, 0.66);
      line([x, 8.22, z], [x, 8.48, z], chalk, 1, 0.66);
    }
  }
  line([6.28, 0, -6.9], [6.28, 0, 7.8], chalk, 1, 0.48);
  for (let i = -32; i <= 35; i++)
    line(
      [6.28, 0, i / 5],
      [6.28 + (i % 5 ? 0.09 : 0.21), 0, i / 5],
      chalk,
      1,
      0.51,
    );
  const wire = smooth(t / 0.31);
  // First the pen traces the arch. Uprights and trusses share the final radius.
  for (let i = 0; i <= 6; i++) {
    const z = -2.7 + i * 1.6;
    const p = smooth((t + 0.09 - 0.036 * i) / 0.31);
    pen(
      [[4.8, 0, z], ...arc(4.8, z, 0, p * pi)],
      chalk,
      1.28,
      (0.97 - 0.67 * wire) * p,
    );
    line([-4.8, 0, z], [-4.8, p * 3.55, z], chalk, 1, 0.42);
  }
  stage(0.005, -0.42);
  box(-5.32, 5.32, -0.5, -0.22, -6.1, 7.35, ink, edge, pine);
  box(0.23, 5.32, -0.22, 0.2, -6.1, 7.35, glass, edge, "#22423b");
  box(-5.32, -3.5, -0.22, 0.2, -6.1, 7.35);
  for (let i = -6; i <= 7; i++)
    line([0.24, 0.204, i], [5.32, 0.204, i], edge, 0.85, 0.55);
  for (let i = 1; i <= 5; i++)
    line([i, 0.204, -6], [i, 0.204, 7.35], edge, 0.8, 0.42);
  for (let i = -21; i <= 15; i++) {
    const z = i * 0.45;
    line([-3.34, -0.16, z], [-0.04, -0.16, z], edge, 2, 0.77);
  }
  for (let x of [-2.59, -0.9]) {
    line([x, -0.08, -11], [x, -0.08, 8], chalk, 2.6);
    line([x + 0.12, -0.15, -11], [x + 0.12, -0.15, 8], edge, 0.9);
  }
  for (const x of [0.45, 0.56, -3.77])
    line([x, 0.21, -6], [x, 0.21, 7.28], chalk, 1.1);
  // Far wall and the steel runners.
  stage(0.095, 0.55);
  face(
    [[-4.8, 0, 6.9], [4.8, 0, 6.9], ...arc(4.8, 6.9)],
    "#12302a",
    edge,
    1,
    0.84,
  );
  for (let i = -8; i < 9; i++)
    line(
      [i * 0.52, 0, 6.9],
      [i * 0.52, 3.55 + Math.sqrt(4.8 ** 2 - (i * 0.52) ** 2), 6.9],
      edge,
      0.87,
      0.78,
    );
  for (let i = 1; i < 9; i++)
    line([-4.8, i * 0.85, 6.9], [4.8, i * 0.85, 6.9], edge, 0.9, 0.66);
  face(wall(-4.8, 0.2, 3.52, -2.7, 6.9), glass);
  for (let i = 0; i <= 6; i++) {
    const z = -2.7 + i * 1.6;
    box(-4.94, -4.69, 0.19, 3.6, z, z + 0.16, ink, chalk);
    line([-4.7, 1.6, z], [-4.7, 3.52, z + 1.6]);
  }
  // A two-car suburban train emerges from the shed.
  const roll = smooth((t - 0.31) / 0.57);
  const z0 = -2.9 - 2.05 * roll;
  stage(0.245, 0.42);
  const left = -3.13,
    right = -0.39;
  for (let i = 1; i >= 0; i--) {
    const z = z0 + 6.09 * i,
      end = z + 5.96;
    for (let a of [0.78, 1.38, 4.54, 5.14])
      spot([right - 0.12, 0.18, z + a], 0.213, ink, edge);
    box(left + 0.1, right - 0.1, 0.22, 0.5, z + 0.1, end - 0.1, ink);
    face(wall(right, 0.5, 2.55, z, end), "#aec2af", chalk);
    face(wall(right, 0.78, 1.1, z, end), gold, null);
    face(wall(right, 1.4, 2.34, z, end), ink, null);
    for (let n = 0; n < 8; n++) {
      let a = z + 0.14 + n * 0.715;
      if (n === 1 || n === 6) {
        face(wall(right, 0.53, 2.36, a, a + 0.66), pine, chalk);
        line([right, 0.54, a + 0.33], [right, 2.37, a + 0.33], edge);
        for (let m of [0, 0.32])
          face(
            wall(right, 1.47, 2.19, a + 0.06 + m, a + 0.27 + m),
            "#d6c592",
            null,
          );
      } else
        face(
          wall(right, 1.53, 2.2, a, a + 0.57),
          n % 3 ? "#567873" : "#ffe2a3",
          edge,
        );
    }
    face(
      [
        [left, 2.53, z],
        [right, 2.53, z],
        [right, 2.53, end],
        [left, 2.53, end],
      ],
      glass,
    );
    face(
      [
        [right, 2.53, z],
        [right - 0.23, 2.83, z],
        [right - 0.23, 2.83, end],
        [right, 2.53, end],
      ],
      edge,
      chalk,
    );
    face(flat(left + 0.23, right - 0.23, z, end, 2.83), "#537267", chalk);
    for (let j = 0; j < 4; j++)
      line(
        [left + 0.34 + j * 0.29, 2.84, z],
        [left + 0.34 + j * 0.29, 2.84, end],
        edge,
        0.95,
      );
    box(-2.23, -1.11, 2.83, 2.98, z + 2.2, z + 3.54, glass);
    face(
      [
        [left, 0.6, z],
        [left, 2.5, z],
        [left + 0.24, 2.83, z],
        [right - 0.24, 2.83, z],
        [right, 2.5, z],
        [right, 0.6, z],
        [right - 0.2, 0.43, z],
        [left + 0.2, 0.43, z],
      ],
      "#daceab",
      chalk,
      1.65,
    );
    face(front(left + 0.07, right - 0.07, 1.14, 2.55, z), ink, ink);
    for (let a of [left + 0.22, left + 1.45]) {
      face(front(a, a + 1.08, 1.34, 2.27, z), glass, edge);
      line([a + 0.18, 1.41, z], [a + 0.88, 1.79, z], edge, 1);
      spot([a + 0.08, 0.93, z], 0.1, chalk, ink);
    }
    face(front(left + 0.86, right - 0.86, 2.36, 2.5, z), gold, null);
    face(front(left + 0.08, right - 0.08, 0.57, 0.76, z), "#ce6c35", null);
    face(front(left + 1, right - 1, 0.4, 0.73, z), ink, edge);
  }
  // Platform edge, bench and a suspended platform number.
  stage(0.245, 0.75);
  for (let z of [1.1, 3.2]) box(3.88, 4.32, 0.21, 0.61, z, z + 0.12);
  for (let n = 0; n < 3; n++)
    box(3.75 + n * 0.2, 3.92 + n * 0.2, 0.61, 0.68, 0.85, 3.55, glass, chalk);
  box(4.35, 4.43, 0.68, 1.22, 0.85, 3.55);
  for (let i = 6; i >= 0; i--) {
    const z = -2.7 + 1.6 * i;
    stage(0.13 + 0.018 * (6 - i), 0.78);
    box(4.65, 4.95, 0.22, 0.52, z - 0.11, z + 0.19, glass, chalk);
    box(4.72, 4.88, 0.52, 3.58, z - 0.04, z + 0.09, glass, chalk);
    line([4.8, 2.6, z], [4.8, 3.56, z + 0.88], chalk, 1.3);
    if (i > 0) line([4.8, 2.6, z], [4.8, 3.56, z - 0.88], edge, 1.3);
  }
  stage(0.32, 0.34);
  box(4.68, 4.94, 3.42, 3.65, -2.8, 7.1, glass, chalk);
  // Curved glass panels and their longitudinal glazing bars.
  for (let n = 15; n >= 0; n--) {
    const a = (n * pi) / 16,
      b = ((n + 1) * pi) / 16;
    const v = (theta, z) => [
      4.79 * Math.cos(theta),
      3.55 + 4.79 * Math.sin(theta),
      z,
    ];
    stage(0.34 + (15 - n) * 0.009, 1.15, 0.28);
    face(
      [v(a, -2.7), v(b, -2.7), v(b, 6.9), v(a, 6.9)],
      n === 5 || n === 6 ? "#bad3c0" : "#39675d",
      null,
      1,
      n < 11 ? 0.32 : 0.17,
    );
    line(v(a, -2.7), v(a, 7), edge, 1.16);
    line(v((a + b) / 2, -2.7), v((a + b) / 2, 7), edge, 0.8, 0.61);
  }
  for (let i = 6; i >= 0; i--) {
    const z = -2.7 + 1.6 * i;
    stage(0.31 + (6 - i) * 0.036, 1.25, 0.23);
    const thickness = i === 0 ? 0.41 : 0.18;
    const r = 4.8 - thickness;
    const outer = arc(4.8, z),
      inner = arc(r, z);
    face(
      [...outer, ...inner.reverse()],
      i === 0 ? ink : pine,
      i === 0 ? chalk : edge,
      i === 0 ? 1.9 : 1.15,
    );
    pen(arc(4.84, z + 0.12), chalk, 1.18);
    if (i === 0 || i === 6) {
      const truss = map(59, (k) => {
        const a = (k * pi) / 58,
          r = k % 2 ? 4.42 : 4.78;
        return [r * Math.cos(a), 3.55 + r * Math.sin(a), z];
      });
      pen(truss, chalk, 1.14);
    }
  }
  stage(0.54, 0.53);
  const f = -2.72;
  // Clock face drawn in the plane of the front arch.
  for (let a of [-0.1, 0.1]) line([a, 7.98, f], [a, 7.19, f], chalk, 1.7);
  face(arc(0.83, f, 0, pi * 2, 6.44, 48), ink, chalk, 2);
  face(arc(0.71, f, 0, pi * 2, 6.44, 48), chalk, ink);
  const tick = (a, r) => [Math.sin(a) * r, 6.44 + Math.cos(a) * r, f];
  for (let n = 0; n < 12; n++)
    line(tick((n * pi) / 6, 0.51), tick((n * pi) / 6, 0.65), ink, 2);
  for (let [a, r] of [
    [-1.04, 0.4],
    [0.87, 0.5],
  ])
    line(tick(0, 0), tick(a, r), ink, 3.25);
  spot([0, 6.44, f], 0.087, gold);
  const sign = front(2.54, 3.8, 3.64, 4.86, f);
  for (let x of [2.71, 3.58])
    line([x, 4.86, f], [x, 3.55 + Math.sqrt(4.4 ** 2 - x * x), f], chalk, 1.44);
  face(sign, ink, chalk, 1.5);
  pen(
    [
      [2.95, 4.46, f],
      [3.04, 4.56, f],
      [3.33, 4.56, f],
      [3.41, 4.46, f],
      [3.41, 4.33, f],
      [2.94, 3.93, f],
      [3.42, 3.93, f],
    ],
    chalk,
    3.3,
  );
  // Trace the verified route over the finished platform.
  stage(0.68);
  const s = smooth((t - 0.68) / 0.32) * 10.42;
  const route = [
    [4.22, 0.25, -5.3],
    [1.74, 0.25, -5.3],
    [1.74, 0.25, -0.9],
    [2.44, 0.25, -0.2],
    [2.44, 0.25, 2.35],
  ];
  pen(route, gold, 1.25, 0.5);
  const live = [route[0]];
  let leftOver = s;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1],
      b = route[i],
      d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (leftOver < d) {
      live.push(a.map((v, k) => v + ((b[k] - v) * leftOver) / d));
      break;
    }
    live.push(b);
    leftOver -= d;
  }
  c.shadowColor = "#ff853e";
  c.shadowBlur = unit * 0.18;
  pen(live, gold, 4.8);
  spot(live.at(-1), 0.126, chalk, gold);
  c.shadowBlur = 0;
  spot(live[0], 0.158, ink, gold);
  c.globalAlpha = 1;
}
