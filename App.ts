import { Game } from '../game/Game';

export class App {
  private readonly game: Game;
  private readonly loadingScreen = document.getElementById('loading-screen')!;
  private readonly titleScreen = document.getElementById('title-screen')!;
  private readonly hudLayer = document.getElementById('hud-layer')!;
  private readonly loaderProgress = document.getElementById('loader-progress')!;
  private readonly fpsCounter = document.getElementById('fps-counter')!;
  private readonly scoreHome = document.getElementById('score-home')!;
  private readonly scoreAway = document.getElementById('score-away')!;
  private readonly goalBanner = document.getElementById('goal-banner')!;
  private readonly statusText = document.getElementById('match-status-text')!;

  private stickPointerId: number | null = null;
  private readonly stickCenter = { x: 0, y: 0 };
  private readonly maxRadius = 34;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    if (!canvas) {
      throw new Error('描画用キャンバス (#game-canvas) が見つかりません。');
    }

    this.game = new Game(canvas, {
      onFpsUpdate: (fps) => {
        this.fpsCounter.textContent = `${fps} FPS`;
      },
      onScoreUpdate: (home, away) => {
        this.scoreHome.textContent = String(home);
        this.scoreAway.textContent = String(away);
      },
      onGoalScored: (team) => {
        this.goalBanner.textContent = `GOAL!! (${team})`;
        this.goalBanner.classList.remove('hidden');
        setTimeout(() => {
          this.goalBanner.classList.add('hidden');
        }, 2100);
      },
      onStatusChange: (status) => {
        this.statusText.textContent = status;
      }
    });

    this.bindUI();
    this.bindVirtualStick();
  }

  public init(): void {
    this.game.start();
    requestAnimationFrame(() => {
      this.loaderProgress.style.width = '100%';
      setTimeout(() => {
        this.loadingScreen.classList.remove('active');
        this.titleScreen.classList.add('active');
      }, 400);
    });
  }

  private bindUI(): void {
    document.getElementById('btn-enter-pitch')?.addEventListener('click', () => {
      this.titleScreen.classList.remove('active');
      this.hudLayer.classList.remove('hidden');
      this.game.resetKickoff();
    });

    document.getElementById('btn-back-title')?.addEventListener('click', () => {
      this.hudLayer.classList.add('hidden');
      this.titleScreen.classList.add('active');
    });

    document.getElementById('btn-pass')?.addEventListener('click', () => this.game.passBall());
    document.getElementById('btn-loft')?.addEventListener('click', () => this.game.loftBall());
    document.getElementById('btn-shoot')?.addEventListener('click', () => this.game.shootBall());
    document.getElementById('btn-switch')?.addEventListener('click', () => this.game.switchPlayer());
    document.getElementById('btn-cam')?.addEventListener('click', () => this.game.toggleCamera());

    const dashBtn = document.getElementById('btn-dash');
    dashBtn?.addEventListener('pointerdown', () => this.game.setDashing(true));
    dashBtn?.addEventListener('pointerup', () => this.game.setDashing(false));
    dashBtn?.addEventListener('pointerleave', () => this.game.setDashing(false));
    dashBtn?.addEventListener('pointercancel', () => this.game.setDashing(false));
  }

  private bindVirtualStick(): void {
    const zone = document.getElementById('stick-zone')!;
    const knob = document.getElementById('stick-knob')!;

    const resetStick = () => {
      this.stickPointerId = null;
      knob.style.transform = 'translate(0px, 0px)';
      this.game.setVirtualMove(0, 0);
    };

    zone.addEventListener('pointerdown', (e: PointerEvent) => {
      if (this.stickPointerId !== null) return;
      this.stickPointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      const rect = zone.getBoundingClientRect();
      this.stickCenter.x = rect.left + rect.width / 2;
      this.stickCenter.y = rect.top + rect.height / 2;
    });

    zone.addEventListener('pointermove', (e: PointerEvent) => {
      if (e.pointerId !== this.stickPointerId) return;
      const dx = e.clientX - this.stickCenter.x;
      const dy = e.clientY - this.stickCenter.y;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(dist, this.maxRadius);
      const angle = Math.atan2(dy, dx);

      const kx = Math.cos(angle) * clampedDist;
      const ky = Math.sin(angle) * clampedDist;
      knob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;

      const nx = dist > 2 ? kx / this.maxRadius : 0;
      const ny = dist > 2 ? ky / this.maxRadius : 0;
      this.game.setVirtualMove(nx, ny);
    });

    zone.addEventListener('pointerup', (e: PointerEvent) => {
      if (e.pointerId === this.stickPointerId) resetStick();
    });
    zone.addEventListener('pointercancel', (e: PointerEvent) => {
      if (e.pointerId === this.stickPointerId) resetStick();
    });
  }
}
