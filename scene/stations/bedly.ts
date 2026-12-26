import { Group, MathUtils, type Mesh } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { knock } from '@/lib/sound';
import { CHANNELS, NIGHTS, stateOf, STAY } from '@/lib/stations';
import { GLAZE } from '../glaze';
import type { Demo, Kit, Letter, Station } from '../kit';

const COLORS = { free: GLAZE.letterPaint, taken: GLAZE.gate, blocked: GLAZE.frame };
const ROWS = [0.86, 0.5, 0.14];
const PITCH = 0.245;
const FIRST = 0.62;
const Z = 0.2;

type Tile = { mesh: Mesh; channel: number; night: number; state: keyof typeof COLORS; delay: number; turn: number };

/** The E: each arm is a calendar. A booking on one turns the same nights on the other two. */
export default class Bedly implements Station {
  readonly group = new Group();
  private tiles: Tile[] = [];
  private booking: Mesh;
  private flight = { x: 0, y: 0, t: 9 };
  private ready = false;

  constructor(private kit: Kit, private letter: Letter) {
    const tile = kit.own(new RoundedBoxGeometry(0.21, 0.26, 0.07, 2, 0.02));
    const arm = kit.own(new RoundedBoxGeometry(PITCH * NIGHTS + 0.5, 0.09, 0.09, 2, 0.02));
    for (let channel = 0; channel < CHANNELS; channel++) {
      kit.mesh(arm, GLAZE.gate, this.group).position.set(FIRST + PITCH * 2.45, ROWS[channel], 0.08);
      for (let night = 0; night < NIGHTS; night++) {
        const mesh = kit.mesh(tile, COLORS.free, this.group);
        this.tiles.push({ mesh, channel, night, state: 'free', delay: 0, turn: 1 });
      }
    }
    this.booking = kit.mesh(kit.own(new RoundedBoxGeometry(PITCH * STAY - 0.04, 0.24, 0.16, 2, 0.03)), GLAZE.gate, this.group);
  }

  private at(x: number, y: number) {
    return this.tiles.find((t) => Math.abs(x - FIRST - t.night * PITCH) < PITCH / 2 && Math.abs(y - ROWS[t.channel]) < 0.16);
  }
  press(x: number, y: number, down: boolean, demo: Demo) {
    const t = this.at(x, y);
    if (t && down) demo.onNight(t.channel, Math.min(t.night, NIGHTS - STAY));
    return !!t;
  }

  update(dt: number, focus: number, { nights, words }: Demo) {
    this.group.visible = focus > 0.02;
    const still = this.kit.still();
    if (!this.ready) {
      words.week.forEach((day, i) => {
        const plate = this.kit.plate(day, 0.2, 0.13, words.week);
        plate.position.set(FIRST + i * PITCH, ROWS[0] + 0.25, Z);
        this.group.add(plate);
      });
    }
    const out = still ? 1 : MathUtils.smoothstep(focus, 0.6, 1);
    let landing = false;
    for (const t of this.tiles) {
      const state = stateOf(nights[t.night], t.channel);
      if (state !== t.state) {
        const wave = Math.abs(t.channel - (nights[t.night]?.channel ?? t.channel));
        t.state = state;
        t.turn = 0;
        // The booking has to land before anything turns, and the news reaches the nearest arm first.
        t.delay = !this.ready || still ? 0 : state === 'free' ? t.night * 0.04 : 0.42 + wave * 0.22;
        if (!this.ready || still) t.turn = 1;
        if (state === 'taken' && this.ready && !still && !landing) {
          landing = true;
          this.flight = { x: FIRST + (t.night + 0.5) * PITCH, y: ROWS[t.channel], t: 0 };
        }
      }
      const before = t.turn;
      if (t.delay > 0) t.delay -= dt;
      else t.turn = Math.min(1, t.turn + dt * 2.6);
      if (before === 0 && t.turn > 0) {
        knock('tile', t.state === 'blocked' ? 0.7 : 1.1);
        if (t.state !== 'free') this.kit.ripple(this.letter, 0.2, ROWS[t.channel], 0.7);
      }
      if (t.turn >= 0.5) t.mesh.material = this.kit.paint(COLORS[t.state]);
      const spin = 1 - (1 - t.turn) ** 3;
      t.mesh.rotation.x = -Math.PI * spin;
      // The arms slide out of the letter.
      t.mesh.position.set(MathUtils.lerp(0.1, FIRST + t.night * PITCH, out), ROWS[t.channel], Z + Math.sin(Math.PI * spin) * 0.12);
      t.mesh.scale.setScalar(MathUtils.lerp(0.4, 1, out));
    }
    this.group.scale.setScalar(Math.max(0.001, MathUtils.smoothstep(focus, 0.5, 0.85)));
    const f = this.flight;
    f.t += dt;
    const t = Math.min(1, f.t / 0.42);
    this.booking.visible = f.t < 0.55;
    this.booking.position.set(f.x, f.y + 1.5 * (1 - t * t), Z + 0.16 - 0.1 * t);
    this.booking.rotation.z = (1 - t) * 0.5;
    this.ready = true;
  }
}
