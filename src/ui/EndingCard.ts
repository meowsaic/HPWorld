import Phaser from 'phaser';
import { ATLAS } from '../assets/animations';
import { COLORS, UI_FONT_FAMILY, UI_FONT_SIZE } from '../data/world';

/** 通关卡：480x240，位于 (80, 60)。 */
export class EndingCard {
  private readonly root: Phaser.GameObjects.Container;
  private readonly timeText: Phaser.GameObjects.Text;
  private readonly tierText: Phaser.GameObjects.Text;
  private readonly itemText: Phaser.GameObjects.Text;
  private open = false;

  constructor(scene: Phaser.Scene) {
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(190).setVisible(false);

    const dim = scene.add.rectangle(0, 0, 640, 360, 0x090a14, 0.5).setOrigin(0, 0);
    const panel = scene.add.image(80, 60, ATLAS.ui, 'ending_panel').setOrigin(0, 0);

    const style = {
      fontFamily: UI_FONT_FAMILY,
      fontSize: `${UI_FONT_SIZE}px`,
      color: COLORS.body,
    } as const;

    const title = scene.add.text(108, 128, '切片完成 · 地窖里的火蜥蜴', {
      ...style,
      color: COLORS.warmName,
    });
    this.timeText = scene.add.text(108, 148, '', style);
    this.tierText = scene.add.text(108, 168, '', style);
    this.itemText = scene.add.text(108, 188, '获得            治疗疖子药水 ×1', style);
    const continueText = scene.add.text(108, 228, '[E] 再逛一会儿', style);
    const titleText = scene.add.text(108, 248, '[R] 回到标题', style);

    this.root.add([
      dim,
      panel,
      title,
      this.timeText,
      this.tierText,
      this.itemText,
      continueText,
      titleText,
    ]);
  }

  isOpen(): boolean {
    return this.open;
  }

  show(timeText: string, tierLabel: string): void {
    this.open = true;
    this.timeText.setText(`用时            ${timeText}`);
    this.tierText.setText(`与玛戈的默契    ${tierLabel}`);
    this.root.setVisible(true);
  }

  hide(): void {
    this.open = false;
    this.root.setVisible(false);
  }
}
