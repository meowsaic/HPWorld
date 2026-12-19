import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './data/world';
import { BootScene } from './scenes/BootScene';
import { CommonRoomScene } from './scenes/CommonRoomScene';
import { CorridorScene } from './scenes/CorridorScene';
import { StoreroomScene } from './scenes/StoreroomScene';
import { TitleScene } from './scenes/TitleScene';

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#090a14',
  render: {
    // Phaser 4：pixelArt 自动关闭抗锯齿并将 roundPixels 置为 true
    pixelArt: true,
    roundPixels: true,
  },
  scale: {
    // NONE + MAX_ZOOM：窗口内最大整数倍缩放并居中
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    zoom: Phaser.Scale.MAX_ZOOM,
  },
  scene: [BootScene, TitleScene, CommonRoomScene, CorridorScene, StoreroomScene],
};
