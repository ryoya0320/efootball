import * as THREE from 'three';

export interface BallPhysicsState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  angularVelocity: THREE.Vector3;
  radius: number;
}

export interface GoalResult {
  scoredBy: 'HOME' | 'AWAY' | null;
}

export class PhysicsWorld {
  private readonly gravity = -19.6;
  private readonly groundRestitution = 0.62;
  private readonly grassFriction = 1.9;
  private readonly airDrag = 0.16;
  private readonly halfWidth = 52.5;
  private readonly halfDepth = 34.0;
  private readonly goalHalfWidth = 3.66; // 7.32m / 2
  private readonly goalHeight = 2.44;
  private readonly goalDepth = 2.2;

  public step(ball: BallPhysicsState, dt: number): GoalResult {
    const clampedDt = Math.min(dt, 0.05);

    ball.velocity.multiplyScalar(Math.max(0, 1 - this.airDrag * clampedDt));

    if (ball.position.y > ball.radius || ball.velocity.y > 0) {
      ball.velocity.y += this.gravity * clampedDt;
    }

    ball.position.addScaledVector(ball.velocity, clampedDt);

    if (ball.position.y <= ball.radius) {
      ball.position.y = ball.radius;
      if (ball.velocity.y < -1.2) {
        ball.velocity.y = -ball.velocity.y * this.groundRestitution;
      } else {
        ball.velocity.y = 0;
      }

      const speedXZ = Math.hypot(ball.velocity.x, ball.velocity.z);
      if (speedXZ > 0.02) {
        const nextSpeed = Math.max(0, speedXZ - this.grassFriction * clampedDt);
        const ratio = nextSpeed / speedXZ;
        ball.velocity.x *= ratio;
        ball.velocity.z *= ratio;
      } else {
        ball.velocity.x = 0;
        ball.velocity.z = 0;
      }
    }

    // ゴールネット奥・横の簡易バウンド
    if (ball.position.x > this.halfWidth + this.goalDepth - ball.radius) {
      ball.position.x = this.halfWidth + this.goalDepth - ball.radius;
      ball.velocity.x *= -0.35;
    } else if (ball.position.x < -(this.halfWidth + this.goalDepth - ball.radius)) {
      ball.position.x = -(this.halfWidth + this.goalDepth - ball.radius);
      ball.velocity.x *= -0.35;
    }

    // 外周バウンド（PHASE 2 プレイ継続用）
    const limitX = this.halfWidth + 4.5;
    const limitZ = this.halfDepth + 4.5;

    if (ball.position.x > limitX) {
      ball.position.x = limitX;
      ball.velocity.x *= -0.55;
    } else if (ball.position.x < -limitX) {
      ball.position.x = -limitX;
      ball.velocity.x *= -0.55;
    }

    if (ball.position.z > limitZ) {
      ball.position.z = limitZ;
      ball.velocity.z *= -0.55;
    } else if (ball.position.z < -limitZ) {
      ball.position.z = -limitZ;
      ball.velocity.z *= -0.55;
    }

    // ゴールライン通過判定（ポスト内幅・クロスバー高さ内）
    const inGoalZ = Math.abs(ball.position.z) < this.goalHalfWidth - ball.radius * 0.4;
    const underBarY = ball.position.y < this.goalHeight - ball.radius * 0.4;

    if (inGoalZ && underBarY) {
      if (ball.position.x > this.halfWidth + ball.radius * 0.5) {
        return { scoredBy: 'HOME' };
      }
      if (ball.position.x < -(this.halfWidth + ball.radius * 0.5)) {
        return { scoredBy: 'AWAY' };
      }
    }

    return { scoredBy: null };
  }
}
