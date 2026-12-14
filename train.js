// A pinhole camera looks along a receding train. Project a carriage shell,
// glazing, back wall and ceiling lights at different distances from the track.
// The platform and passenger stay registered to the original lighting study.
const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D plate, stencil;
uniform float time, portrait, chase;
float sat(float a) { return clamp(a,0.,1.); }
float feather(float a,float b,float d) { return 1.-smoothstep(a,b,abs(d)); }
float hash(float x){return fract(sin(mod(x,1024.)*137.2)*1584.97);}
float pitch(float x,float w){return abs(mod(x+.5*w,w)-.5*w);}
float line(float y,float c,float falloff){return exp2(-abs(y-c)*falloff);}
void main(){
  vec3 base = texture2D(plate,uv).rgb;
  float x=uv.x, y=uv.y;
  float open = texture2D(stencil,uv).r;
  float horizon = mix(.236+.147*x,.581+.050*x,portrait);
  float h = mix(.268-.119*x,.090-.040*x,portrait);
  float v=(y-horizon)/h;
  if (v<-.4 || open<.001) {gl_FragColor=vec4(base,1.);return;}
  float depth=1./(1.-.434*x);
  // Train moves at a constant speed in world space. Distance in window heights.
  float track = x*depth*mix(6.64,5.19,portrait);
  float travel = time*4.6+chase*1.8;
  float car = track-travel+.4;
  float inner=track*1.082-travel+.34;
  float farWall=track*1.166-travel+.21;
  float s = smoothstep(.3,1.,x);
  vec3 amber=vec3(1.,.67,.36);
  float sun= .13+.62*s+.18*exp2(-abs(x-.58)*14.);
  float dx = pitch(car,4.16);
  float pillar = feather(.03,.27,dx);
  float door = feather(.48,.76,dx);
  float seam = feather(.0,.098,abs(dx-.72));
  float joint = feather(.01,.24,pitch(car-2.08,12.48));
  float lightT = pitch(inner+.5,1.387);
  float lamp = feather(.28,.57,lightT);
  float lightY=.17-.024*x+.019*hash(floor((inner+.5)/1.387+.5));
  float entry = smoothstep(-.36,-.04,v);
  float floorY=mix(.74-.058*x,.75-.026*x,portrait);
  float exitCar=1.-smoothstep(floorY-.03,floorY+.003,y);
  vec3 rgb = base;
  if (v<1.98){
    // The metal samples the station reflections. Structural seams and moving
    // specular bands pass through the reflected shafts of sunlight.
    rgb *= 1.+entry*(.048*sin(car*6.)+.037*sin(car*11.)-.13*door-.26*seam-.60*joint);
    rgb += entry*amber*sun*(.082*feather(.04,.33,dx-.28)+.029*feather(.0,.13,dx-1.47));
    float windows = smoothstep(-.019,.032,v)*(1.-smoothstep(.94,1.015,v));
    if (windows>.001) {
      float windowsill=smoothstep(.15,.84,v);
      float silhouette=feather(.01,.32,pitch(farWall,.91))*(.25+.55*windowsill);
      float glass = (.55+.23*sin(3.7*farWall)+.18*sin(10.32*inner)+.065*sin(29.*inner)+.05*sin(67.*v))*(1.-silhouette);
      vec3 cabin = mix(vec3(.023,.082,.078),vec3(.117,.222,.205),glass);
      cabin += vec3(.012,.067,.064)*feather(0.,.18,pitch(farWall-.55,1.387));
      cabin += amber*(.118*lamp*line(v,.38,3.)+.16*s+.2*s*s);
      float transl = 1.-sat(.76*pillar+.37*seam+.91*joint);
      // Hold glass reflections still in camera space. Suppress the baked highlights.
      vec3 refl = min(base,vec3(.35,.32,.22))*(1.-.89*feather(.05,.166,v-.175));
      vec3 gleam = mix(vec3(.021,.033,.03), vec3(.39,.25,.15),sun);
      cabin = mix(gleam*(1.-.74*joint),cabin,transl);
      cabin = cabin*(.88-.26*windowsill) + .45*refl;
      float tube = lamp*(.67+.33*hash(floor((inner+.5)/1.387+.5)));
      float bloom = tube*(.20*line(v,lightY,12.)+.23*line(v,lightY,34.));
      cabin += transl*(amber*bloom+vec3(1.,.8,.51)*tube*.76*feather(.003,.049,v-lightY));
      cabin += transl*vec3(.84,.56,.28)*tube*.31*line(v,lightY-.061,64.);
      cabin+= .035*sun*amber*line(v,.36,2.)*feather(.012,.16,lightT-.2);
      rgb=mix(rgb,cabin,windows);
    }
    rgb += amber*sun*entry*(.09*line(v,1.03,38.)+.055*line(v,-.14,42.))*sin(4.*car);
    rgb += vec3(1.,.32,.041)*chase*(.12+.9*lamp)*(line(v,.53,37.)+.33*line(v,.53,8.));
  }
  float floorLight=feather(.02,.56,pitch(car+(y-floorY)*.6,2.08));
  vec3 wet = base*(1.+.16*(floorLight-.42)*(1.-smoothstep(floorY,1.,y)));
  wet+= .049*floorLight*sun*amber*exp2(-abs(floorY-y)*7.);
  vec3 result=mix(wet,rgb,exitCar);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+floor(19.*time)*.021))-.5;
  result+=.019*grain*entry*exitCar;
  gl_FragColor=vec4(mix(base,result,open),1.);
}`;
const passenger = [
  "M1008 843 L1016 741 L1025 715 L1057 568 Q1063 534 1100 537 L1141 533 L1179 509 L1199 450 L1219 390 L1256 364 L1256 349 L1232 345 L1226 320 L1220 311 L1227 299 L1226 277 L1231 253 Q1245 227 1294 234 Q1339 231 1362 306 L1349 345 L1324 357 L1329 363 Q1388 391 1384 445 L1389 505 L1378 562 Q1457 615 1452 705 Q1455 854 1300 869 L1014 863 Z",
  "M465 1466L495 1418L512 1339Q515 1308 552 1311L565 1299L585 1286L603 1231L626 1210L623 1200L610 1195L605 1174L612 1164Q611 1131 642 1130Q682 1124 695 1181L687 1204L675 1209 Q714 1231 708 1313 Q753 1362 752 1417 Q749 1506 650 1518L486 1520Z",
];
export function carriage(canvas) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  function attach(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  attach(
    gl.VERTEX_SHADER,
    "attribute vec2 p;varying vec2 uv; void main(){uv=vec2(.5+.5*p.x,.5-.5*p.y);gl_Position=vec4(p,0.,1.);}",
  );
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const pos = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const loc = (name) => gl.getUniformLocation(program, name);
  const clock = loc("time"),
    cue = loc("chase");
  const textures = ["plate", "stencil"].map((name, i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE);
    for (const a of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, a, gl.LINEAR);
    gl.uniform1i(loc(name), i);
    return t;
  });
  let source;
  canvas.addEventListener(
    "webglcontextlost",
    () => (canvas.style.visibility = "hidden"),
  );
  return {
    draw(image, portrait, seconds, chase, aperture) {
      if (gl.isContextLost() || !image?.naturalWidth) return;
      if (image !== source) {
        source = image;
        const mask = document.createElement("canvas");
        const w = (mask.width = canvas.width = image.naturalWidth);
        const h = (mask.height = canvas.height = image.naturalHeight);
        const ctx = mask.getContext("2d");
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, w, h);
        const shape = new Path2D(passenger[+portrait]);
        ctx.shadowColor = "black";
        ctx.shadowBlur = 8;
        ctx.fillStyle = "black";
        ctx.fill(shape);
        ctx.fill(shape);
        for (let i = 0; i < 2; i++) {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            i ? mask : image,
          );
        }
        gl.viewport(0, 0, w, h);
        gl.uniform1f(loc("portrait"), +portrait);
      }
      gl.uniform1f(clock, seconds);
      gl.uniform1f(cue, chase);
      // The still is already aligned underneath the moving train. Shade only
      // pixels in the track band that can be seen through the portal.
      const W = canvas.width,
        H = canvas.height;
      const x = canvas.clientWidth,
        y = canvas.clientHeight;
      const ratio = Math.max(x / W, y / H);
      if (ratio <= 0) return;
      const [posX, posY] = getComputedStyle(canvas)
        .objectPosition.split(" ")
        .map((s) => parseFloat(s) / 100);
      const left = (W - x / ratio) * posX,
        top = (H - y / ratio) * posY;
      const radius = aperture || Infinity;
      const x0 = Math.max(
        0,
        Math.floor(left + (Math.max(0, x * 0.5 - radius) - 12) / ratio),
      );
      const x1 = Math.min(
        W,
        Math.ceil(left + (Math.min(x, x * 0.5 + radius) + 12) / ratio),
      );
      const y0 = Math.max(
        Math.floor((portrait ? 0.52 : 0.1) * H),
        Math.floor(top + (Math.max(0, y * 0.628 - radius * 1.28) - 12) / ratio),
      );
      const y1 = Math.min(
        Math.ceil(0.8 * H),
        Math.ceil(top + (Math.min(y, y * 0.628 + radius * 0.62) + 12) / ratio),
      );
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x0, H - y1, Math.max(0, x1 - x0), Math.max(0, y1 - y0));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
      canvas.style.visibility = "visible";
    },
    dispose() {
      for (const t of textures) gl.deleteTexture(t);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
