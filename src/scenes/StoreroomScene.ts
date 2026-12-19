import Phaser from 'phaser';
import { ANIM, ATLAS } from '../assets/animations';
import { SC_TUTORIAL_BANNER } from '../data/dialogue';
import { Stage } from '../data/stages';
import { FLOOR_Y } from '../data/world';
import { gameState } from '../systems/GameState';
import { RoomScene } from './RoomScene';
import { buildStoreroomArt } from './roomArt';

interface Projectile {
  kind: 'spell' | 'ember';
  sprite: Phaser.GameObjects.Sprite;
  dir: 1 | -1;
  speed: number;
  life: number;
}

const SALA_MIN_X = 296;
const SALA_MAX_X = 536;
const SALA_START_X = 312;
const CAST_COOLDOWN = 0.55;
const PLAYER_MAX_HEARTS = 3;
const SALA_MAX_HP = 3;

/** 场景 C：旧魔药储藏室（640x360，战斗与捕获事件）。 */
export class StoreroomScene extends RoomScene {
  private jar!: Phaser.GameObjects.Image;
  private salamander?: Phaser.GameObjects.Sprite;

  private battleHudVisible = false;
  private combatActive = false;
  private capturing = false;
  private salamanderHp = SALA_MAX_HP;
  private playerHearts = PLAYER_MAX_HEARTS;

  private battleClock = 0;
  private invulnUntil = -1;
  private lastCastAt = -999;
  private nextAttackAt = 1.2;
  private nextHopAt = 1.6;
  private attackState: 'idle' | 'telegraph' | 'spit' = 'idle';
  private telegraphEndsAt = 0;
  private spitAnimUntil = 0;
  private salaStunUntil = 0;
  private scActionUntil = 0;
  private salaHopTween?: Phaser.Tweens.Tween;
  private projectiles: Projectile[] = [];

  constructor() {
    super('Storeroom', 'old_storeroom');
  }

  protected onBeforeBuild(): void {
    this.battleHudVisible = false;
    this.combatActive = false;
    this.capturing = false;
    this.salamanderHp = SALA_MAX_HP;
    this.playerHearts = PLAYER_MAX_HEARTS;
    this.battleClock = 0;
    this.invulnUntil = -1;
    this.lastCastAt = -999;
    this.nextAttackAt = 1.2;
    this.nextHopAt = 1.6;
    this.attackState = 'idle';
    this.telegraphEndsAt = 0;
    this.spitAnimUntil = 0;
    this.salaStunUntil = 0;
    this.scActionUntil = 0;
    this.salaHopTween = undefined;
    this.projectiles = [];
    this.salamander = undefined;
  }

  protected buildWorld(): void {
    const art = buildStoreroomArt(this);
    this.jar = art.jar;

    if (gameState.stage === Stage.S2_QUEST_ACCEPTED) {
      this.addMargo(128, -1);
      this.jar.setFrame('brass_jar_open');
      this.salamander = this.add
        .sprite(280, 224, ATLAS.salamander, 'idle_0')
        .setOrigin(0.5, 1)
        .setDepth(22);
      this.salamander.play(ANIM.salaIdle);
    } else {
      this.addMargo(576, -1);
      this.jar.setFrame('brass_jar_closed');
    }
  }

  protected onRoomReady(): void {
    if (gameState.stage === Stage.S2_QUEST_ACCEPTED) {
      this.startCutscene();
    }
  }

  protected isCombatHudVisible(): boolean {
    return this.battleHudVisible;
  }

  protected getHearts(): number {
    return this.playerHearts;
  }

  protected onCastPressed(time: number): void {
    if (!this.combatActive || this.capturing) {
      return;
    }
    if (this.clock - this.lastCastAt < CAST_COOLDOWN) {
      return;
    }
    this.lastCastAt = this.clock;
    this.hud.hideBanner();
    this.actionLockUntil = time + 250;
    this.player.play(ANIM.playerCast, true);
    this.spawnSpell();
  }

  protected onUpdate(time: number, dt: number): void {
    if (gameState.stage !== Stage.S3_CAPTURE || !this.combatActive || this.capturing) {
      return;
    }
    this.battleClock += dt;
    this.updateCombat(time, dt);
  }

