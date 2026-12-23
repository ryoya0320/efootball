import { RARITY_RATES, TEN_COST, SINGLE_COST } from "../data/economy";
import { FOOTBALLERS, footballersByRarity } from "../data/footballers";
import type { SaveStore } from "../state/SaveStore";
import type { PullResult, Rarity } from "../types";

function rollRarity(forceMin?: Rarity): Rarity {
  const order: Rarity[] = ["L", "S", "E", "R", "N"];
  const minIndex = forceMin ? order.indexOf(forceMin) : order.length - 1;
  const r = Math.random();
  let acc = 0;
  let picked: Rarity = "N";
  for (const rarity of ["N", "R", "E", "S", "L"] as Rarity[]) {
    acc += RARITY_RATES[rarity];
    if (r <= acc) {
      picked = rarity;
      break;
    }
  }
  if (forceMin && order.indexOf(picked) > minIndex) return forceMin;
  return picked;
}

function pickFromRarity(store: SaveStore, rarity: Rarity, exclude: Set<string>) {
  const pool = footballersByRarity(rarity);
  const source = pool.length ? pool : FOOTBALLERS;
  const fresh = source.filter((f) => !store.ownedByDef(f.id) && !exclude.has(f.id));
  const usable = fresh.length ? fresh : source.filter((f) => !exclude.has(f.id));
  const finalPool = usable.length ? usable : source;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

export function pullOnce(store: SaveStore, forceMin?: Rarity, exclude = new Set<string>()): PullResult | null {
  const def = pickFromRarity(store, rollRarity(forceMin), exclude);
  exclude.add(def.id);
  return store.addPull(def.id);
}

export function pullSingle(store: SaveStore): PullResult[] | null {
  if (!store.spend(SINGLE_COST)) return null;
  const result = pullOnce(store);
  return result ? [result] : null;
}

export function pullTen(store: SaveStore): PullResult[] | null {
  if (!store.spend(TEN_COST)) return null;
  const results: PullResult[] = [];
  const exclude = new Set<string>();
  for (let i = 0; i < 9; i++) {
    const one = pullOnce(store, undefined, exclude);
    if (one) results.push(one);
  }
  const hasElitePlus = results.some((r) => r.rarity === "E" || r.rarity === "S" || r.rarity === "L");
  const last = pullOnce(store, hasElitePlus ? undefined : "E", exclude);
  if (last) results.push(last);
  return results;
}
