import type { Rarity } from "../types";

export const STARTING_COINS = 8000;
export const SINGLE_COST = 300;
export const TEN_COST = 2700;
export const MATCH_SECONDS = 90;

export const RARITY_ORDER: Rarity[] = ["N", "R", "E", "S", "L"];

export const RARITY_LABEL: Record<Rarity, string> = {
  N: "ノーマル",
  R: "レア",
  E: "エリート",
  S: "スター",
  L: "レジェンド",
};

export const RARITY_SHORT: Record<Rarity, string> = {
  N: "N",
  R: "R",
  E: "E",
  S: "S",
  L: "L",
};

export const RARITY_COLOR: Record<Rarity, string> = {
  N: "#8aa0b8",
  R: "#3ec6ff",
  E: "#c084fc",
  S: "#f5c542",
  L: "#ff6b4a",
};

/** Original published rates for this game. Not copied from any licensed title. */
export const RARITY_RATES: Record<Rarity, number> = {
  N: 0.54,
  R: 0.29,
  E: 0.12,
  S: 0.042,
  L: 0.008,
};

export const DUPE_XP: Record<Rarity, number> = {
  N: 40,
  R: 80,
  E: 140,
  S: 220,
  L: 360,
};

export const TRAIN_TICKET_XP = 60;

export function xpToNext(level: number): number {
  return 50 + level * 35;
}

export const MATCH_REWARD = {
  win: 780,
  draw: 420,
  loss: 240,
  goal: 40,
  ticketWin: 3,
  ticketDraw: 2,
  ticketLoss: 1,
};

export const POSITION_JA: Record<string, string> = {
  GK: "GK",
  CB: "CB",
  LB: "LB",
  RB: "RB",
  DM: "DM",
  CM: "CM",
  AM: "AM",
  LW: "LW",
  RW: "RW",
  ST: "ST",
};
