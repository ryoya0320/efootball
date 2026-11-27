import * as THREE from 'three';
import { Pitch } from './Pitch';
import { Ball } from './Ball';
import { PlayerCharacter } from './Player';
import { MatchCamera } from './Camera';
import { PhysicsWorld } from './Physics';

export interface GameCallbacks {
  onFpsUpdate?: (fps: number) => void;
  onScoreUpdate?: (home: number, away: number) => void;
  onGoalScored?: (scorerTeam: 'HOME' | 'AWAY') => void;
  onStatusChange?: (status: string) => void;
}

export class Game {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly matchCamera: MatchCamera;
  private readonly pitch: Pitch;
  private readonly ball: Ball;
  private readonly physics: PhysicsWorld;
  private readonly callbacks: GameCallbacks;

  private readonly homePlayers: PlayerCharacter[] = [];
  private readonly awayPlayers: PlayerCharacter[] = [];
  private activeIndex = 0;
  private isDashing = false;
  private goalCooldown = 0;
  private homeScore = 0;
  private awayScore = 0;

  private rafId: number | null = null;
  private lastTime = 0;
  private frameCount = 0;
  private fpsTimer = 0;

  private readonly keys = new Set<string>();
  private readonly moveInput = new THREE.Vector2(0, 0);

  constructor(canvas: HTMLCanvasElement, callbacks: GameCallbacks = {}) {
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b12);
    this.scene.fog = new THREE.FogExp2(0x070b12, 0.0042);

    this.matchCamera = new MatchCamera(window.innerWidth / window.innerHeight);
    this.pitch = new Pitch();
    this.ball = new Ball();
    this.physics = new PhysicsWorld();

    this.scene.add(this.pitch.group);
    this.scene.add(this.ball.mesh);
    this.scene.add(this.ball.shadowMesh);

