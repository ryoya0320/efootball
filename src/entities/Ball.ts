import * as THREE from "three";

export class Ball {
  mesh: THREE.Mesh;
  vx = 0;
  vy = 0;
  vz = 0;
  radius = 0.22;

  constructor() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#111827";
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(40 + (i % 4) * 60, 50 + Math.floor(i / 4) * 90, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(this.radius, 24, 24),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }),
    );
    this.mesh.castShadow = true;
    this.reset();
  }

  reset(): void {
    this.mesh.position.set(0, this.radius, 0);
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
  }

  get position(): THREE.Vector3 {
    return this.mesh.position;
  }
}
