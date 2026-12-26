import {
  BufferAttribute, Color, ExtrudeGeometry, MeshDepthMaterial, MeshPhysicalMaterial, RGBADepthPacking, Shape,
  ShapePath, Vector2, Vector4, type BufferGeometry, type WebGLProgramParametersWithUniforms,
} from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { GLAZE } from './glaze';
import glyphs from './glyphs.json';
import { GATE_CUT, splitAt } from './motion';

type Glyph = { w: number; d: (string | number)[][] };
const GLYPHS = glyphs as Record<string, Glyph>;

function shapesOf({ d }: Glyph): Shape[] {
  const path = new ShapePath();
  for (const [type, ...n] of d as [string, ...number[]][]) {
    if (type === 'M') path.moveTo(n[0], n[1]);
    else if (type === 'L') path.lineTo(n[0], n[1]);
    else if (type === 'Q') path.quadraticCurveTo(n[0], n[1], n[2], n[3]);
    else if (type === 'C') path.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
  }
  return path.toShapes();
}

const SLAB = 0.17;
const CORE = 0.1;

/** aPart = (layer: -1 back, 0 core, 1 front; 1 for the gate's top half; 1 for the core). */
function tag(g: BufferGeometry, layer: number, top: number) {
  const n = g.getAttribute('position').count;
  const data = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) data.set([layer, top, layer === 0 ? 1 : 0], i * 3);
  return g.setAttribute('aPart', new BufferAttribute(data, 3));
}

function build(char: string, isGate: boolean, light: boolean) {
  const { bevel } = GLAZE;
  const whole = shapesOf(GLYPHS[char]);
  const halves: [Shape[], number][] = isGate
    ? [false, true].map((up) => [[new Shape(splitAt(whole[0].getPoints(6), GATE_CUT, up).map((p) => new Vector2(p.x, p.y)))], up ? 1 : 0])
    : [[whole, 0]];
  const parts: BufferGeometry[] = [];
  const split = new TessellateModifier(light ? 0.34 : 0.17, light ? 3 : 5);
  for (const [shapes, top] of halves) {
    const slab = new ExtrudeGeometry(shapes, {
      depth: SLAB - bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: light ? 1 : 2, curveSegments: light ? 5 : 7,
    });
    slab.deleteAttribute('uv');
    const front = toCreasedNormals(split.modify(slab), 0.5);
    const back = front.clone().scale(1, 1, -1);
    flip(back);
    front.translate(0, 0, CORE / 2);
    back.translate(0, 0, -CORE / 2);
    const core = new ExtrudeGeometry(shapes, {
      depth: CORE, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0, bevelSegments: 1, curveSegments: 7,
    });
    core.deleteAttribute('uv');
    core.translate(0, 0, -CORE / 2);
    parts.push(tag(front, 1, top), tag(back, -1, top), tag(toCreasedNormals(split.modify(core), 0.7), 0, top));
  }
  return mergeGeometries(parts);
}

/** Mirroring turns triangles inside out. Swapping two corners of each turns them back. */
function flip(g: BufferGeometry) {
  for (const name of ['position', 'normal']) {
    const a = g.getAttribute(name);
    for (let i = 0; i < a.count; i += 3) {
      const [x, y, z] = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)];
      a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2));
      a.setXYZ(i + 2, x, y, z);
    }
  }
}

const cache = new Map<string, BufferGeometry>();
export function letterGeometry(char: string, isGate: boolean, light: boolean) {
  const key = `${char}${isGate}${light}`;
  let g = cache.get(key);
  if (!g) cache.set(key, (g = build(char, isGate, light)));
  return g;
}
/** Frees the graphics memory of the letters. The outlines stay, so coming back is quick. */
export const releaseLetters = () => cache.forEach((g) => g.dispose());

export const bendUniforms = () => ({
  uLean: { value: new Vector2() },
  uSquash: { value: 1 },
  uTwist: { value: 0 },
  /** Last touch: where it was, how hard the tiles are pressed there, and how strong the ripple still is. */
  uTouch: { value: new Vector4() },
  /** How far the ripple has travelled from the touch. */
  uRipple: { value: 0 },
  uOpen: { value: 0 },
  uLift: { value: 0 },
  /** 1 while the camera is at this letter: tile by tile the glaze turns from blue to white. */
  uEnter: { value: 0 },
});
export type BendUniforms = ReturnType<typeof bendUniforms>;

