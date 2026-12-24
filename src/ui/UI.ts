import { RARITY_COLOR, RARITY_LABEL, RARITY_RATES, SINGLE_COST, TEN_COST, xpToNext } from "../data/economy";
import { getFootballer, overallOf, FOOTBALLERS } from "../data/footballers";
import { allPhotoCredits, fallbackPlayers, photoCredit, portraitHtml } from "../data/photos";
import { FORMATIONS, ROLE_LABEL, ROLES_FOR_POS, getFormation } from "../data/formations";
import { effectiveOverall, effectiveStats } from "../state/stats";
import type { SaveStore } from "../state/SaveStore";
import type { OwnedPlayer, PullResult, Rarity, RoleId, ScreenId } from "../types";

export interface UIHandlers {
  onNavigate: (screen: ScreenId) => void;
  onPullSingle: () => void;
  onPullTen: () => void;
  onStartMatch: () => void;
  onTrainTicket: (uid: string) => void;
  onTrainDupe: (uid: string) => void;
  onReset: () => void;
}

export class UI {
  root: HTMLElement;
  store: SaveStore;
  handlers: UIHandlers;
  screen: ScreenId = "home";
  selectedUid: string | null = null;
  squadPickSlot: number | null = null;
  toastTimer = 0;

  constructor(root: HTMLElement, store: SaveStore, handlers: UIHandlers) {
    this.root = root;
    this.store = store;
    this.handlers = handlers;
    this.root.addEventListener("click", (e) => this.onClick(e));
    this.root.addEventListener("change", (e) => this.onChange(e));
    this.root.addEventListener("pointermove", (e) => this.onCardTilt(e));
    this.root.addEventListener("pointerleave", () => this.clearCardTilt());
    this.root.addEventListener("pointerup", () => this.clearCardTilt());
  }

  show(screen: ScreenId): void {
    this.screen = screen;
    this.render();
  }

