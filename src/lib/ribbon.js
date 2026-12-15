import { Renderer, Camera, Geometry, Program, Mesh, Texture, Transform } from 'ogl';

/*
 * The Academic Journey ribbon: one continuous strip of paper in WebGL.
 *
 * Units: the ribbon is 1 unit wide and `s` is the distance along it. The path is integrated from
 * a heading, a pitch and a roll, so `s` is true arc length and printed type never stretches.
 * Front = ink with cream type, back = red. Past `todayAt` the ink stops and the paper is blank.
 */

const FOV = 35;
const VIEW_PER_DIST = 2 * Math.tan((FOV * Math.PI) / 360);
const DS = 0.025;
const TAU = Math.PI * 2;

// Flat, printed stretches (panels) with curls between them
export const PANELS = {
  title: { start: 4, len: 4 },
  diploma: { start: 14.2, len: 6.4 },
  btech: { start: 26.8, len: 6.4 },
  next: { start: 39.4, len: 4.8 },
};
export const CURLS = { a: [8, 14.2], b: [20.6, 26.8], c: [33.2, 39.4] };
const LENGTH = 47;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const bump = (a, b, x) => Math.sin(Math.PI * clamp01((x - a) / (b - a))) ** 2;

const heading = (s) =>
  -2.6 * (1 - smooth(0, 4, s)) + // arrives out of a curl
  TAU * smooth(...CURLS.a, s) + // full loop
  0.5 * (bump(20.6, 23.7, s) - bump(23.7, 26.8, s)) + // S-bend
  TAU * smooth(...CURLS.c, s) + // full loop
  2.4 * smooth(44, LENGTH, s); // tail curls away

const pitch = (s) => -0.5 * bump(...CURLS.a, s) - 0.35 * bump(...CURLS.b, s) - 0.5 * bump(...CURLS.c, s);
// Near-constant twist rate, so the corkscrew never pinches
const twist = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const roll = (s) => TAU * twist(...CURLS.b, s) + 0.5 * (1 - smooth(0, 3.6, s)) - 0.6 * smooth(44, LENGTH, s);

const buildPath = () => {
  const n = Math.round(LENGTH / DS) + 1;
  const pos = new Float32Array(n * 3);
  const side = new Float32Array(n * 3);
  const normal = new Float32Array(n * 3);
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < n; i++) {
    const s = i * DS;
    const h = heading(s);
    const p = pitch(s);
    const r = roll(s);
    const t = [Math.cos(h) * Math.cos(p), Math.sin(p), -Math.sin(h) * Math.cos(p)];
    // Upright side vector and its normal, then rolled about the tangent
    const up = [-Math.cos(h) * Math.sin(p), Math.cos(p), Math.sin(h) * Math.sin(p)];
    const nrm = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]];
    for (let k = 0; k < 3; k++) {
      side[i * 3 + k] = up[k] * Math.cos(r) + nrm[k] * Math.sin(r);
      normal[i * 3 + k] = nrm[k] * Math.cos(r) - up[k] * Math.sin(r);
    }
    pos.set([x, y, z], i * 3);
    x += t[0] * DS;
    y += t[1] * DS;
    z += t[2] * DS;
  }
  return { n, pos, side, normal };
};

