import Phaser from 'phaser';
import { ATLAS } from '../assets/animations';
import { COLORS, UI_FONT_FAMILY, UI_FONT_SIZE } from '../data/world';

const MENU_OPTIONS = ['继续', '操作说明', '回到标题'] as const;
const HELP_LINES = [
  'A/D 或 ←/→  移动',
  'E/Space/Enter  交互·推进',
  'W/S 或 ↑/↓  选择 · 1-4 直选',
  'J  障碍咒（仅战斗）',
  'Esc  暂停 / 返回',
].join('\n');

export type PauseAction = 'continue' | 'title' | 'none';

/** 暂停菜单：336x192，位于 (152, 84)。 */
export class PauseMenu {
  private readonly root: Phaser.GameObjects.Container;
  private readonly title: Phaser.GameObjects.Text;
  private readonly optionTexts: Phaser.GameObjects.Text[] = [];
  private readonly cursor: Phaser.GameObjects.Image;
  private readonly helpText: Phaser.GameObjects.Text;
  private readonly helpHint: Phaser.GameObjects.Text;
  private open = false;
  private mode: 'menu' | 'help' = 'menu';
  private selected = 0;

  constructor(scene: Phaser.Scene) {
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(180).setVisible(false);

    const dim = scene.add.rectangle(0, 0, 640, 360, 0x090a14, 0.65).setOrigin(0, 0);
    const frame = scene.add.graphics();
    frame.fillStyle(0x10141f, 0.97);
    frame.fillRect(152, 84, 336, 192);
    frame.lineStyle(2, 0xa8b5b2, 1);
    frame.strokeRect(152, 84, 336, 192);
    frame.lineStyle(1, 0x25562e, 1);
    frame.strokeRect(157, 89, 326, 182);

    this.title = scene.add
      .text(320, 108, '暂停', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.body,
      })
      .setOrigin(0.5, 0.5);

    for (let i = 0; i < MENU_OPTIONS.length; i++) {
      this.optionTexts.push(
        scene.add
          .text(196, 158 + i * 26, MENU_OPTIONS[i], {
            fontFamily: UI_FONT_FAMILY,
            fontSize: `${UI_FONT_SIZE}px`,
            color: COLORS.body,
          })
          .setOrigin(0, 0.5),
      );
    }

    this.cursor = scene.add.image(172, 150, ATLAS.ui, 'cursor').setOrigin(0, 0);

    this.helpText = scene.add
      .text(172, 132, HELP_LINES, {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.body,
        lineSpacing: 6,
      })
      .setOrigin(0, 0)
      .setVisible(false);

    this.helpHint = scene.add
      .text(320, 258, '按 E / Esc 返回', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.narration,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.root.add([dim, frame, this.title, ...this.optionTexts, this.cursor, this.helpText, this.helpHint]);
  }

  isOpen(): boolean {
    return this.open;
  }

  show(): void {
    this.open = true;
    this.mode = 'menu';
    this.selected = 0;
    this.root.setVisible(true);
    this.sync();
  }

  hide(): void {
    this.open = false;
    this.root.setVisible(false);
  }

  move(direction: number): void {
    if (!this.open || this.mode !== 'menu') {
      return;
    }
    const count = MENU_OPTIONS.length;
    this.selected = (this.selected + direction + count) % count;
    this.sync();
  }

  confirm(): PauseAction {
    if (!this.open) {
      return 'none';
    }
    if (this.mode === 'help') {
      this.mode = 'menu';
      this.sync();
      return 'none';
    }
    if (this.selected === 0) {
      return 'continue';
    }
    if (this.selected === 1) {
      this.mode = 'help';
      this.sync();
      return 'none';
    }
    return 'title';
  }

  /** 返回 true 表示 Esc 已被帮助页消费；false 表示应关闭暂停菜单。 */
  back(): boolean {
    if (!this.open) {
      return false;
    }
    if (this.mode === 'help') {
      this.mode = 'menu';
      this.sync();
      return true;
    }
    return false;
  }

  private sync(): void {
    const menuMode = this.mode === 'menu';
    this.title.setText(menuMode ? '暂停' : '操作说明');
    for (const text of this.optionTexts) {
      text.setVisible(menuMode);
    }
    this.cursor.setVisible(menuMode);
    this.cursor.setPosition(172, 150 + this.selected * 26);
    this.helpText.setVisible(!menuMode);
    this.helpHint.setVisible(!menuMode);
  }
}
