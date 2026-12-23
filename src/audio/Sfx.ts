export class Sfx {
  private ctx: AudioContext | null = null;

  private ac(): AudioContext | null {
    try {
      if (!this.ctx) this.ctx = new AudioContext();
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain = 0.05, slide = 0): void {
    const ctx = this.ac();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  click(): void {
    this.tone(520, 0.06, "triangle", 0.03);
  }

  whistle(): void {
    this.tone(1400, 0.18, "square", 0.03, -400);
  }

  kick(): void {
    this.tone(140, 0.08, "sine", 0.06, -60);
  }

  goal(): void {
    this.tone(440, 0.12, "triangle", 0.05);
    setTimeout(() => this.tone(660, 0.16, "triangle", 0.05), 90);
    setTimeout(() => this.tone(880, 0.22, "triangle", 0.05), 180);
  }

  pull(rarity: string): void {
    if (rarity === "L") {
      this.tone(220, 0.4, "sawtooth", 0.04, 440);
      setTimeout(() => this.tone(660, 0.3, "triangle", 0.05), 160);
    } else if (rarity === "S") {
      this.tone(392, 0.22, "triangle", 0.045, 200);
    } else if (rarity === "E") {
      this.tone(330, 0.16, "triangle", 0.04);
    } else {
      this.tone(260, 0.1, "sine", 0.03);
    }
  }
}
