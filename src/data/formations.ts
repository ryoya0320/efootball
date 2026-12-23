import type { Position, RoleId } from "../types";

export interface FormationSlot {
  pos: Position;
  x: number;
  z: number;
  defaultRole: RoleId;
}

export interface FormationDef {
  id: string;
  name: string;
  slots: FormationSlot[];
}

export const ROLE_LABEL: Record<RoleId, string> = {
  shotstopper: "ショットストッパー",
  sweeper: "スイーパーGK",
  stopper: "ストッパー",
  builder: "ビルドアップ",
  fullback: "守備的SB",
  wingback: "攻撃的SB",
  anchor: "アンカー",
  box: "ボックス間",
  creator: "司令塔",
  runner: "インサイドラン",
  winger: "タッチライン",
  inside: "カットイン",
  target: "ターゲット",
  poacher: "ポーチャー",
};

export const ROLES_FOR_POS: Record<Position, RoleId[]> = {
  GK: ["shotstopper", "sweeper"],
  CB: ["stopper", "builder"],
  LB: ["fullback", "wingback"],
  RB: ["fullback", "wingback"],
  DM: ["anchor", "box"],
  CM: ["box", "creator"],
  AM: ["creator", "runner"],
  LW: ["winger", "inside"],
  RW: ["winger", "inside"],
  ST: ["target", "poacher"],
};

export const FORMATIONS: FormationDef[] = [
  {
    id: "433",
    name: "4-3-3",
    slots: [
      { pos: "GK", x: 0, z: -0.92, defaultRole: "shotstopper" },
      { pos: "LB", x: -0.72, z: -0.62, defaultRole: "fullback" },
      { pos: "CB", x: -0.24, z: -0.7, defaultRole: "stopper" },
      { pos: "CB", x: 0.24, z: -0.7, defaultRole: "builder" },
      { pos: "RB", x: 0.72, z: -0.62, defaultRole: "fullback" },
      { pos: "CM", x: -0.38, z: -0.18, defaultRole: "box" },
      { pos: "DM", x: 0, z: -0.32, defaultRole: "anchor" },
      { pos: "CM", x: 0.38, z: -0.18, defaultRole: "creator" },
      { pos: "LW", x: -0.7, z: 0.42, defaultRole: "winger" },
      { pos: "ST", x: 0, z: 0.62, defaultRole: "poacher" },
      { pos: "RW", x: 0.7, z: 0.42, defaultRole: "inside" },
    ],
  },
  {
    id: "442",
    name: "4-4-2",
    slots: [
      { pos: "GK", x: 0, z: -0.92, defaultRole: "shotstopper" },
      { pos: "LB", x: -0.72, z: -0.62, defaultRole: "fullback" },
      { pos: "CB", x: -0.24, z: -0.7, defaultRole: "stopper" },
      { pos: "CB", x: 0.24, z: -0.7, defaultRole: "stopper" },
      { pos: "RB", x: 0.72, z: -0.62, defaultRole: "fullback" },
      { pos: "LW", x: -0.7, z: -0.08, defaultRole: "winger" },
      { pos: "CM", x: -0.22, z: -0.22, defaultRole: "box" },
      { pos: "CM", x: 0.22, z: -0.22, defaultRole: "creator" },
      { pos: "RW", x: 0.7, z: -0.08, defaultRole: "winger" },
      { pos: "ST", x: -0.18, z: 0.55, defaultRole: "target" },
      { pos: "ST", x: 0.18, z: 0.55, defaultRole: "poacher" },
    ],
  },
  {
    id: "4231",
    name: "4-2-3-1",
    slots: [
      { pos: "GK", x: 0, z: -0.92, defaultRole: "sweeper" },
      { pos: "LB", x: -0.72, z: -0.62, defaultRole: "wingback" },
      { pos: "CB", x: -0.24, z: -0.7, defaultRole: "builder" },
      { pos: "CB", x: 0.24, z: -0.7, defaultRole: "stopper" },
      { pos: "RB", x: 0.72, z: -0.62, defaultRole: "wingback" },
      { pos: "DM", x: -0.2, z: -0.32, defaultRole: "anchor" },
      { pos: "DM", x: 0.2, z: -0.32, defaultRole: "box" },
      { pos: "LW", x: -0.62, z: 0.22, defaultRole: "inside" },
      { pos: "AM", x: 0, z: 0.18, defaultRole: "creator" },
      { pos: "RW", x: 0.62, z: 0.22, defaultRole: "inside" },
      { pos: "ST", x: 0, z: 0.62, defaultRole: "poacher" },
    ],
  },
  {
    id: "352",
    name: "3-5-2",
    slots: [
      { pos: "GK", x: 0, z: -0.92, defaultRole: "sweeper" },
      { pos: "CB", x: -0.4, z: -0.68, defaultRole: "stopper" },
      { pos: "CB", x: 0, z: -0.74, defaultRole: "builder" },
      { pos: "CB", x: 0.4, z: -0.68, defaultRole: "stopper" },
      { pos: "LB", x: -0.78, z: -0.12, defaultRole: "wingback" },
      { pos: "CM", x: -0.28, z: -0.22, defaultRole: "box" },
      { pos: "DM", x: 0, z: -0.36, defaultRole: "anchor" },
      { pos: "CM", x: 0.28, z: -0.22, defaultRole: "creator" },
      { pos: "RB", x: 0.78, z: -0.12, defaultRole: "wingback" },
      { pos: "ST", x: -0.18, z: 0.55, defaultRole: "target" },
      { pos: "ST", x: 0.18, z: 0.55, defaultRole: "poacher" },
    ],
  },
  {
    id: "532",
    name: "5-3-2",
    slots: [
      { pos: "GK", x: 0, z: -0.92, defaultRole: "shotstopper" },
      { pos: "LB", x: -0.8, z: -0.5, defaultRole: "fullback" },
      { pos: "CB", x: -0.38, z: -0.7, defaultRole: "stopper" },
      { pos: "CB", x: 0, z: -0.76, defaultRole: "builder" },
      { pos: "CB", x: 0.38, z: -0.7, defaultRole: "stopper" },
      { pos: "RB", x: 0.8, z: -0.5, defaultRole: "fullback" },
      { pos: "CM", x: -0.32, z: -0.18, defaultRole: "box" },
      { pos: "DM", x: 0, z: -0.3, defaultRole: "anchor" },
      { pos: "CM", x: 0.32, z: -0.18, defaultRole: "creator" },
      { pos: "ST", x: -0.18, z: 0.52, defaultRole: "target" },
      { pos: "ST", x: 0.18, z: 0.52, defaultRole: "poacher" },
    ],
  },
];

export function getFormation(id: string): FormationDef {
  return FORMATIONS.find((f) => f.id === id) ?? FORMATIONS[0];
}
