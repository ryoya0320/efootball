import * as THREE from "three";
import { MATCH_SECONDS } from "../data/economy";
import { getFootballer } from "../data/footballers";
import { getFormation } from "../data/formations";
import { Athlete } from "../entities/Athlete";
import { Ball } from "../entities/Ball";
import { Controls } from "../controls/Controls";
import { HALF_L, HALF_W } from "../stadium/Pitch";
import { GOAL_HALF_WIDTH, GOAL_HEIGHT } from "../stadium/Goal";
import type { World } from "../core/World";
import type { SaveStore } from "../state/SaveStore";
import { effectiveStats, positionFit } from "../state/stats";
import type { RoleId, Stats, Tactics } from "../types";
import { Sfx } from "../audio/Sfx";

export interface MatchResult {
  goalsFor: number;
  goalsAgainst: number;
  result: "win" | "draw" | "loss";
  scorers: string[];
}

interface AiDef {
  name: string;
  position: Athlete["position"];
  stats: Stats;
}

const AI_TEAM: AiDef[] = [
  { name: "蓮見 迅", position: "GK", stats: { spd: 62, sht: 20, pas: 68, dri: 48, def: 46, phy: 78, gk: 82 } },
  { name: "岡田 圭", position: "LB", stats: { spd: 80, sht: 50, pas: 72, dri: 70, def: 76, phy: 74, gk: 12 } },
  { name: "三浦 蒼", position: "CB", stats: { spd: 72, sht: 40, pas: 70, dri: 62, def: 82, phy: 84, gk: 12 } },
  { name: "坂本 陸", position: "CB", stats: { spd: 70, sht: 38, pas: 68, dri: 60, def: 83, phy: 82, gk: 12 } },
  { name: "藤井 海", position: "RB", stats: { spd: 81, sht: 52, pas: 73, dri: 71, def: 75, phy: 76, gk: 12 } },
  { name: "中村 律", position: "CM", stats: { spd: 76, sht: 68, pas: 80, dri: 78, def: 70, phy: 74, gk: 10 } },
  { name: "石川 樹", position: "DM", stats: { spd: 72, sht: 58, pas: 78, dri: 74, def: 80, phy: 80, gk: 10 } },
  { name: "遠藤 陽", position: "CM", stats: { spd: 77, sht: 70, pas: 81, dri: 79, def: 68, phy: 73, gk: 10 } },
  { name: "村上 颯", position: "LW", stats: { spd: 86, sht: 76, pas: 74, dri: 82, def: 42, phy: 70, gk: 10 } },
  { name: "高橋 蓮", position: "ST", stats: { spd: 84, sht: 82, pas: 72, dri: 80, def: 40, phy: 78, gk: 10 } },
  { name: "清水 湊", position: "RW", stats: { spd: 85, sht: 77, pas: 75, dri: 83, def: 41, phy: 71, gk: 10 } },
];

export class MatchGame {
  world: World;
  store: SaveStore;
  controls: Controls;
  sfx: Sfx;
  ball = new Ball();
  players: Athlete[] = [];
  running = false;
  paused = false;
  timeLeft = MATCH_SECONDS;
  scoreHome = 0;
  scoreAway = 0;
  owner: Athlete | null = null;
  controlled: Athlete | null = null;
  freeze = 0;
  message = "";
  onHud?: (text: { time: string; score: string; hint: string; player: string; stamina: number; half: string }) => void;
  onEnd?: (result: MatchResult) => void;
  private kickoffTeam: 0 | 1 = 0;
  private half: 1 | 2 = 1;
  private switchLock = 0;
  private scorers: string[] = [];
  private pendingHalfMessage = "";
  private lastTouch: 0 | 1 = 0;
  private foulLock = 0;
  private shotLock = 0;
  private pickupLock = 0;
  tactics: Tactics;

  constructor(world: World, store: SaveStore, controls: Controls, sfx: Sfx) {
    this.world = world;
    this.store = store;
    this.controls = controls;
    this.sfx = sfx;
    this.tactics = store.data.squad.tactics;
  }

