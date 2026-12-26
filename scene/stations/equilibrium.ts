import {
  Color, CylinderGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3, type Mesh,
} from 'three';
import atlas from '@/content/atlas.json';
import { GLAZE } from '../glaze';
import type { Demo, Kit, Station } from '../kit';

const RADIUS = 0.95;
const COLORS: Record<string, string> = { disease: GLAZE.letter, gene: GLAZE.frame, mechanism: '#5fa8ff', study: '#5fa8ff' };
const UP = new Vector3(0, 1, 0);
const spots = atlas.nodes.map((n) => new Vector3(...n.at).multiplyScalar(RADIUS));

/** Lays a rod between two points. */
function between(a: Vector3, b: Vector3, thick: number, out = new Matrix4()) {
  const along = b.clone().sub(a);
  const length = along.length();
  return out.compose(a.clone().add(b).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(UP, along.divideScalar(length)), new Vector3(thick, length, thick));
}

/** The O: the ring lies down and holds a map of real links from the project's own data. */
export default class Equilibrium implements Station {
  readonly group = new Group();
  /** Where the two ends of the chosen link are, for their name tags. */
  readonly ends = [new Vector3(), new Vector3()];
  private map = new Group();
  private rod: Mesh;
  private caps: Mesh[];
  private link = -1;
  private grow = 1;

  constructor(private kit: Kit) {
    const ball = kit.own(new SphereGeometry(1, 24, 16));
    const stick = kit.own(new CylinderGeometry(1, 1, 1, 10));
    const nodes = kit.own(new InstancedMesh(ball, kit.own(new MeshStandardMaterial({ roughness: 0.2 })), spots.length));
    const size = new Vector3();
    spots.forEach((at, i) => {
      const { type } = atlas.nodes[i];
      nodes.setMatrixAt(i, new Matrix4().compose(at, new Quaternion(), size.setScalar(type === 'gene' ? 0.075 : 0.058)));
      nodes.setColorAt(i, new Color(COLORS[type] ?? GLAZE.letterPaint));
    });
    const links = kit.own(new InstancedMesh(stick, kit.paint('#7f98d8') as MeshStandardMaterial, atlas.links.length));
    atlas.links.forEach((l, i) => links.setMatrixAt(i, between(spots[l.from], spots[l.to], 0.009)));
    nodes.castShadow = links.castShadow = true;
    this.map.add(nodes, links);
    this.rod = kit.mesh(stick, GLAZE.gate, this.map);
    this.rod.matrixAutoUpdate = false;
    this.caps = [0, 1].map(() => kit.mesh(ball, GLAZE.gate, this.map));
    this.group.add(this.map);
  }

  update(dt: number, focus: number, { link }: Demo) {
    this.group.visible = focus > 0.02;
    if (link !== this.link) {
      this.link = link;
      this.grow = this.kit.still() ? 1 : 0;
    }
    this.grow = Math.min(1, this.grow + dt * 2.2);
    const reach = 1 - (1 - this.grow) ** 3;
    const [a, b] = [spots[atlas.links[link].from], spots[atlas.links[link].to]];
    // The chosen link draws itself from one end to the other.
    between(a, a.clone().lerp(b, Math.max(0.02, reach)), 0.026, this.rod.matrix);
    this.caps[0].position.copy(a);
    this.caps[1].position.copy(b);
    this.caps[0].scale.setScalar(0.088);
    this.caps[1].scale.setScalar(0.088 * Math.max(0.01, reach));
    if (!this.kit.still()) this.map.rotation.y += dt * 0.22;
    this.map.position.set(0, 0.62, 0.5);
    this.map.scale.setScalar(Math.max(0.001, focus ** 2));
    this.map.updateWorldMatrix(true, false);
    this.ends[0].copy(a).applyMatrix4(this.map.matrixWorld);
    this.ends[1].copy(b).applyMatrix4(this.map.matrixWorld);
  }
}
