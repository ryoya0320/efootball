import * as THREE from "three";
import { HALF_L } from "./Pitch";

export const GOAL_HALF_WIDTH = 3.66;
export const GOAL_HEIGHT = 2.44;

export class Goal {
  group = new THREE.Group();

  constructor(side: number) {
    const z = side * HALF_L;
    const postMat = new THREE.MeshStandardMaterial({
      color: 0xf7f7f7,
      roughness: 0.35,
      metalness: 0.25,
    });
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, GOAL_HEIGHT, 10);
    const left = new THREE.Mesh(postGeo, postMat);
    const right = new THREE.Mesh(postGeo, postMat);
    left.position.set(-GOAL_HALF_WIDTH, GOAL_HEIGHT / 2, z);
    right.position.set(GOAL_HALF_WIDTH, GOAL_HEIGHT / 2, z);
    left.castShadow = true;
    right.castShadow = true;

    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, GOAL_HALF_WIDTH * 2, 10),
      postMat,
    );
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, GOAL_HEIGHT, z);
    bar.castShadow = true;

    const netMat = new THREE.MeshBasicMaterial({
      color: 0xdde8f0,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const depth = 1.8 * side;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(GOAL_HALF_WIDTH * 2, GOAL_HEIGHT), netMat);
    back.position.set(0, GOAL_HEIGHT / 2, z + depth);
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(GOAL_HALF_WIDTH * 2, Math.abs(depth)), netMat);
    roof.rotation.x = Math.PI / 2;
    roof.position.set(0, GOAL_HEIGHT, z + depth / 2);
    const sideGeo = new THREE.PlaneGeometry(Math.abs(depth), GOAL_HEIGHT);
    const leftNet = new THREE.Mesh(sideGeo, netMat);
    leftNet.rotation.y = Math.PI / 2;
    leftNet.position.set(-GOAL_HALF_WIDTH, GOAL_HEIGHT / 2, z + depth / 2);
    const rightNet = leftNet.clone();
    rightNet.position.x = GOAL_HALF_WIDTH;

    this.group.add(left, right, bar, back, roof, leftNet, rightNet);
  }
}
