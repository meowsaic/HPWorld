import Phaser from 'phaser';
import { ATLAS } from '../assets/animations';
import { NOTICE_PANEL_TEXT } from '../data/interactions';
import { COLORS, UI_FONT_FAMILY, UI_FONT_SIZE } from '../data/world';

/** 公告栏面板：544x264，位于 (48, 48)。 */
export class NoticePanel {
  private readonly panel: Phaser.GameObjects.Image;
  private readonly body: Phaser.GameObjects.Text;
  private readonly hint: Phaser.GameObjects.Text;
  private open = false;

  constructor(scene: Phaser.Scene) {
    this.panel = scene.add
      .image(48, 48, ATLAS.ui, 'notice_panel')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(160)
      .setVisible(false);
    this.body = scene.add
      .text(76, 72, NOTICE_PANEL_TEXT, {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: '#341c27',
        lineSpacing: 4,
      })
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(161)
      .setVisible(false);
    this.hint = scene.add
      .text(320, 314, '按 E 关闭', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.narration,
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(161)
      .setShadow(1, 1, COLORS.ink, 0, false, true)
      .setVisible(false);
  }

  isOpen(): boolean {
    return this.open;
  }

  show(): void {
    this.open = true;
    this.panel.setVisible(true);
    this.body.setVisible(true);
    this.hint.setVisible(true);
  }

  hide(): void {
    this.open = false;
    this.panel.setVisible(false);
    this.body.setVisible(false);
    this.hint.setVisible(false);
  }
}