  start(): void {
    this.clearPlayers();
    this.world.scene.add(this.ball.mesh);
    this.tactics = this.store.data.squad.tactics;
    this.spawnHome();
    this.spawnAway();
    this.scoreHome = 0;
    this.scoreAway = 0;
    this.timeLeft = MATCH_SECONDS;
    this.running = true;
    this.paused = false;
    this.kickoffTeam = 0;
    this.half = 1;
    this.switchLock = 0;
    this.scorers = [];
    this.pendingHalfMessage = "";
    this.resetKickoff("キックオフ");
    this.sfx.whistle();
  }

  stop(): void {
    this.running = false;
    this.clearPlayers();
    this.world.scene.remove(this.ball.mesh);
  }

  private clearPlayers(): void {
    for (const p of this.players) this.world.scene.remove(p.mesh);
    this.players = [];
    this.owner = null;
    this.controlled = null;
  }

  private spawnHome(): void {
    const formation = getFormation(this.store.data.squad.formation);
    for (let i = 0; i < 11; i++) {
      const uid = this.store.data.squad.slots[i];
      const owned = uid ? this.store.ownedByUid(uid) : undefined;
      const def = owned ? getFootballer(owned.defId) : getFootballer("giroud");
      const stats = owned ? effectiveStats(owned) : def.stats;
      const fit = positionFit(def.position, formation.slots[i].pos);
      const scaled: Stats = {
        spd: Math.round(stats.spd * fit),
        sht: Math.round(stats.sht * fit),
        pas: Math.round(stats.pas * fit),
        dri: Math.round(stats.dri * fit),
        def: Math.round(stats.def * fit),
        phy: Math.round(stats.phy * fit),
        gk: Math.round(stats.gk * (formation.slots[i].pos === "GK" ? fit : 1)),
      };
      const athlete = new Athlete({
        team: 0,
        slot: i,
        position: formation.slots[i].pos,
        role: this.store.data.squad.roles[i] ?? formation.slots[i].defaultRole,
        stats: scaled,
        name: def.nameJa,
        uid: owned?.uid ?? `tmp-${i}`,
        color: 0x1d4ed8,
        shorts: 0xf8fafc,
      });
      this.placeHome(athlete, formation.slots[i].x, formation.slots[i].z);
      this.players.push(athlete);
      this.world.scene.add(athlete.mesh);
    }
  }

  private spawnAway(): void {
    const formation = getFormation("433");
    for (let i = 0; i < 11; i++) {
      const ai = AI_TEAM[i];
      const athlete = new Athlete({
        team: 1,
        slot: i,
        position: formation.slots[i].pos,
        role: formation.slots[i].defaultRole,
        stats: ai.stats,
        name: ai.name,
        uid: `ai-${i}`,
        color: 0xdc2626,
        shorts: 0x111827,
      });
      this.placeAway(athlete, formation.slots[i].x, formation.slots[i].z);
      this.players.push(athlete);
      this.world.scene.add(athlete.mesh);
    }
  }

  private placeHome(p: Athlete, nx: number, nz: number): void {
    const width = this.widthMul();
    p.homeX = nx * HALF_W * 0.86 * width;
    p.homeZ = nz * HALF_L * 0.86;
    p.setPos(p.homeX, p.homeZ);
  }

  private placeAway(p: Athlete, nx: number, nz: number): void {
    p.homeX = -nx * HALF_W * 0.86;
    p.homeZ = -nz * HALF_L * 0.86;
    p.setPos(p.homeX, p.homeZ);
    p.facing = Math.PI;
  }

  private widthMul(): number {
    if (this.tactics.width === "wide") return 1.12;
    if (this.tactics.width === "narrow") return 0.86;
    return 1;
  }

