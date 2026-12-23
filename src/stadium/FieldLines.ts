import * as THREE from "three";
import { HALF_L, HALF_W } from "./Pitch";

function line(points: THREE.Vector3[], material: THREE.LineBasicMaterial): THREE.Line {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.Line(geometry, material);
}

function circle(cx: number, cz: number, r: number, material: THREE.LineBasicMaterial, segments = 64): THREE.Line {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0.03, cz + Math.sin(a) * r));
  }
  return line(pts, material);
}

function arc(
  cx: number,
  cz: number,
  r: number,
  a0: number,
  a1: number,
  material: THREE.LineBasicMaterial,
): THREE.Line {
  const pts: THREE.Vector3[] = [];
  const segments = 24;
  for (let i = 0; i <= segments; i++) {
    const a = a0 + ((a1 - a0) * i) / segments;
    pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0.03, cz + Math.sin(a) * r));
  }
  return line(pts, material);
}

export class FieldLines {
  group = new THREE.Group();

  constructor() {
    const material = new THREE.LineBasicMaterial({ color: 0xf4fff6 });
    const y = 0.03;
    const hw = HALF_W;
    const hl = HALF_L;

    this.group.add(
      line(
        [
          new THREE.Vector3(-hw, y, -hl),
          new THREE.Vector3(hw, y, -hl),
          new THREE.Vector3(hw, y, hl),
          new THREE.Vector3(-hw, y, hl),
          new THREE.Vector3(-hw, y, -hl),
        ],
        material,
      ),
    );

    this.group.add(
      line([new THREE.Vector3(-hw, y, 0), new THREE.Vector3(hw, y, 0)], material),
    );
    this.group.add(circle(0, 0, 6.2, material));

    const boxW = 16.5;
    const boxD = 11;
    const sixW = 8;
    const sixD = 4;

    for (const side of [-1, 1]) {
      const zGoal = side * hl;
      const zBox = side * (hl - boxD);
      const zSix = side * (hl - sixD);
      this.group.add(
        line(
          [
            new THREE.Vector3(-boxW, y, zGoal),
            new THREE.Vector3(-boxW, y, zBox),
            new THREE.Vector3(boxW, y, zBox),
            new THREE.Vector3(boxW, y, zGoal),
          ],
          material,
        ),
      );
      this.group.add(
        line(
          [
            new THREE.Vector3(-sixW, y, zGoal),
            new THREE.Vector3(-sixW, y, zSix),
            new THREE.Vector3(sixW, y, zSix),
            new THREE.Vector3(sixW, y, zGoal),
          ],
          material,
        ),
      );
      const penZ = side * (hl - 8);
      this.group.add(
        arc(0, penZ, 6.2, side < 0 ? 0.15 : Math.PI + 0.15, side < 0 ? Math.PI - 0.15 : Math.PI * 2 - 0.15, material),
      );
    }

    const corners: [number, number, number, number][] = [
      [-hw, -hl, 0, Math.PI / 2],
      [hw, -hl, Math.PI / 2, Math.PI],
      [hw, hl, Math.PI, (Math.PI * 3) / 2],
      [-hw, hl, (Math.PI * 3) / 2, Math.PI * 2],
    ];
    for (const [x, z, a0, a1] of corners) {
      this.group.add(arc(x, z, 1.1, a0, a1, material));
    }
  }
}
