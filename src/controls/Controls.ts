export class Controls {
  moveX = 0;
  moveZ = 0;
  sprint = false;
  private touchSprint = false;
  passPressed = false;
  throughPressed = false;
  shootPressed = false;
  switchPressed = false;
  private keys = new Set<string>();
  private joyId: number | null = null;
  private joyOrigin = { x: 0, y: 0 };
  stickEl: HTMLElement | null = null;
  knobEl: HTMLElement | null = null;
  enabled = false;

  constructor() {
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
      if (["Space", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      if (!this.enabled) return;
      if (e.code === "KeyK" || e.code === "Space") this.passPressed = true;
      if (e.code === "KeyL") this.throughPressed = true;
      if (e.code === "KeyJ" || e.code === "Enter") this.shootPressed = true;
      if (e.code === "KeyQ" || e.code === "Tab") this.switchPressed = true;
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
  }

  bindHud(root: HTMLElement): void {
    this.stickEl = root.querySelector("#stick");
    this.knobEl = root.querySelector("#knob");
    const zone = root.querySelector("#stick-zone") as HTMLElement | null;
    if (!zone) return;

    const start = (id: number, x: number, y: number) => {
      this.joyId = id;
      this.joyOrigin = { x, y };
      this.updateStick(x, y);
    };
    const move = (id: number, x: number, y: number) => {
      if (this.joyId !== id) return;
      this.updateStick(x, y);
    };
    const end = (id: number) => {
      if (this.joyId !== id) return;
      this.joyId = null;
      this.moveX = 0;
      this.moveZ = 0;
      if (this.knobEl) this.knobEl.style.transform = "translate(-50%, -50%)";
    };

    zone.addEventListener("pointerdown", (e) => {
      zone.setPointerCapture(e.pointerId);
      start(e.pointerId, e.clientX, e.clientY);
    });
    zone.addEventListener("pointermove", (e) => move(e.pointerId, e.clientX, e.clientY));
    zone.addEventListener("pointerup", (e) => end(e.pointerId));
    zone.addEventListener("pointercancel", (e) => end(e.pointerId));

    const hold = (sel: string, on: (v: boolean) => void) => {
      const el = root.querySelector(sel) as HTMLElement | null;
      if (!el) return;
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        on(true);
      });
      el.addEventListener("pointerup", () => on(false));
      el.addEventListener("pointerleave", () => on(false));
      el.addEventListener("pointercancel", () => on(false));
    };
    hold("#btn-sprint", (v) => {
      this.touchSprint = v;
    });
    const tap = (sel: string, fn: () => void) => {
      const el = root.querySelector(sel);
      el?.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        fn();
      });
    };
    tap("#btn-pass", () => {
      this.passPressed = true;
    });
    tap("#btn-through", () => {
      this.throughPressed = true;
    });
    tap("#btn-shoot", () => {
      this.shootPressed = true;
    });
    tap("#btn-switch", () => {
      this.switchPressed = true;
    });
  }

  private updateStick(x: number, y: number): void {
    const dx = x - this.joyOrigin.x;
    const dy = y - this.joyOrigin.y;
    const max = 52;
    const len = Math.hypot(dx, dy) || 1;
    const clamped = Math.min(max, len);
    const nx = (dx / len) * clamped;
    const ny = (dy / len) * clamped;
    this.moveX = nx / max;
    this.moveZ = ny / max;
    if (this.knobEl) this.knobEl.style.transform = `translate(calc(-50% + ${nx}px), calc(-50% + ${ny}px))`;
  }

  sampleKeyboard(): void {
    let x = 0;
    let z = 0;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) z -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) z += 1;
    if (x || z) {
      const len = Math.hypot(x, z);
      this.moveX = x / len;
      this.moveZ = z / len;
    } else if (this.joyId === null) {
      this.moveX = 0;
      this.moveZ = 0;
    }
    this.sprint = this.touchSprint || this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
  }

  consumePass(): boolean {
    const v = this.passPressed;
    this.passPressed = false;
    return v;
  }
  consumeThrough(): boolean {
    const v = this.throughPressed;
    this.throughPressed = false;
    return v;
  }
  consumeShoot(): boolean {
    const v = this.shootPressed;
    this.shootPressed = false;
    return v;
  }
  consumeSwitch(): boolean {
    const v = this.switchPressed;
    this.switchPressed = false;
    return v;
  }
}
