import * as THREE from "three";
import type { Position, RoleId, Stats } from "../types";

export class Athlete {
  mesh = new THREE.Group();
  body: THREE.Mesh;
  vx = 0;
  vz = 0;
  facing = 0;
  stamina = 1;
  team: 0 | 1;
  slot: number;
  position: Position;
  role: RoleId;
  stats: Stats;
  name: string;
  uid: string;
  isGK: boolean;
  homeX: number;
  homeZ: number;
  label: THREE.Sprite;
  ring: THREE.Mesh;

  constructor(opts: {
    team: 0 | 1;
    slot: number;
    position: Position;
    role: RoleId;
    stats: Stats;
    name: string;
    uid: string;
    color: number;
    shorts: number;
  }) {
    this.team = opts.team;
    this.slot = opts.slot;
    this.position = opts.position;
    this.role = opts.role;
    this.stats = opts.stats;
    this.name = opts.name;
    this.uid = opts.uid;
    this.isGK = opts.position === "GK";
    this.homeX = 0;
    this.homeZ = 0;

    const skin = new THREE.MeshStandardMaterial({ color: 0xe0b089, roughness: 0.7 });
    const shirt = new THREE.MeshStandardMaterial({ color: opts.color, roughness: 0.55 });
    const shorts = new THREE.MeshStandardMaterial({ color: opts.shorts, roughness: 0.6 });

    this.body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.55, 6, 10), shirt);
    this.body.position.y = 0.95;
    this.body.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), skin);
    head.position.y = 1.52;
    head.castShadow = true;

    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.38, 4, 8), shorts);
    const legR = legL.clone();
    legL.position.set(-0.12, 0.38, 0);
    legR.position.set(0.12, 0.38, 0);

    this.mesh.add(this.body, head, legL, legR);

    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.55, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.04;
    this.ring.visible = false;
    this.mesh.add(this.ring);

    this.label = makeLabel(opts.name, opts.team === 0 ? "#dbeafe" : "#fee2e2");
    this.label.position.y = 1.95;
    this.mesh.add(this.label);
  }

  get x(): number {
    return this.mesh.position.x;
  }
  get z(): number {
    return this.mesh.position.z;
  }

  setPos(x: number, z: number): void {
    this.mesh.position.set(x, 0, z);
  }

  speedCap(sprint: boolean): number {
    const base = 4.4 + (this.stats.spd / 99) * 3.4;
    return sprint ? base * 1.38 : base;
  }
}

function makeLabel(text: string, color: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = "rgba(8,15,28,0.55)";
  ctx.fillRect(16, 12, 224, 40);
  ctx.fillStyle = color;
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const shown = text.length > 12 ? `${text.slice(0, 11)}…` : text;
  ctx.fillText(shown, 128, 33);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.4, 0.6, 1);
  return sprite;
}
