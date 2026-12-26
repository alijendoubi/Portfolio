import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, Group, MathUtils, Mesh, MeshStandardMaterial, PerspectiveCamera, SphereGeometry,
  TorusGeometry, Vector3,
} from 'three';
import { GLAZE } from './glaze';
import { Kit, type Demo, type Letter, type Station } from './kit';
import { bendUniforms, letterGeometry, letterMaterials, releaseLetters } from './letters';
import { arrive, GATE_CUT, layoutName, legOf, lerp, rowsFor, smooth, spring, TIMING, type JamPhase, type Placed, type Spring } from './motion';
import { Requests, SLOT } from './requests';
import type Equilibrium from './stations/equilibrium';
import type Gate from './stations/gate';

/** The stops of the journey: the name at rest, the machine running, then the five letters that hold a project. */
export const STOPS = ['name', 'machine', 'J', 'E', 'O', 'B', 'I'] as const;
export type StationKey = 'J' | 'E' | 'O' | 'B' | 'I';
const PLACE: Record<StationKey, number> = { J: 3, E: 4, O: 7, B: 9, I: 10 };

export type Controls = {
  /** Where the page is scrolled to, in screens. */
  at: () => number;
  /** How far the closing scene next to the contact details has come into view, 0 to 1. Null while the page is elsewhere. */
  finale: () => number | null;
  /** Reduced motion: everything jumps to its final place. */
  still: boolean;
  /** Share of the screen height hidden by the panel at each stop. */
  covers: number[];
  demo: Demo;
  onLever: () => void;
  onLetter: (key: StationKey) => void;
  onJam: (phase: JamPhase) => void;
};

/** What each stop shows, measured from the letter's base, and how far its neighbours step aside to the left and right. */
type View = { x: number; y: number; w: number; h: number; yaw: number; pitch: number; aside: [number, number] };
const VIEWS: Record<StationKey, View> = {
  J: { x: -1.02, y: 0.4, w: 3.4, h: 2.1, yaw: 0.2, pitch: 0.1, aside: [0, 1.4] },
  E: { x: 0.94, y: 0.6, w: 3.15, h: 1.9, yaw: 0.2, pitch: 0.1, aside: [-1.5, 2.5] },
  O: { x: 0, y: 0.6, w: 3, h: 2.3, yaw: 0, pitch: 0.2, aside: [-2.3, 2.3] },
  B: { x: 1.28, y: 0.55, w: 3.9, h: 1.9, yaw: -0.22, pitch: 0.14, aside: [-1.5, 3.2] },
  I: { x: 0.45, y: 0.5, w: 3.1, h: 2.9, yaw: -0.3, pitch: 0.16, aside: [-3, 0] },
};
type Shot = { x: number; y: number; d: number; yaw: number; pitch: number };

const LEVER_UP = 0.5;
const LEVER_DOWN = -1.2;
const { clamp } = MathUtils;
type Grab = { kind: 'letter' | 'lever' | 'part'; letter?: Letter; x: number; y: number; moved: number };

export class Machine {
  readonly group = new Group();
  readonly kit: Kit;
  /** Scroll position on the journey, and how close the camera is to each letter with a project. */
  stop = 0;
  focus: Record<StationKey, number> = { J: 0, E: 0, O: 0, B: 0, I: 0 };
  private letters: Letter[] = [];
  private places: Placed[];
  private size: { w: number; h: number };
  private gate: Letter;
  private stations = new Map<StationKey, Station>();
  private requests: Requests;
  private open = spring(0);
  private near: Record<StationKey, Spring> = { J: spring(0), E: spring(0), O: spring(0), B: spring(0), I: spring(0) };
  private rack: Mesh;
  private ledge: Mesh;
  private lever = new Group();
  private leverArm = new Group();
  private leverAngle = spring(LEVER_UP);
  private pointer = new Vector3(99, 99, 0);
  private pointerSpeed = 0;
  private grab: Grab | null = null;
  private eye: Record<keyof Shot, Spring> | null = null;
  private finale = false;
  private lastJam: JamPhase = 'none';
  private xray = false;

