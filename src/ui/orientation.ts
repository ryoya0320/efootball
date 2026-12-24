const PHONE_PORTRAIT_MAX_WIDTH = 700;

export function isPhonePortrait(): boolean {
  return window.innerHeight > window.innerWidth && window.innerWidth <= PHONE_PORTRAIT_MAX_WIDTH;
}

export function mountOrientationGate(): void {
  const gate = document.createElement("div");
  gate.id = "rotate-gate";
  gate.className = "rotate-gate";
  gate.hidden = true;
  gate.innerHTML = `
    <div class="rotate-card">
      <p class="eyebrow">横向きでプレイ</p>
      <h1>端末を横向きにしてください</h1>
      <p>オービット・イレブンは横向きの画面でプレイします。スマートフォンを横に回転してください。</p>
      <p class="hint">iPhone では画面の向きを自動では固定できないため、端末を回転してください。</p>
      <button class="btn primary" type="button" id="rotate-fullscreen">全画面で横向きを試す</button>
    </div>
  `;
  document.body.appendChild(gate);

  const sync = () => {
    const portrait = isPhonePortrait();
    gate.hidden = !portrait;
    document.body.classList.toggle("needs-rotate", portrait);
  };

  gate.querySelector("#rotate-fullscreen")?.addEventListener("click", () => {
    void tryLandscapePresentation();
  });

  window.addEventListener("resize", sync);
  window.addEventListener("orientationchange", sync);
  window.visualViewport?.addEventListener("resize", sync);
  sync();
}

async function tryLandscapePresentation(): Promise<void> {
  const root = document.documentElement;
  try {
    if (!document.fullscreenElement && root.requestFullscreen) {
      await root.requestFullscreen();
    }
  } catch {
    // Fullscreen is optional. The rotate prompt stays until the phone is landscape.
  }

  const orientation = screen.orientation as ScreenOrientation & {
    lock?: (orientation: string) => Promise<void>;
  };
  if (!document.fullscreenElement || typeof orientation?.lock !== "function") return;
  try {
    await orientation.lock("landscape");
  } catch {
    // Locking is unsupported on iPhone Safari and some other browsers.
  }
}
