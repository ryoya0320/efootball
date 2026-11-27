import * as THREE from 'three';

export class PlayerCharacter {
  public readonly group = new THREE.Group();
  public readonly position = new THREE.Vector3();
  public readonly velocity = new THREE.Vector3();
  public readonly facing = new THREE.Vector3(1, 0, 0);

  private readonly bodyGroup = new THREE.Group();
  private readonly leftLeg: THREE.Mesh;
  private readonly rightLeg: THREE.Mesh;
  private readonly indicator: THREE.Mesh;
  private animPhase = 0;

  constructor(
    public readonly id: string,
    public readonly jerseyNumber: number,
    jerseyColor: number,
    shortsColor: number,
    skinColor: number,
    hairColor: number,
    startPos: THREE.Vector3
  ) {
    this.position.copy(startPos);
    this.group.position.copy(this.position);

    const jerseyMat = new THREE.MeshStandardMaterial({ color: jerseyColor, roughness: 0.6 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: shortsColor, roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.55 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.7 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 });

    // 胴体
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.3), jerseyMat);
    torso.position.y = 1.15;
    torso.castShadow = true;

    // 頭＆髪型
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), skinMat);
    head.position.y = 1.74;
    head.castShadow = true;

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat
    );
    hair.position.y = 1.77;

    // パンツ
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.3), shortsMat);
    pelvis.position.y = 0.72;

    // 左右の脚＆スパイク
    const legGeo = new THREE.BoxGeometry(0.18, 0.6, 0.18);
    this.leftLeg = new THREE.Mesh(legGeo, skinMat);
    this.leftLeg.position.set(-0.14, 0.34, 0);
    this.leftLeg.castShadow = true;

    this.rightLeg = new THREE.Mesh(legGeo, skinMat);
    this.rightLeg.position.set(0.14, 0.34, 0);
    this.rightLeg.castShadow = true;

    const bootGeo = new THREE.BoxGeometry(0.19, 0.11, 0.32);
    const leftBoot = new THREE.Mesh(bootGeo, bootMat);
    leftBoot.position.set(0, -0.27, 0.06);
    this.leftLeg.add(leftBoot);

    const rightBoot = new THREE.Mesh(bootGeo, bootMat);
    rightBoot.position.set(0, -0.27, 0.06);
    this.rightLeg.add(rightBoot);

    this.bodyGroup.add(torso, head, hair, pelvis, this.leftLeg, this.rightLeg);
    this.group.add(this.bodyGroup);

    // 操作中カーソルリング
    const indGeo = new THREE.RingGeometry(0.45, 0.62, 24);
    indGeo.rotateX(-Math.PI / 2);
    const indMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    this.indicator = new THREE.Mesh(indGeo, indMat);
    this.indicator.position.y = 0.03;
    this.indicator.visible = false;
    this.group.add(this.indicator);
  }

  public setControlled(active: boolean): void {
    this.indicator.visible = active;
  }

  public update(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.position.addScaledVector(this.velocity, clampedDt);

    // ピッチ内移動制限
    this.position.x = THREE.MathUtils.clamp(this.position.x, -52, 52);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -33.5, 33.5);
    this.group.position.copy(this.position);

    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    if (speed > 0.25) {
      const targetAngle = Math.atan2(this.velocity.x, this.velocity.z);
      this.bodyGroup.rotation.y = targetAngle;
      this.facing.set(Math.sin(targetAngle), 0, Math.cos(targetAngle)).normalize();

      this.animPhase += clampedDt * (speed * 1.45);
      const swing = Math.sin(this.animPhase) * 0.65;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
    } else {
      this.leftLeg.rotation.x *= 0.8;
      this.rightLeg.rotation.x *= 0.8;
    }
  }
}