  constructor(aspect: number, private light: boolean, readonly controls: Controls) {
    this.kit = new Kit(() => this.controls.still, (l, x, y, s) => this.ripple(l, x, y, s));
    const { kit } = this;
    const name = layoutName(rowsFor(aspect));
    this.places = name.letters;
    this.size = { w: name.width, h: name.height };

    for (const place of name.letters) {
      const isGate = place === name.letters.at(-1);
      const u = bendUniforms();
      const { material, depth } = letterMaterials(isGate, u);
      const mesh = new Mesh(letterGeometry(place.char, isGate, light), kit.own(material));
      mesh.customDepthMaterial = kit.own(depth);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.position.set(place.x, place.y, 0);
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.letters.push({ place, mesh, u, leanX: spring(0), leanZ: spring(0), squash: spring(1), twist: spring(0), press: spring(0), lift: spring(0) });
    }
    this.gate = this.letters[this.letters.length - 1];

    const last = this.gate.place;
    const right = last.x + TIMING.gateShift + 0.85;
    // The rack starts after the first letter of the last row, whose tail can hang low.
    const first = this.places.find((p) => p.row === last.row)!;
    const left = first.x + first.w / 2 + 0.1;
    this.rack = kit.mesh(kit.own(new BoxGeometry(right - left, 0.07, 0.42)), GLAZE.frame, this.group);
    this.rack.position.set((left + right) / 2, last.y - 0.42 - 0.035, 0);
    this.ledge = kit.mesh(kit.own(new BoxGeometry(0.95, 0.06, 0.34)), GLAZE.frame, this.group);
    this.ledge.position.set(last.x - 0.02, last.y + GATE_CUT - 0.03, 0);

    this.buildLever();
    this.requests = new Requests(kit, this.group, {
      letters: this.letters, gate: this.gate, places: this.places, rackTop: last.y - 0.42, slots: Math.floor((right - left - 0.3) / SLOT),
    }, (l, x, y, s) => this.ripple(l, x, y, s), light ? 18 : 24);
  }

  dispose() {
    this.kit.dispose();
    releaseLetters();
  }

  /** Puts a station on its letter. The file for it is only loaded when the visitor gets near. */
  add(key: StationKey, Part: new (kit: Kit, letter: Letter) => Station) {
    if (this.stations.has(key)) return;
    const letter = this.letters[PLACE[key]];
    const station = new Part(this.kit, letter);
    station.group.position.set(letter.place.x, letter.place.y, 0);
    station.group.visible = false;
    this.group.add(station.group);
    this.stations.set(key, station);
    this.setXray(this.xray);
  }

  private buildLever() {
    const { kit } = this;
    const end = this.places[2];
    kit.mesh(kit.own(new CylinderGeometry(0.2, 0.2, 0.3, 32)), GLAZE.frame, this.lever).rotation.x = Math.PI / 2;
    kit.mesh(kit.own(new TorusGeometry(0.2, 0.035, 10, 40)), GLAZE.gate, this.lever).position.z = 0.15;
    kit.mesh(kit.own(new CapsuleGeometry(0.055, 0.62, 6, 12)), GLAZE.frame, this.leverArm).position.set(0, 0.36, 0.1);
    kit.mesh(kit.own(new SphereGeometry(0.17, 32, 20)), GLAZE.gate, this.leverArm).position.set(0, 0.78, 0.1);
    this.lever.add(this.leverArm);
    this.lever.position.set(end.x + end.w / 2 + 0.62, end.y + 0.12, 0);
    this.group.add(this.lever);
  }

  // ---- input. Points are in world space, on the front face of the letters.

