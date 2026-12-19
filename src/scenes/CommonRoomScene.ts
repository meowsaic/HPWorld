import Phaser from 'phaser';
import { Stage, isEveningStage } from '../data/stages';
import { gameState } from '../systems/GameState';
import { RoomScene } from './RoomScene';
import { buildCommonRoomArt } from './roomArt';

/** 场景 A：斯莱特林公共休息室（1280x360，清晨/傍晚复用）。 */
export class CommonRoomScene extends RoomScene {
  private squid?: Phaser.GameObjects.Image;

  constructor() {
    super('CommonRoom', 'common_room');
  }

  protected onBeforeBuild(): void {
    // 从走廊返回且处于 S4 时，进入傍晚阶段
    if (gameState.stage === Stage.S4_RETURN) {
      gameState.stage = Stage.S5_EVENING;
    }
  }

  protected buildWorld(): void {
    const art = buildCommonRoomArt(this, isEveningStage(gameState.stage));
    this.squid = art.squid;
  }

  protected onEndingStart(): void {
    const squid = this.squid;
    if (!squid) {
      return;
    }
    squid.setVisible(true);
    squid.setPosition(1024, 164);
    this.tweens.add({
      targets: squid,
      x: 832,
      duration: 3000,
      ease: 'Sine.easeInOut',
      onComplete: () => squid.setVisible(false),
    });
  }
}
