/** 逻辑分辨率 640x360（16:9），窗口按整数倍放大。 */
export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 360;

/** 瓦片边长与地面行走线。 */
export const TILE_SIZE = 32;
export const FLOOR_Y = 256;

/** 角色移动速度（像素/秒）。 */
export const WALK_SPEED = 150;

/** 交互与输入参数。 */
export const INTERACT_RADIUS = 44;
export const DOOR_RADIUS = 52;
export const INPUT_DEBOUNCE_MS = 150;

/** 相机死区：玩家左右各 96px。 */
export const CAMERA_DEADZONE_WIDTH = 192;

/** UI 字体与布局基准。 */
export const UI_FONT_FAMILY = 'Unifont, monospace';
export const UI_FONT_SIZE = 16;
export const UI_LINE_HEIGHT = 20;

export const DIALOGUE_BOX = {
  x: 16,
  y: 260,
  width: 608,
  height: 92,
  tallY: 240,
  tallHeight: 108,
  corner: 12,
  textX: 34,
  textY: 272,
  textWidth: 576,
  textHeight: 60,
} as const;

export const COLORS = {
  ink: '#090a14',
  body: '#ebede9',
  narration: '#a8b5b2',
  warmName: '#e7d5b3',
  accent: '#a4dddb',
} as const;