  /** The letter the camera is at, if any. */
  private get here() {
    return (Object.keys(this.focus) as StationKey[]).find((k) => this.focus[k] > 0.6);
  }
  private part(down: boolean) {
    const key = this.here;
    const station = key && this.stations.get(key);
    if (!station?.press) return false;
    const { x, y } = station.group.position;
    return station.press(this.pointer.x - x, this.pointer.y - y, down, this.controls.demo);
  }
  private hit(down = false): Grab | null {
    const { x, y } = this.pointer;
    const at = { x, y, moved: 0 };
    if (this.part(down)) return { kind: 'part', ...at };
    const l = this.lever.position;
    if (!this.here && x > l.x - 0.65 && x < l.x + 1.05 && y > l.y - 0.3 && y < l.y + 1.05) return { kind: 'lever', ...at };
    const letter = this.letters.find(({ mesh, place }) => Math.abs(x - mesh.position.x) < place.w / 2 && y > mesh.position.y - 0.05 && y < mesh.position.y + 1.05);
    return letter ? { kind: 'letter', letter, ...at } : null;
  }
  private keyOf(letter?: Letter) {
    const i = letter ? this.letters.indexOf(letter) : -1;
    return (Object.keys(PLACE) as StationKey[]).find((k) => PLACE[k] === i);
  }

  /** What the pointer is over: a letter with a project (by its key), something to grab, or nothing. */
  get over(): StationKey | 'grab' | null {
    const hit = this.grab ?? this.hit();
    if (!hit) return null;
    return (this.stop < 1.5 && hit.kind === 'letter' && this.keyOf(hit.letter)) || 'grab';
  }
  move(p: Vector3) {
    if (this.pointer.x < 90) this.pointerSpeed = clamp(this.pointerSpeed + (p.x - this.pointer.x) * 6, -4, 4);
    if (this.grab) this.grab.moved += this.pointer.distanceTo(p);
    this.pointer.copy(p);
  }
  leave() {
    this.pointer.set(99, 99, 0);
  }
  down(p: Vector3) {
    this.pointer.copy(p);
    this.grab = this.hit(true);
    const letter = this.grab?.letter;
    if (letter) this.ripple(letter, p.x - letter.mesh.position.x, p.y - letter.mesh.position.y, 0.9);
    return this.grab !== null;
  }
  up(cancelled = false) {
    const g = this.grab;
    this.grab = null;
    (this.stations.get('I') as Gate | undefined)?.release();
    if (!g || cancelled) return;
    if (g.kind === 'lever') {
      const on = this.stop > 0.5;
      const pulled = g.moved < 0.08 ? !on : this.leverAngle.x < (LEVER_UP + LEVER_DOWN) / 2;
      if (pulled !== on) this.controls.onLever();
    }
    const key = this.keyOf(g.letter);
    // A press without a drag opens the project of that letter.
    if (key && g.moved < 0.08 && this.stop < 1.5) this.controls.onLetter(key);
  }
  /** Sends the order at the gate, as if pushed by hand. */
  push() {
    const gate = this.stations.get('I') as Gate | undefined;
    if (gate && this.focus.I >= 0.5) gate.push();
    else this.controls.demo.onAttempt();
  }
  jam() {
    this.requests.block();
  }
  setXray(on: boolean) {
    this.xray = on;
    this.group.traverse((o) => {
      if (o instanceof Mesh && !(o.material as MeshStandardMaterial).map) (o.material as MeshStandardMaterial).wireframe = on;
    });
  }

  // ---- frame

  private go(s: Spring, target: number, k: number, c: number, dt: number) {
    if (!this.controls.still) return arrive(s, target, k, c, dt);
    s.v = 0;
    return (s.x = target);
  }
  private ripple(l: Letter, x: number, y: number, strength: number) {
    l.u.uTouch.value.set(x, y, 0, strength);
    l.u.uRipple.value = 0;
  }