  private resetKickoff(msg: string): void {
    this.ball.reset();
    this.owner = null;
    this.freeze = 1.4;
    this.message = msg;
    const formation = getFormation(this.store.data.squad.formation);
    for (const p of this.players) {
      if (p.team === 0) this.placeHome(p, formation.slots[p.slot].x, formation.slots[p.slot].z);
      else this.placeAway(p, getFormation("433").slots[p.slot].x, getFormation("433").slots[p.slot].z);
    }
    const taker = this.players.find((p) => p.team === this.kickoffTeam && p.position !== "GK" && p.slot >= 8);
    if (taker) {
      taker.setPos(this.kickoffTeam === 0 ? 0 : 0, this.kickoffTeam === 0 ? -0.8 : 0.8);
      this.owner = taker;
      this.controlled = taker;
      this.holdBall(taker);
    }
  }

  update(dt: number): void {
    if (!this.running) return;
    if (this.paused) {
      this.emitHud();
      return;
    }
    this.controls.sampleKeyboard();
    if (this.freeze > 0) {
      this.freeze -= dt;
      if (this.freeze <= 0 && this.pendingHalfMessage) {
        this.message = this.pendingHalfMessage;
        this.pendingHalfMessage = "";
      }
      this.followCamera(dt);
      this.emitHud();
      return;
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.foulLock = Math.max(0, this.foulLock - dt);
    this.shotLock = Math.max(0, this.shotLock - dt);
    this.pickupLock = Math.max(0, this.pickupLock - dt);
    this.switchLock = Math.max(0, this.switchLock - dt);

    if (this.half === 1 && this.timeLeft <= MATCH_SECONDS / 2) {
      this.half = 2;
      this.kickoffTeam = 1;
      this.pendingHalfMessage = "後半キックオフ";
      this.resetKickoff("ハーフタイム");
      this.freeze = 2.2;
      this.sfx.whistle();
      this.emitHud();
      return;
    }

    this.pickControlled();
    this.updateUser(dt);
    this.updateAI(dt);
    this.separate();
    this.updateBall(dt);
    this.checkGoal();
    this.checkBounds();
    this.followCamera(dt);
    this.emitHud();

    if (this.timeLeft <= 0) this.finish();
  }

  private pickControlled(): void {
    const home = this.players.filter((p) => p.team === 0);
    if (this.controls.consumeSwitch() && !(this.owner && this.owner.team === 0)) {
      this.switchToNext(home);
    }
    if (this.owner && this.owner.team === 0) {
      this.controlled = this.owner;
    } else if (this.switchLock > 0 && this.controlled && this.controlled.team === 0) {
      // Keep the manually chosen player briefly so the switch is readable.
    } else {
      let best = home[1];
      let bestD = Infinity;
      for (const p of home) {
        if (p.isGK) continue;
        const d = dist(p, this.ball.position.x, this.ball.position.z);
        if (d < bestD) {
          bestD = d;
          best = p;
        }
      }
      this.controlled = best;
    }
    for (const p of this.players) p.ring.visible = p === this.controlled;
  }

  private switchToNext(home: Athlete[]): void {
    const candidates = home
      .filter((p) => !p.isGK && p !== this.controlled)
      .sort((a, b) => dist(a, this.ball.position.x, this.ball.position.z) - dist(b, this.ball.position.x, this.ball.position.z));
    if (!candidates.length) return;
    this.controlled = candidates[0];
    this.switchLock = 1.4;
    this.message = `${candidates[0].name} に切替`;
  }

  private updateUser(dt: number): void {
    const me = this.controlled;
    if (!me) return;
    const sprint = this.controls.sprint && me.stamina > 0.08;
    const cap = me.speedCap(sprint);
    const ax = this.controls.moveX;
    const az = this.controls.moveZ;
    if (ax || az) {
      me.facing = Math.atan2(ax, az);
      me.vx = ax * cap;
      me.vz = az * cap;
      if (sprint) me.stamina = Math.max(0, me.stamina - dt * 0.28);
    } else {
      me.vx *= 0.8;
      me.vz *= 0.8;
    }
    me.stamina = Math.min(1, me.stamina + dt * 0.12);
    this.integrate(me, dt);

    if (this.owner === me) {
      this.holdBall(me, sprint);
      if (this.controls.consumeShoot()) this.shoot(me);
      else if (this.controls.consumeThrough()) this.throughBall(me);
      else if (this.controls.consumePass()) this.pass(me, false);
    } else {
      this.controls.consumeShoot();
      this.controls.consumeThrough();
      this.controls.consumePass();
      this.tryTackle(me);
    }

    for (const p of this.players) {
      if (p.team !== 0 || p === me) continue;
      this.supportRun(p, dt, 0);
    }
  }

  private updateAI(dt: number): void {
    const away = this.players.filter((p) => p.team === 1);
    const chaser = this.closest(away.filter((p) => !p.isGK), this.ball.position.x, this.ball.position.z);
    for (const p of away) {
      if (p.isGK) {
        this.updateGK(p, dt, 1);
        continue;
      }
      if (this.owner === p) {
        this.aiOnBall(p, dt);
      } else if (p === chaser && (!this.owner || this.owner.team === 0)) {
        this.seek(p, this.ball.position.x, this.ball.position.z, dt, true);
        this.tryTackle(p);
      } else {
        this.supportRun(p, dt, 1);
      }
    }
    const gkHome = this.players.find((p) => p.team === 0 && p.isGK);
    if (gkHome && this.controlled !== gkHome) this.updateGK(gkHome, dt, 0);
  }

  private aiOnBall(p: Athlete, dt: number): void {
    const goalZ = -HALF_L;
    const distGoal = Math.abs(p.z - goalZ);
    this.holdBall(p, distGoal > 16);
    if (this.shotLock <= 0 && distGoal < 16 && Math.abs(p.x) < 14 && Math.random() < 0.025) {
      this.shoot(p);
      return;
    }
    if (Math.random() < 0.012) {
      this.pass(p, Math.random() < 0.35);
      return;
    }
    const tx = p.x * 0.85;
    const tz = p.z - 4.2;
    this.seek(p, tx, tz, dt, distGoal > 18);
  }

  private supportRun(p: Athlete, dt: number, team: 0 | 1): void {
    const attackDir = team === 0 ? 1 : -1;
    const ballZ = this.ball.position.z;
    let tx = p.homeX;
    let tz = p.homeZ + ballZ * 0.28 * attackDir;
    const press = this.tactics.pressing;
    if (team === 0 && this.owner?.team === 1 && press === "high") tz += 2.2;
    if (team === 0 && this.tactics.mentality === "attack") tz += 1.6;
    if (team === 0 && this.tactics.mentality === "defend") tz -= 1.6;
    if (this.owner?.team === team && !p.isGK) {
      tz += attackDir * (p.role === "poacher" || p.role === "wingback" || p.role === "runner" ? 3.2 : 1.2);
    }
    tz = THREE.MathUtils.clamp(tz, -HALF_L + 1.2, HALF_L - 1.2);
    tx = THREE.MathUtils.clamp(tx, -HALF_W + 1.2, HALF_W - 1.2);
    this.seek(p, tx, tz, dt, false);
  }

  private updateGK(p: Athlete, dt: number, team: 0 | 1): void {
    const goalZ = team === 0 ? -HALF_L + 0.8 : HALF_L - 0.8;
    const targetX = THREE.MathUtils.clamp(this.ball.position.x * 0.55, -GOAL_HALF_WIDTH + 0.4, GOAL_HALF_WIDTH - 0.4);
    let targetZ = goalZ;
    if (p.role === "sweeper" && Math.abs(this.ball.position.z - goalZ) < 12) {
      targetZ = goalZ + (team === 0 ? 2.4 : -2.4);
    }
    this.seek(p, targetX, targetZ, dt, false);
    const d = dist(p, this.ball.position.x, this.ball.position.z);
    if (d < 1.35 && this.ball.position.y < 2.2) {
      const saveChance = 0.35 + p.stats.gk / 180;
      if (Math.random() < saveChance || this.ball.vz * (team === 0 ? -1 : 1) < 4) {
        this.owner = p;
        this.holdBall(p);
        this.message = "セーブ";
      }
    }
  }

  private seek(p: Athlete, x: number, z: number, dt: number, sprint: boolean): void {
    const dx = x - p.x;
    const dz = z - p.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.15) {
      p.vx *= 0.7;
      p.vz *= 0.7;
      this.integrate(p, dt);
      return;
    }
    const cap = p.speedCap(sprint) * (p.team === 1 ? 0.92 : 0.88);
    p.vx = (dx / len) * cap;
    p.vz = (dz / len) * cap;
    p.facing = Math.atan2(p.vx, p.vz);
    this.integrate(p, dt);
  }

