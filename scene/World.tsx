'use client';

import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NeutralToneMapping, PerspectiveCamera, Plane, Raycaster, Vector2, Vector3 } from 'three';
import { GLAZE as l } from './glaze';
import { setView } from '@/lib/view';
import type { Kit, Letter, Station } from './kit';
import { Machine, STOPS, type Controls, type StationKey } from './machine';

/** Page elements the scene keeps in place, or writes measured numbers into. */
export type Overlay = Record<'letters' | 'ghost' | 'tags' | 'stats', HTMLElement | null>;
type Props = Controls & {
  /** The stop the page is at, so the parts for it and the next one are loaded in time. */
  mode: number;
  pushes: number;
  jams: number;
  xray: boolean;
  overlay: () => Overlay;
  stats: (fps: number, draws: number, triangles: number) => string;
  onReady: () => void;
};

type Part = { default: new (kit: Kit, letter: Letter) => Station };
const PARTS: Record<StationKey, () => Promise<Part>> = {
  J: () => import('./stations/rental'),
  E: () => import('./stations/bedly'),
  O: () => import('./stations/equilibrium'),
  B: () => import('./stations/makhzen'),
  I: () => import('./stations/gate'),
};
const IDLE: Controls = {
  at: () => 0, finale: () => null, still: true, covers: [], onLever: () => {}, onLetter: () => {}, onJam: () => {},
  demo: { mail: [], nights: [], crates: [], link: 0, allowed: false, words: { kinds: [], week: [], days: String }, onNight: () => {}, onAttempt: () => {} },
};
const FACE = new Plane(new Vector3(0, 0, 1), -0.3);
const place = (el: HTMLElement, [x, y, w = 0, h = 0]: number[]) => {
  el.style.setProperty('--at', `${x.toFixed(1)}px ${y.toFixed(1)}px`);
  el.style.setProperty('--w', `${w.toFixed(1)}px`);
  el.style.setProperty('--h', `${h.toFixed(1)}px`);
};