const vertex = /* glsl */ `#version 300 es
  in vec3 position;
  in vec3 normal;
  in vec2 uv; // x = distance along the ribbon, y = 0..1 across it
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uWind;
  out vec2 vUv;
  out vec3 vNormal;
  out vec3 vView;
  void main() {
    float a = uv.x * 1.7 - uTime * 1.6 + uv.y * 0.9;
    float b = uv.x * 3.1 - uTime * 2.3 - uv.y * 1.4;
    vec3 p = position + normal * (sin(a) * 0.6 + sin(b) * 0.4) * uWind;
    // Tilt the lighting with the ripple so it reads as bending paper
    vec3 n = normal + vec3(cos(a) * 1.4 + cos(b), 0.0, 0.0) * uWind;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    vUv = uv;
    vNormal = mat3(viewMatrix) * n;
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `#version 300 es
  precision highp float;
  in vec2 vUv;
  in vec3 vNormal;
  in vec3 vView;
  uniform sampler2D tMap;
  uniform vec2 uPanel; // start, length (length 0 = nothing printed)
  uniform float uToday;
  uniform vec3 uYears; // first month tick, last month tick, spacing
  uniform float uFocus;
  out vec4 color;

  float hash(float n) { return fract(sin(n) * 43758.5453); }
  float noise(float x) { float i = floor(x); float f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }

  void main() {
    vec3 V = normalize(vView);
    vec3 N = normalize(vNormal);
    float facing = dot(N, V);
    bool front = facing > 0.0;
    if (!front) N = -N;

    vec3 L = normalize(vec3(-0.35, 0.75, 0.6));
    float diffuse = max(dot(N, L), 0.0);
    float gloss = pow(max(dot(N, normalize(L + V)), 0.0), 28.0);
    float rim = pow(1.0 - abs(facing), 2.5);

    vec3 cream = vec3(0.957, 0.945, 0.918);
    vec3 ink = vec3(0.039, 0.039, 0.043) + rim * 0.2 + gloss * 0.1;
    vec3 paper = vec3(0.975, 0.965, 0.94) * (0.8 + 0.24 * diffuse);
    vec3 c;

    if (front) {
      float s = vUv.x;
      // Brushed edge where the ink stops
      float edge = uToday + (noise(vUv.y * 46.0) - 0.5) * 0.24 + (noise(vUv.y * 9.0) - 0.5) * 0.3;
      float aa = fwidth(s) + 0.002;
      float inked = 1.0 - smoothstep(edge - aa, edge + aa, s);

      vec2 print = vec2(0.0);
      if (uPanel.y > 0.0) {
        vec2 q = vec2((s - uPanel.x) / uPanel.y, vUv.y);
        print = texture(tMap, q).rg;
      }
      // One tick per month along the lower edge, a taller one each January
      float m = (s - uYears.x) / uYears.z;
      float tick = 1.0 - smoothstep(0.0, fwidth(m) * 1.2, abs(fract(m + 0.5) - 0.5) - 0.018);
      float tall = mod(floor(m + 0.5) + 7.0, 12.0) < 0.5 ? 0.085 : 0.04;
      tick *= step(vUv.y, tall) * step(uYears.x - 0.1, s) * step(s, uYears.y + 0.1);

      float rule = 1.0 - smoothstep(0.006, 0.006 + fwidth(vUv.y), min(vUv.y, 1.0 - vUv.y));
      vec3 written = mix(ink, cream, max(print.r, tick * 0.7));
      vec3 blank = mix(paper, vec3(0.04), max(max(print.g, tick * 0.55), rule));
      c = mix(blank, written, inked);
    } else {
      c = vec3(0.851, 0.22, 0.118) * (0.66 + 0.42 * diffuse) + gloss * 0.12;
    }

    // Distance melts into the white page
    float fog = smoothstep(uFocus * 1.5, uFocus * 4.5, length(vView));
    color = vec4(mix(c, vec3(1.0), fog * 0.75), 1.0);
  }