  private integrate(p: Athlete, dt: number): void {
    p.mesh.position.x = THREE.MathUtils.clamp(p.x + p.vx * dt, -HALF_W + 0.6, HALF_W - 0.6);
    p.mesh.position.z = THREE.MathUtils.clamp(p.z + p.vz * dt, -HALF_L + 0.5, HALF_L - 0.5);
    p.mesh.rotation.y = p.facing;
    const moving = Math.hypot(p.vx, p.vz) > 0.4;
    p.body.position.y = 0.95 + (moving ? Math.sin(performance.now() / 90 + p.slot) * 0.04 : 0);
  }

  private holdBall(p: Athlete, sprint = false): void {
    const reach = sprint ? 0.85 : 0.62;
    const control = 0.55 + p.stats.dri / 250;
    this.ball.position.x = p.x + Math.sin(p.facing) * reach * control;
    this.ball.position.z = p.z + Math.cos(p.facing) * reach * control;
    this.ball.position.y = this.ball.radius;
    this.ball.vx = p.vx;
    this.ball.vy = 0;
    this.ball.vz = p.vz;
    this.lastTouch = p.team;
  }

  private pass(p: Athlete, through: boolean): void {
    const mates = this.players.filter((m) => m.team === p.team && m !== p);
    let best: Athlete | null = null;
    let bestScore = -Infinity;
    const dirX = Math.sin(p.facing);
    const dirZ = Math.cos(p.facing);
    for (const m of mates) {
      const dx = m.x - p.x;
      const dz = m.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      const align = (dx / d) * dirX + (dz / d) * dirZ;
      const forward = p.team === 0 ? m.z - p.z : p.z - m.z;
      const score = align * 2 + (through ? forward * 0.12 : 0) - d * 0.04 + (m.isGK ? -2 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = m;
      }
    }
    if (!best) return;
    let tx = best.x;
    let tz = best.z;
    if (through) {
      const lead = 4 + best.stats.spd / 30;
      tz += p.team === 0 ? lead : -lead;
    } else if (this.tactics.passStyle === "long" && p.team === 0) {
      tz += 2;
    }
    this.releaseBall(p, tx, tz, through ? 18 : 14 + p.stats.pas / 12, through ? 3.2 : 0.6);
    this.message = through ? "スルーパス" : "パス";
    this.sfx.kick();
  }