    this.spawnInitialSquads();
    this.setupLighting();
    this.bindEvents();
  }

  private spawnInitialSquads(): void {
    const homeCoords: [number, number, number][] = [
      [-46, 0, 10],
      [-24, -12, 7],
      [-24, 12, 8],
      [-12, 0, 9],
      [-4, 4, 11]
    ];
    homeCoords.forEach(([x, z, num], i) => {
      const p = new PlayerCharacter(
        `home-${i}`,
        num,
        0x1d4ed8,
        0x1e293b,
        0xf1c27d,
        0x1f2937,
        new THREE.Vector3(x, 0, z)
      );
      this.homePlayers.push(p);
      this.scene.add(p.group);
    });

    const awayCoords: [number, number, number][] = [
      [46, 0, 1],
      [24, -11, 4],
      [24, 11, 5],
      [14, 0, 6],
      [8, -4, 9]
    ];
    awayCoords.forEach(([x, z, num], i) => {
      const p = new PlayerCharacter(
        `away-${i}`,
        num,
        0xdc2626,
        0x111827,
        0xd99b66,
        0x3b2314,
        new THREE.Vector3(x, 0, z)
      );
      this.awayPlayers.push(p);
      this.scene.add(p.group);
    });

    this.setActivePlayer(4);
  }

  private setActivePlayer(index: number): void {
    this.homePlayers.forEach((p, idx) => p.setControlled(idx === index));
    this.activeIndex = index;
  }

  public switchPlayer(): void {
    let bestIdx = this.activeIndex;
    let bestDist = Infinity;
    this.homePlayers.forEach((p, idx) => {
      if (idx === this.activeIndex) return;
      const d = p.position.distanceTo(this.ball.state.position);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    this.setActivePlayer(bestIdx);
  }

  public setVirtualMove(x: number, y: number): void {
    this.moveInput.set(x, y);
  }

  public setDashing(dashing: boolean): void {
    this.isDashing = dashing;
  }

  private setupLighting(): void {
    const ambient = new THREE.HemisphereLight(0xdbeafe, 0x14532d, 0.75);
    this.scene.add(ambient);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.8);
    mainLight.position.set(38, 56, 32);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(1024, 1024);
    mainLight.shadow.camera.near = 10;
    mainLight.shadow.camera.far = 160;
    const d = 62;
    mainLight.shadow.camera.left = -d;
    mainLight.shadow.camera.right = d;
    mainLight.shadow.camera.top = d;
    mainLight.shadow.camera.bottom = -d;
    this.scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fillLight.position.set(-45, 40, -35);
    this.scene.add(fillLight);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private handleResize = (): void => {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.matchCamera.resize(window.innerWidth / window.innerHeight);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.code);
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.isDashing = true;
    } else if (e.code === 'KeyJ' || e.code === 'KeyZ') {
      this.passBall();
    } else if (e.code === 'KeyK' || e.code === 'KeyX') {
      this.shootBall();
    } else if (e.code === 'KeyL' || e.code === 'KeyC') {
      this.loftBall();
    } else if (e.code === 'KeyQ' || e.code === 'KeyE') {
      this.switchPlayer();
    } else if (e.code === 'KeyR') {
      this.resetKickoff();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.isDashing = false;
    }
  };

  private getActivePlayer(): PlayerCharacter {
    return this.homePlayers[this.activeIndex];
  }

  private updateControlledPlayer(dt: number): void {
    const active = this.getActivePlayer();
    let ix = this.moveInput.x;
    let iz = this.moveInput.y;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) ix -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) ix += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) iz -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) iz += 1;

    const dir = new THREE.Vector2(ix, iz);
    if (dir.lengthSq() > 1) dir.normalize();

    const maxSpeed = this.isDashing ? 13.5 : 9.8;
    const targetVx = dir.x * maxSpeed;
    const targetVz = dir.y * maxSpeed;
    const lerpFactor = 1 - Math.exp(-12 * Math.min(dt, 0.05));

    active.velocity.x = THREE.MathUtils.lerp(active.velocity.x, targetVx, lerpFactor);
    active.velocity.z = THREE.MathUtils.lerp(active.velocity.z, targetVz, lerpFactor);
    active.update(dt);

    // 他の味方・相手は穏やかな更新
    for (let i = 0; i < this.homePlayers.length; i++) {
      if (i !== this.activeIndex) {
        this.homePlayers[i].velocity.multiplyScalar(0.85);
        this.homePlayers[i].update(dt);
      }
    }
    for (const away of this.awayPlayers) {
      away.velocity.multiplyScalar(0.85);
      away.update(dt);
    }

    // 選手とボールのドリブル保持＆接触判定
    const dist = active.position.distanceTo(
      new THREE.Vector3(this.ball.state.position.x, 0, this.ball.state.position.z)
    );
    if (dist < 1.15 && this.ball.state.position.y < 1.2) {
      const holdPos = active.position
        .clone()
        .addScaledVector(active.facing, 0.85);
      this.ball.state.position.x = THREE.MathUtils.lerp(
        this.ball.state.position.x,
        holdPos.x,
        0.55
      );
      this.ball.state.position.z = THREE.MathUtils.lerp(
        this.ball.state.position.z,
        holdPos.z,
        0.55
      );
      this.ball.state.velocity.x = active.velocity.x * 1.05;
      this.ball.state.velocity.z = active.velocity.z * 1.05;
    }
  }

  public passBall(): void {
    const active = this.getActivePlayer();
    // 最も近い味方へパス
    let target = this.homePlayers.find((_, idx) => idx !== this.activeIndex);
    let minD = Infinity;
    for (let i = 0; i < this.homePlayers.length; i++) {
      if (i === this.activeIndex) continue;
      const d = this.homePlayers[i].position.distanceTo(active.position);
      if (d < minD) {
        minD = d;
        target = this.homePlayers[i];
      }
    }
    const dir = target
      ? target.position.clone().sub(active.position).setY(0).normalize()
      : active.facing.clone().setY(0).normalize();

    this.ball.kick(new THREE.Vector3(dir.x * 18, 0.6, dir.z * 18));
    if (target) {
      const nextIdx = this.homePlayers.indexOf(target);
      if (nextIdx >= 0) this.setActivePlayer(nextIdx);
    }
  }

  public loftBall(): void {
    const active = this.getActivePlayer();
    const dir = active.facing.clone().setY(0).normalize();
    this.ball.kick(new THREE.Vector3(dir.x * 20, 9.5, dir.z * 20));
  }

  public shootBall(): void {
    const active = this.getActivePlayer();
    const goalTarget = new THREE.Vector3(52.5, 1.1, (Math.random() - 0.5) * 5.2);
    const dir = goalTarget.sub(active.position).setY(0).normalize();
    this.ball.kick(new THREE.Vector3(dir.x * 30, 3.8, dir.z * 30));
  }

  public toggleCamera(): void {
    this.matchCamera.toggleMode();
  }

  public resetKickoff(): void {
    this.goalCooldown = 0;
    this.ball.reset();
    this.callbacks.onStatusChange?.('PLAYING');
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const loop = (now: number) => {
      const dt = (now - this.lastTime) / 1000;
      this.lastTime = now;

      this.updateControlledPlayer(dt);

      if (this.goalCooldown > 0) {
        this.goalCooldown -= dt;
        if (this.goalCooldown <= 0) {
          this.resetKickoff();
        }
      } else {
        const res = this.physics.step(this.ball.state, dt);
        if (res.scoredBy) {
          if (res.scoredBy === 'HOME') this.homeScore++;
          else this.awayScore++;
          this.callbacks.onScoreUpdate?.(this.homeScore, this.awayScore);
          this.callbacks.onGoalScored?.(res.scoredBy);
          this.callbacks.onStatusChange?.('GOAL!');
          this.goalCooldown = 2.4;
        }
      }

      this.ball.syncVisuals(dt);
      this.matchCamera.update(this.ball.state.position, dt);
      this.renderer.render(this.scene, this.matchCamera.camera);

      this.frameCount++;
      this.fpsTimer += dt;
      if (this.fpsTimer >= 0.5) {
        const fps = Math.round(this.frameCount / this.fpsTimer);
        this.callbacks.onFpsUpdate?.(fps);
        this.frameCount = 0;
        this.fpsTimer = 0;
      }

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }
}