`;

const SERIF = "ArsenicaDemibold, 'Bodoni Moda', serif";
const NUMERAL = "'Bodoni Moda', serif";

// Red channel = filled type (used on ink), green channel = outlined type (used on blank paper)
const printPanel = (gl, len, maxSize, draw) => {
  const h = Math.min(1024, Math.floor(maxSize / len));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(len * h);
  canvas.height = h;
  const g = canvas.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, canvas.width, h);
  g.globalCompositeOperation = 'lighter';
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  const text = (str, x, y, size, { font = SERIF, style = '', align = 'left', fit } = {}) => {
    let px = size * h;
    g.font = `${style} ${px}px ${font}`;
    const w = g.measureText(str).width;
    if (fit && w > fit * h) {
      px *= (fit * h) / w;
      g.font = `${style} ${px}px ${font}`;
    }
    g.textAlign = align;
    g.fillStyle = '#f00';
    g.fillText(str, x * h, y * h);
    g.strokeStyle = '#0f0';
    g.lineWidth = h * 0.007;
    g.strokeText(str, x * h, y * h);
    return g.measureText(str).width / h;
  };
  draw(text);
  return new Texture(gl, {
    image: canvas,
    generateMipmaps: true,
    minFilter: gl.LINEAR_MIPMAP_LINEAR,
    magFilter: gl.LINEAR,
    anisotropy: 8,
  });
};

const station = (year, line1, line2) => (text) => {
  const w = text(year, 0.12, 0.83, 0.98, { font: NUMERAL });
  const x = w + 0.42;
  text(line1, x, 0.43, 0.4, { fit: 6.3 - x });
  text(line2, x, 0.84, 0.4, { fit: 6.3 - x });
};

export async function createRibbon(canvas, { progress }) {
  // Canvas text does not trigger font loading by itself
  await Promise.all([
    document.fonts.load(`40px ArsenicaDemibold`, 'Academic'),
    document.fonts.load(`40px 'Bodoni Moda'`, '2022'),
  ]).catch(() => {});

  const small = window.innerWidth < 768;
  const renderer = new Renderer({
    canvas,
    dpr: Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75),
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const { gl } = renderer;
  if (!renderer.isWebgl2) throw new Error('WebGL2 unavailable');
  const maxSize = Math.min(small ? 2048 : 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));

  const camera = new Camera(gl, { fov: FOV, near: 0.1, far: 200 });
  const scene = new Transform();
  const path = buildPath();

  const { title, diploma, btech, next } = PANELS;
  const todayAt = btech.start + (next.start - btech.start) * progress;
  const shared = {
    uTime: { value: 0 },
    uWind: { value: 0.02 },
    uToday: { value: todayAt },
    uFocus: { value: 5 },
    uYears: { value: [diploma.start, next.start, (next.start - diploma.start) / 72] },
  };
  const blankTexture = new Texture(gl);

  const addStrip = (from, to, texture) => {
    const i0 = Math.round(from / DS);
    const i1 = Math.min(path.n - 1, Math.round(to / DS));
    const rows = i1 - i0 + 1;
    const ACROSS = 5;
    const position = new Float32Array(rows * ACROSS * 3);
    const normal = new Float32Array(rows * ACROSS * 3);
    const uv = new Float32Array(rows * ACROSS * 2);
    const index = new Uint16Array((rows - 1) * (ACROSS - 1) * 6);
    let q = 0;
    for (let r = 0; r < rows; r++) {
      const i = (i0 + r) * 3;
      for (let a = 0; a < ACROSS; a++) {
        const v = a / (ACROSS - 1);
        const o = r * ACROSS + a;
        for (let k = 0; k < 3; k++) {
          position[o * 3 + k] = path.pos[i + k] + path.side[i + k] * (v - 0.5);
          normal[o * 3 + k] = path.normal[i + k];
        }
        uv[o * 2] = (i0 + r) * DS;
        uv[o * 2 + 1] = v;
        if (r < rows - 1 && a < ACROSS - 1) {
          index.set([o, o + ACROSS, o + 1, o + 1, o + ACROSS, o + ACROSS + 1], q);
          q += 6;
        }
      }
    }
    const geometry = new Geometry(gl, {
      position: { size: 3, data: position },
      normal: { size: 3, data: normal },
      uv: { size: 2, data: uv },
      index: { data: index },
    });
    const program = new Program(gl, {
      vertex,
      fragment,
      cullFace: false,
      uniforms: {
        ...shared,
        tMap: { value: texture || blankTexture },
        uPanel: { value: texture ? [from, to - from] : [0, 0] },
      },
    });
    const mesh = new Mesh(gl, { geometry, program, frustumCulled: false });
    mesh.setParent(scene);
  };

  const end = (p) => p.start + p.len;
  const prints = [
    [title, (text) => {
      text('Academic', 2, 0.46, 0.5, { align: 'center' });
      text('Journey', 2, 0.84, 0.5, { align: 'center' });
    }],
    [diploma, station('2022', 'Diploma in', 'Computer Technology')],
    [btech, station('2025', 'B.Tech', 'Computer Engineering')],
    [next, (text) => {
      const w = text('2028', 0.12, 0.83, 0.98, { font: NUMERAL });
      text('Unwritten', w + 0.36, 0.83, 0.56, { fit: 4.7 - w - 0.36 });
    }],
  ];
  let cursor = 0;
  prints.forEach(([panel, draw]) => {
    addStrip(cursor, panel.start);
    addStrip(panel.start, end(panel), printPanel(gl, panel.len, maxSize, draw));
    cursor = end(panel);
  });
  addStrip(cursor, LENGTH);

  // Path position, optionally averaged over a window so the camera glides past curls
  const at = (s, window) => {
    const out = [0, 0, 0];
    const taps = window > 0.01 ? 25 : 1;
    for (let j = 0; j < taps; j++) {
      const o = taps === 1 ? 0 : (j / (taps - 1) - 0.5) * 2 * window;
      const f = clamp01((s + o) / LENGTH) * (path.n - 1);
      const i = Math.min(path.n - 2, Math.floor(f));
      const t = f - i;
      for (let k = 0; k < 3; k++) {
        out[k] += (path.pos[i * 3 + k] * (1 - t) + path.pos[(i + 1) * 3 + k] * t) / taps;
      }
    }
    return out;
  };

  let aspect = 1;
  return {
    resize(w, h) {
      renderer.setSize(w, h);
      aspect = w / h;
      camera.perspective({ aspect });
    },
    /* view: { s, glide, tall, wide, yaw, pitch, roll, lift }: look at `s` with at least
       `tall` × `wide` units in frame; `lift` raises the ribbon by a share of the frame height. */
    render(view, time, wind) {
      const frame = Math.max(view.tall, view.wide / aspect);
      const dist = frame / VIEW_PER_DIST;
      const target = at(view.s, view.glide);
      target[1] -= view.lift * frame;
      const cp = Math.cos(view.pitch);
      camera.position.set(
        target[0] + Math.sin(view.yaw) * cp * dist,
        target[1] + Math.sin(view.pitch) * dist,
        target[2] + Math.cos(view.yaw) * cp * dist
      );
      camera.up.set(Math.sin(view.roll), Math.cos(view.roll), 0);
      camera.lookAt(target);
      shared.uTime.value = time;
      shared.uWind.value = wind;
      shared.uFocus.value = dist;
      renderer.render({ scene, camera });
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
