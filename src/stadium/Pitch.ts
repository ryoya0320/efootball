import * as THREE from "three";

export const PITCH_LENGTH = 44;
export const PITCH_WIDTH = 68;
export const HALF_L = PITCH_LENGTH / 2;
export const HALF_W = PITCH_WIDTH / 2;

function makeGrassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  for (let y = 0; y < 512; y++) {
    const stripe = Math.floor(y / 32) % 2 === 0;
    ctx.fillStyle = stripe ? "#2f9a4a" : "#278a40";
    ctx.fillRect(0, y, 512, 32);
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Pitch {
  mesh: THREE.Mesh;

  constructor() {
    const geo = new THREE.PlaneGeometry(PITCH_WIDTH + 8, PITCH_LENGTH + 8);
    const mat = new THREE.MeshStandardMaterial({
      map: makeGrassTexture(),
      roughness: 0.92,
      metalness: 0.02,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.receiveShadow = true;
  }
}
