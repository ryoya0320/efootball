import * as THREE from 'three';

export type CameraMode = 'BROADCAST' | 'TACTICAL';

export class MatchCamera {
  public readonly camera: THREE.PerspectiveCamera;
  private mode: CameraMode = 'BROADCAST';
  private readonly currentTarget = new THREE.Vector3(0, 0, 0);

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.5, 450);
    this.camera.position.set(0, 24, 38);
    this.camera.lookAt(0, 0, 0);
  }

  public toggleMode(): CameraMode {
    this.mode = this.mode === 'BROADCAST' ? 'TACTICAL' : 'BROADCAST';
    return this.mode;
  }

  public resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  public update(ballPos: THREE.Vector3, dt: number): void {
    const clampedDt = Math.min(dt, 0.05);

    const targetX = THREE.MathUtils.clamp(ballPos.x * 0.82, -38, 38);
    const targetZ = THREE.MathUtils.clamp(ballPos.z * 0.72, -22, 22);
    const desiredTarget = new THREE.Vector3(targetX, 0.5, targetZ);

    this.currentTarget.lerp(desiredTarget, 1 - Math.exp(-5.5 * clampedDt));

    const offset =
      this.mode === 'BROADCAST'
        ? new THREE.Vector3(0, 23, 36)
        : new THREE.Vector3(0, 46, 28);

    const desiredCamPos = this.currentTarget.clone().add(offset);
    this.camera.position.lerp(desiredCamPos, 1 - Math.exp(-4.5 * clampedDt));
    this.camera.lookAt(this.currentTarget);
  }
}