  update(dt: number, camera: PerspectiveCamera, compact: boolean) {
    const { controls, focus } = this;
    const finale = controls.finale();
    const { from, t } = legOf(controls.at(), STOPS.length);
    if ((finale !== null) !== this.finale) {
      // The canvas has just moved to another place on the page, so the camera starts afresh there.
      this.finale = finale !== null;
      this.eye = null;
      if (this.finale && !controls.still) this.requests.warm();
    }
    this.stop = this.finale ? 1 : from + t;
    for (const key of Object.keys(focus) as StationKey[]) {
      const want = smooth(Math.max(0, 1 - Math.abs(this.stop - STOPS.indexOf(key))));
      focus[key] = clamp(this.go(this.near[key], want, 90, 19, dt), 0, 1);
    }
    const running = Math.round(this.stop) === 1;
    const open = this.go(this.open, this.stop > 0.5 ? 1 : 0, 60, 11, dt);
    this.gate.mesh.position.x = this.gate.place.x + open * TIMING.gateShift;
    const away = Math.max(focus.J, focus.E, focus.O, focus.B);
    for (const m of [this.rack, this.ledge]) {
      m.scale.x = clamp(open * (1 - away), 0.001, 1);
      m.visible = m.scale.x > 0.01;
    }

    let gateOpen = this.requests.update(dt, running, open * (1 - away), controls.still);
    if (this.requests.phase !== this.lastJam) controls.onJam((this.lastJam = this.requests.phase));
    this.stations.forEach((station, key) => {
      const letter = this.letters[PLACE[key]];
      if (key === 'I') {
        (station as Gate).update(dt, focus.I, controls.demo, this.pointer.x - letter.place.x);
        gateOpen ||= (station as Gate).open;
      } else station.update(dt, focus[key], controls.demo);
    });
    this.runLetters(dt, open, gateOpen);
    this.runLever(dt);
    this.runCamera(dt, camera, from, t, finale, compact);
    this.pointerSpeed *= Math.exp(-dt * 7);
  }

  private runLetters(dt: number, open: number, gateOpen: boolean) {
    const { give, stiffness: k, damping: c } = GLAZE;
    const { x, y } = this.pointer;
    const { focus } = this;
    this.letters.forEach((l, i) => {
      const { place, u, mesh } = l;
      // Neighbours step aside for the letter the camera is at. Other rows move up or down.
      let dx = 0, dy = 0;
      for (const key of Object.keys(focus) as StationKey[]) {
        const at = PLACE[key];
        const row = place.row - this.places[at].row;
        if (row) dy -= row * 2.5 * focus[key];
        else if (i !== at) dx += VIEWS[key].aside[i < at ? 0 : 1] * focus[key];
      }
      mesh.position.set(place.x + dx + (l === this.gate ? open * TIMING.gateShift : 0), place.y + dy, 0);
      const key = this.keyOf(l);
      const here = key && key !== 'I' ? focus[key] : 0;
      u.uEnter.value = here;
      if (key === 'O') this.layRing(mesh, here);
      else mesh.scale.setScalar(1);
      // Recess neighbouring tiles as the camera settles, including on ultrawide screens.
      const other = Math.max(focus.J, focus.E, focus.O, focus.B, focus.I) - (key ? focus[key] : 0);
      mesh.scale.multiplyScalar(1 - smooth(clamp((other - 0.55) / 0.45, 0, 1)));

      const held = this.grab?.letter === l ? this.grab : null;
      const lx = x - mesh.position.x;
      const ly = y - mesh.position.y;
      const near = this.controls.still ? 0 : Math.exp(-(lx * lx + (ly - 0.6) ** 2) * 2.2);
      const leanX = held ? clamp((x - held.x) * 1.1, -0.6, 0.6) * give : near * (this.pointerSpeed * 0.16) * give;
      const leanZ = held ? clamp((y - held.y) * -0.5, -0.5, 0.5) * give : near * -0.1 * give;
      const squash = held ? 1 + clamp((y - held.y) * 0.75, -0.42, 0.5) * give : 1;
      u.uLean.value.set(this.go(l.leanX, leanX, k, c, dt), this.go(l.leanZ, leanZ, k, c, dt));
      u.uSquash.value = Math.max(0.35, this.go(l.squash, squash, k * 1.5, c * 1.2, dt));
      u.uTwist.value = this.go(l.twist, held ? clamp(lx, -0.5, 0.5) * 0.5 * give : near * clamp(lx, -0.5, 0.5) * 0.35 * give, k, c, dt);
      // Tiles under the pointer follow it. When it leaves, they swing past flat and settle.
      const touch = u.uTouch.value;
      if (near > 0.3 || held) touch.set(lx, ly, 0, touch.w);
      touch.z = this.go(l.press, held ? 0.55 : near * 0.35, k * 0.6, c * 0.9, dt);
      u.uRipple.value += dt * 1.5;
      touch.w *= this.controls.still ? 0 : Math.exp(-dt * 2.4);
      u.uOpen.value = open * (key === 'O' ? 1 - here : 1);
      if (l === this.gate) u.uLift.value = Math.max(0, this.go(l.lift, gateOpen ? 0.46 : 0, 260, 24, dt));
    });
  }
  /** The O tips back and grows until it lies around its map like a ring. */
  private layRing(mesh: Mesh, here: number) {
    const size = 1 + 1.35 * here;
    const tip = -1.2 * here;
    mesh.rotation.set(tip, 0.16 * here, 0);
    mesh.scale.set(size, size, 1 - 0.55 * here);
    // Turn around the middle of the letter, not its base.
    mesh.position.y += 0.5 + 0.1 * here - Math.cos(tip) * 0.5 * size;
    mesh.position.z = -Math.sin(tip) * 0.5 * size + 0.5 * here;
  }

