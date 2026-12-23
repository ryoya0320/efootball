export type Position =
  | "GK"
  | "CB"
  | "LB"
  | "RB"
  | "DM"
  | "CM"
  | "AM"
  | "LW"
  | "RW"
  | "ST";

export type Rarity = "N" | "R" | "E" | "S" | "L";

export type Mentality = "defend" | "balance" | "attack";
export type Pressing = "low" | "mid" | "high";
export type Width = "narrow" | "normal" | "wide";
export type PassStyle = "short" | "mixed" | "long";

export type RoleId =
  | "shotstopper"
  | "sweeper"
  | "stopper"
  | "builder"
  | "fullback"
  | "wingback"
  | "anchor"
  | "box"
  | "creator"
  | "runner"
  | "winger"
  | "inside"
  | "target"
  | "poacher";

export interface Stats {
  spd: number;
  sht: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
  gk: number;
}

export interface FootballerDef {
  id: string;
  name: string;
  nameJa: string;
  nation: string;
  nationJa: string;
  position: Position;
  rarity: Rarity;
  stats: Stats;
}

export interface OwnedPlayer {
  uid: string;
  defId: string;
  level: number;
  xp: number;
  dupes: number;
}

export interface Tactics {
  mentality: Mentality;
  pressing: Pressing;
  width: Width;
  passStyle: PassStyle;
}

export interface SquadState {
  formation: string;
  slots: (string | null)[];
  roles: RoleId[];
  tactics: Tactics;
}

export interface SaveData {
  coins: number;
  tickets: number;
  owned: OwnedPlayer[];
  squad: SquadState;
  matches: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface PullResult {
  def: FootballerDef;
  owned: OwnedPlayer;
  isNew: boolean;
  rarity: Rarity;
}

export type ScreenId =
  | "home"
  | "gacha"
  | "squad"
  | "collection"
  | "train"
  | "match"
  | "result"
  | "credits";
