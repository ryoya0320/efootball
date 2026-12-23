import { getFootballer, overallOf } from "../data/footballers";
import type { FootballerDef, OwnedPlayer, Position, Stats } from "../types";

const MAX_LEVEL = 30;

export function clampLevel(level: number): number {
  return Math.max(1, Math.min(MAX_LEVEL, level));
}

export function levelBonus(level: number): number {
  return Math.floor((clampLevel(level) - 1) * 0.7);
}

export function effectiveStats(owned: OwnedPlayer): Stats {
  const def = getFootballer(owned.defId);
  const bonus = levelBonus(owned.level);
  const bump = (n: number) => Math.min(99, n + bonus);
  return {
    spd: bump(def.stats.spd),
    sht: bump(def.stats.sht),
    pas: bump(def.stats.pas),
    dri: bump(def.stats.dri),
    def: bump(def.stats.def),
    phy: bump(def.stats.phy),
    gk: bump(def.stats.gk),
  };
}

export function effectiveOverall(owned: OwnedPlayer): number {
  const def = getFootballer(owned.defId);
  return Math.min(99, overallOf(effectiveStats(owned), def.position) );
}

export function positionFit(playerPos: Position, slotPos: Position): number {
  if (playerPos === slotPos) return 1;
  const groups: Position[][] = [
    ["GK"],
    ["CB"],
    ["LB", "RB"],
    ["DM", "CM"],
    ["CM", "AM"],
    ["LW", "RW", "AM"],
    ["ST", "AM"],
  ];
  for (const g of groups) {
    if (g.includes(playerPos) && g.includes(slotPos)) return 0.92;
  }
  if (playerPos === "GK" || slotPos === "GK") return 0.55;
  return 0.82;
}

export function defOf(owned: OwnedPlayer): FootballerDef {
  return getFootballer(owned.defId);
}

export { MAX_LEVEL };
