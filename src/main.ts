import Phaser from 'phaser';
import { gameConfig } from './gameConfig';

async function loadPixelFont(): Promise<void> {
  if (!('FontFace' in window) || !('fonts' in document)) {
    return;
  }
  try {
    const fontUrl = `${import.meta.env.BASE_URL}assets/art/fonts/unifont-16.0.04.otf`;
    const face = new FontFace('Unifont', `url("${fontUrl}") format("opentype")`);
    await face.load();
    document.fonts.add(face);
    await document.fonts.ready;
  } catch (error) {
    console.warn('Unifont 加载失败，将使用等宽字体回退', error);
  }
}

async function boot(): Promise<void> {
  await loadPixelFont();

  const game = new Phaser.Game(gameConfig);

  if (import.meta.env.DEV) {
    (window as unknown as { __HPWORLD_GAME__?: Phaser.Game }).__HPWORLD_GAME__ = game;
  }

  // 窗口尺寸变化时重新计算最大整数缩放倍率
  game.scale.on(Phaser.Scale.Events.RESIZE, () => {
    if (game.scale.getMaxZoom() !== game.scale.zoom) {
      game.scale.setMaxZoom();
    }
  });

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      game.destroy(true);
    });
  }
}

void boot();
