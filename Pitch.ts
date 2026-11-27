import * as THREE from 'three';

export class Pitch {
  public readonly group = new THREE.Group();
  private readonly width = 105;
  private readonly depth = 68;

  constructor() {
    this.buildTurfAndLines();
    this.buildGoals();
    this.buildStadiumSurroundings();
  }

  private buildTurfAndLines(): void {
    const tex = this.createPitchTexture();
    const geometry = new THREE.PlaneGeometry(this.width + 12, this.depth + 12);
    geometry.rotateX(-Math.PI / 2);

    const material = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.85,
      metalness: 0.02
    });

    const turf = new THREE.Mesh(geometry, material);
    turf.receiveShadow = true;
    this.group.add(turf);
  }

  private createPitchTexture(): THREE.CanvasTexture {
    const totalW = this.width + 12;
    const totalD = this.depth + 12;
    const scale = 16;

    const canvas = document.createElement('canvas');
    canvas.width = totalW * scale;
    canvas.height = totalD * scale;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1d5e2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const ox = 6 * scale;
    const oy = 6 * scale;
    const pw = this.width * scale;
    const pd = this.depth * scale;

    const stripes = 18;
    const stripeW = pw / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#236e32' : '#1b5827';
      ctx.fillRect(ox + i * stripeW, oy, stripeW, pd);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 0.14 * scale;

    ctx.strokeRect(ox, oy, pw, pd);

    const midX = ox + pw / 2;
    const midY = oy + pd / 2;
    ctx.beginPath();
    ctx.moveTo(midX, oy);
    ctx.lineTo(midX, oy + pd);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(midX, midY, 9.15 * scale, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(midX, midY, 0.35 * scale, 0, Math.PI * 2);
    ctx.fill();

    const paW = 16.5 * scale;
    const paH = 40.32 * scale;
    const gaW = 5.5 * scale;
    const gaH = 18.32 * scale;
    const penDist = 11 * scale;

    ctx.strokeRect(ox, midY - paH / 2, paW, paH);
    ctx.strokeRect(ox, midY - gaH / 2, gaW, gaH);
    ctx.beginPath();
    ctx.arc(ox + penDist, midY, 0.3 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ox + penDist, midY, 9.15 * scale, -0.92, 0.92);
    ctx.stroke();

    ctx.strokeRect(ox + pw - paW, midY - paH / 2, paW, paH);
    ctx.strokeRect(ox + pw - gaW, midY - gaH / 2, gaW, gaH);
    ctx.beginPath();
    ctx.arc(ox + pw - penDist, midY, 0.3 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ox + pw - penDist, midY, 9.15 * scale, Math.PI - 0.92, Math.PI + 0.92);
    ctx.stroke();

    const cR = 1.0 * scale;
    const corners: [number, number, number, number][] = [
      [ox, oy, 0, Math.PI / 2],
      [ox + pw, oy, Math.PI / 2, Math.PI],
      [ox + pw, oy + pd, Math.PI, Math.PI * 1.5],
      [ox, oy + pd, Math.PI * 1.5, Math.PI * 2]
    ];
    for (const [cx, cy, start, end] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, cR, start, end);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  private buildGoals(): void {
    const goalWidth = 7.32;
    const goalHeight = 2.44;
    const goalDepth = 2.2;
    const postRadius = 0.08;

    const postMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.4
    });

    const netMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });

    for (const dir of [-1, 1]) {
      const goalGroup = new THREE.Group();
      const xPos = dir * (this.width / 2);

      const postGeo = new THREE.CylinderGeometry(postRadius, postRadius, goalHeight, 12);
      const leftPost = new THREE.Mesh(postGeo, postMat);
      leftPost.position.set(0, goalHeight / 2, -goalWidth / 2);
      leftPost.castShadow = true;

      const rightPost = new THREE.Mesh(postGeo, postMat);
      rightPost.position.set(0, goalHeight / 2, goalWidth / 2);
      rightPost.castShadow = true;

      const barGeo = new THREE.CylinderGeometry(
        postRadius,
        postRadius,
        goalWidth + postRadius * 2,
        12
      );
      barGeo.rotateX(Math.PI / 2);
      const crossBar = new THREE.Mesh(barGeo, postMat);
      crossBar.position.set(0, goalHeight, 0);
      crossBar.castShadow = true;

      const netGeo = new THREE.BoxGeometry(goalDepth, goalHeight, goalWidth, 6, 6, 14);
      const netMesh = new THREE.Mesh(netGeo, netMat);
      netMesh.position.set(dir * (goalDepth / 2), goalHeight / 2, 0);

      goalGroup.add(leftPost, rightPost, crossBar, netMesh);
      goalGroup.position.x = xPos;
      this.group.add(goalGroup);
    }
  }

  private buildStadiumSurroundings(): void {
    const boardMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.45,
      roughness: 0.4
    });

    const northBoard = new THREE.Mesh(new THREE.BoxGeometry(116, 1.1, 0.6), boardMat);
    northBoard.position.set(0, 0.55, -39.5);

    const southBoard = new THREE.Mesh(new THREE.BoxGeometry(116, 1.1, 0.6), boardMat);
    southBoard.position.set(0, 0.55, 39.5);

    const westBoard = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 79), boardMat);
    westBoard.position.set(-58, 0.55, 0);

    const eastBoard = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 79), boardMat);
    eastBoard.position.set(58, 0.55, 0);

    this.group.add(northBoard, southBoard, westBoard, eastBoard);

    const standMat = new THREE.MeshStandardMaterial({
      color: 0x161e29,
      roughness: 0.9
    });

    for (let t = 0; t < 5; t++) {
      const h = 2.4;
      const y = h / 2 + t * h;
      const offsetZ = 43 + t * 3.2;
      const offsetX = 62 + t * 3.2;

      const northTier = new THREE.Mesh(new THREE.BoxGeometry(126 + t * 6, h, 3.2), standMat);
      northTier.position.set(0, y, -offsetZ);

      const southTier = new THREE.Mesh(new THREE.BoxGeometry(126 + t * 6, h, 3.2), standMat);
      southTier.position.set(0, y, offsetZ);

      const westTier = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 86 + t * 6), standMat);
      westTier.position.set(-offsetX, y, 0);

      const eastTier = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 86 + t * 6), standMat);
      eastTier.position.set(offsetX, y, 0);

      this.group.add(northTier, southTier, westTier, eastTier);
    }

    const towerMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const towerCoords: [number, number][] = [
      [-68, -48],
      [68, -48],
      [-68, 48],
      [68, 48]
    ];

    for (const [tx, tz] of towerCoords) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 32, 8), towerMat);
      pole.position.set(tx, 16, tz);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 1.5), lampMat);
      panel.position.set(tx, 32, tz);
      panel.lookAt(0, 0, 0);

      this.group.add(pole, panel);
    }
  }
}
