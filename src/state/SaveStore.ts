import { STARTING_COINS, TRAIN_TICKET_XP, DUPE_XP, xpToNext } from "../data/economy";
import { getFootballer } from "../data/footballers";
import { getFormation } from "../data/formations";
import { MAX_LEVEL, effectiveOverall } from "./stats";
import type { OwnedPlayer, PullResult, Rarity, RoleId, SaveData, SquadState, Tactics } from "../types";

const KEY = "orbit-eleven-save-v1";

function defaultTactics(): Tactics {
  return {
    mentality: "balance",
    pressing: "mid",
    width: "normal",
    passStyle: "mixed",
  };
}

function emptySquad(): SquadState {
  const formation = getFormation("433");
  return {
    formation: formation.id,
    slots: Array.from({ length: 11 }, () => null),
    roles: formation.slots.map((s) => s.defaultRole),
    tactics: defaultTactics(),
  };
}

function defaultSave(): SaveData {
  return {
    coins: STARTING_COINS,
    tickets: 4,
    owned: [],
    squad: emptySquad(),
    matches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
  };
}

function uid(): string {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export class SaveStore {
  data: SaveData;

  constructor() {
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw) as SaveData;
      if (!parsed || typeof parsed.coins !== "number" || !Array.isArray(parsed.owned)) {
        return defaultSave();
      }
      if (!parsed.squad || !Array.isArray(parsed.squad.slots)) parsed.squad = emptySquad();
      if (!parsed.squad.tactics) parsed.squad.tactics = defaultTactics();
      if (!parsed.squad.roles || parsed.squad.roles.length !== 11) {
        parsed.squad.roles = getFormation(parsed.squad.formation).slots.map((s) => s.defaultRole);
      }
      parsed.tickets = parsed.tickets ?? 0;
      return parsed;
    } catch {
      return defaultSave();
    }
  }

  persist(): void {
    localStorage.setItem(KEY, JSON.stringify(this.data));
  }

  reset(): void {
    this.data = defaultSave();
    this.persist();
  }

  ownedByUid(uidValue: string): OwnedPlayer | undefined {
    return this.data.owned.find((o) => o.uid === uidValue);
  }

  ownedByDef(defId: string): OwnedPlayer | undefined {
    return this.data.owned.find((o) => o.defId === defId);
  }

  addPull(defId: string): PullResult {
    const def = getFootballer(defId);
    const existing = this.ownedByDef(defId);
    if (existing) {
      existing.dupes += 1;
      existing.xp += DUPE_XP[def.rarity];
      this.applyLevelUps(existing);
      this.persist();
      return { def, owned: existing, isNew: false, rarity: def.rarity };
    }
    const owned: OwnedPlayer = { uid: uid(), defId, level: 1, xp: 0, dupes: 0 };
    this.data.owned.push(owned);
    this.autoPlace(owned);
    this.persist();
    return { def, owned, isNew: true, rarity: def.rarity };
  }

  applyLevelUps(owned: OwnedPlayer): number {
    let gained = 0;
    while (owned.level < MAX_LEVEL && owned.xp >= xpToNext(owned.level)) {
      owned.xp -= xpToNext(owned.level);
      owned.level += 1;
      gained += 1;
    }
    if (owned.level >= MAX_LEVEL) owned.xp = 0;
    return gained;
  }

  trainWithTicket(uidValue: string): { ok: boolean; message: string } {
    const owned = this.ownedByUid(uidValue);
    if (!owned) return { ok: false, message: "選手が見つかりません" };
    if (this.data.tickets <= 0) return { ok: false, message: "特訓チケットが足りません" };
    if (owned.level >= MAX_LEVEL) return { ok: false, message: "最大レベルです" };
    this.data.tickets -= 1;
    owned.xp += TRAIN_TICKET_XP;
    const ups = this.applyLevelUps(owned);
    this.persist();
    return {
      ok: true,
      message: ups > 0 ? `レベルが ${owned.level} に上がりました` : "経験値を獲得しました",
    };
  }

  trainWithDupe(uidValue: string): { ok: boolean; message: string } {
    const owned = this.ownedByUid(uidValue);
    if (!owned) return { ok: false, message: "選手が見つかりません" };
    if (owned.dupes <= 0) return { ok: false, message: "重複カードがありません" };
    if (owned.level >= MAX_LEVEL) return { ok: false, message: "最大レベルです" };
    const def = getFootballer(owned.defId);
    owned.dupes -= 1;
    owned.xp += DUPE_XP[def.rarity] + 20;
    const ups = this.applyLevelUps(owned);
    this.persist();
    return {
      ok: true,
      message: ups > 0 ? `合成成功。レベル ${owned.level}` : "合成して経験値を獲得しました",
    };
  }

  setFormation(id: string): void {
    const formation = getFormation(id);
    this.data.squad.formation = formation.id;
    this.data.squad.roles = formation.slots.map((s) => s.defaultRole);
    this.persist();
  }

  setSlot(index: number, uidValue: string | null): void {
    if (index < 0 || index > 10) return;
    if (uidValue) {
      const prev = this.data.squad.slots.indexOf(uidValue);
      if (prev >= 0) this.data.squad.slots[prev] = this.data.squad.slots[index];
    }
    this.data.squad.slots[index] = uidValue;
    this.persist();
  }

  setRole(index: number, role: RoleId): void {
    this.data.squad.roles[index] = role;
    this.persist();
  }

  setTactics(partial: Partial<Tactics>): void {
    this.data.squad.tactics = { ...this.data.squad.tactics, ...partial };
    this.persist();
  }

  autoFill(): void {
    const formation = getFormation(this.data.squad.formation);
    const used = new Set<string>();
    const next: (string | null)[] = Array.from({ length: 11 }, () => null);
    for (let i = 0; i < 11; i++) {
      const slotPos = formation.slots[i].pos;
      const candidates = this.data.owned
        .filter((o) => !used.has(o.uid))
        .sort((a, b) => {
          const da = getFootballer(a.defId);
          const db = getFootballer(b.defId);
          const fitA = da.position === slotPos ? 20 : 0;
          const fitB = db.position === slotPos ? 20 : 0;
          return effectiveOverall(b) + fitB - (effectiveOverall(a) + fitA);
        });
      const pick =
        candidates.find((o) => getFootballer(o.defId).position === slotPos) ??
        candidates.find((o) => getFootballer(o.defId).position !== "GK") ??
        candidates[0];
      if (pick) {
        next[i] = pick.uid;
        used.add(pick.uid);
      }
    }
    this.data.squad.slots = next;
    this.persist();
  }

  private autoPlace(owned: OwnedPlayer): void {
    const def = getFootballer(owned.defId);
    const formation = getFormation(this.data.squad.formation);
    const empty = this.data.squad.slots.findIndex((s, i) => !s && formation.slots[i].pos === def.position);
    if (empty >= 0) {
      this.data.squad.slots[empty] = owned.uid;
      return;
    }
    const anyEmpty = this.data.squad.slots.findIndex((s) => !s);
    if (anyEmpty >= 0 && def.position !== "GK") this.data.squad.slots[anyEmpty] = owned.uid;
  }

  squadReady(): boolean {
    return this.data.squad.slots.every((s) => !!s && !!this.ownedByUid(s));
  }

  uniqueCount(): number {
    return this.data.owned.length;
  }

  spend(cost: number): boolean {
    if (this.data.coins < cost) return false;
    this.data.coins -= cost;
    this.persist();
    return true;
  }

  awardMatch(result: "win" | "draw" | "loss", goalsFor: number, goalsAgainst: number, coins: number, tickets: number): void {
    this.data.matches += 1;
    this.data.goalsFor += goalsFor;
    this.data.goalsAgainst += goalsAgainst;
    if (result === "win") this.data.wins += 1;
    else if (result === "draw") this.data.draws += 1;
    else this.data.losses += 1;
    this.data.coins += coins;
    this.data.tickets += tickets;
    this.persist();
  }

  rarityCount(rarity: Rarity): number {
    return this.data.owned.filter((o) => getFootballer(o.defId).rarity === rarity).length;
  }
}
