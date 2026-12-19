import Phaser from 'phaser';
import { ATLAS } from '../assets/animations';
import { COLORS, UI_FONT_FAMILY, UI_FONT_SIZE } from '../data/world';

/** 目标文字、心形 HUD、交互提示气泡、教学横幅、获得物品提示。 */
export class Hud {
  private readonly scene: Phaser.Scene;
  private readonly goalText: Phaser.GameObjects.Text;
  private readonly hearts: Phaser.GameObjects.Image[] = [];
  private readonly prompt: Phaser.GameObjects.Container;
  private readonly promptKey: Phaser.GameObjects.Image;
  private readonly promptText: Phaser.GameObjects.Text;
  private readonly banner: Phaser.GameObjects.Container;
  private readonly bannerText: Phaser.GameObjects.Text;
  private readonly toast: Phaser.GameObjects.Container;
  private readonly toastText: Phaser.GameObjects.Text;
  private bannerTimer?: Phaser.Time.TimerEvent;
  private toastTimer?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.goalText = scene.add
      .text(16, 12, '', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.body,
        lineSpacing: 4,
      })
      .setScrollFactor(0)
      .setDepth(120)
      .setShadow(1, 1, COLORS.ink, 0, false, true)
      .setVisible(false);

    for (let i = 0; i < 3; i++) {
      this.hearts.push(
        scene.add
          .image(16 + i * 20, 16, ATLAS.ui, 'heart_empty')
          .setOrigin(0, 0)
          .setScrollFactor(0)
          .setDepth(121)
          .setVisible(false),
      );
    }

    this.prompt = scene.add.container(0, 0).setDepth(70).setVisible(false);
    this.promptKey = scene.add
      .image(0, 0, ATLAS.ui, 'prompt_key_e')
      .setOrigin(0.5, 1);
    this.promptText = scene.add
      .text(0, -2, '', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.body,
      })
      .setOrigin(0, 1)
      .setShadow(1, 1, COLORS.ink, 0, false, true);
    this.prompt.add([this.promptKey, this.promptText]);

    this.banner = scene.add.container(40, 324).setScrollFactor(0).setDepth(140).setVisible(false);
    const bannerBg = scene.add.image(0, 0, ATLAS.ui, 'banner_bg').setOrigin(0, 0);
    this.bannerText = scene.add
      .text(280, 14, '', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.body,
      })
      .setOrigin(0.5, 0.5);
    this.banner.add([bannerBg, this.bannerText]);

    this.toast = scene.add.container(150, 72).setScrollFactor(0).setDepth(150).setVisible(false);
    const toastBg = scene.add
      .rectangle(0, 0, 344, 40, 0x10141f, 0.92)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0xa8b5b2, 0.8);
    const toastIcon = scene.add.image(16, 0, ATLAS.ui, 'item_cure').setOrigin(0, 0.5);
    this.toastText = scene.add
      .text(58, 0, '', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.warmName,
      })
      .setOrigin(0, 0.5);
    this.toast.add([toastBg, toastIcon, this.toastText]);
  }

  setGoal(text: string, visible: boolean): void {
    if (this.goalText.text !== text) {
      this.goalText.setText(text);
    }
    this.goalText.setVisible(visible);
  }

  setHearts(count: number, visible: boolean): void {
    for (let i = 0; i < this.hearts.length; i++) {
      const heart = this.hearts[i];
      heart.setFrame(i < count ? 'heart_full' : 'heart_empty');
      heart.setVisible(visible);
    }
  }

  shakeHeart(index: number): void {
    const heart = this.hearts[index];
    if (!heart || !heart.visible) {
      return;
    }
    this.scene.tweens.add({
      targets: heart,
      x: heart.x + 2,
      duration: 50,
      yoyo: true,
      repeat: 1,
      onComplete: () => {
        heart.x = 16 + index * 20;
      },
    });
  }

  showPrompt(worldX: number, promptBottomY: number, verb: string): void {
    if (this.promptText.text !== verb) {
      this.promptText.setText(verb);
    }
    const textWidth = this.promptText.width;
    const totalWidth = 24 + 4 + textWidth;
    this.promptKey.setX(-totalWidth / 2 + 12);
    this.promptText.setX(-totalWidth / 2 + 28);
    const y = Math.max(promptBottomY - 8, 30);
    this.prompt.setPosition(worldX, y).setVisible(true);
  }

  hidePrompt(): void {
    this.prompt.setVisible(false);
  }

  showBanner(text: string, durationMs: number): void {
    this.bannerTimer?.remove(false);
    this.bannerText.setText(text);
    this.banner.setVisible(true);
    this.bannerTimer = this.scene.time.delayedCall(durationMs, () => {
      this.banner.setVisible(false);
    });
  }

  hideBanner(): void {
    this.bannerTimer?.remove(false);
    this.bannerTimer = undefined;
    this.banner.setVisible(false);
  }

  showItemToast(text: string, durationMs = 1500): void {
    this.toastTimer?.remove(false);
    this.toastText.setText(text);
    this.toast.setVisible(true);
    this.toastTimer = this.scene.time.delayedCall(durationMs, () => {
      this.toast.setVisible(false);
    });
  }
}
