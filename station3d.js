import * as T from "three";
const sat = (n) => Math.min(1, Math.max(0, n));
const ramp = (a, b, x) => {
  const u = sat((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const vec = (x, y, z) => new T.Vector3(x, y, z);
const vertexShader = `
varying vec2 vUv;
varying vec3 world,normalEye;
varying vec3 tone;
void main(){
  vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
  world=w.xyz;
  normalEye=normalize(mat3(modelMatrix*instanceMatrix)*normal);
  tone=instanceColor;vUv=uv;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const fragmentShader = `
varying vec2 vUv;
varying vec3 world,normalEye,tone;
uniform float tint,etch,alpha,scale;
void main(){
  vec3 N=normalize(normalEye);
  vec3 V=normalize(cameraPosition-world);
  vec2 d=min(vUv,1.-vUv)/max(fwidth(vUv),vec2(.00002));
  float e=1.-smoothstep(.03,scale*1.17,min(d.x,d.y));
  float facing=abs(dot(N,V));
  float sun=dot(N,normalize(vec3(-.58,.87,.65)))*.5+.5;
  float strip=pow(max(0.,1.-abs(reflect(-V,N).x+.18)),15.);
  float g=tone.r;
  float hatch=sin((gl_FragCoord.y-gl_FragCoord.x)*1.27)*.014*etch;
  float penumbra=.88+.12*smoothstep(-4.,1.,world.y);
  float paint=(.092+g*(.035+.235*sun*sun+.14*strip)+hatch)*penumbra;
  vec3 body=vec3(.93,.955,.95)*paint+vec3(.036,.021,.012)*g;
  vec3 ink=mix(vec3(.55,.58,.55),vec3(1.,.951,.837),g);
  float strength=mix(.85,.54,etch);
  vec3 color=mix(body,ink,e*strength);
  vec3 hi=tint<0.?vec3(1.,.322,.066):vec3(.48,1.,.623);
  color=mix(color,hi*(.14+.57*g*sun+.68*e+.23*strip),abs(tint));
  float line=step(.5,tone.g);
  color=mix(color,mix(vec3(1.,.848,.55),hi,abs(tint)),line);
  float vignette=1.-smoothstep(26.,64.,distance(cameraPosition,world))*.33;
  gl_FragColor=vec4(color*vignette,alpha);
}`;
export function buildStation(canvas, host) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setClearColor(0, 0);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.1, 175);
  const groups = [],
    materials = [],
    unit = new T.BoxGeometry(1, 1, 1),
    drum = new T.CylinderGeometry(0.5, 0.5, 1, 28);
  function assembly(name, parent = scene, tint = 0, etch = 0.6) {
    const node = new T.Group();
    node.name = name;
    parent.add(node);
    const mat = new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        tint: { value: tint },
        alpha: { value: 1 },
        etch: { value: etch },
        scale: { value: 1 },
      },
    });
    materials.push(mat);
    node.userData.mat = mat;
    node.userData.parts = new Map();
    groups.push(node);
    return node;
  }
  const stamp = new T.Object3D();
  function b(group, x, y, z, w, h, d, g = 0.4, rot = 0, shape = unit, lit = 0) {
    stamp.position.set(x, y, z);
    stamp.scale.set(w, h, d);
    if (typeof rot === "number") stamp.rotation.set(0, 0, rot);
    else stamp.rotation.set(...rot);
    stamp.updateMatrix();
    const batches = group.userData.parts;
    if (!batches.has(shape)) batches.set(shape, []);
    batches.get(shape).push([stamp.matrix.clone(), new T.Color(g, lit, 0)]);
  }
  function bar(group, u, v, r, g = 0.4) {
    const diff = v.clone().sub(u),
      mid = u.clone().lerp(v, 0.5);
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(
        vec(0, 1, 0),
        diff.clone().normalize(),
      ),
    );
    b(group, ...mid, r, diff.length(), r, g, [rot.x, rot.y, rot.z]);
  }
  function line(group, x, y, z, w, h, d) {
    b(group, x, y, z, w, h, d, 1, 0, unit, 1);
  }
  function ring(group, x, y, z, r, w, rz = 0) {
    b(group, x, y, z, r, w, r, 0.59, [Math.PI / 2, 0, rz], drum);
  }
  const top = assembly("Entry level"),
    bottom = assembly("Platform 2"),
    canopy = assembly("Sawtooth trusses"),
    train = assembly("Arriving service", bottom),
    gates = assembly("Gate C", top, -0.28);
  const west = assembly("West lift", scene, -0.92),
    east = assembly("East lift", scene, 0.05),
    cab = assembly("Lift 1 cabin", west, -0.8),
    winch = assembly("Drive and pulleys", west, -0.7);
  const X = -5.45,
    Z = -1.72,
    E = 6.25;
  const shaft = assembly("Lift 1 rails", west, -0.69),
    shaft2 = assembly("Lift 3 rails", east, 0.12);
  west.position.set(X, 0, Z);
  east.position.set(E, 0, Z);
  const doors = [
    assembly("Left leaf", east, 0.94),
    assembly("Right leaf", east, 0.94),
  ];
  function lift(g, c, h, guide) {
    for (let m of [-1, 1]) {
      for (let l of [-1, 1]) {
        for (let [dx, dz] of [
          [0, 0],
          [0.088, 0.088],
        ])
          b(g, m * (1.15 + dx), 1.56, l * (1.07 + dz), 0.09, 3.19, 0.09, 0.57);
        b(guide, m * 1.17, -0.5, l * 1.1, 0.08, 1, 0.08, 0.82);
        b(guide, m * 1.08, -0.5, l * 0.97, 0.037, 1, 0.038, 0.19);
        b(g, m * 1.14, 0.06, l * 1.065, 0.25, 0.14, 0.27, 0.8);
        b(h, m * 0.92, 3.49, l * 0.81, 0.15, 0.42, 0.14, 0.37);
        ring(h, m * 0.92, 3.74, l * 0.81, 0.126, 0.15);
      }
      b(g, m * 1.11, 1.55, 0, 0.047, 3.04, 0.13, 0.74);
      b(g, m * 0.86, 1.41, -1, 0.08, 2.77, 0.06);
      b(g, m * 1.02, 1.33, 1.09, 0.145, 2.68, 0.16, 0.32);
      for (let j = 0; j < 3; j++)
        b(c, m * (0.19 + 0.28 * j), 1.19, -0.955, 0.19, 2.31, 0.054, 0.38);
      b(c, m * 0.96, 1.2, 0, 0.115, 2.4, 1.98, 0.34);
      b(c, m * 0.84, 0.87, 0.07, 0.05, 0.063, 1.43, 0.99);
      const leaf = g === east ? doors[m < 0 ? 0 : 1] : c;
      b(leaf, m * 0.454, 1.18, 0.91, 0.881, 2.35, 0.087, 0.75);
      b(leaf, m * 0.46, 1.2, 0.96, 0.803, 2.18, 0.016, 0.46);
      for (let j = 0; j < 7; j++)
        b(leaf, m * (0.13 + 0.106 * j), 1.19, 0.973, 0.009, 2.1, 0.015, 0.23);
      line(leaf, m * 0.032, 1.18, 0.988, 0.016, 2.29, 0.021);
      for (let k = 0; k < 3; k++)
        b(g, m * (0.88 + 0.04 * k), 1.24, 1.15, 0.028, 2.48, 0.054, 0.79);
      for (let j = 0; j < 3; j++)
        b(g, m * (0.72 + 0.062 * j), 3.04, 0, 0.026, 1.07, 0.032, 0.2);
      for (let j = 0; j < 6; j++)
        b(
          h,
          0.63 * m,
          3.57,
          j * 0.083 - 0.22,
          0.77,
          0.082,
          0.77,
          0.74,
          [Math.PI / 2, 0, 0],
          drum,
        );
      b(
        h,
        0.63 * m,
        3.57,
        0,
        0.21,
        0.92,
        0.21,
        0.24,
        [Math.PI / 2, 0, 0],
        drum,
      );
      for (const y of [0.085, 2.63, 2.98, 3.1]) {
        b(g, 0, y, 1.125 * m, 2.44, 0.064, 0.11, 0.67);
        b(g, m * 1.184, y, 0, 0.094, 0.065, 2.28, 0.52);
      }
      for (const x of [-0.82, 0, 0.82])
        b(h, x, 3.23, 0.73 * m, 0.18, 0.092, 0.39, 0.28);
      for (let k = 0; k < 2; k++)
        bar(
          g,
          vec(1.146 * m, 0.09, -1 + k),
          vec(1.146 * m, 2.58, k),
          0.034,
          0.7,
        );
    }
    b(c, 0, 0.01, 0, 2.09, 0.125, 2.03, 0.84);
    b(c, 0, 2.42, 0, 2.08, 0.127, 2.08, 0.84);
    b(g, 0, 2.77, 1.115, 1.98, 0.34, 0.14, 0.12);
    for (let i = 0; i < 19; i++)
      b(g, i * 0.102 - 0.91, 2.765, 1.188, 0.048, 0.16, 0.018, 0.58);
    line(g, 0, 2.564, 1.198, 1.78, 0.048, 0.055);
    b(g, 1.03, 1.17, 1.21, 0.153, 0.4, 0.09, 0.14);
    for (let y of [1.09, 1.25]) ring(g, 1.03, y, 1.276, 0.072, 0.035);
    b(h, 0, 3.145, 0, 2.64, 0.126, 2.46, 0.78);
    for (let j = 0; j < 10; j++)
      b(h, 0, 3.218, -0.9 + j * 0.2, 2.61, 0.043, 0.043, 0.2);
    for (let s of [-1, 1]) b(h, 0, 3.37, s * 0.57, 2.47, 0.16, 0.13, 0.68);
  }
  lift(west, cab, winch, shaft);
  lift(east, east, east, shaft2);
  function floor(g, base, depth) {
    b(g, 0, -0.216, base, 22, 0.43, depth, 0.26);
    for (let j = -10.8; j <= 11; j += 0.9) {
      b(g, j, -0.329, base, 0.102, 0.165, depth + 0.16, 0.47);
      b(g, j, 0.014, base, 0.018, 0.025, depth, 0.64);
    }
    for (let j = -depth / 2; j <= depth / 2; j += 0.88)
      b(g, 0, 0.012, base + j, 22, 0.028, 0.016, 0.52);
    for (let m of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        b(
          g,
          0,
          -0.06 - i * 0.103,
          base + m * (depth / 2 + 0.014),
          22.1,
          0.022,
          0.075,
          0.78,
        );
      b(g, m * 10.98, -0.451, base, 0.1, 0.17, depth + 0.14, 0.41);
    }
  }
  floor(top, -0.42, 6.76);
  floor(bottom, -0.18, 7.42);
  function rail(g, x1, x2, z) {
    for (let x = x1; x <= x2 + 0.01; x += 0.58)
      b(g, x, 0.51, z, 0.044, 1.02, 0.05, 0.74);
    for (const y of [0.15, 0.41, 0.62, 1.025])
      b(g, (x1 + x2) / 2, y, z, x2 - x1, 0.04, 0.04, 0.53);
  }
  rail(top, -10.92, 10.92, -3.73);
  rail(top, -10.92, 10.92, 2.92);
  for (let g of [bottom, top]) {
    for (let x = -10.4; x <= 10.5; x += 2.6) {
      b(g, x, 1.64, -3.38, 0.18, 3.28, 0.24, 0.45);
      b(g, x, 0.23, -3.38, 0.31, 0.44, 0.37, 0.5);
      for (let i = 0; i < 3; i++)
        b(g, x, 2.96 + i * 0.11, -3.38, 0.24 + i * 0.12, 0.1, 0.47, 0.59);
      b(g, x, 1.7, -3.53, 0.048, 3.19, 0.064, 0.99);
    }
    for (let y of [0.42, 1.44, 2.83, 3.1])
      b(g, 0, y, -3.48, 21.65, 0.084, 0.095, 0.71);
  }
  for (let i = 0; i < 11; i++) {
    const x = -10.5 + i * 2.1;
    for (let j of [-1, 1]) {
      bar(canopy, vec(x, 0, -0.42 + j * 3.5), vec(x, 1.18, -0.42), 0.11, 0.81);
      for (let k = 0; k < 4; k++) {
        const z = -0.42 + j * k * 0.875;
        bar(
          canopy,
          vec(x, 1.18 - k * 0.293, z),
          vec(x, 0.01, z + j * 0.875),
          0.049,
          0.74,
        );
        b(
          canopy,
          x,
          (1.18 - k * 0.293) * 0.5,
          z,
          0.057,
          1.18 - k * 0.293,
          0.064,
          0.45,
        );
      }
    }
    b(canopy, x, 0, -0.42, 0.14, 0.122, 7.04, 0.86);
  }
  for (let j = -4; j <= 4; j++)
    b(
      canopy,
      0,
      1.21 - Math.abs(j) * 0.294,
      -0.42 + j * 0.88,
      21.7,
      0.09,
      0.067,
      0.84,
    );
  for (let z of [-3, 1.95]) {
    b(canopy, 0, -0.052, z, 21.4, 0.097, 0.14, 0.7);
    for (let i = -4; i <= 4; i++)
      line(canopy, 2.4 * i, -0.117, z, 1.91, 0.05, 0.065);
  }
  // A five-lane gate bank with glass paddles and validators.
  for (let j = 0; j <= 5; j++) {
    const z = -3.09 + j * 0.88;
    b(top, 0.15, 0.54, z, 1.41, 1.034, 0.235, 0.48);
    b(top, 0.15, 0.939, z, 1.54, 0.171, 0.283, 0.78);
    b(top, 0.15, 0.15, z, 1.52, 0.25, 0.264, 0.18);
    b(top, -0.34, 1.067, z, 0.366, 0.066, 0.219, 0.16);
    b(gates, -0.48, 1.112, z, 0.088, 0.035, 0.149, 0.93);
    b(gates, -0.567, 0.86, z, 0.047, 0.147, 0.147, 0.98);
    for (let k = 0; k < 4; k++)
      b(top, -0.56, 0.52 + k * 0.054, z, 0.048, 0.022, 0.17, 0.09);
    if (j < 5)
      for (let dir of [-1, 1])
        b(gates, 0.12, 0.68, z + 0.44 + 0.143 * dir, 0.074, 0.595, 0.277, 0.55);
  }
  for (const x of [-8.86, -1.66, 3.75, 8.94]) {
    for (let z of [-1.4, 0.36]) {
      for (let i = 0; i < 4; i++) {
        b(bottom, x, 0.54, z + i * 0.115, 1.95, 0.049, 0.096, 0.62);
        b(
          bottom,
          x,
          0.66 + i * 0.099,
          z - 0.057,
          0.0 + 1.95,
          0.071,
          0.031,
          0.45,
        );
      }
      for (let m of [-1, 1])
        b(bottom, x + 0.74 * m, 0.31, z + 0.2, 0.075, 0.55, 0.31, 0.45);
    }
  }
  for (let x = -10.8; x < 11; x += 0.29)
    b(bottom, x, 0.053, 3.02, 0.247, 0.068, 0.252, 0.96);
  for (let z of [4.67, 6.28]) b(bottom, 0, -0.61, z, 25, 0.15, 0.104, 0.61);
  for (let i = -12; i <= 12; i += 0.48)
    b(bottom, i, -0.72, 5.475, 0.164, 0.142, 2.8, 0.21);
  for (let center of [-7.93, 0, 7.93]) {
    b(train, center, 0.12, 5.47, 7.8, 0.7, 2.57, 0.42);
    b(train, center, 1.43, 5.47, 7.749, 2.22, 2.51, 0.21);
    for (let l of [-1, 1]) {
      for (let y of [0.27, 0.37, 1.06, 2.14, 2.36])
        b(train, center, y, 5.47 + l * 1.27, 7.71, 0.042, 0.08, 0.78);
      for (let j = -3; j <= 3; j++) {
        let x = center + j * 1.057;
        b(train, x, 1.59, 5.47 + l * 1.27, 0.979, 0.975, 0.09, 0.092);
        if (Math.abs(j) === 2) {
          for (let m of [-1, 1]) {
            b(
              train,
              x + 0.243 * m,
              1.27,
              5.47 + l * 1.33,
              0.47,
              1.89,
              0.054,
              0.51,
            );
            b(
              train,
              x + 0.243 * m,
              1.63,
              5.47 + l * 1.365,
              0.352,
              0.83,
              0.032,
              0.05,
            );
          }
        } else line(train, x, 1.954, 5.47 + l * 1.311, 0.7, 0.023, 0.022);
      }
      for (let x of [-2.78, -1.91, 1.91, 2.78])
        ring(train, center + x, -0.229, 5.47 + l * 0.8, 0.61, 0.26);
      b(train, center + l * 3.887, 1.5, 5.47, 0.084, 1.23, 2.07, 0.075);
    }
    for (let k = 0; k < 4; k++)
      b(
        train,
        center,
        2.49 + k * 0.056,
        5.47,
        7.547 - k * 0.086,
        0.06,
        2.51 - k * 0.131,
        0.59,
      );
    for (let h of [-1, 1]) {
      b(train, center + 1.99 * h, 2.72, 5.47, 1.71, 0.27, 1.51, 0.31);
      for (let k = 0; k < 10; k++)
        b(
          train,
          center + 1.99 * h - 0.72 + k * 0.16,
          2.87,
          5.47,
          0.061,
          0.014,
          1.34,
          0.75,
        );
    }
  }
  for (const node of groups) {
    for (const [shape, items] of node.userData.parts) {
      const mesh = new T.InstancedMesh(shape, node.userData.mat, items.length);
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.frustumCulled = false;
      node.add(mesh);
    }
    delete node.userData.parts;
  }
  // Write a transparent window into the depth-tested colour buffer. The
  // real concourse layer under the renderer shows through between the leaves.
  const portal = new T.Mesh(
    new T.PlaneGeometry(1.85, 2.37),
    new T.ShaderMaterial({
      blending: T.NoBlending,
      depthTest: true,
      depthWrite: true,
      vertexShader:
        "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "void main(){gl_FragColor=vec4(0.0);}",
    }),
  );
  portal.position.set(0, 1.21, 0.84);
  portal.renderOrder = 30;
  east.add(portal);
  const routes = [];
  function tube(points, hex, radius, start, end) {
    const curve = new T.CurvePath();
    points
      .slice(1)
      .forEach((q, i) =>
        curve.add(new T.LineCurve3(vec(...points[i]), vec(...q))),
      );
    const geo = new T.TubeGeometry(curve, 180, radius, 8, false);
    const road = new T.Mesh(geo, new T.MeshBasicMaterial({ color: hex }));
    scene.add(road);
    routes.push({ geo, start, end, mesh: road });
  }
  const stops = [
    [-8.7, 0.137, 0.02],
    [-2, 0.137, 0.02],
    [-2, 0.137, 2.13],
    [E, 0.137, 2.13],
    [E, 0.137, -0.47],
    [E, -5.38, -0.47],
    [E, -5.38, 2.34],
    [8.01, -5.38, 2.34],
  ];
  tube(stops, 0x74ffa0, 0.109, 2.52, 3.28);
  tube(
    stops.map(([x, y, z]) => [x, y + 0.087, z]),
    0xe5ffdb,
    0.036,
    2.52,
    3.28,
  );
  for (let i = 0; i < 13; i++) {
    const x = -8.7 + i * 0.59;
    tube(
      [
        [x, 0.113, 0.02],
        [x + 0.361, 0.113, 0.02],
      ],
      0xff672a,
      0.078,
      2.16 + i * 0.021,
      2.19 + i * 0.021,
    );
  }
  for (let s of [-1, 1])
    tube(
      [
        [-1.17, 0.147, 0.02 - s * 0.29],
        [-0.595, 0.147, 0.02 + s * 0.29],
      ],
      0xff632a,
      0.099,
      2.435,
      2.52,
    );
  const tags = [
    ["L1 &nbsp; / &nbsp; Closed", 0, vec(X, 3.7, Z), 1.44, 2.28, "bad"],
    [
      "Gate C &nbsp; / &nbsp; 20:00",
      2,
      vec(0.16, 1.26, -0.22),
      2.35,
      3.23,
      "bad",
    ],
    ["Lift 3 &nbsp; / &nbsp; 20:10", 3, vec(E, 3.8, Z), 2.72, 3.4, "good"],
  ].map(([label, source, point, start, end, style]) => {
    const node = document.createElement("button");
    node.className = "mark3 " + style;
    node.dataset.evidence = source;
    node.innerHTML = label;
    host.append(node);
    return { node, point, start, end };
  });
  const lerp = (a, b, t) => a + (b - a) * t;
  const key = [
    // scroll, centre, azimuth, elevation, range, lens shift x and y
    [1.0, X, 1.54, Z, -52, 8, 6.8, -0.06, -1.85],
    [1.42, X, 2.45, Z, -28, 16, 13.6, 0.21, -0.055],
    [1.64, X, 2.12, Z, 6, 28, 16.6, 0.24, -0.032],
    [1.99, -0.9, -0.72, 0, -33, 23, 36.8, 0.328, -0.008],
    [2.2, -0.42, -0.61, 0.02, -26, 20, 34, 0.295, 0],
    [2.49, 0.12, 0.48, 0.05, 2, 38, 23.9, 0.012, 0.078],
    [2.82, 1.32, 0.48, 0.02, 28, 53, 21.7, -0.387, 0.032],
    [3.06, 1.74, 0.64, 0.02, 37, 47, 19.8, -0.405, 0.041],
    [3.3, 3.65, 0.86, -0.1, 23, 35, 14.32, -0.24, 0.035],
    [3.47, 5.93, 1.39, -1.13, 7, 16, 11.4, -0.057, 0.012],
    [3.6, E, 1.24, -0.84, 0, 2, 4.6, 0, 0],
    [3.82, E, 1.21, -0.88, 0, 0, 0.55, 0, 0],
    [3.95, E, 1.21, -0.88, 0, 0, 0.35, 0, 0],
  ];
  function get(p) {
    let n = 0;
    while (n < key.length - 2 && p > key[n + 1][0]) n++;
    let a = key[n],
      b = key[n + 1],
      prev = key[Math.max(0, n - 1)],
      next = key[Math.min(key.length - 1, n + 2)];
    let f = sat((p - a[0]) / (b[0] - a[0]));
    return a.map((v, j) => {
      const m = ((b[j] - prev[j]) / (b[0] - prev[0])) * (b[0] - a[0]),
        d = ((next[j] - v) / (next[0] - a[0])) * (b[0] - a[0]);
      return (
        lerp(v, b[j], f * f * (3 - 2 * f)) + f * (1 - f) * ((1 - f) * m - f * d)
      );
    });
  }
  let size = "",
    lost = false;
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    lost = true;
    host.classList.remove("ready");
    host.classList.add("failed");
  };
  canvas.onwebglcontextrestored = () => {
    lost = false;
    size = "";
    window.dispatchEvent(new Event("resize"));
  };
  function draw(p, w, h, px = 0, py = 0) {
    if (lost) return false;
    if (size !== w + ":" + h) {
      size = w + ":" + h;
      let ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt(2350000 / (w * h)));
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      for (const m of materials) m.uniforms.scale.value = 0.81 * ratio;
    }
    const [_, x, y, z, yaw, elev, r, sx, sy] = get(p),
      asp = w / h,
      mobile = asp <= 0.8;
    const a = ((yaw + px * 2) * Math.PI) / 180,
      f = ((elev + py * 1.2) * Math.PI) / 180;
    let dist =
      r *
      (1 +
        0.99 *
          Math.max(0, 1.49 / asp - 1) *
          ramp(1.53, 2, p) *
          (1 - 0.43 * ramp(2.21, 2.94, p)));
    if (mobile)
      dist =
        r *
        lerp(1.23, Math.min(2.46, 1.22 / asp), ramp(1.56, 1.98, p)) *
        (1 - 0.065 * ramp(2.45, 3, p));
    const entering = ramp(3.33, 3.62, p);
    dist = lerp(dist, r, entering);
    const reveal = ramp(3.39, 3.49, p);
    renderer.setClearColor(0x101110, reveal);
    portal.visible = p > 3.495;
    for (let j = 0; j < 2; j++)
      doors[j].position.x = (2 * j - 1) * 1.03 * ramp(3.5, 3.735, p);
    camera.aspect = asp;
    camera.position.set(
      x + Math.sin(a) * Math.cos(f) * dist,
      y + Math.sin(f) * dist,
      z + Math.cos(a) * Math.cos(f) * dist,
    );
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = mobile
      ? 0.18 * ramp(2.3, 2.82, p) * (1 - ramp(3.2, 3.58, p))
      : -sx;
    camera.projectionMatrix.elements[9] = mobile
      ? -sy - 0.386 * ramp(1.57, 1.95, p) * (1 - entering)
      : -sy;
    camera.updateMatrixWorld();
    const open = ramp(1.59, 2.02, p),
      separate = ramp(1.89, 2.43, p);
    const level =
      5.54 + 10 * (1 - open) + 1.6 * (1 - ramp(2.28, 2.72, p)) * separate;
    top.visible = bottom.visible = canopy.visible = east.visible = p > 1.52;
    bottom.position.y = -level;
    top.position.y = -10 * (1 - open);
    east.position.y = top.position.y;
    canopy.position.y =
      3.84 + 16 * (1 - ramp(1.58, 1.99, p)) + 13 * ramp(2.09, 2.52, p);
    canopy.visible = p > 1.65 && p < 2.54;
    train.position.x = 19 * (1 - ramp(1.61, 2.2, p)) - 4 * ramp(2.24, 2.64, p);
    cab.position.y = -ramp(1.5, 1.97, p) * 4.3;
    winch.position.y = 1.58 * ramp(1.24, 1.59, p) * (1 - ramp(1.66, 2.08, p));
    shaft.scale.y = 0.001 + level * ramp(1.4, 1.88, p);
    shaft2.scale.y = 0.001 + (level + top.position.y);
    east.userData.mat.uniforms.tint.value = ramp(2.66, 2.99, p) * 0.95;
    shaft2.userData.mat.uniforms.tint.value = ramp(2.76, 3, p) * 0.87;
    gates.userData.mat.uniforms.tint.value = -0.9 * ramp(2.2, 2.47, p);
    for (let route of routes) {
      let n = ramp(route.start, route.end, p);
      route.mesh.visible = n > 0;
      route.geo.setDrawRange(0, 48 * Math.floor(180 * n));
    }
    for (const { node, point, start, end } of tags) {
      const v = point.clone().project(camera);
      const posX = ((v.x + 1) * w) / 2,
        posY = ((1 - v.y) * h) / 2;
      const visible =
        p >= start &&
        p < end &&
        posY > 20 &&
        posX > 0 &&
        posX < w &&
        (!mobile ? start !== 2.72 || posX < w * 0.601 : true) &&
        posY < h * 0.83 &&
        (!mobile || p < 2.72 || start !== 2.35);
      node.hidden = !visible;
      if (visible) {
        node.style.left = Math.min(w - 92, Math.max(94, posX)) + "px";
        node.style.top = Math.max(h * 0.205, posY) + "px";
        node.style.opacity = Math.min(
          ramp(start, start + 0.053, p),
          1 - ramp(end - 0.06, end, p),
        );
      }
    }
    renderer.render(scene, camera);
    if (REHEARSAL)
      window.stats = {
        ...renderer.info.render,
        geometries: renderer.info.memory.geometries,
      };
    return true;
  }
  return {
    draw,
    dispose() {
      for (const tag of tags) tag.node.remove();
      canvas.onwebglcontextlost = canvas.onwebglcontextrestored = null;
      scene.traverse((n) => {
        if (n.isInstancedMesh) n.dispose();
        n.geometry?.dispose();
        n.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
