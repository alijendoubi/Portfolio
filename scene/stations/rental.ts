import {
  BoxGeometry, CatmullRomCurve3, Group, IcosahedronGeometry, MathUtils, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type Mesh,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { knock } from '@/lib/sound';
import { KINDS } from '@/lib/stations';
import { GLAZE } from '../glaze';
import type { Demo, Kit, Letter, Station } from '../kit';

const COLORS = ['#5fa8ff', GLAZE.gate, GLAZE.frame];
const Z = 0.54;
const TRAY = { w: 0.56, h: 0.34, x: [-0.98, -1.62, -2.26], y: -0.5 };
const CUBE = 0.2;
const SLIDE = 1.25;
const FLY = 0.5;
const KEEP = 2;

type Item = { id: number; kind: number; group: Group; messy: Mesh; tidy: Mesh; reply: Group; age: number };

/** The J: messages slide down the letter, land in the right tray and get their answer. */
export default class Rental implements Station {
  readonly group = new Group();
  private items: Item[] = [];
  private path = new CatmullRomCurve3([[0.1, 2.3], [0.1, 1.2], [0.11, 0.7], [0.11, 0.25], [0.05, -0.06], [-0.12, -0.21], [-0.32, -0.17], [-0.47, 0.03]].map(([x, y]) => new Vector3(x, y, Z)));
  private messy;
  private tidy;
  private bubble;
  private words = '';

  constructor(private kit: Kit, private letter: Letter) {
    const { group } = this;
    this.messy = [new SphereGeometry(0.13, 20, 14), new TorusGeometry(0.1, 0.05, 10, 24), new IcosahedronGeometry(0.14, 0)].map((g) => kit.own(g));
    this.tidy = kit.own(new RoundedBoxGeometry(CUBE, CUBE, CUBE, 2, 0.025));
    const tail = new BoxGeometry(0.09, 0.09, 0.05).rotateZ(Math.PI / 4).translate(-0.08, -0.1, 0);
    this.bubble = [kit.own(new RoundedBoxGeometry(0.36, 0.24, 0.06, 2, 0.03)), kit.own(tail), kit.own(new BoxGeometry(0.22, 0.025, 0.07))];
    // Two rails turn the front of the letter into a chute.
    for (const side of [-1, 1]) {
      const rail = this.path.getPoints(40).filter((p) => p.y < 1.05).map((p, i, all) => {
        const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)];
        const l = Math.hypot(b.x - a.x, b.y - a.y);
        return new Vector3(p.x + (side * 0.13 * (b.y - a.y)) / l, p.y - (side * 0.13 * (b.x - a.x)) / l, Z - 0.06);
      });
      kit.mesh(kit.own(new TubeGeometry(new CatmullRomCurve3(rail), 48, 0.028, 8)), GLAZE.gate, group);
    }
    const { w, h } = TRAY;
    const tray = kit.own(mergeGeometries([
      new BoxGeometry(w, 0.04, 0.34).translate(0, 0.02, 0), new BoxGeometry(0.03, h * 0.7, 0.34).translate(-w / 2, h * 0.35, 0),
      new BoxGeometry(0.03, h * 0.7, 0.34).translate(w / 2, h * 0.35, 0), new BoxGeometry(w, h * 0.7, 0.03).translate(0, h * 0.35, -0.17),
    ]));
    TRAY.x.forEach((x) => kit.mesh(tray, GLAZE.frame, group).position.set(x, TRAY.y, Z));
  }

  private add(id: number, kind: number, landed: boolean) {
    const { kit } = this;
    const group = new Group();
    const messy = kit.mesh(this.messy[kind], COLORS[kind], group);
    const tidy = kit.mesh(this.tidy, COLORS[kind], group);
    const reply = new Group();
    this.bubble.forEach((g, i) => (kit.mesh(g, i === 2 ? GLAZE.tidy : GLAZE.letterPaint, reply).position.z = i === 1 ? -0.004 : 0));
    this.group.add(group, reply);
    this.items.push({ id, kind, group, messy, tidy, reply, age: landed ? 99 : -0.05 });
  }

  update(dt: number, focus: number, { mail, words }: Demo) {
    this.group.visible = focus > 0.02;
    if (!this.words) {
      this.words = words.kinds.join();
      words.kinds.forEach((text, i) => {
        const plate = this.kit.plate(text, TRAY.w - 0.02, 0.24);
        plate.position.set(TRAY.x[i], TRAY.y - 0.15, Z + 0.17);
        this.group.add(plate);
      });
      mail.forEach((m) => this.add(m.id, KINDS.indexOf(m.kind), true));
    }
    this.group.scale.setScalar(Math.max(0.001, MathUtils.smoothstep(focus, 0.5, 0.95)));
    const known = new Set(this.items.map((i) => i.id));
    for (const m of mail) if (!known.has(m.id)) this.add(m.id, KINDS.indexOf(m.kind), this.kit.still());

    const above = [0, 0, 0];
    for (let n = this.items.length - 1; n >= 0; n--) {
      const item = this.items[n];
      const { group, messy, tidy, reply, kind } = item;
      const before = item.age;
      item.age += dt;
      const { age } = item;
      const land = SLIDE + FLY;
      const slot = above[kind]++;
      const rest = TRAY.y + 0.05 + CUBE / 2;
      if (age < SLIDE) {
        // It speeds up on the way down.
        const t = Math.max(0, age / SLIDE) ** 1.5;
        this.path.getPointAt(t, group.position);
        messy.rotation.set(age * 6, age * 4, age * 5);
        this.kit.ripple(this.letter, group.position.x, group.position.y, 0.35);
      } else if (age < land) {
        const t = (age - SLIDE) / FLY;
        const end = this.path.points[this.path.points.length - 1];
        group.position.set(MathUtils.lerp(end.x, TRAY.x[kind], t), MathUtils.lerp(end.y, rest, t) + (1 + kind * 0.5) * 2 * t * (1 - t), Z);
      } else {
        // Newer ones land behind, and the pile moves over to make room.
        group.position.x = MathUtils.damp(group.position.x || TRAY.x[kind], TRAY.x[kind] + (before < land ? 0 : (slot % 2 ? 0.13 : -0.13)), 9, dt);
        group.position.y = MathUtils.damp(group.position.y || rest, rest, 12, dt);
        group.position.z = Z;
        if (before < land) knock('tile', 0.8 + kind * 0.2);
      }
      messy.visible = age < land - 0.12;
      tidy.visible = !messy.visible;
      const up = (age - land - 0.15) / 1.7;
      reply.visible = up > 0 && up < 1;
      if (reply.visible) {
        const size = Math.min(1, up * 7, (1 - up) * 6);
        reply.position.set(TRAY.x[kind] + 0.04, TRAY.y + 0.62 + 0.5 * (1 - (1 - up) ** 3), Z + 0.05);
        reply.scale.setScalar(Math.max(0.001, size));
      }
      if (slot >= KEEP) {
        group.scale.setScalar(MathUtils.damp(group.scale.x, 0, 10, dt));
        if (group.scale.x < 0.02 && !reply.visible) {
          this.group.remove(group, reply);
          this.items.splice(n, 1);
        }
      }
    }
  }
}