  private throughBall(p: Athlete): void {
    this.pass(p, true);
  }

  private shoot(p: Athlete): void {
    const goalZ = p.team === 0 ? HALF_L + 0.4 : -HALF_L - 0.4;
    const spread = (1 - p.stats.sht / 120) * 3.4;
    const tx = THREE.MathUtils.clamp(p.x * 0.2 + (Math.random() - 0.5) * spread, -GOAL_HALF_WIDTH + 0.3, GOAL_HALF_WIDTH - 0.3);
    const power = 20 + p.stats.sht / 8;
    const driven = this.controls.sprint;
    const loft = driven ? 1.1 : Math.abs(p.z - goalZ) > 14 ? 4.2 : 2.4;
    this.releaseBall(p, tx, goalZ, driven ? power + 3 : power, loft);
    this.shotLock = 0.4;
    this.pickupLock = 0.35;
    this.message = driven ? "低いシュート" : "シュート";
    this.sfx.kick();
  }

  private releaseBall(p: Athlete, tx: number, tz: number, speed: number, loft: number): void {
    this.owner = null;
    const dx = tx - this.ball.position.x;
    const dz = tz - this.ball.position.z;
    const len = Math.hypot(dx, dz) || 1;
    const err = (1 - p.stats.pas / 130) * 0.18;
    this.ball.vx = (dx / len) * speed + (Math.random() - 0.5) * err * speed;
    this.ball.vz = (dz / len) * speed + (Math.random() - 0.5) * err * speed;
    this.ball.vy = loft;
    this.lastTouch = p.team;
    this.pickupLock = 0.28;
  }

