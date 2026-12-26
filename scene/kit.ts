import {
  CanvasTexture, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, type BufferGeometry, type Group, type Material, type Texture,
} from 'three';
import type { Crate, Mail, Night } from '@/lib/stations';
import { GLAZE } from './glaze';
import type { BendUniforms } from './letters';
import type { Placed, Spring } from './motion';

export type Letter = {
  place: Placed; mesh: Mesh; u: BendUniforms;
  leanX: Spring; leanZ: Spring; squash: Spring; twist: Spring; press: Spring; lift: Spring;
};

/** What the visitor has done at each letter, and the words painted on the parts. */
export type Demo = {
  mail: Mail[];
  nights: Night[];
  crates: Crate[];
  link: number;
  /** The gate's answer for the order now on the ledge. */
  allowed: boolean;
  words: { kinds: string[]; week: string[]; days: (days: number) => string };
  onNight: (channel: number, from: number) => void;
  onAttempt: () => void;
};

/** One working letter. Points are measured from the middle of the letter's base. */
export interface Station {
  group: Group;
  update(dt: number, focus: number, demo: Demo): void;
  /** Says whether something at this point can be pressed, and presses it when `down`. */
  press?(x: number, y: number, down: boolean, demo: Demo): boolean;
}

/** What a station gets from the machine: its letter, and materials that are thrown away with the scene. */
export class Kit {
  private owned: { dispose(): void }[] = [];
  private paints = new Map<string, Material>();
  constructor(readonly still: () => boolean, readonly ripple: (letter: Letter, x: number, y: number, strength: number) => void) {}

  own<T extends Material | BufferGeometry | Texture | Mesh>(o: T) {
    this.owned.push(o as unknown as { dispose(): void });
    return o;
  }
  paint(color: string) {
    let m = this.paints.get(color);
    if (!m) this.paints.set(color, (m = this.own(new MeshStandardMaterial({ color, roughness: 0.3 }))));
    return m;
  }
  mesh(geometry: BufferGeometry, color: string, to: Group) {
    const m = new Mesh(geometry, this.paint(color));
    m.castShadow = m.receiveShadow = true;
    to.add(m);
    return m;
  }
  /** A small tile with words on it. Long text goes over two lines. Tiles that share `fit` get letters of one size. */
  plate(text: string, w: number, h: number, fit = [text]) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = Math.round((256 * h) / w);
    const c = canvas.getContext('2d')!;
    c.fillStyle = GLAZE.letterPaint;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = GLAZE.frame;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const words = text.split(' ');
    const cut = Math.ceil(words.length / 2);
    const lines = words.length > 1 && w / h < 3 ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [text];
    const family = getComputedStyle(document.body).fontFamily;
    c.font = `600 100px ${family}`;
    const size = Math.min((230 / Math.max(...[...lines, ...(lines.length > 1 ? [] : fit)].map((l) => c.measureText(l).width))) * 100, (canvas.height * 0.8) / lines.length);
    c.font = `600 ${size}px ${family}`;
    lines.forEach((l, i) => c.fillText(l, canvas.width / 2, canvas.height / 2 + (i - (lines.length - 1) / 2) * size * 1.05));
    const map = this.own(new CanvasTexture(canvas));
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return new Mesh(this.own(new PlaneGeometry(w, h)), this.own(new MeshStandardMaterial({ map, roughness: 0.4 })));
  }
  dispose() {
    this.owned.forEach((o) => o.dispose());
  }
}