const BEND = /* glsl */ `
attribute vec3 aPart;
uniform vec2 uLean; uniform float uSquash, uTwist, uOpen, uLift;
void bend(inout vec3 p, inout vec3 n) {
  p.z += aPart.x * uOpen * 0.15;
  p.y += aPart.y * uLift;
  float c = cos(uTwist), s = sin(uTwist);
  p.xz = mat2(c, -s, s, c) * p.xz;
  n.xz = mat2(c, -s, s, c) * n.xz;
  float w = inversesqrt(uSquash);
  p *= vec3(w, uSquash, w);
  n /= vec3(w, uSquash, w);
  float y = max(p.y, 0.0);
  p.xz += uLean * y;
  n.y -= dot(uLean, n.xz);
  n = normalize(n);
}`;

// Painted tiles: grout lines, a quarter-circle lattice and an eight-point star in each cell.
const TILES = /* glsl */ `
uniform vec4 uTouch; uniform float uRipple, uEnter;
float ink(float d, float w) { float f = fwidth(d) + 1e-4; return 1.0 - smoothstep(w - f, w + f, abs(d)); }
float tiles(vec2 p) {
  vec2 c = fract(p * 3.0) - 0.5;
  vec2 a = abs(c);
  float star = min(max(a.x, a.y), (a.x + a.y) * 0.7071) - 0.17;
  float arcs = length(a - 0.5) - 0.24;
  float dot_ = length(c) - 0.055;
  float d = max(ink(star, 0.018), ink(arcs, 0.02));
  return max(d, 1.0 - smoothstep(-fwidth(dot_), fwidth(dot_), dot_));
}
// Each tile is set by hand, so none lies quite flat. A touch presses the near ones down and sends a ring through the rest.
vec2 tilt(vec2 p) {
  vec2 i = floor(p * 3.0), d = (i + 0.5) / 3.0 - uTouch.xy;
  float r = length(d) + 1e-3, ring = (r - uRipple) * 4.0;
  vec2 rest = fract(sin(vec2(dot(i, vec2(127.1, 311.7)), dot(i, vec2(269.5, 183.3)))) * 43758.5453) - 0.5;
  return rest * 0.11 + d / r * (uTouch.z * exp(-r * r * 4.0) + uTouch.w * ring * exp(-ring * ring));
}
float grout(vec2 p, vec2 t) {
  vec2 a = 0.5 - abs(fract(p * 3.0) - 0.5);
  return ink(min(a.x, a.y), 0.012 + 0.09 * min(length(t), 0.5));
}`;

export function letterMaterials(isGate: boolean, uniforms: BendUniforms) {
  const material = new MeshPhysicalMaterial({
    color: isGate ? GLAZE.gate : GLAZE.letter, roughness: GLAZE.roughness, clearcoat: 1, clearcoatRoughness: 0.06,
  });
  const extra = {
    uCore: { value: new Color(GLAZE.core) },
    uPaint: { value: new Color(isGate ? GLAZE.gatePaint : GLAZE.letterPaint) },
  };

  const vertex = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, uniforms, extra);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${BEND}\nvarying vec3 vPaint; varying float vCore;`);
  };
  material.onBeforeCompile = (shader) => {
    vertex(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vec3 bent = position; bend(bent, objectNormal);
        vCore = aPart.z; vPaint = vec3(position.xy, smoothstep(0.9, 0.99, abs(normal.z)));`)
      .replace('#include <begin_vertex>', 'vec3 transformed = bent;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 uCore, uPaint; varying vec3 vPaint; varying float vCore;\n${TILES}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + mat3(viewMatrix) * vec3(tilt(vPaint.xy) * vPaint.z, 0.0));`)
      .replace('#include <clearcoat_normal_fragment_maps>', 'clearcoatNormal = normal;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 tip = tilt(vPaint.xy) * vPaint.z;
        vec2 cell = floor(vPaint.xy * 3.0);
        float late = fract(sin(dot(cell, vec2(41.3, 289.1))) * 43758.5453) * 0.65;
        float turned = smoothstep(late, late + 0.35, uEnter);
        vec3 glaze = mix(diffuseColor.rgb, uPaint, turned), paint = mix(uPaint, diffuseColor.rgb, turned);
        diffuseColor.rgb = mix(glaze, paint, tiles(vPaint.xy + tip * 0.09) * vPaint.z * 0.92);
        // A tile tipped towards the sun (up and left) brightens, one tipped away darkens.
        diffuseColor.rgb *= clamp(1.0 + 1.5 * dot(tip, vec2(-0.6, 0.8)), 0.45, 1.7);
        diffuseColor.rgb *= 1.0 - 0.45 * grout(vPaint.xy, tip) * vPaint.z;
        diffuseColor.rgb = mix(diffuseColor.rgb, uCore, vCore);`);
  };
  material.customProgramCacheKey = () => 'letter';

  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    vertex(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = position; vec3 unusedNormal = vec3(0.0, 0.0, 1.0); bend(transformed, unusedNormal);`);
  };
  depth.customProgramCacheKey = () => 'letter-depth';
  return { material, depth };
}
