import {
  BoxGeometry, CylinderGeometry, Group, IcosahedronGeometry, MathUtils, SphereGeometry, TorusGeometry, type Mesh,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { knock } from '@/lib/sound';
import { GLAZE } from './glaze';
import type { Kit, Letter } from './kit';
import { advance, canDrop, JAM, JAM_AT, JAM_LETTER, jamPhase, parcelAt, smooth, TIMING, type JamPhase, type Placed } from './motion';

type Request = { group: Group; messy: Mesh; box: Mesh; seed: number; age: number; hop: number; rack: number };
type Line = { letters: Letter[]; gate: Letter; places: Placed[]; rackTop: number; slots: number };

export const R = 0.13;
export const SLOT = 0.42;
const EVERY = 1.15;

/** The requests that travel along the name, and what happens when one of them is far too big. */
export class Requests {
  private all: Request[] = [];
  private order: Request[] = [];
  private sinceDrop = EVERY;
  private dropped = 0;
  private racked = 0;
  private time = 0;
  private jam = -1;
  private hits = 0;
  private big: Mesh;
  private quiet = false;
  phase: JamPhase = 'none';

  constructor(kit: Kit, to: Group, private line: Line, private ripple: (l: Letter, x: number, y: number, s: number) => void, pool: number) {
    const messy = [
      new IcosahedronGeometry(R * 1.15, 0), new SphereGeometry(R, 20, 14), new BoxGeometry(R * 2.1, R * 1.4, R * 1.2),
      new CylinderGeometry(R * 0.8, R * 0.8, R * 2, 18), new TorusGeometry(R * 0.8, R * 0.38, 10, 24),
    ].map((g) => kit.own(g));
    const box = kit.own(new RoundedBoxGeometry(R * 2, R * 2, R * 2, 2, 0.03));
    for (let i = 0; i < pool; i++) {
      const group = new Group();
      group.visible = false;
      to.add(group);
      this.all.push({
        group, messy: kit.mesh(messy[(i * 3) % 5], GLAZE.messy[i % 3], group), box: kit.mesh(box, GLAZE.tidy, group),
        seed: 0, age: -1, hop: -1, rack: -1,
      });
    }
    this.big = kit.mesh(kit.own(new IcosahedronGeometry(0.42, 0)), GLAZE.gate, to);
    this.big.visible = false;
  }

  /** Drops something too big on the N. It clears by itself. */
  block() {
    if (this.phase === 'none' || this.phase === 'cleared') {
      this.jam = 0;
      this.hits = 0;
    }
  }

  /** Runs ahead without sound or movement of the letters, so the closing scene opens on a full line. */
  warm() {
    this.quiet = true;
    for (let i = 0; i < 260; i++) this.update(0.05, true, 1, false);
    this.quiet = false;
  }

  /** Moves everything on. Returns whether the gate has to be open. */
  update(dt: number, running: boolean, open: number, still: boolean) {
    if (!running) this.jam = -1;
    else if (this.jam >= 0) this.jam += dt;
    this.phase = jamPhase(this.jam);
    const blocked = this.phase === 'jammed' || this.phase === 'clearing';
    this.runJam(blocked, still);
    if (still) {
      this.pose(running);
      return false;
    }
    this.time += dt;
    if (!running && open < 0.05) return this.clear();

    const { places, letters, gate, rackTop, slots } = this.line;
    this.sinceDrop += dt;
    const free = this.all.find((p) => p.age < 0);
    if (running && open > 0.8 && this.sinceDrop >= EVERY && free && canDrop(this.order.map((p) => p.age), blocked)) {
      this.sinceDrop = 0;
      Object.assign(free, { age: 0, hop: -1, rack: -1, seed: this.dropped++ * 1.7 });
      this.order.push(free);
    }
    advance(this.order.map((p) => p.age), dt, blocked).forEach((age, i) => (this.order[i].age = age));
    this.order = this.order.filter((p) => p.age < TIMING.total);

    let needGate = false;
    for (const p of this.all) {
      if (p.age < 0) continue;
      const { group } = p;
      if (p.age < TIMING.total) {
        const pose = parcelAt(p.age, places);
        needGate ||= pose.gateOpen;
        const hop = Math.floor((p.age - TIMING.drop) / TIMING.hop + 1e-6);
        if (hop !== p.hop && !this.quiet && hop >= 0 && hop < TIMING.hops) {
          const l = letters[hop];
          l.squash.v -= 1.2 * GLAZE.give;
          l.leanX.v += Math.sin(p.seed * 9) * 1.6 * GLAZE.give;
          this.ripple(l, 0, 1, 0.8);
          knock('clay', 0.8 + hop * 0.06);
        }
        p.hop = hop;
        // Take a place on the rack before landing, so the others have already moved along.
        if (pose.stage === 'exit' && p.rack < 0) {
          p.rack = this.racked++;
          if (!this.quiet) knock('tile');
        }
        // Waiting requests fidget.
        const wait = blocked && p.age <= JAM_AT - TIMING.hop + 1e-3 ? Math.abs(Math.sin(this.time * 7 + p.seed)) * 0.06 : 0;
        group.position.set(pose.x, pose.y + R + wait, 0);
        this.shape(p, pose.order);
      } else {
        const behind = this.racked - 1 - p.rack;
        const out = gate.place.x + TIMING.gateShift + 0.62;
        group.position.x = MathUtils.damp(group.position.x, out - behind * SLOT, 9, dt);
        group.position.y = rackTop + R;
        this.shape(p, 1);
        if (behind >= slots) p.age = -1;
      }
      group.visible = p.age >= 0;
      group.scale.setScalar(running ? 1 : Math.max(0.001, open));
    }
    return needGate;
  }

  private clear() {
    for (const p of this.all) {
      p.age = -1;
      p.group.visible = false;
    }
    this.order = [];
    return false;
  }

  private shape(p: Request, order: number) {
    p.messy.visible = order < 0.5;
    p.box.visible = order >= 0.5;
    const pop = 0.55 + 0.45 * Math.abs(order * 2 - 1);
    p.messy.scale.setScalar(pop);
    p.box.scale.setScalar(pop);
    p.messy.rotation.set(p.age * 2.3 + p.seed, p.age * 1.7, -p.age * 3.1);
    p.box.rotation.z = (1 - order) * 2;
  }

  /** It falls on the N, sticks, gets knocked smaller three times and leaves like all the others. */
  private runJam(blocked: boolean, still: boolean) {
    const { big, jam } = this;
    big.visible = blocked;
    if (!blocked) return;
    const n = this.line.letters[JAM_LETTER];
    const top = n.place.y + 1;
    const knocks = still ? 0 : JAM.knocks.filter((k) => jam > k).length;
    const fall = still ? 1 : Math.min(1, jam / JAM.land);
    const size = [1, 0.78, 0.56, 0.36][knocks];
    // After the last knock it is as small as the others and rolls on.
    const leave = still ? 0 : smooth(MathUtils.clamp((jam - JAM.knocks[2] - 0.15) / (JAM.clear - JAM.knocks[2] - 0.15), 0, 1));
    const next = this.line.letters[JAM_LETTER + 1].place;
    big.position.set(
      MathUtils.lerp(n.place.x, next.x, leave),
      MathUtils.lerp(top, next.y + 1, leave) + 0.3 * size + 2.4 * (1 - fall * fall) + 1.2 * leave * (1 - leave),
      0.02,
    );
    big.scale.setScalar(size * (1 - 0.35 * leave));
    big.rotation.set(0.4, 0.6 + knocks * 0.9, (still ? 0.3 : 0.3 + Math.sin(jam * 26) * 0.035) - leave * 3);
    if (still) return;
    const strike = (force: number, pitch: number) => {
      n.squash.v -= force * GLAZE.give;
      this.ripple(n, 0, 1, 1.2);
      knock('heavy', pitch);
    };
    if (this.hits === 0 && fall === 1) {
      this.hits = 1;
      strike(9, 1);
      for (const [i, side] of [[JAM_LETTER - 1, -1], [JAM_LETTER + 1, 1]]) this.line.letters[i].leanX.v += side * 3.4 * GLAZE.give;
    }
    if (knocks >= this.hits && this.hits > 0) {
      this.hits = knocks + 1;
      if (knocks) strike(6, 1 + knocks * 0.25);
    }
    // The N strains until it is free.
    if (jam > JAM.land) n.leanX.v += Math.sin(jam * 31) * 0.5 * GLAZE.give;
  }

  /** Reduced motion: a picture of the machine at work. */
  private pose(running: boolean) {
    const { places, gate, rackTop, slots } = this.line;
    this.all.forEach((p, i) => {
      p.group.visible = running && i < 3 + slots;
      if (!p.group.visible) return;
      p.group.scale.setScalar(1);
      if (i < 3) {
        const pose = parcelAt(TIMING.drop + TIMING.hop * (i * 3 + 1), places);
        p.group.position.set(pose.x, pose.y + R, 0);
        this.shape(p, 0);
      } else {
        p.group.position.set(gate.place.x + TIMING.gateShift + 0.62 - (i - 3) * SLOT, rackTop + R, 0);
        this.shape(p, 1);
      }
    });
  }
}
