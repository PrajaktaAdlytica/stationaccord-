const pi = Math.PI,
  ivory = "#fff6df",
  amber = "#ff974c",
  mint = "#95edbc";
const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (n) => {
  n = clamp(n);
  return n * n * (3 - 2 * n);
};
function line(c, points, color, width = 1) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function gradient(g, ...cols) {
  cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
  return g;
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, pi * 2);
  c.fill();
}
function glow(c, x, y, r, ...col) {
  dot(
    c,
    x,
    y,
    r,
    gradient(c.createRadialGradient(x, y, 0, x, y, r), ...col, "#fd893500"),
  );
}
function label(
  c,
  str,
  x,
  y,
  size,
  color = ivory,
  align = "center",
  font = "Plex, monospace",
  weight = 500,
) {
  c.fillStyle = color;
  c.font = weight + " " + size + "px " + font;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(str, x, y);
}
function rand(i) {
  const x = Math.sin(39.382 * i) * 61274.813;
  return x - Math.floor(x);
}
function metal(c, x, y, w, h, colors) {
  c.fillStyle = gradient(c.createLinearGradient(x, y, x, y + h), ...colors);
  c.fillRect(x, y, w, h);
}
// The arches recede to a single vanishing point. Each rib comes forward past the lens.
export function tunnel(c, w, h, p, time) {
  // Travel along a fixed optical axis. A short dolly gives way to a continuous
  // lens push, so the last lamps never accelerate past the camera.
  const t = ease(time / 2.7),
    zoom = ease(p);
  const a = Math.min(h, w * 1.04),
    cx = w * 0.5,
    cy = h * 0.628;
  const approach = p ** 4.5;
  const radius = a * (1.17 + 0.03 * t) * (1 + 12.4 * approach);
  const arch = (r, base = 0.61) => {
    const y = cy - 0.27 * r;
    c.beginPath();
    c.moveTo(cx - r, cy + r * base);
    c.lineTo(cx - r, y);
    c.arc(cx, y, r, pi, pi * 2);
    c.lineTo(cx + r, cy + r * base);
  };
  const outline = (r, col, k) => {
    arch(r);
    c.strokeStyle = col;
    c.lineWidth = k;
    c.stroke();
  };
  const fade = 1 - ease((p - 0.55) / 0.44);
  const distance = 11.95 - 3.26 * ease(p / 0.88);
  const hole = radius / (distance - 0.81);
  c.canvas.aperture = hole;
  // Beyond the last rib the entire viewport lies inside the open arch.
  if (
    p > 0.705 &&
    hole * 0.61 > h - cy &&
    Math.hypot(cx, Math.max(0, cy - hole * 0.27)) < hole * 0.99
  ) {
    c.clearRect(0, 0, w, h);
    return;
  }
  // Rebuild the fixed perspective only when the drawing surface changes.
  if (
    !c.canvas.backdrop ||
    c.canvas.backdrop.width !== c.canvas.width ||
    c.canvas.backdrop.height !== c.canvas.height
  ) {
    const sheet = document.createElement("canvas");
    sheet.width = c.canvas.width;
    sheet.height = c.canvas.height;
    c.canvas.backdrop = sheet;
    const matrix = c.getTransform();
    {
      const c = sheet.getContext("2d");
      c.setTransform(matrix);
      c.fillStyle = "#040b0c";
      c.fillRect(0, 0, w, h);
      // Continuous cable runs inset into the vault.
      for (let i = 0; i <= 86; i++) {
        let theta = (i * pi) / 86;
        let x = Math.cos(theta),
          y = -0.27 - Math.sin(theta);
        line(
          c,
          [
            [cx, cy],
            [cx + w * 3 * x, cy + w * 3 * y],
          ],
          i % 6 ? "#1a211e" : "#62422c",
          i % 6 ? 0.66 : 2,
        );
      }
      const ground = gradient(
        c.createLinearGradient(0, cy, 0, h),
        "#361f13",
        "#161d19",
        "#070d0d",
        "#040b0c",
      );
      c.fillStyle = ground;
      c.fillRect(0, cy, w, h);
      for (let k = 0; k < 100; k++) {
        const u = (rand(k) - 0.5) * 7;
        line(
          c,
          [
            [cx, cy],
            [cx + u * h, h],
          ],
          "#af885028",
          0.7,
        );
      }
    }
  }
  c.drawImage(c.canvas.backdrop, 0, 0, w, h);
  // Moving sleepers and polished parallel rails.
  for (let i = 0; i < 88; i++) {
    const z = distance - i * 0.147;
    if (z <= 0.1) break;
    const d = radius / z;
    if (cy + 0.61 * d > h * 1.14) continue;
    metal(c, cx - 0.61 * d, cy + 0.59 * d, 1.22 * d, 0.024 * d, [
      "#865c38",
      "#392e21",
      "#12100f",
      "#080b0b",
    ]);
  }
  for (let s of [-1, 1]) {
    for (let [x, palette] of [
      [0.32, "#ffe0a4"],
      [0.78, "#805338"],
      [1.01, "#eda05a"],
    ]) {
      for (let [offset, k, col] of [
        [0, 14, "#020808"],
        [-0.013, 6, "#87532c"],
        [0.014, 3, palette],
      ]) {
        const dx = (x + offset) * s;
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + dx * h, h + cy - 0.39 * h);
        c.lineTo(cx + dx * h + ((k * h) / 470) * s, h + cy - 0.39 * h);
        c.fill();
      }
    }
  }
  // Reverse depth order so each threshold covers its own lamps and glazing.
  for (let i = 0; i < 23; i++) {
    const z = distance - i * 0.69;
    if (z < 0.12) break;
    const d = radius / z;
    if (d > Math.max(w, h) * 1.33) break;
    const hot = i % 3 === 0;
    const g = gradient(
      c.createLinearGradient(0, cy - d * 1.3, 0, cy + 0.55 * d),
      "#152422",
      "#372c21",
      "#49301f",
      "#0b1210",
    );
    outline(d * 1.043, g, 0.084 * d);
    outline(d * 1.035, "#02090a", 0.062 * d);
    outline(d * 1.054, "#7c5738", 0.0032 * d);
    outline(d * 1.01, hot ? "#a96638" : "#503d2a", 0.007 * d);
    outline(d * 0.994, hot ? "#e5aa6c" : "#a16d42", 0.00285 * d);
    if (hot) {
      outline(d, "#fc983923", 0.022 * d);
      outline(d, "#ffcb89", 0.0038 * d);
    }
    for (let s of [-1, 1]) {
      const x = cx + s * d;
      for (let n of [0, 1, 2, 3, 4])
        line(
          c,
          [
            [x, cy + (0.4 + n * 0.03) * d],
            [x + s * d * 0.086, cy + (0.432 + n * 0.03) * d],
          ],
          "#534636",
          0.007 * d,
        );
      const y = cy - d * 0.211;
      c.fillStyle = "#0a100e";
      c.fillRect(x - d * 0.044, y - d * 0.105, d * 0.088, d * 0.245);
      metal(c, x - d * 0.013, y - d * 0.094, d * 0.026, d * 0.222, [
        "#a7571e",
        "#ffdb8f",
        "#fffeda",
        "#ffc479",
        "#753716",
      ]);
      glow(c, x, y, d * 0.29, "#f8953c70", "#ef651826");
      if (hot) glow(c, x, y, d * 0.56, "#ff9b4544", "#f8721714");
      const dx = cx + s * d * 0.78,
        dy = cy + 0.618 * d;
      for (let j = 0; j < 14; j++)
        line(
          c,
          [
            [dx - d * 0.08 * rand(j), dy + d * j * 0.007],
            [dx + d * 0.09 * rand(j + 66), dy + d * j * 0.007],
          ],
          "#ff9e4435",
          0.0018 * d,
        );
    }
  }
  const r = hole;
  c.globalAlpha = 1 - ease((p - 0.5) / 0.39);
  glow(c, cx, cy, r * 3.05, "#ffc57df0", "#fd8f384c", "#ef7b2920");
  c.globalAlpha = 1;
  arch(r, 0.615);
  c.closePath();
  c.fillStyle = gradient(
    c.createLinearGradient(0, cy - r * 1.28, 0, cy + 0.65 * r),
    "#f58638",
    "#ffbb61",
    "#ffe1a0",
    "#fff5cb",
    "#ffa43b",
  );
  c.fill();
  if (p > 0.405) {
    c.save();
    c.globalCompositeOperation = "destination-out";
    c.globalAlpha = ease((p - 0.405) / 0.29);
    arch(r * 0.994, 0.61);
    c.closePath();
    c.fill();
    c.restore();
  }
  if (fade > 0.01) {
    c.globalAlpha = fade;
    for (let i = 1; i < 290; i++) {
      let dx = rand(i) - 0.5,
        dy = rand(i * 31 + 0.3) - 0.56,
        u = (rand(i * 5 + 0.2) + t * 0.085 + zoom * 0.39) % 1;
      let x = cx + dx * w * u * 1.65,
        y = cy + dy * h * u * 2.3;
      c.globalAlpha = fade * ease(u * 8) * ease((1 - u) * 7);
      dot(c, x, y, 0.15 + u * rand(i + 3) * 1.22, "#ffd49c8c");
    }
    c.globalAlpha = 1;
  }
  const shade = c.createRadialGradient(
    cx,
    cy,
    0.1 * a,
    cx,
    cy,
    Math.max(w * 0.75, h * 0.795),
  );
  shade.addColorStop(0, "#040e0b00");
  shade.addColorStop(0.67, "#06111131");
  shade.addColorStop(1, "#020807e9");
  c.globalAlpha = 1 - ease((p - 0.56) / 0.4);
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);
}
export function route(c, w, h, p, time, mx, my) {
  const t = ease(time / 2.4),
    narrow = w < h * 0.94;
  const scale = Math.min(w / (narrow ? 695 : 1470), h / (narrow ? 1030 : 840));
  const step = ease((p - 0.02) / 0.64),
    rise = ease((p - 0.56) / 0.44);
  const main = narrow
    ? [
        [0, -327],
        [0, -242],
        [-165, -77],
        [-165, 128],
        [0, 293],
        [0, 339],
      ]
    : [
        [-548, 30],
        [-340, 30],
        [-170, -140],
        [175, -140],
        [345, 30],
        [550, 30],
      ];
  const end = main.at(-1);
  const zoom = 1 + 0.18 * step + 5.9 * rise ** 2;
  c.fillStyle = "#091916";
  c.fillRect(0, 0, w, h);
  c.translate(w * 0.5 + mx * 17, h * 0.5 + my * 17);
  c.scale(scale * zoom, scale * zoom);
  c.translate(-end[0] * rise, -end[1] * rise);
  c.lineJoin = "round";
  c.lineCap = "round";
  // Plan geometry and the track bed on separate axes.
  for (let i = -38; i <= 38; i++) {
    const l = i * 36;
    line(
      c,
      [
        [l, -1700],
        [l, 1700],
      ],
      "#b3efce12",
      1,
    );
    line(
      c,
      [
        [-1700, l],
        [1700, l],
      ],
      "#b3efce12",
      1,
    );
  }
  c.save();
  c.rotate(narrow ? pi / 2 : 0);
  for (let i = -20; i < 20; i++) {
    const k = i * 130;
    for (const side of [-1, 1]) {
      const z = side * (245 + rand(i + 10) * 42);
      line(
        c,
        [
          [k, z],
          [k, z + side * 86],
          [k + 90, z + side * 86],
          [k + 90, z],
        ],
        "#54756266",
        2,
      );
      line(
        c,
        [
          [k + 10, z],
          [k + 10, z + side * 75],
          [k + 78, z + side * 75],
          [k + 78, z],
        ],
        "#54756266",
        0.85,
      );
      for (let j = 0; j < 10; j++)
        line(
          c,
          [
            [k + j * 8.4, z + side * 13],
            [k + j * 8.4, z + side * 48],
          ],
          "#36635388",
          1,
        );
    }
    for (let j = 0; j < 10; j++)
      line(
        c,
        [
          [k + 13 * j, 123],
          [k + 13 * j, 167],
        ],
        "#61867552",
        4,
      );
  }
  for (const y of [116, 121, 165, 170, -238, -228, 232, 237])
    line(
      c,
      [
        [-2500, y],
        [2500, y],
      ],
      "#7d9f876b",
      2,
    );
  c.restore();
  const path = (verts, f, col, size) => {
    let lengths = verts
      .slice(1)
      .map(([x, y], i) => Math.hypot(x - verts[i][0], y - verts[i][1]));
    let left = f * lengths.reduce((a, b) => a + b, 0),
      arr = [verts[0]];
    for (let i = 0; i < lengths.length; i++) {
      const a = verts[i],
        b = verts[i + 1];
      arr.push(a.map((v, k) => v + (b[k] - v) * clamp(left / lengths[i])));
      left -= lengths[i];
      if (left < 0) break;
    }
    line(c, arr, col, size);
    return arr.at(-1);
  };
  const direct = narrow
    ? [
        [0, -327],
        [0, 339],
      ]
    : [
        [-548, 30],
        [550, 30],
      ];
  path(direct, 1, "#385049", 7);
  c.setLineDash([9, 15]);
  path(direct, 0.499, "#ff9666", 7);
  c.setLineDash([]);
  c.save();
  c.globalAlpha = 1 - ease((p - 0.62) / 0.16);
  const cross = narrow ? [0, 18] : [0, 30];
  dot(c, ...cross, 23, "#f67e48");
  for (let i of [-1, 1])
    line(
      c,
      [
        [-7, cross[1] - i * 7],
        [7, cross[1] + i * 7],
      ],
      "#081a18",
      4,
    );
  const n = narrow ? 1.32 : 1;
  label(
    c,
    "Lift 1",
    narrow ? 45 : 0,
    narrow ? 12 : 81,
    29 * n,
    ivory,
    narrow ? "left" : "center",
    '"Inter Tight"',
    560,
  );
  label(
    c,
    "CLOSED",
    narrow ? 45 : 0,
    narrow ? 52 : 112,
    15 * n,
    amber,
    narrow ? "left" : "center",
  );
  c.restore();
  path(main, 1, "#365047", 10);
  const f = clamp(0.085 + 0.19 * t + 0.8 * step);
  c.shadowColor = "#56edb2";
  c.shadowBlur = 15;
  const point = path(main, f, mint, 9);
  c.shadowBlur = 0;
  for (let [i, [x, y]] of main.entries()) {
    if (i === 0 || i === main.length - 1) {
      dot(c, x, y, 19, ivory);
      dot(c, x, y, 10, "#061713");
      c.globalAlpha = 1 - ease((p - 0.6) / 0.14);
      label(
        c,
        i ? "Platform 2" : "West Hall",
        x,
        narrow ? y + (i ? 72 : -61) : y - 69,
        44 * n,
        ivory,
        "center",
        '"Inter Tight"',
        560,
      );
    }
  }
  c.globalAlpha = 1;
  glow(c, ...point, 65, "#a5ffd788", "#55d49322");
  dot(c, ...point, 13, ivory);
  label(
    c,
    "East Hall",
    narrow ? -191 : 0,
    narrow ? -181 : -208,
    32 * n,
    mint,
    "center",
    '"Inter Tight"',
    550,
  );
  label(c, "VIA LIFT 3", narrow ? -191 : 0, narrow ? -139 : -174, 15 * n, mint);
  if (p > 0.69) {
    c.globalCompositeOperation = "destination-out";
    dot(
      c,
      ...end,
      (Math.max(w, h) / scale / zoom) * 1.42 * ease((p - 0.69) / 0.295) + 5,
      "black",
    );
  }
}
export function board(c, w, h, p, time, mx, my) {
  const mobile = w < h * 0.92,
    t = Math.min(3, time);
  const words = mobile
    ? ["N.QUAY", "PLAT. ", "  02  "]
    : ["NORTH QUAY", "PLATFORM 2"];
  const cols = words[0].length,
    rows = words.length;
  const cell = Math.min(
    (w * (mobile ? 0.88 : 0.87)) / cols,
    (h * (mobile ? 0.635 : 0.62)) / (rows * 1.46),
  );
  const H = cell * 1.45,
    W = cell * cols;
  const x0 = (w - W) / 2,
    y0 = (h - H * rows) / 2 + H * 0.08;

  c.fillStyle = "#101512";
  c.fillRect(0, 0, w, h);
  glow(c, w * 0.78, -h * 0.17, w * 0.82, "#ffc47142", "#c48f3115");
  const desk = "#080b0b";
  c.shadowColor = "#0009";
  c.shadowOffsetY = H * 0.09;
  c.shadowBlur = H * 0.4;
  c.fillStyle = desk;
  c.fillRect(
    x0 - cell * 0.16,
    y0 - cell * 0.16,
    W + cell * 0.32,
    H * rows + cell * 0.32,
  );
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  const fx = Math.max(10, Math.min(16, cell * 0.15));
  label(
    c,
    mobile ? "DEPARTURES" : "DEPARTURES    /    NORTH QUAY METRO",
    x0,
    y0 - cell * 0.45,
    fx,
    "#f3cd9e",
    "left",
  );
  label(
    c,
    mobile ? "P2" : "20:15",
    x0 + W,
    y0 - cell * 0.45,
    fx,
    amber,
    "right",
  );
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const offset = 0.051 * i + 0.151 * j;
      const spin = clamp((p - 0.09 - 0.022 * i - 0.072 * j) / 0.194);
      const counter = spin > 0 ? 9 + spin * 5 : clamp((t - offset) / 1.01) * 9;
      let char = words[j][i];
      const target = mobile
        ? [" LIFT ", "  01  ", "CLOSED"]
        : ["WEST LIFT ", "CLOSED    "];
      if (counter < 9 || (spin > 0 && spin < 1))
        char = chars[(Math.floor(counter) + i * 7 + j * 17) % chars.length];
      if (spin >= 1) char = target[j][i];
      const x = x0 + cell * i + cell * 0.5,
        y = y0 + H * j + H * 0.5;
      const half = cell * 0.475,
        high = H * 0.482;
      c.fillStyle = desk;
      c.fillRect(x - cell * 0.5, y - H * 0.5, cell, H);
      c.save();
      c.translate(x, y);
      const col = j === rows - 1 ? amber : ivory;
      function drawFace(glyph, up, angle = 1) {
        c.save();
        c.scale(1, angle);
        c.beginPath();
        c.roundRect(-half, up ? -high : 1, half * 2, high - 1, cell * 0.042);
        c.clip();
        metal(
          c,
          -half,
          up ? -high : 0,
          cell,
          high,
          up
            ? ["#474945", "#282c2a", "#1f2321"]
            : ["#1c1e1c", "#2a2d29", "#31322f"],
        );
        c.fillStyle = col;
        c.font = "630 " + cell * 1.18 + 'px "Inter Tight"';
        const mw = c.measureText(glyph).width;
        c.scale(Math.min(1, (cell * 0.8) / Math.max(1, mw)), 1);
        c.fillText(glyph, 0, cell * 0.076);
        c.restore();
      }
      drawFace(char, true);
      drawFace(char, false);
      const a = counter % 1;
      if (a > 0.015 && a < 0.98) {
        const z = Math.cos(a * pi);
        if (Math.abs(z) > 0.02)
          drawFace(
            chars[(Math.floor(counter) + i * 7 + j * 17 + 1) % chars.length],
            true,
            z,
          );
      }
      for (const m of [-1, 1])
        metal(
          c,
          m * half - cell * 0.018,
          -cell * 0.065,
          cell * 0.036,
          cell * 0.13,
          ["#151712", "#928c78", "#121817"],
        );
      c.restore();
    }
  if (p > 0.69) {
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < cols; i++) {
      let k = ease((p - 0.69 - (i / cols) * 0.085) / 0.2);
      const height = h * k;
      c.fillRect(
        Math.floor((i * w) / cols),
        h * 0.5 - height / 2,
        Math.ceil(w / cols) + 1,
        height,
      );
    }
  }
}
