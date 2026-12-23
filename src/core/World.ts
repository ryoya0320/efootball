import * as THREE from "three";
import { FieldLines } from "../stadium/FieldLines";
import { Goal } from "../stadium/Goal";
import { Pitch } from "../stadium/Pitch";
import { Stadium } from "../stadium/Stadium";

export class World {
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  clock = new THREE.Clock();
  container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 400);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x87b7e0);
    this.scene.fog = new THREE.Fog(0x87b7e0, 70, 160);

    this.scene.add(new Pitch().mesh);
    this.scene.add(new FieldLines().group);
    this.scene.add(new Stadium().group);
    this.scene.add(new Goal(-1).group);
    this.scene.add(new Goal(1).group);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 0.85);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff4d6, 2.1);
    sun.position.set(28, 42, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 120;
    sun.shadow.camera.left = -50;
    sun.shadow.camera.right = 50;
    sun.shadow.camera.top = 50;
    sun.shadow.camera.bottom = -50;
    this.scene.add(sun);
    const fill = new THREE.DirectionalLight(0x93c5fd, 0.45);
    fill.position.set(-20, 18, -16);
    this.scene.add(fill);

    this.camera.position.set(0, 22, 32);
    this.camera.lookAt(0, 0, 0);

    window.addEventListener("resize", () => this.resize());
    window.addEventListener("orientationchange", () => this.resize());
    window.visualViewport?.addEventListener("resize", () => this.resize());
  }

  resize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