  private startCutscene(): void {
    this.locked = true;
    this.hud.hidePrompt();
    this.startScript('D1_5', {
      onNode: (node) => {
        if (node.id === 'SC_03') {
          this.playSc03Action();
        }
      },
      onEnd: (ending) => {
        if (ending === 'D1_5') {
          this.finishCutscene();
        }
      },
    });
  }

  private playSc03Action(): void {
    this.scActionUntil = this.time.now + 650;

    const margo = this.margo;
    if (margo) {
      margo.setFlipX(false);
      margo.play(ANIM.margoWalk, true);
      this.tweens.add({
        targets: margo,
        x: 576,
        duration: 600,
        ease: 'Linear',
        onComplete: () => {
          margo.play(ANIM.margoAction, true);
          this.time.delayedCall(520, () => {
            if (margo.active && margo.anims.currentAnim?.key === ANIM.margoAction) {
              margo.play(ANIM.margoIdle, true);
            }
          });
        },
      });
    }

    const sala = this.salamander;
    if (sala) {
      sala.play(ANIM.salaHop, true);
      this.tweens.add({
        targets: sala,
        x: SALA_START_X,
        y: FLOOR_Y,
        duration: 550,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (sala.active) {
            sala.play(ANIM.salaIdle, true);
          }
        },
      });
    }
  }

  private finishCutscene(): void {
    const remaining = Math.max(0, this.scActionUntil - this.time.now);
    this.time.delayedCall(remaining + 400, () => this.startCombat());
  }

  private startCombat(): void {
    gameState.stage = Stage.S3_CAPTURE;
    this.battleHudVisible = true;
    this.combatActive = true;
    this.capturing = false;
    this.locked = false;
    this.battleClock = 0;
    this.nextAttackAt = 1.2;
    this.nextHopAt = Phaser.Math.FloatBetween(1.2, 2.0);
    this.attackState = 'idle';
    this.salaStunUntil = 0;
    this.salamanderHp = SALA_MAX_HP;
    this.playerHearts = PLAYER_MAX_HEARTS;
    this.invulnUntil = -1;
    this.lastCastAt = -999;

    if (this.salamander) {
      this.salamander.setPosition(SALA_START_X, FLOOR_Y);
      this.salamander.setVisible(true).setActive(true);
      this.salamander.clearTint();
      this.salamander.play(ANIM.salaIdle, true);
    }
    this.margo?.play(ANIM.margoIdle, true);
    this.hud.showBanner(SC_TUTORIAL_BANNER, 5000);
  }

  private spawnSpell(): void {
    const dir = this.facing;
    const sprite = this.add
      .sprite(this.player.x + dir * 14, FLOOR_Y - 22, ATLAS.vfx, 'impedimenta_0')
      .setDepth(26);
    sprite.setFlipX(dir < 0);
    sprite.play(ANIM.vfxImpedimenta);
    sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      if (sprite.active) {
        sprite.anims.stop();
        sprite.setFrame('impedimenta_1');
      }
    });
    this.projectiles.push({ kind: 'spell', sprite, dir, speed: 380, life: 0.6 });
  }

  private spawnEmber(dir: 1 | -1): void {
    const sala = this.salamander;
    const startX = sala ? sala.x + dir * 12 : 320;
    const sprite = this.add
      .sprite(startX, FLOOR_Y - 16, ATLAS.vfx, 'ember_0')
      .setOrigin(9 / 16, 8 / 16)
      .setDepth(26);
    sprite.play(ANIM.vfxEmber);
    this.projectiles.push({ kind: 'ember', sprite, dir, speed: 140, life: 2.0 });
  }

  private updateCombat(time: number, dt: number): void {
    const sala = this.salamander;

    for (const p of [...this.projectiles]) {
      if (!p.sprite.active) {
        continue;
      }
      p.sprite.x += p.dir * p.speed * dt;
      p.life -= dt;

      if (!this.combatActive) {
        p.sprite.destroy();
        continue;
      }

      if (p.kind === 'spell') {
        if (
          sala &&
          sala.visible &&
          this.salamanderHp > 0 &&
          Math.abs(p.sprite.x - sala.x) <= 22
        ) {
          p.sprite.destroy();
          this.hitSalamander(p.dir);
          continue;
        }
      } else if (this.clock >= this.invulnUntil && Math.abs(p.sprite.x - this.player.x) <= 16) {
        p.sprite.destroy();
        this.hitPlayer(p.dir, time);
        continue;
      }

      if (p.life <= 0) {
        p.sprite.destroy();
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.sprite.active && p.life > 0);

    if (!this.combatActive || !sala || this.capturing) {
      return;
    }

    sala.setFlipX(this.player.x < sala.x);

    if (this.attackState === 'spit' && this.battleClock >= this.spitAnimUntil) {
      this.attackState = 'idle';
      if (sala.anims.currentAnim?.key === ANIM.salaSpit) {
        sala.play(ANIM.salaIdle, true);
      }
    }

    if (
      this.attackState === 'idle' &&
      this.battleClock >= this.salaStunUntil &&
      this.salamanderHp > 0 &&
      sala.anims.currentAnim?.key === ANIM.salaHurt
    ) {
      sala.play(ANIM.salaIdle, true);
    }

    if (
      this.battleClock >= this.nextHopAt &&
      this.battleClock >= this.salaStunUntil &&
      this.attackState === 'idle'
    ) {
      this.startHop();
    }

    if (this.attackState === 'idle') {
      if (this.battleClock >= this.nextAttackAt && this.battleClock >= this.salaStunUntil) {
        this.attackState = 'telegraph';
        this.telegraphEndsAt = this.battleClock + 0.5;
        this.nextAttackAt = this.battleClock + 2.4;
        sala.play(ANIM.salaTelegraph, true);
      }
    } else if (this.attackState === 'telegraph' && this.battleClock >= this.telegraphEndsAt) {
      this.attackState = 'spit';
      this.spitAnimUntil = this.battleClock + 0.2;
      sala.play(ANIM.salaSpit, true);
      const dir: 1 | -1 = this.player.x >= sala.x ? 1 : -1;
      this.spawnEmber(dir);
    }
  }

  private startHop(): void {
    const sala = this.salamander;
    if (!sala || this.capturing) {
      return;
    }
    this.nextHopAt = this.battleClock + Phaser.Math.FloatBetween(1.2, 2.0);

    let dir: 1 | -1;
    if (Math.abs(this.player.x - sala.x) <= 48) {
      dir = sala.x >= this.player.x ? 1 : -1;
    } else {
      dir = Math.random() < 0.5 ? 1 : -1;
    }
    const distance = Phaser.Math.Between(40, 72);
    let target = Phaser.Math.Clamp(sala.x + dir * distance, SALA_MIN_X, SALA_MAX_X);
    if (target === sala.x) {
      dir = dir === 1 ? -1 : 1;
      target = Phaser.Math.Clamp(sala.x + dir * distance, SALA_MIN_X, SALA_MAX_X);
    }
    const move = Math.abs(target - sala.x);
    if (move < 4) {
      return;
    }

    sala.play(ANIM.salaHop, true);
    this.salaHopTween?.stop();
    this.salaHopTween = this.tweens.add({
      targets: sala,
      x: target,
      duration: Phaser.Math.Clamp(move * 5.5, 220, 420),
      ease: 'Sine.easeInOut',
      onComplete: () => {
        if (
          sala.active &&
          !this.capturing &&
          this.salamanderHp > 0 &&
          this.attackState === 'idle'
        ) {
          sala.play(ANIM.salaIdle, true);
        }
      },
    });
  }

  private hitSalamander(dir: 1 | -1): void {
    const sala = this.salamander;
    if (!sala || this.salamanderHp <= 0 || this.capturing) {
      return;
    }
    this.salamanderHp -= 1;
    this.playVfxOnce(ANIM.vfxHit, sala.x, FLOOR_Y - 22, 27, 260);

    if (this.attackState === 'telegraph') {
      this.nextAttackAt = this.battleClock + 2.4;
    }
    this.attackState = 'idle';
    this.salaHopTween?.stop();
    this.salaStunUntil = this.battleClock + 0.35;
    this.nextHopAt = Math.max(this.nextHopAt, this.battleClock + 0.8);

    sala.x = Phaser.Math.Clamp(sala.x + dir * 52, SALA_MIN_X, SALA_MAX_X);
    sala.clearTint();
    sala.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    sala.play(ANIM.salaHurt, true);
    this.time.delayedCall(90, () => {
      if (sala.active && !this.capturing) {
        sala.clearTint();
      }
    });

    if (this.salamanderHp <= 0) {
      this.startCapture();
    }
  }

  private hitPlayer(dir: 1 | -1, time: number): void {
    if (!this.combatActive || this.clock < this.invulnUntil) {
      return;
    }
    this.playerHearts = Math.max(0, this.playerHearts - 1);
    this.hud.setHearts(this.playerHearts, true);
    this.hud.shakeHeart(this.playerHearts);
    this.invulnUntil = this.clock + 1.0;

    this.player.x = Phaser.Math.Clamp(this.player.x + dir * 20, this.room.minX, this.room.maxX);
    this.actionLockUntil = time + 200;
    this.player.clearTint();
    this.player.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.player.play(ANIM.playerHurt, true);
    this.time.delayedCall(200, () => {
      if (this.player.active) {
        this.player.clearTint();
      }
    });

    if (this.playerHearts <= 0) {
      this.triggerPlayerDown();
    }
  }

  private triggerPlayerDown(): void {
    if (!this.combatActive) {
      return;
    }
    this.combatActive = false;
    this.locked = true;
    this.hud.hidePrompt();
    this.clearProjectiles();
    this.salaHopTween?.stop();

    this.cameras.main.fadeOut(400, 9, 10, 20);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.player.x = 72;
      this.player.y = FLOOR_Y;
      this.facing = 1;
      this.player.setFlipX(false);
      this.player.clearTint();
      this.actionLockUntil = 0;
      this.player.play(ANIM.playerIdle, true);

      this.playerHearts = PLAYER_MAX_HEARTS;
      this.invulnUntil = -1;
      this.hud.setHearts(this.playerHearts, true);

      const sala = this.salamander;
      if (sala) {
        sala.setPosition(SALA_START_X, FLOOR_Y);
        sala.setVisible(true).setActive(true);
        sala.clearTint();
        sala.setDepth(22);
        sala.play(ANIM.salaIdle, true);
      }
      this.salamanderHp = SALA_MAX_HP;
      this.attackState = 'idle';
      this.battleClock = 0;
      this.nextAttackAt = 1.2;
      this.nextHopAt = Phaser.Math.FloatBetween(1.2, 2.0);
      this.salaStunUntil = 0;
      this.lastCastAt = -999;
      this.resetMovementInput();
      this.playVfxOnce(ANIM.vfxDust, 72, FLOOR_Y - 4, 26, 400);

      this.cameras.main.fadeIn(200, 9, 10, 20);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
        this.locked = false;
        this.combatActive = true;
        this.invulnUntil = this.clock + 1.0;
      });
    });
  }

  private startCapture(): void {
    if (this.capturing) {
      return;
    }
    this.capturing = true;
    this.combatActive = false;
    this.locked = true;
    this.hud.hidePrompt();
    this.hud.hideBanner();
    this.clearProjectiles();
    this.salaHopTween?.stop();
    this.margo?.setFlipX(true);
    this.player.clearTint();
    this.player.play(ANIM.playerIdle, true);

    const sala = this.salamander;
    if (sala) {
      sala.clearTint();
      sala.setDepth(23);
      sala.play(ANIM.salaHop, true);
      this.tweens.add({
        targets: sala,
        x: 576,
        y: 224,
        duration: 600,
        ease: 'Quad.easeOut',
        onComplete: () => {
          sala.setVisible(false);
          sala.setActive(false);
        },
      });
    }

    this.time.delayedCall(420, () => {
      this.margo?.play(ANIM.margoAction, true);
    });
    this.time.delayedCall(700, () => {
      this.jar.setFrame('brass_jar_closed');
    });
    this.time.delayedCall(1200, () => {
      this.startD2();
    });
  }

  private startD2(): void {
    this.startScript('D2', {
      onEnd: (ending) => {
        if (ending === 'D2') {
          this.finishD2();
        }
      },
    });
  }

  private finishD2(): void {
    gameState.sal_captured = true;
    gameState.stage = Stage.S4_RETURN;
    this.battleHudVisible = false;
    this.combatActive = false;
    this.capturing = false;
    this.locked = false;
    this.jar.setFrame('brass_jar_closed');
    this.margo?.setFlipX(true);
    this.margo?.play(ANIM.margoIdle, true);
    this.player.play(ANIM.playerIdle, true);
  }

  private clearProjectiles(): void {
    for (const p of this.projectiles) {
      if (p.sprite.active) {
        p.sprite.destroy();
      }
    }
    this.projectiles = [];
  }
}
