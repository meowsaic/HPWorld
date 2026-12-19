import Phaser from 'phaser';
import { ANIM } from '../assets/animations';
import { D1_TUTORIAL_HINT } from '../data/dialogue';
import { Stage } from '../data/stages';
import { gameState } from '../systems/GameState';
import { RoomScene } from './RoomScene';
import { buildCorridorArt } from './roomArt';

/** 场景 B：地窖走廊（1920x360）。 */
export class CorridorScene extends RoomScene {
  private entryWallOpen?: Phaser.GameObjects.Image;
  private d1Started = false;

  constructor() {
    super('Corridor', 'dungeon_corridor');
  }

  protected onBeforeBuild(): void {
    this.d1Started = false;
    if (gameState.stage === Stage.S0_MORNING) {
      gameState.stage = Stage.S1_CORRIDOR;
    }
  }

  protected buildWorld(): void {
    const art = buildCorridorArt(this);
    this.entryWallOpen = art.entryWallOpen;
    if (gameState.stage === Stage.S1_CORRIDOR && !gameState.margo_met) {
      this.addMargo(1664, -1);
    }
  }

  protected onUpdate(_time: number, _dt: number): void {
    if (
      gameState.stage === Stage.S1_CORRIDOR &&
      !gameState.margo_met &&
      !this.d1Started &&
      this.player.x >= 1568
    ) {
      this.startD1();
    }
  }

  protected onWallOpened(): void {
    this.locked = true;
    this.entryWallOpen?.setVisible(true);
    this.playVfxOnce(ANIM.vfxDust, 240, 248, 26, 450);
    this.time.delayedCall(450, () => {
      this.transitionTo('CommonRoom', { spawnX: 1176, facing: -1 });
    });
  }

  private startD1(): void {
    this.d1Started = true;
    this.locked = true;
    this.hud.hidePrompt();

    if (this.margo) {
      this.margo.setFlipX(this.player.x < this.margo.x);
    }

    this.startScript('D1', {
      onEnd: (ending) => {
        if (ending === 'D1') {
          this.finishD1();
        } else {
          this.locked = false;
        }
      },
    });
  }

  private finishD1(): void {
    gameState.margo_met = true;
    gameState.stage = Stage.S2_QUEST_ACCEPTED;
    this.locked = true;
    this.hud.showBanner(D1_TUTORIAL_HINT, 5000);

    const margo = this.margo;
    const enterStoreroom = (): void => {
      this.transitionTo('Storeroom', { spawnX: 72, facing: 1 });
    };

    if (!margo) {
      this.time.delayedCall(400, enterStoreroom);
      return;
    }

    margo.setFlipX(false);
    margo.play(ANIM.margoWalk, true);
    this.tweens.add({
      targets: margo,
      x: 1824,
      duration: 700,
      ease: 'Linear',
      onComplete: () => {
        margo.play(ANIM.margoAction, true);
        this.time.delayedCall(350, enterStoreroom);
      },
    });
  }
}
