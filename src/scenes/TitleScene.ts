import Phaser from 'phaser';
import { ATLAS } from '../assets/animations';
import { COLORS, UI_FONT_FAMILY, UI_FONT_SIZE } from '../data/world';
import { gameState } from '../systems/GameState';
import { buildTitleBackdrop } from './roomArt';

/** 标题界面：复用场景 A 傍晚背景压暗 + 标题字。 */
export class TitleScene extends Phaser.Scene {
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private armedAt = 0;
  private starting = false;

  constructor() {
    super('Title');
  }

  create(): void {
    buildTitleBackdrop(this);

    this.add.image(320, 108, ATLAS.ui, 'title_logo').setOrigin(0.5, 0.5).setDepth(60);

    const startText = this.add
      .text(320, 220, '按 E / Enter 开始', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.body,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(60)
      .setShadow(1, 1, COLORS.ink, 0, false, true);

    this.tweens.add({
      targets: startText,
      alpha: 0.35,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(320, 258, 'A/D 移动 · E 交互 · J 障碍咒 · Esc 暂停', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.narration,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(60)
      .setShadow(1, 1, COLORS.ink, 0, false, true);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('Keyboard input is not available');
    }
    this.keyE = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keyEnter = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.armedAt = this.time.now + 200;
    this.starting = false;

    this.cameras.main.fadeIn(250, 9, 10, 20);
  }

  update(time: number): void {
    const pressed = Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keyEnter);
    if (!pressed || this.starting || time < this.armedAt) {
      return;
    }
    this.starting = true;
    gameState.reset();
    gameState.timerRunning = true;
    this.scene.start('CommonRoom', { spawnX: 336, facing: 1 });
  }
}
