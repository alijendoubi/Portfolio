import { Group, MathUtils, type Mesh } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { knock } from '@/lib/sound';
import { SHELF, type Crate } from '@/lib/stations';
import { GLAZE } from '../glaze';
import type { Demo, Kit, Letter, Station } from '../kit';

const SIZE = 0.34;
const PITCH = 0.39;
const FIRST = 0.68;
const FLOOR = 0.1;
const Z = 0.3;

type Box = { id: number; group: Group; body: Mesh; from: number; slot: number; t: number; gone: number };
/** Slot 0 is the way out, at the far right. */
const xOf = (slot: number) => FIRST + (SHELF - 1 - slot) * PITCH;

/** The B: crates come in through the upper chamber in any order and queue so the first to expire leaves first. */
export default class Makhzen implements Station {
  readonly group = new Group();
  private boxes: Box[] = [];
  private shape;
  private sorted = false;
  private since = 0;

  constructor(private kit: Kit, private letter: Letter) {
    this.shape = kit.own(new RoundedBoxGeometry(SIZE, SIZE, SIZE, 3, 0.03));
    kit.mesh(kit.own(new RoundedBoxGeometry(PITCH * SHELF + 0.75, 0.07, 0.44, 2, 0.02)), GLAZE.frame, this.group)
      .position.set(FIRST + PITCH * 2.5 - 0.2, FLOOR - 0.035, Z);
  }

  private add(crate: Crate, words: Demo['words'], slot: number, t: number) {
    const group = new Group();
    const body = this.kit.mesh(this.shape, GLAZE.letter, group);
    const plate = this.kit.plate(words.days(crate.days), SIZE * 0.78, SIZE * 0.6);
    plate.position.z = SIZE / 2 + 0.004;
    group.add(plate);
    this.group.add(group);
    this.boxes.push({ id: crate.id, group, body, from: -1, slot, t, gone: -1 });
  }

  update(dt: number, focus: number, { crates, words }: Demo) {
    this.group.visible = focus > 0.02;
    const still = this.kit.still();
    this.since = focus > 0.9 ? this.since + dt : 0;
    // On the first visit the crates stand as they arrived. Then they sort themselves.
    if (this.since > 0.7 || still) this.sorted = true;
    const order = this.sorted ? crates : [...crates].sort((a, b) => a.id - b.id);
    const first = this.boxes.length === 0;
    order.forEach((crate, slot) => {
      const box = this.boxes.find((b) => b.id === crate.id);
      if (!box) this.add(crate, words, slot, first || still ? 1 : 0);
      else if (box.slot !== slot) Object.assign(box, { from: box.slot, slot, t: still ? 1 : 0 });
    });

    for (let i = this.boxes.length - 1; i >= 0; i--) {
      const b = this.boxes[i];
      const { group } = b;
      const kept = crates.some((c) => c.id === b.id);
      if (!kept) {
        // Out it goes: along the shelf, over the edge, away.
        if (b.gone < 0) knock('clay', 1.3);
        b.gone = Math.max(0, b.gone) + (still ? 9 : dt * 1.5);
        const g = Math.min(1, b.gone);
        group.position.set(xOf(0) + g * 1.1, FLOOR + SIZE / 2 + Math.max(0, 0.5 * Math.sin(Math.PI * Math.min(1, g * 1.4))) - 1.8 * Math.max(0, g - 0.45) ** 2, Z);
        group.rotation.z = -g * 1.4;
        group.scale.setScalar(Math.max(0.001, Math.min(1, (1 - g) * 3)));
        if (g >= 1) {
          this.group.remove(group);
          this.boxes.splice(i, 1);
        }
        continue;
      }
      const before = b.t;
      b.t = Math.min(1, b.t + dt * (b.from < 0 ? 1.25 : 1.9));
      const e = b.t < 0.5 ? 2 * b.t * b.t : 1 - (2 - 2 * b.t) ** 2 / 2;
      const arc = 4 * b.t * (1 - b.t);
      const to = xOf(b.slot);
      if (b.from < 0) {
        // A delivery comes out of the upper chamber of the B.
        group.position.set(MathUtils.lerp(0.02, to, e), MathUtils.lerp(0.72, FLOOR + SIZE / 2, e) + arc * 0.75, Z + 0.2 * arc);
        group.scale.setScalar(MathUtils.lerp(0.25, 1, Math.min(1, b.t * 3)));
        if (before === 0 && b.t < 1) this.kit.ripple(this.letter, 0.02, 0.72, 0.9);
      } else {
        // Crates that move up jump over the ones that make room.
        const forward = b.slot < b.from ? 1 : 0;
        group.position.set(MathUtils.lerp(xOf(b.from), to, e), FLOOR + SIZE / 2 + arc * forward * Math.min(0.85, 0.35 + 0.12 * (b.from - b.slot)), Z);
        group.scale.setScalar(1);
      }
      if (before < 1 && b.t === 1) {
        b.from = b.slot;
        knock('clay', 0.9 + b.slot * 0.05);
      }
      b.body.material = this.kit.paint(b.slot === 0 && this.sorted ? GLAZE.gate : GLAZE.letter);
    }
    this.group.scale.setScalar(Math.max(0.001, MathUtils.smoothstep(focus, 0.5, 0.95)));
  }
}
