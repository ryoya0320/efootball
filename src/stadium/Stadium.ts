import * as THREE from "three";
import { HALF_L, HALF_W } from "./Pitch";

function standMaterial(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.08 });
}

function makeStand(width: number, depth: number, height: number, color: number): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), standMaterial(color));
  base.position.y = height / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const seatColors = [0x1d4e89, 0xc44536, 0xf2c14e, 0x2a9d8f, 0xe9ecef];
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const seats = Math.floor(width / 1.15);
    for (let i = 0; i < seats; i++) {
      if (Math.random() < 0.18) continue;
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.35, 0.45),
        new THREE.MeshStandardMaterial({
          color: seatColors[(i + r) % seatColors.length],
          roughness: 0.7,
        }),
      );
      seat.position.set(-width / 2 + 0.8 + i * 1.15, 1.1 + r * 0.85, depth / 2 - 0.7 - r * 0.15);
      group.add(seat);
    }
  }

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.5, 0.25, depth + 1.2),
    new THREE.MeshStandardMaterial({ color: 0x1b2838, roughness: 0.5, metalness: 0.3 }),
  );
  roof.position.set(0, height + 1.6, 0);
  group.add(roof);
  return group;
}

function floodlight(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4, roughness: 0.4 }),
  );
  pole.position.y = 8;
  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.5, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xfff4cc, emissive: 0xffe9a0, emissiveIntensity: 1.4 }),
  );
  lamp.position.y = 16.1;
  g.add(pole, lamp);
  g.position.set(x, 0, z);
  return g;
}

export class Stadium {
  group = new THREE.Group();

  constructor() {
    const north = makeStand(PITCH_STAND_W(), 10, 8, 0x243044);
    north.position.set(0, 0, -(HALF_L + 9));
    const south = makeStand(PITCH_STAND_W(), 10, 8, 0x243044);
    south.position.set(0, 0, HALF_L + 9);
    south.rotation.y = Math.PI;

    const west = makeStand(PITCH_STAND_L(), 10, 7.2, 0x1f2a3a);
    west.rotation.y = Math.PI / 2;
    west.position.set(-(HALF_W + 9), 0, 0);
    const east = makeStand(PITCH_STAND_L(), 10, 7.2, 0x1f2a3a);
    east.rotation.y = -Math.PI / 2;
    east.position.set(HALF_W + 9, 0, 0);

    this.group.add(north, south, west, east);

    const boardMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 });
    const boardN = new THREE.Mesh(new THREE.BoxGeometry(HALF_W * 2 + 2, 0.9, 0.2), boardMat);
    boardN.position.set(0, 0.45, -(HALF_L + 2.2));
    const boardS = boardN.clone();
    boardS.position.z = HALF_L + 2.2;
    const boardW = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, HALF_L * 2 + 2), boardMat);
    boardW.position.set(-(HALF_W + 2.2), 0.45, 0);
    const boardE = boardW.clone();
    boardE.position.x = HALF_W + 2.2;
    this.group.add(boardN, boardS, boardW, boardE);

    this.group.add(
      floodlight(-(HALF_W + 12), -(HALF_L + 12)),
      floodlight(HALF_W + 12, -(HALF_L + 12)),
      floodlight(-(HALF_W + 12), HALF_L + 12),
      floodlight(HALF_W + 12, HALF_L + 12),
    );

    const track = new THREE.Mesh(
      new THREE.RingGeometry(HALF_W + 3.2, HALF_W + 6.4, 48),
      new THREE.MeshStandardMaterial({ color: 0xb4533a, roughness: 0.9 }),
    );
    track.rotation.x = -Math.PI / 2;
    track.position.y = 0.01;
    track.scale.set(1, (HALF_L + 5) / (HALF_W + 5), 1);
    this.group.add(track);
  }
}

function PITCH_STAND_W(): number {
  return HALF_W * 2 + 16;
}
function PITCH_STAND_L(): number {
  return HALF_L * 2 + 16;
}
