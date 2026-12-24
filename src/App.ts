import { MATCH_REWARD } from "./data/economy";
import { pullSingle, pullTen } from "./gacha/Gacha";
import { Sfx } from "./audio/Sfx";
import { Controls } from "./controls/Controls";
import { World } from "./core/World";
import { MatchGame } from "./match/MatchGame";
import { SaveStore } from "./state/SaveStore";
import { UI } from "./ui/UI";
import type { ScreenId } from "./types";

export class App {
  world: World;
  store = new SaveStore();
  controls = new Controls();
  sfx = new Sfx();
  ui: UI;
  match: MatchGame;
  menuAngle = 0;
  last = performance.now();

  constructor() {
    const game = document.getElementById("game")!;
    const uiRoot = document.getElementById("ui")!;
    this.world = new World(game);
    this.match = new MatchGame(this.world, this.store, this.controls, this.sfx);
    this.ui = new UI(uiRoot, this.store, {
      onNavigate: (s) => this.navigate(s),
      onPullSingle: () => void this.doPull(false),
      onPullTen: () => void this.doPull(true),
      onStartMatch: () => this.startMatch(),
      onTrainTicket: (uid) => this.trainTicket(uid),
      onTrainDupe: (uid) => this.trainDupe(uid),
      onReset: () => this.resetSave(),
    });
    this.match.onHud = ({ time, score, hint, player, stamina, half }) => this.ui.updateMatchHud(time, score, hint, player, stamina, half);
    this.match.onEnd = (result) => this.finishMatch(result.goalsFor, result.goalsAgainst, result.result, result.scorers);
    this.ui.show("home");
    this.loop();
  }

  private navigate(screen: ScreenId): void {
    this.sfx.click();
    if (this.match.running) return;
    this.controls.enabled = false;
    this.ui.show(screen);
  }

  private async doPull(ten: boolean): Promise<void> {
    this.sfx.click();
    const results = ten ? pullTen(this.store) : pullSingle(this.store);
    if (!results) {
      this.ui.toast("コインが足りません");
      return;
    }
    for (const r of results) this.sfx.pull(r.rarity);
    await this.ui.playReveal(results);
    this.ui.show("gacha");
  }

  private startMatch(): void {
    this.sfx.click();
    if (!this.store.squadReady()) {
      this.ui.toast("11人のスカッドを編成してください");
      this.ui.show("squad");
      return;
    }
    this.ui.show("match");
    this.controls.enabled = true;
    this.controls.bindHud(this.ui.root);
    this.match.start();
  }

  private finishMatch(goalsFor: number, goalsAgainst: number, result: "win" | "draw" | "loss", scorers: string[]): void {
    this.controls.enabled = false;
    this.match.stop();
    const coins =
      (result === "win" ? MATCH_REWARD.win : result === "draw" ? MATCH_REWARD.draw : MATCH_REWARD.loss) +
      goalsFor * MATCH_REWARD.goal;
    const tickets =
      result === "win" ? MATCH_REWARD.ticketWin : result === "draw" ? MATCH_REWARD.ticketDraw : MATCH_REWARD.ticketLoss;
    this.store.awardMatch(result, goalsFor, goalsAgainst, coins, tickets);
    this.ui.showResult({ result, goalsFor, goalsAgainst, coins, tickets, scorers });
  }

  private trainTicket(uid: string): void {
    const res = this.store.trainWithTicket(uid);
    this.ui.selectedUid = uid;
    this.ui.show("train");
    this.ui.toast(res.message);
  }

  private trainDupe(uid: string): void {
    const res = this.store.trainWithDupe(uid);
    this.ui.selectedUid = uid;
    this.ui.show("train");
    this.ui.toast(res.message);
  }

  private resetSave(): void {
    if (!confirm("セーブデータを初期化しますか？")) return;
    this.store.reset();
    this.ui.show("home");
  }

  private loop = (): void => {
    requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.033, (now - this.last) / 1000);
    this.last = now;
    if (this.match.running) {
      this.match.update(dt);
    } else {
      this.menuAngle += dt * 0.12;
      this.world.camera.position.set(Math.sin(this.menuAngle) * 42, 24, Math.cos(this.menuAngle) * 42);
      this.world.camera.lookAt(0, 0.8, 0);
    }
    this.world.render();
  };
}
