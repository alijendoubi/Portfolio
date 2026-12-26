import { Group, Mesh } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { knock } from '@/lib/sound';
import { GLAZE } from '../glaze';
import type { Demo, Kit, Letter, Station } from '../kit';
import { arrive, GATE_CUT } from '../motion';

const SIZE = 0.19;
const HOME = -0.12;
const REST = GATE_CUT + SIZE;
/** Where the rack catches an order that passed. */
const FLOOR = -0.385 + SIZE;

/** The I: an order you push at the gate by hand. Whether it passes is decided in lib/gate.ts, never here. */
export default class Gate implements Station {
  readonly group = new Group();
  /** The machine lifts the top half of the letter while this is true. */
  open = false;
  private box: Mesh;
  private x = HOME;
  private y = 0;
  private v = 0;
  private vy = 0;
  private phase: 'ready' | 'push' | 'drag' | 'pass' | 'gone' = 'ready';
  private wait = 0;
  private told = false;

  constructor(private kit: Kit, private letter: Letter) {
    this.box = kit.mesh(kit.own(new RoundedBoxGeometry(SIZE * 2, SIZE * 2, SIZE * 2, 3, 0.05)), GLAZE.messy[0], this.group);
  }

  /** Sends the order at the gate, as if pushed by hand. */
  push() {
    if (this.phase !== 'ready') return;
    this.phase = 'push';
    this.told = false;
  }
  press(x: number, y: number, down: boolean) {
    const on = this.phase === 'ready' && Math.hypot(x - this.x, y - REST) < SIZE * 1.9;
    if (on && down) {
      this.phase = 'drag';
      this.told = false;
    }
    return on;
  }
  release() {
    if (this.phase === 'drag') this.phase = 'ready';
  }

  update(dt: number, focus: number, { allowed, onAttempt }: Demo, pointer = 0) {
    this.group.visible = focus > 0.5 && this.phase !== 'gone';
    if (focus < 0.5) {
      Object.assign(this, { phase: 'ready', x: HOME, v: 0, y: 0, vy: 0, open: false });
      return;
    }
    const still = this.kit.still();
    const gateX = this.letter.mesh.position.x - this.letter.place.x;
    const contact = gateX - this.letter.place.w / 2 - SIZE;
    const out = gateX + 0.62;
    const tell = () => {
      if (this.told) return;
      this.told = true;
      onAttempt();
    };
    let press = 0;
    if (this.phase === 'push') {
      if (still) this.x = contact;
      else this.x += (this.v += 9 * dt) * dt;
      if (this.x >= contact) {
        tell();
        if (allowed) this.phase = 'pass';
        else {
          this.x = contact;
          this.kit.ripple(this.letter, this.x + SIZE - gateX, REST, 0.9);
          this.letter.leanX.v += this.v * 2.4 * GLAZE.give;
          this.letter.squash.v += 2 * GLAZE.give;
          this.v = -this.v * 0.55;
          this.phase = 'ready';
          knock('heavy', 1.4);
        }
      }
    } else if (this.phase === 'drag') {
      const wanted = Math.max(HOME - 0.2, pointer);
      if (wanted > contact && allowed) {
        tell();
        this.phase = 'pass';
        this.v = 1.2;
      } else {
        press = Math.max(0, wanted - contact);
        const soft = 0.16 * GLAZE.give * (1 - Math.exp(-press * 2));
        this.x = Math.min(wanted, contact) + soft;
        this.v = 0;
        if (press > 0.05) {
          this.letter.leanX.x = Math.max(this.letter.leanX.x, soft * 1.6);
          tell();
        }
      }
    } else if (this.phase === 'pass') {
      if (still) {
        this.x = out;
        this.y = -1;
      } else if (this.x < out) this.x += (this.v = Math.min(3, this.v + 5 * dt)) * dt;
      else this.y += (this.vy -= 14 * dt) * dt;
      if (REST + this.y < FLOOR) {
        this.phase = 'gone';
        this.wait = 0.5;
        knock('tile');
      }
    } else if (this.phase === 'gone') {
      this.wait -= dt;
      if (this.wait <= 0) Object.assign(this, { phase: 'ready', x: HOME, v: 0, y: 0, vy: 0 });
    } else if (still) {
      this.x = HOME;
      this.v = 0;
    } else {
      const s = { x: this.x, v: this.v };
      arrive(s, HOME, 70, 9, dt);
      this.x = s.x;
      this.v = s.v;
    }
    this.box.position.set(this.x, REST + this.y, 0);
    const squeeze = 1 - Math.min(0.35, press * 0.5) * GLAZE.give;
    this.box.scale.set(squeeze, 1 / Math.sqrt(squeeze), 1 / Math.sqrt(squeeze));
    this.open = allowed && ['push', 'pass', 'drag'].includes(this.phase);
  }
}