function Name({ light, mode, pushes, jams, xray, overlay, stats, onReady, ...controls }: Props & { light: boolean }) {
  const { gl, scene } = useThree();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  // The rows only depend on whether the screen is tall or wide, not on the place the canvas is in.
  const tall = useThree(() => innerWidth / innerHeight < 0.85);
  const machine = useMemo(() => new Machine(tall ? 0.5 : 1.6, light, { ...IDLE }), [tall, light]);
  useEffect(() => () => machine.dispose(), [machine]);
  useEffect(() => void Object.assign(machine.controls, controls));
  useEffect(() => machine.setXray(xray), [machine, xray]);

  useEffect(() => {
    let live = true;
    for (const key of Object.keys(PARTS) as StationKey[]) {
      if (mode === 0 || Math.abs(STOPS.indexOf(key) - mode) > 1) continue;
      PARTS[key]().then((part) => {
        if (!live) return;
        machine.add(key, part.default);
        gl.compile(scene, camera);
      }, () => {}); // Offline: the letter and its panel still work, only the moving parts are missing.
    }
    return () => void (live = false);
  }, [machine, mode, gl, scene, camera]);

  const sent = useRef({ pushes, jams });
  useEffect(() => {
    if (pushes !== sent.current.pushes) machine.push();
    if (jams !== sent.current.jams) machine.jam();
    sent.current = { pushes, jams };
  }, [machine, pushes, jams]);

  useEffect(() => {
    const el = gl.domElement;
    const ray = new Raycaster();
    const ndc = new Vector2();
    const at = new Vector3();
    const point = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
      ray.setFromCamera(ndc, camera);
      return ray.ray.intersectPlane(FACE, at) ?? at.set(99, 99, 0);
    };
    const show = () => {
      const { over } = machine;
      el.style.cursor = !over ? '' : over === 'grab' ? 'grab' : 'pointer';
      for (const a of overlay().letters?.querySelectorAll('a') ?? []) a.toggleAttribute('data-hot', a.dataset.key === over);
    };
    const move = (e: PointerEvent) => {
      machine.move(point(e));
      show();
    };
    const down = (e: PointerEvent) => {
      if (e.button === 0 && machine.down(point(e))) el.setPointerCapture(e.pointerId);
    };
    const up = () => machine.up();
    const cancel = () => machine.up(true);
    const leave = () => {
      machine.leave();
      show();
    };
    const lost = () => setView('simple', false);
    const on = { pointermove: move, pointerdown: down, pointerup: up, pointercancel: cancel, pointerleave: leave, webglcontextlost: lost };
    for (const [k, f] of Object.entries(on)) el.addEventListener(k, f as EventListener);
    return () => {
      for (const [k, f] of Object.entries(on)) el.removeEventListener(k, f as EventListener);
    };
  }, [gl, camera, machine, overlay]);

  const seen = useRef({ shown: false, frames: 0, since: 0 });
  useFrame(({ size: { width, height } }, dt) => {
    machine.update(Math.min(dt, 0.1), camera, width <= 1100 || height <= 800);
    const s = seen.current;
    if (!s.shown) {
      s.shown = true;
      onReady();
    }
    const { letters, ghost, tags, stats: output } = overlay();
    if (machine.stop < 0.5) {
      for (const a of letters?.querySelectorAll('a') ?? []) place(a, machine.rectOf(a.dataset.key as StationKey, camera, width, height));
    }
    if (ghost) place(ghost, machine.rectOf(ghost.dataset.key as StationKey, camera, width, height));
    if (tags) {
      const ends = machine.tags(camera, width, height);
      tags.toggleAttribute('data-on', !!ends);
      ends?.forEach(([x, y], i) => {
        const label = tags.children[i] as HTMLElement;
        const edge = width < height ? 76 : 112;
        place(label, [Math.max(edge, Math.min(width - edge, x)), y]);
        label.toggleAttribute('data-below', i === (ends[0][1] > ends[1][1] ? 0 : 1));
      });
    }
    // The X-ray numbers: frames really drawn, and what the graphics card was asked to draw in the last one.
    // A wireframe draws each triangle as three lines.
    if (!xray) {
      s.since = 0;
      return;
    }
    const now = performance.now();
    if (!s.since || dt > 1) {
      s.frames = 0;
      s.since = now;
    }
    s.frames++;
    if (now - s.since >= 500) {
      const { calls, triangles, lines } = gl.info.render;
      if (output) output.textContent = stats(Math.round((s.frames * 1000) / (now - s.since)), calls, triangles + Math.round(lines / 3));
      s.frames = 0;
      s.since = now;
    }
  });
  return <primitive object={machine.group} />;
}

export default function World(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [awake, setAwake] = useState(true);
  const [dpr, setDpr] = useState(1.5);
  // Phones and tablets get letters with fewer triangles, a smaller shadow and fewer requests.
  const [light] = useState(() => matchMedia('(max-width: 48rem), (pointer: coarse)').matches);

  // Stop drawing when the scene is off screen. Browsers already pause it in a hidden tab.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setAwake(e.isIntersecting));
    if (host.current) seen.observe(host.current);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={host} className="world" aria-hidden="true">
      <Canvas
        shadows="percentage"
        frameloop={awake ? 'always' : 'never'}
        dpr={[0.75, dpr]}
        camera={{ fov: 26, near: 1, far: 120, position: [0, 0, 16] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
      >
        <PerformanceMonitor onDecline={() => setDpr((v) => Math.max(0.75, v - 0.25))} />
        <ambientLight intensity={l.ambient} />
        <directionalLight
          castShadow
          position={l.key.at}
          color={l.key.color}
          intensity={l.key.power}
          shadow-mapSize={light ? [512, 512] : [1024, 1024]}
          shadow-radius={l.shadow.radius}
          shadow-normalBias={0.03}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-camera-far={20}
        />
        <Environment frames={1} resolution={128}>
          {l.panels.map((p, i) => (
            <Lightformer key={i} form="rect" position={p.at} scale={p.size} color={p.color} intensity={p.power} target={[0, 0, 0]} />
          ))}
        </Environment>
        <mesh position-z={-0.5} receiveShadow>
          <planeGeometry args={[40, 24]} />
          <shadowMaterial color={l.shadow.color} opacity={l.shadow.opacity} />
        </mesh>
        <Name {...props} light={light} />
      </Canvas>
    </div>
  );
}