  private runLever(dt: number) {
    let target = this.stop > 0.5 ? LEVER_DOWN : LEVER_UP;
    const row = this.places[2];
    const mesh = this.letters[2].mesh;
    this.lever.position.set(row.x + row.w / 2 + 0.62 + mesh.position.x - row.x, mesh.position.y + 0.12, 0);
    if (this.grab?.kind === 'lever' && this.grab.moved >= 0.08) {
      const { x, y } = this.lever.position;
      target = clamp(Math.atan2(this.pointer.y - y, this.pointer.x - x) - Math.PI / 2, LEVER_DOWN, LEVER_UP);
    }
    this.leverArm.rotation.z = this.go(this.leverAngle, target, 160, 11, dt);
  }

  /** Where the camera stands to show a stop, whatever the screen's shape. */
  private shot(stop: number, half: number, aspect: number, compact: boolean): Shot {
    const tall = aspect < 0.85;
    const key = STOPS[stop];
    if (key === 'name' || key === 'machine') {
      const run = key === 'machine';
      const w = this.size.w + (run ? (tall ? 2.2 : 2.6) : tall ? 0.45 : 0.9);
      const h = this.size.h + (run ? (tall ? 3.4 : 2) : tall ? 3.2 : 1.3);
      if (compact && !tall) {
        const d = Math.max(h / 0.72, w / (aspect * 0.51)) / (2 * half);
        return { x: (run ? TIMING.gateShift / 2 : 0) + d * half * aspect * 0.45, y: 0, d, yaw: run ? -0.12 : 0, pitch: run ? 0.14 : 0.02 };
      }
      const d = Math.max(h, w / aspect) / (2 * half);
      return { x: run ? TIMING.gateShift / 2 : 0, y: (run && !tall ? 0.1 : 0) + (tall ? d * half * 0.28 : 0), d, yaw: run ? -0.24 : 0, pitch: run ? 0.2 : 0.02 };
    }
    const v = VIEWS[key];
    const place = this.places[PLACE[key]];
    // The panel covers the bottom of a tall screen and the left of a wide one.
    const cover = tall ? Math.min(0.82, this.controls.covers[stop] ?? 0.5) : 0;
    const room = tall ? 1 : compact ? 0.49 : 0.6;
    const d = Math.max(v.h / (1 - cover), v.w / (aspect * room)) / (2 * half);
    return {
      x: place.x + v.x - d * half * aspect * (1 - room), y: place.y + v.y - d * half * cover, d,
      yaw: v.yaw * (tall ? 0.6 : 1), pitch: v.pitch,
    };
  }