  private tryTackle(p: Athlete): void {
    if (!this.owner || this.owner.team === p.team) return;
    const d = dist(p, this.owner.x, this.owner.z);
    if (d > 1.15) return;
    const fromBehind = Math.cos(p.facing) * (this.owner.z - p.z) + Math.sin(p.facing) * (this.owner.x - p.x) < 0;
    if (fromBehind && this.controls.sprint && this.foulLock <= 0 && Math.random() < 0.22) {
      this.callFoul(this.owner);
      return;
    }
    const chance = 0.08 + p.stats.def / 400 + p.stats.phy / 800;
    if (Math.random() < chance) {
      this.owner = p;
      this.holdBall(p);
      this.message = "ボール奪取";
    }
  }

  private callFoul(victim: Athlete): void {
    this.foulLock = 2;
    this.freeze = 1.1;
    this.owner = victim;
    this.ball.position.set(victim.x, this.ball.radius, victim.z);
    this.ball.vx = this.ball.vy = this.ball.vz = 0;
    this.message = "ファウル　フリーキック";
    this.sfx.whistle();
    const wallZ = victim.z + (victim.team === 0 ? 6 : -6);
    let placed = 0;
    for (const p of this.players) {
      if (p.team === victim.team || p.isGK) continue;
      if (placed >= 3) break;
      p.setPos(victim.x - 1.2 + placed * 1.2, wallZ);
      placed += 1;
    }
  }

  private updateBall(dt: number): void {
    if (this.owner) {
      this.holdBall(this.owner, this.owner === this.controlled && this.controls.sprint);
      this.tryPickup();
      return;
    }
    this.ball.vy -= 18 * dt;
    this.ball.position.x += this.ball.vx * dt;
    this.ball.position.y += this.ball.vy * dt;
    this.ball.position.z += this.ball.vz * dt;
    if (this.ball.position.y < this.ball.radius) {
      this.ball.position.y = this.ball.radius;
      this.ball.vy *= -0.38;
      this.ball.vx *= 0.985;
      this.ball.vz *= 0.985;
    }
    const drag = Math.pow(0.42, dt);
    this.ball.vx *= drag;
    this.ball.vz *= drag;
    this.ball.mesh.rotation.x += this.ball.vz * dt * 1.6;
    this.ball.mesh.rotation.z -= this.ball.vx * dt * 1.6;
    this.tryPickup();
  }

  private tryPickup(): void {
    if (this.pickupLock > 0 || this.shotLock > 0.25) return;
    let best: Athlete | null = null;
    let bestD = 0.95;
    for (const p of this.players) {
      const d = dist(p, this.ball.position.x, this.ball.position.z);
      if (d < bestD && this.ball.position.y < 1.4) {
        bestD = d;
        best = p;
      }
    }
    if (best) {
      this.owner = best;
      this.holdBall(best);
    }
  }

  private checkGoal(): void {
    const z = this.ball.position.z;
    const x = this.ball.position.x;
    const y = this.ball.position.y;
    if (Math.abs(x) < GOAL_HALF_WIDTH && y < GOAL_HEIGHT) {
      if (z > HALF_L) this.goal(0);
      else if (z < -HALF_L) this.goal(1);
    }
  }

  private goal(team: 0 | 1): void {
    if (team === 0) this.scoreHome += 1;
    else this.scoreAway += 1;
    const scorer = this.players.find((p) => p.team === team && !p.isGK && dist(p, this.ball.position.x, this.ball.position.z) < 8);
    const label = scorer ? scorer.name : team === 0 ? "ORBIT" : "RED";
    this.scorers.push(`${team === 0 ? "ORBIT" : "RED"}　${label}`);
    this.kickoffTeam = team === 0 ? 1 : 0;
    this.message = team === 0 ? `ゴール！　${label}` : `失点…　${label}`;
    this.sfx.goal();
    this.resetKickoff(this.message);
  }

