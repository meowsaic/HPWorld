import Phaser from 'phaser';
import { ART_ROOT, ATLAS, createAnimations } from '../assets/animations';
import { COLORS, UI_FONT_FAMILY, UI_FONT_SIZE } from '../data/world';

/** 启动场景：加载 P0 素材、注册动画，然后进入标题界面。 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    const { width, height } = this.scale;
    const barWidth = 240;
    const barHeight = 16;
    const barX = Math.floor((width - barWidth) / 2);
    const barY = Math.floor(height / 2);

    const frame = this.add.graphics();
    frame.lineStyle(4, 0xe0b64a, 1);
    frame.strokeRect(barX - 4, barY - 4, barWidth + 8, barHeight + 8);

    const bar = this.add.graphics();
    const label = this.add
      .text(width / 2, barY - 32, 'Loading...', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.warmName,
      })
      .setOrigin(0.5);

    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => {
      bar.clear();
      bar.fillStyle(0xe0b64a, 1);
      bar.fillRect(barX, barY, Math.floor(barWidth * value), barHeight);
    });

    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      bar.destroy();
      frame.destroy();
      label.destroy();
    });

    this.load.atlas(
      ATLAS.player,
      `${ART_ROOT}/characters/player.png`,
      `assets/atlas/player.json`,
    );
    this.load.atlas(
      ATLAS.margo,
      `${ART_ROOT}/characters/margo.png`,
      `assets/atlas/margo.json`,
    );
    this.load.atlas(
      ATLAS.salamander,
      `${ART_ROOT}/characters/salamander.png`,
      `assets/atlas/salamander.json`,
    );
    this.load.atlas(
      ATLAS.tilesCommonRoom,
      `${ART_ROOT}/tiles/tiles_commonroom.png`,
      `assets/atlas/tiles_commonroom.json`,
    );
    this.load.atlas(
      ATLAS.tilesCorridor,
      `${ART_ROOT}/tiles/tiles_corridor.png`,
      `assets/atlas/tiles_corridor.json`,
    );
    this.load.atlas(
      ATLAS.tilesStoreroom,
      `${ART_ROOT}/tiles/tiles_storeroom.png`,
      `assets/atlas/tiles_storeroom.json`,
    );
    this.load.atlas(
      ATLAS.propsCommonRoom,
      `${ART_ROOT}/props/props_commonroom.png`,
      `assets/atlas/props_commonroom.json`,
    );
    this.load.atlas(
      ATLAS.propsCorridor,
      `${ART_ROOT}/props/props_corridor.png`,
      `assets/atlas/props_corridor.json`,
    );
    this.load.atlas(
      ATLAS.propsStoreroom,
      `${ART_ROOT}/props/props_storeroom.png`,
      `assets/atlas/props_storeroom.json`,
    );
    this.load.atlas(ATLAS.vfx, `${ART_ROOT}/vfx/vfx.png`, `assets/atlas/vfx.json`);
    this.load.atlas(ATLAS.ui, `${ART_ROOT}/ui/ui.png`, `assets/atlas/ui.json`);
    this.load.image(
      ATLAS.overlayEvening,
      `${ART_ROOT}/overlays/overlay_commonroom_evening.png`,
    );
  }

  create(): void {
    createAnimations(this);
    this.scene.start('Title');
  }
}