  private runCamera(dt: number, camera: PerspectiveCamera, from: number, t: number, finale: number | null, compact: boolean) {
    const { aspect } = camera;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    let to: Shot;
    if (finale !== null) {
      // Starts close to the last I and pulls out to the whole name.
      const last = this.gate.place;
      const d = Math.max(this.size.h + 1.7, (this.size.w + 2.6) / aspect) / (2 * half);
      const e = smooth(finale);
      to = { x: lerp(last.x + 0.8, TIMING.gateShift / 2, e), y: lerp(last.y + 0.3, -0.05, e), d: lerp(d * 0.36, d, e), yaw: lerp(-0.5, -0.2, e), pitch: lerp(0.1, 0.2, e) };
    } else {
      const a = this.shot(from, half, aspect, compact);
      const b = this.shot(from + 1, half, aspect, compact);
      // Between two stops the camera pulls back a little, so you see where you are going.
      const arc = 4 * t * (1 - t) * (from > 1 ? 1.4 : 0);
      to = { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), d: lerp(a.d, b.d, t) + arc, yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t) };
    }
    const width = to.d * half * aspect;
    if (!this.controls.still && this.pointer.x < 90) to.yaw += clamp((this.pointer.x - to.x) / width, -1, 1) * 0.05;
    this.eye ??= { x: spring(to.x), y: spring(to.y), d: spring(to.d), yaw: spring(to.yaw), pitch: spring(to.pitch) };
    for (const k of ['x', 'y', 'd', 'yaw', 'pitch'] as const) this.go(this.eye[k], to[k], 46, 13.6, dt);
    const { x, y, d, yaw, pitch } = this.eye;
    camera.position.set(
      x.x + d.x * Math.sin(yaw.x) * Math.cos(pitch.x),
      y.x + d.x * Math.sin(pitch.x),
      d.x * Math.cos(yaw.x) * Math.cos(pitch.x),
    );
    camera.lookAt(x.x, y.x, 0);
    camera.updateMatrixWorld();
    // Letters that stepped out of the picture are not drawn.
    for (const { mesh } of this.letters) {
      mesh.visible = mesh.scale.x > 0.01 && Math.abs(mesh.position.x - x.x) < d.x * half * aspect * 1.2 + 0.9 && Math.abs(mesh.position.y + 0.5 - y.x) < d.x * half * 1.25 + 0.9;
    }
  }

  // ---- what the page needs to know

  /** The box around a letter on screen, in pixels: left, top, width, height. */
  rectOf(key: StationKey, camera: PerspectiveCamera, width: number, height: number) {
    const { mesh, place } = this.letters[PLACE[key]];
    const a = new Vector3(mesh.position.x - place.w / 2, mesh.position.y + 1, 0.2).project(camera);
    const b = new Vector3(mesh.position.x + place.w / 2, mesh.position.y, 0.2).project(camera);
    const x = ((a.x + 1) / 2) * width, y = ((1 - a.y) / 2) * height;
    return [x, y, ((b.x + 1) / 2) * width - x, ((1 - b.y) / 2) * height - y];
  }
  /** The two ends of the link shown at the O, on screen. */
  tags(camera: PerspectiveCamera, width: number, height: number) {
    const map = this.stations.get('O') as Equilibrium | undefined;
    if (!map || this.focus.O < 0.85) return null;
    return map.ends.map((e) => {
      const p = e.clone().project(camera);
      return [((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height];
    });
  }
}