  toast(message: string): void {
    const el = this.root.querySelector("#toast") as HTMLElement | null;
    if (!el) {
      this.render();
    }
    const toast = this.root.querySelector("#toast") as HTMLElement | null;
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1800);
  }

  render(): void {
    const coins = this.store.data.coins;
    const tickets = this.store.data.tickets;
    if (this.screen === "match") {
      this.root.innerHTML = `
        <div class="shell match-mode">
          ${this.matchHud()}
          <div id="toast" class="toast"></div>
        </div>
      `;
      return;
    }
    this.root.innerHTML = `
      <div class="shell">
        ${this.topBar(coins, tickets)}
        <main class="panel">${this.body()}</main>
        <div id="toast" class="toast"></div>
      </div>
    `;
  }

  updateMatchHud(time: string, score: string, hint: string, player = "", stamina = 1, half = "前半"): void {
    const t = this.root.querySelector("#match-time");
    const s = this.root.querySelector("#match-score");
    const h = this.root.querySelector("#match-hint");
    const p = this.root.querySelector("#match-player");
    const bar = this.root.querySelector("#match-stamina") as HTMLElement | null;
    const halfEl = this.root.querySelector("#match-half");
    if (t) t.textContent = time;
    if (s) s.textContent = score;
    if (h) h.textContent = hint;
    if (p) p.textContent = player;
    if (bar) bar.style.width = `${Math.round(stamina * 100)}%`;
    if (halfEl) halfEl.textContent = half;
  }

  showResult(opts: {
    result: "win" | "draw" | "loss";
    goalsFor: number;
    goalsAgainst: number;
    coins: number;
    tickets: number;
    scorers?: string[];
  }): void {
    this.screen = "result";
    const title = opts.result === "win" ? "勝利" : opts.result === "draw" ? "引き分け" : "敗北";
    this.root.innerHTML = `
      <div class="shell">
        ${this.topBar(this.store.data.coins, this.store.data.tickets)}
        <main class="panel result-panel">
          <p class="eyebrow">試合終了</p>
          <h1>${title}</h1>
          <p class="scoreline">${opts.goalsFor} - ${opts.goalsAgainst}</p>
          <p class="hint">${opts.scorers?.length ? opts.scorers.join("　/　") : "得点者なし"}</p>
          <div class="reward-row">
            <div><span>コイン</span><strong>+${opts.coins}</strong></div>
            <div><span>特訓チケット</span><strong>+${opts.tickets}</strong></div>
          </div>
          <button class="btn primary" data-nav="home">ホームへ</button>
          <button class="btn" data-nav="squad">スカッドを見直す</button>
        </main>
        <div id="toast" class="toast"></div>
      </div>
    `;
  }

  async playReveal(results: PullResult[]): Promise<void> {
    const overlay = document.createElement("div");
    overlay.className = "reveal";
    overlay.innerHTML = `<div class="reveal-stage"><p class="reveal-kicker">スカウト開始</p><div class="orb"></div><button class="btn reveal-skip" id="reveal-skip">演出を飛ばす</button></div>`;
    this.root.appendChild(overlay);
    let skipped = false;
    overlay.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest("#reveal-skip")) skipped = true;
    });
    await wait(700, () => skipped);
    for (let i = 0; i < results.length && !skipped; i++) {
      const r = results[i];
      const totalWait = r.rarity === "L" ? 1600 : r.rarity === "S" ? 1300 : r.rarity === "E" ? 1000 : 720;
      const buildup = r.rarity === "N" ? 180 : r.rarity === "R" ? 280 : r.rarity === "E" ? 380 : r.rarity === "S" ? 480 : 620;
      overlay.dataset.rarity = r.rarity;
      overlay.innerHTML = this.revealBuildup(r, i, results.length);
      await wait(buildup, () => skipped);
      if (skipped) break;
      overlay.innerHTML = this.revealCard(r, i, results.length);
      await wait(totalWait - buildup, () => skipped);
    }
    overlay.innerHTML = `
      <div class="reveal-summary">
        <h2>獲得選手</h2>
        <div class="card-grid">${results.map((r) => this.miniCard(r)).join("")}</div>
        <div class="reveal-actions">
          <button class="btn primary" id="reveal-close">閉じる</button>
        </div>
      </div>
    `;
    await new Promise<void>((resolve) => {
      overlay.querySelector("#reveal-close")?.addEventListener("click", () => resolve());
    });
    overlay.remove();
    this.render();
  }

  private revealBuildup(r: PullResult, i: number, total: number): string {
    const line =
      r.rarity === "L" ? "レジェンド出現" :
      r.rarity === "S" ? "スターの鼓動" :
      r.rarity === "E" ? "エリートの光" :
      r.rarity === "R" ? "レアの気配" : "スカウト";
    return `
      <div class="reveal-stage rarity-${r.rarity} is-buildup">
        <p class="reveal-kicker">${i + 1} / ${total}　${RARITY_LABEL[r.rarity]}</p>
        <div class="burst"></div>
        ${this.revealSparks(r.rarity)}
        <p class="reveal-call">${line}</p>
        <button class="btn reveal-skip" id="reveal-skip">演出を飛ばす</button>
      </div>
    `;
  }

  private revealCard(r: PullResult, i: number, total: number): string {
    const ovr = overallOf(r.def.stats, r.def.position);
    return `
      <div class="reveal-stage rarity-${r.rarity}">
        <p class="reveal-kicker">${i + 1} / ${total}　${RARITY_LABEL[r.rarity]}</p>
        <div class="burst"></div>
        ${this.revealSparks(r.rarity)}
        <article class="player-card big rarity-${r.rarity}">
          ${this.cardChrome(r.rarity)}
          <div class="card-photo">
            ${portraitHtml(r.def.id, r.def.nameJa)}
            <div class="card-rating"><b>${ovr}</b><span>${r.def.position}</span></div>
          </div>
          <p class="card-rarity">${RARITY_LABEL[r.rarity]}</p>
          <h3>${r.def.nameJa}</h3>
          <p>${r.def.name}</p>
          <p>${r.def.nationJa}</p>
          <p class="tag">${r.isNew ? "NEW" : "重複 → 経験値"}</p>
        </article>
        <button class="btn reveal-skip" id="reveal-skip">演出を飛ばす</button>
      </div>
    `;
  }

  private miniCard(r: PullResult): string {
    const ovr = overallOf(r.def.stats, r.def.position);
    return `
      <div class="mini player-card rarity-${r.rarity}">
        ${this.cardChrome(r.rarity)}
        <div class="card-photo">
          ${portraitHtml(r.def.id, r.def.nameJa)}
          <div class="card-rating"><b>${ovr}</b><span>${r.def.position}</span></div>
        </div>
        <b>${r.def.nameJa}</b>
        <span>${RARITY_LABEL[r.rarity]}</span>
      </div>
    `;
  }

  private cardChrome(rarity: Rarity): string {
    const sparks = rarity === "S" || rarity === "L" || rarity === "E"
      ? `<span class="card-sparks" aria-hidden="true"><i></i><i></i><i></i></span>`
      : "";
    return `<span class="card-foil" aria-hidden="true"></span><span class="card-shine" aria-hidden="true"></span>${sparks}`;
  }

  private revealSparks(rarity: Rarity): string {
    if (rarity === "N") return "";
    const count = rarity === "L" ? 10 : rarity === "S" ? 8 : rarity === "E" ? 6 : 4;
    return `<div class="reveal-sparks" aria-hidden="true">${"<i></i>".repeat(count)}</div>`;
  }

  private topBar(coins: number, tickets: number): string {
    return `
      <header class="topbar">
        <div class="brand">ORBIT ELEVEN<span>オービット・イレブン</span></div>
        <div class="wallet">
          <span>コイン ${coins}</span>
          <span>チケット ${tickets}</span>
        </div>
      </header>
      <nav class="nav">
        <button data-nav="home" class="${this.screen === "home" ? "on" : ""}">ホーム</button>
        <button data-nav="gacha" class="${this.screen === "gacha" ? "on" : ""}">スカウト</button>
        <button data-nav="squad" class="${this.screen === "squad" ? "on" : ""}">スカッド</button>
        <button data-nav="collection" class="${this.screen === "collection" || this.screen === "train" ? "on" : ""}">選手</button>
        <button data-nav="credits" class="${this.screen === "credits" ? "on" : ""}">写真</button>
      </nav>
    `;
  }

  private body(): string {
    switch (this.screen) {
      case "gacha":
        return this.gachaView();
      case "squad":
        return this.squadView();
      case "collection":
        return this.collectionView();
      case "train":
        return this.trainView();
      case "match":
        return this.matchHud();
      case "credits":
        return this.creditsView();
      default:
        return this.homeView();
    }
  }

  private homeView(): string {
    const d = this.store.data;
    const ready = this.store.squadReady();
    return `
      <section class="hero home-layout">
        <div class="home-copy">
          <p class="eyebrow">自分のクラブを育てる</p>
          <h1>スカウトして、<br/>ピッチへ。</h1>
          <p class="lead">コインで選手を迎え、育成と戦術を整えて試合に出ます。課金はありません。</p>
        </div>
        <div class="home-side">
          <div class="stat-pills">
            <div><b>${this.store.uniqueCount()}</b><span>所持選手</span></div>
            <div><b>${d.wins}-${d.draws}-${d.losses}</b><span>勝-分-敗</span></div>
            <div><b>${d.goalsFor}</b><span>得点</span></div>
          </div>
          <div class="cta-row">
            <button class="btn primary" data-act="match">${ready ? "試合開始" : "スカッドを完成させる"}</button>
            <button class="btn" data-nav="gacha">スカウトへ</button>
          </div>
          <p class="hint">${ready ? "準備完了。キックオフできます。" : `試合には11人が必要です（現在 ${d.squad.slots.filter(Boolean).length}/11）。`}</p>
          <button class="linkish" data-act="reset">セーブデータを初期化</button>
        </div>
      </section>
    `;
  }

  private gachaView(): string {
    const rates = (Object.keys(RARITY_RATES) as Rarity[])
      .map((r) => `<li><i style="background:${RARITY_COLOR[r]}"></i>${RARITY_LABEL[r]} ${(RARITY_RATES[r] * 100).toFixed(1)}%</li>`)
      .join("");
    return `
      <section class="gacha-layout">
        <div>
          <h2>選手スカウト</h2>
          <p class="lead">実在の選手名で登場します。能力値とカード枠はこのゲーム独自のものです。写真の出典は選手画面と写真タブに表示します。</p>
          <ul class="rates">${rates}</ul>
        </div>
        <div class="gacha-actions">
          <p class="hint">10回スカウトはエリート以上が1人以上確定します。重複は経験値になります。</p>
          <div class="cta-row">
            <button class="btn primary" data-act="pull1">1回 ${SINGLE_COST} コイン</button>
            <button class="btn accent" data-act="pull10">10回 ${TEN_COST} コイン</button>
          </div>
        </div>
      </section>
    `;
  }

  private collectionView(): string {
    if (this.store.data.owned.length === 0) {
      return `<section><h2>所持選手</h2><p>まだ選手がいません。スカウトで迎えましょう。</p></section>`;
    }
    const cards = [...this.store.data.owned]
      .sort((a, b) => effectiveOverall(b) - effectiveOverall(a))
      .map((o) => this.ownedCard(o))
      .join("");
    return `<section><h2>所持選手</h2><div class="card-grid">${cards}</div></section>`;
  }

  private ownedCard(o: OwnedPlayer): string {
    const def = getFootballer(o.defId);
    const ovr = effectiveOverall(o);
    return `
      <button class="player-card rarity-${def.rarity}" data-train="${o.uid}">
        ${this.cardChrome(def.rarity)}
        <div class="card-photo">
          ${portraitHtml(def.id, def.nameJa)}
          <div class="card-rating"><b>${ovr}</b><span>${def.position}</span></div>
        </div>
        <p class="card-rarity">${RARITY_LABEL[def.rarity]}</p>
        <h3>${def.nameJa}</h3>
        <p>${def.nationJa}</p>
        <p>Lv ${o.level}　重複 ${o.dupes}</p>
      </button>
    `;
  }

  private trainView(): string {
    const owned = this.selectedUid ? this.store.ownedByUid(this.selectedUid) : undefined;
    if (!owned) return this.collectionView();
    const def = getFootballer(owned.defId);
    const stats = effectiveStats(owned);
    const rows = (
      [
        ["スピード", stats.spd],
        ["シュート", stats.sht],
        ["パス", stats.pas],
        ["ドリブル", stats.dri],
        ["守備", stats.def],
        ["フィジカル", stats.phy],
        ["GK", stats.gk],
      ] as [string, number][]
    )
      .map(([k, v]) => `<div class="stat"><span>${k}</span><i><b style="width:${v}%"></b></i><em>${v}</em></div>`)
      .join("");
    return `
      <section class="train-layout">
        <div>
          <button class="linkish" data-nav="collection">← 選手一覧</button>
          <article class="player-card big rarity-${def.rarity}">
            ${this.cardChrome(def.rarity)}
            <div class="card-photo">
              ${portraitHtml(def.id, def.nameJa)}
              <div class="card-rating"><b>${effectiveOverall(owned)}</b><span>${def.position}</span></div>
            </div>
            <p class="card-rarity">${RARITY_LABEL[def.rarity]}</p>
            <h3>${def.nameJa}</h3>
            <p>${def.name}</p>
            <p>${def.nationJa}</p>
          </article>
          ${this.creditBlock(def.id)}
        </div>
        <div>
          <p>レベル ${owned.level}　経験値 ${owned.xp} / ${xpToNext(owned.level)}　重複 ${owned.dupes}</p>
          <p class="hint">${owned.level >= 30 ? "最大レベルです。" : `次のレベルで総合 ${effectiveOverall({ ...owned, level: owned.level + 1 })}`}</p>
          <div class="stats">${rows}</div>
          <div class="cta-row">
            <button class="btn primary" data-act="ticket" data-uid="${owned.uid}">チケットで特訓</button>
            <button class="btn" data-act="dupe" data-uid="${owned.uid}">重複を合成</button>
          </div>
        </div>
      </section>
    `;
  }

  private squadView(): string {
    const formation = getFormation(this.store.data.squad.formation);
    const tactics = this.store.data.squad.tactics;
    const pitch = formation.slots
      .map((slot, i) => {
        const uid = this.store.data.squad.slots[i];
        const owned = uid ? this.store.ownedByUid(uid) : undefined;
        const def = owned ? getFootballer(owned.defId) : null;
        const left = ((slot.x + 1) / 2) * 100;
        const top = ((1 - slot.z) / 2) * 100;
        return `<button class="pitch-dot ${this.squadPickSlot === i ? "picking" : ""}" data-slot="${i}" style="left:${left}%;top:${top}%" title="${def ? def.nameJa : "空き"}">${slot.pos}</button>`;
      })
      .join("");
    const slots = formation.slots
      .map((slot, i) => {
        const uid = this.store.data.squad.slots[i];
        const owned = uid ? this.store.ownedByUid(uid) : undefined;
        const def = owned ? getFootballer(owned.defId) : null;
        const role = this.store.data.squad.roles[i];
        return `
          <div class="slot ${this.squadPickSlot === i ? "picking" : ""}">
            <button data-slot="${i}">
              <small>${slot.pos}</small>
              <b>${def ? def.nameJa : "空き"}</b>
              <span>${owned ? `Lv${owned.level} / ${effectiveOverall(owned)}` : "選手を選択"}</span>
            </button>
            <select data-role="${i}">
              ${ROLES_FOR_POS[slot.pos]
                .map((r) => `<option value="${r}" ${r === role ? "selected" : ""}>${ROLE_LABEL[r]}</option>`)
                .join("")}
            </select>
          </div>
        `;
      })
      .join("");
    const picker =
      this.squadPickSlot === null
        ? ""
        : `<div class="picker"><h3>スロット ${formation.slots[this.squadPickSlot].pos} に入れる選手</h3>
            <div class="card-grid">${this.store.data.owned.map((o) => this.pickCard(o)).join("")}</div>
            <button class="btn" data-act="clear-slot">この枠を空ける</button>
          </div>`;
    return `
      <section class="squad-layout">
        <div class="formation-pitch" aria-label="フォーメーション図">${pitch}</div>
        <div>
        <h2>スカッドと戦術</h2>
        <div class="form-row">
          <label>フォーメーション
            <select data-formation>
              ${FORMATIONS.map((f) => `<option value="${f.id}" ${f.id === formation.id ? "selected" : ""}>${f.name}</option>`).join("")}
            </select>
          </label>
          <button class="btn" data-act="autofill">おすすめ配置</button>
        </div>
        <div class="tactics">
          ${this.tacticSelect("mentality", "メンタル", tactics.mentality, [
            ["defend", "守備的"],
            ["balance", "バランス"],
            ["attack", "攻撃的"],
          ])}
          ${this.tacticSelect("pressing", "プレス", tactics.pressing, [
            ["low", "低い"],
            ["mid", "標準"],
            ["high", "高い"],
          ])}
          ${this.tacticSelect("width", "幅", tactics.width, [
            ["narrow", "狭い"],
            ["normal", "標準"],
            ["wide", "広い"],
          ])}
          ${this.tacticSelect("passStyle", "パス", tactics.passStyle, [
            ["short", "ショート"],
            ["mixed", "ミックス"],
            ["long", "ロング"],
          ])}
        </div>
        <div class="pitch-board">${slots}</div>
        ${picker}
        </div>
      </section>
    `;
  }

  private pickCard(o: OwnedPlayer): string {
    const def = getFootballer(o.defId);
    return `<button class="player-card rarity-${def.rarity}" data-pick="${o.uid}">${this.cardChrome(def.rarity)}<div class="card-photo">${portraitHtml(def.id, def.nameJa)}<div class="card-rating"><b>${effectiveOverall(o)}</b><span>${def.position}</span></div></div><p class="card-rarity">${RARITY_LABEL[def.rarity]}</p><h3>${def.nameJa}</h3></button>`;
  }

  private tacticSelect(key: string, label: string, value: string, options: [string, string][]): string {
    return `<label>${label}<select data-tactic="${key}">${options
      .map(([v, t]) => `<option value="${v}" ${v === value ? "selected" : ""}>${t}</option>`)
      .join("")}</select></label>`;
  }

  private creditBlock(defId: string): string {
    const credit = photoCredit(defId);
    if (!credit) {
      return `<p class="credit">この選手は再利用可能な写真が見つからなかったため、オリジナルのシルエットを表示しています。</p>`;
    }
    return `
      <div class="credit">
        <p>写真: ${credit.author}</p>
        <p>ライセンス: <a href="${credit.licenseUrl}" target="_blank" rel="noopener noreferrer">${credit.license}</a></p>
        <p>出典: <a href="${credit.sourceFileUrl}" target="_blank" rel="noopener noreferrer">Wikimedia Commons のファイルページ</a></p>
        <p>表示用に Wikimedia Commons の画像を縮小しています。${credit.shareAlike ? " この写真はシェアアライク条件付きです。改変した写真は同じライセンスで提供します。" : ""}</p>
      </div>
    `;
  }

  private creditsView(): string {
    const rows = allPhotoCredits()
      .map(({ id, credit }) => {
        const def = FOOTBALLERS.find((f) => f.id === id);
        const name = def?.nameJa ?? id;
        return `
          <article class="credit-row">
            ${portraitHtml(id, name)}
            <div>
              <b>${name}</b>
              <p>作者: ${credit.author}</p>
              <p>ライセンス: <a href="${credit.licenseUrl}" target="_blank" rel="noopener noreferrer">${credit.license}</a></p>
              <p>出典: <a href="${credit.sourceFileUrl}" target="_blank" rel="noopener noreferrer">${credit.sourceFileUrl}</a></p>
              ${credit.shareAlike ? "<p>シェアアライク: 改変した写真は同じライセンスで提供します。</p>" : ""}
            </div>
          </article>
        `;
      })
      .join("");
    const fallback = fallbackPlayers();
    return `
      <section>
        <h2>写真クレジット</h2>
        <p class="lead">選手写真は Wikimedia Commons など、再利用を許可するライセンスのファイルだけを使っています。各ファイルページでライセンスを確認しました。カード枠と画面デザインはオリジナルです。</p>
        <p class="hint">CC BY-SA の写真は、表示用に縮小しています。改変した写真ファイルは元と同じシェアアライク条件で扱います。</p>
        ${fallback.length ? `<p>シルエット表示: ${fallback.map((f) => f.title).join("、")}</p>` : "<p>今回、写真が見つからずシルエットにした選手はいません。</p>"}
        <div class="credit-list">${rows}</div>
      </section>
    `;
  }

  private matchHud(): string {
    return `
      <div class="match-hud">
        <div class="scoreboard">
          <span>ORBIT</span>
          <strong id="match-score">0 - 0</strong>
          <span>RED</span>
          <em><span id="match-half">前半</span> <span id="match-time">0:00</span></em>
        </div>
        <p id="match-hint" class="match-hint">キックオフ</p>
        <div class="player-chip">
          <b id="match-player"></b>
          <i><b id="match-stamina"></b></i>
        </div>
        <div id="stick-zone" class="stick-zone"><div id="stick" class="stick"><div id="knob" class="knob"></div></div></div>
        <div class="action-pad">
          <button id="btn-sprint" class="pad sprint">ダッシュ</button>
          <button id="btn-pass" class="pad pass">パス</button>
          <button id="btn-through" class="pad through">スルー</button>
          <button id="btn-shoot" class="pad shoot">シュート</button>
        </div>
        <button id="btn-switch" class="pad switch">切替</button>
        <p class="controls-help">WASD移動 / Shiftダッシュ / Spaceパス / Lスルー / Jシュート / Q切替</p>
      </div>
    `;
  }

  private onCardTilt(e: PointerEvent): void {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = (e.target as HTMLElement | null)?.closest(".player-card") as HTMLElement | null;
    if (!card) {
      this.clearCardTilt();
      return;
    }
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--tilt-x", `${(-y * 7).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(x * 9).toFixed(2)}deg`);
    card.style.setProperty("--shine-x", `${((x + 0.5) * 100).toFixed(1)}%`);
  }

  private clearCardTilt(): void {
    this.root.querySelectorAll<HTMLElement>(".player-card").forEach((card) => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
      card.style.removeProperty("--shine-x");
    });
  }

  private onClick(e: Event): void {
    const t = (e.target as HTMLElement).closest("button") as HTMLButtonElement | null;
    if (!t) return;
    const nav = t.dataset.nav as ScreenId | undefined;
    if (nav) {
      this.handlers.onNavigate(nav);
      return;
    }
    if (t.dataset.act === "pull1") this.handlers.onPullSingle();
    if (t.dataset.act === "pull10") this.handlers.onPullTen();
    if (t.dataset.act === "match") this.handlers.onStartMatch();
    if (t.dataset.act === "reset") this.handlers.onReset();
    if (t.dataset.act === "autofill") {
      this.store.autoFill();
      this.render();
      const filled = this.store.data.squad.slots.filter(Boolean).length;
      this.toast(filled === 11 ? "おすすめの11人を配置しました" : `所持選手が足りないため ${filled}/11 人を配置しました`);
    }
    if (t.dataset.act === "ticket" && t.dataset.uid) this.handlers.onTrainTicket(t.dataset.uid);
    if (t.dataset.act === "dupe" && t.dataset.uid) this.handlers.onTrainDupe(t.dataset.uid);
    if (t.dataset.train) {
      this.selectedUid = t.dataset.train;
      this.handlers.onNavigate("train");
    }
    if (t.dataset.slot) {
      this.squadPickSlot = Number(t.dataset.slot);
      this.render();
    }
    if (t.dataset.pick && this.squadPickSlot !== null) {
      this.store.setSlot(this.squadPickSlot, t.dataset.pick);
      this.squadPickSlot = null;
      this.render();
    }
    if (t.dataset.act === "clear-slot" && this.squadPickSlot !== null) {
      this.store.setSlot(this.squadPickSlot, null);
      this.squadPickSlot = null;
      this.render();
    }
  }

  private onChange(e: Event): void {
    const t = e.target as HTMLSelectElement;
    if (t.dataset.formation) {
      this.store.setFormation(t.dataset.formation);
      this.store.autoFill();
      this.render();
    }
    if (t.dataset.role) {
      this.store.setRole(Number(t.dataset.role), t.value as RoleId);
    }
    if (t.dataset.tactic) {
      this.store.setTactics({ [t.dataset.tactic]: t.value } as never);
    }
  }
}

function wait(ms: number, skip?: () => boolean): Promise<void> {
  return new Promise((resolve) => {
    const start = Date.now();
    const tick = () => {
      if (skip?.() || Date.now() - start >= ms) {
        resolve();
        return;
      }
      window.setTimeout(tick, 40);
    };
    tick();
  });
}
