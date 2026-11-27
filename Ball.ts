import * as THREE from 'three';
import { BallPhysicsState } from './Physics';

export class Ball {
  public readonly mesh: THREE.Mesh;
  public readonly shadowMesh: THREE.Mesh;
  public readonly state: BallPhysicsState;

  constructor() {
    const radius = 0.24;
    this.state = {
      position: new THREE.Vector3(0, radius, 0),
      velocity: new THREE.Vector3(0, 0, 0),
      angularVelocity: new THREE.Vector3(0, 0, 0),
      radius
    };

    const geometry = new THREE.SphereGeometry(radius, 24, 24);
    const texture = this.createBallTexture();
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.35,
      metalness: 0.08
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.position.copy(this.state.position);

    const shadowGeo = new THREE.CircleGeometry(radius * 1.15, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.position.set(0, 0.015, 0);
  }

  private createBallTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;

    const cols = 6;
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = ((c + (r % 2 === 0 ? 0.25 : 0.75)) * canvas.width) / cols;
        const cy = ((r + 0.5) * canvas.height) / rows;
        this.drawPentagon(ctx, cx, cy, 24);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  private drawPentagon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number
  ): void {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  public kick(impulse: THREE.Vector3): void {
    this.state.velocity.copy(impulse);
  }

  public reset(pos = new THREE.Vector3(0, this.state.radius, 0)): void {
    this.state.position.copy(pos);
    this.state.velocity.set(0, 0, 0);
    this.state.angularVelocity.set(0, 0, 0);
  }

  public syncVisuals(dt: number): void {
    this.mesh.position.copy(this.state.position);

    const speed = this.state.velocity.length();
    if (speed > 0.01) {
      const axis = new THREE.Vector3(
        this.state.velocity.z,
        0,
        -this.state.velocity.x
      ).normalize();
      if (axis.lengthSq() > 0.001) {
        const angle = (speed / this.state.radius) * dt;
        this.mesh.rotateOnWorldAxis(axis, angle);
      }
    }

    const height = Math.max(0, this.state.position.y - this.state.radius);
    const scale = Math.max(0.45, 1 - height * 0.08);
    this.shadowMesh.position.set(this.state.position.x, 0.015, this.state.position.z);
    this.shadowMesh.scale.set(scale, 1, scale);
    (this.shadowMesh.material as THREE.MeshBasicMaterial).opacity = 0.42 * scale;
  }
}