  private checkBounds(): void {
    const x = this.ball.position.x;
    const z = this.ball.position.z;
    if (Math.abs(x) > HALF_W + 0.4 && Math.abs(z) < HALF_L) {
      this.ball.position.x = Math.sign(x) * (HALF_W - 0.3);
      this.owner = null;
      this.ball.vx = 0;
      this.ball.vz = 0;
      this.message = "スローイン";
      const takerTeam: 0 | 1 = this.lastTouch === 0 ? 1 : 0;
      const taker = this.closest(
        this.players.filter((p) => p.team === takerTeam && !p.isGK),
        this.ball.position.x,
        this.ball.position.z,
      );
      taker.setPos(this.ball.position.x, this.ball.position.z);
      this.owner = taker;
    }
    if (Math.abs(z) > HALF_L + 0.6 && Math.abs(x) >= GOAL_HALF_WIDTH) {
      const attackingHome = z > 0;
      if ((attackingHome && this.lastTouch === 1) || (!attackingHome && this.lastTouch === 0)) {
        this.message = "コーナーキック";
        this.ball.position.set(Math.sign(x) * (HALF_W - 0.4), this.ball.radius, Math.sign(z) * (HALF_L - 0.4));
      } else {
        this.message = "ゴールキック";
        const gkTeam: 0 | 1 = z > 0 ? 1 : 0;
        const gk = this.players.find((p) => p.team === gkTeam && p.isGK)!;
        this.ball.position.set(0, this.ball.radius, gk.z);
        this.owner = gk;
      }
      this.ball.vx = this.ball.vy = this.ball.vz = 0;
      this.freeze = 0.6;
    }
  }

  private separate(): void {
    for (let i = 0; i < this.players.length; i++) {
      for (let j = i + 1; j < this.players.length; j++) {
        const a = this.players[i];
        const b = this.players[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        if (d > 0 && d < 0.7) {
          const push = (0.7 - d) * 0.5;
          const nx = dx / d;
          const nz = dz / d;
          a.mesh.position.x -= nx * push;
          a.mesh.position.z -= nz * push;
          b.mesh.position.x += nx * push;
          b.mesh.position.z += nz * push;
        }
      }
    }
  }

  private followCamera(dt: number): void {
    const bx = this.ball.position.x;
    const bz = this.ball.position.z;
    const target = new THREE.Vector3(bx * 0.45, 16.5, bz - 18);
    this.world.camera.position.lerp(target, 1 - Math.pow(0.001, dt));
    this.world.camera.lookAt(bx * 0.5, 0.6, bz + 2);
  }

  private emitHud(): void {
    const halfLen = MATCH_SECONDS / 2;
    const elapsed = this.half === 1 ? halfLen - this.timeLeft : MATCH_SECONDS - this.timeLeft;
    const shown = Math.max(0, Math.min(halfLen, elapsed));
    const m = Math.floor(shown / 60);
    const s = Math.floor(shown % 60);
    this.onHud?.({
      time: `${m}:${s.toString().padStart(2, "0")}`,
      score: `${this.scoreHome}  -  ${this.scoreAway}`,
      hint: this.message,
      player: this.controlled?.name ?? "",
      stamina: this.controlled?.stamina ?? 1,
      half: this.half === 1 ? "前半" : "後半",
    });
  }

  private finish(): void {
    this.running = false;
    this.sfx.whistle();
    const result: MatchResult["result"] =
      this.scoreHome > this.scoreAway ? "win" : this.scoreHome < this.scoreAway ? "loss" : "draw";
    this.onEnd?.({ goalsFor: this.scoreHome, goalsAgainst: this.scoreAway, result, scorers: this.scorers });
  }

  private closest(list: Athlete[], x: number, z: number): Athlete {
    return list.reduce((best, p) => (dist(p, x, z) < dist(best, x, z) ? p : best), list[0]);
  }
}

function dist(p: Athlete, x: number, z: number): number {
  return Math.hypot(p.x - x, p.z - z);
}
