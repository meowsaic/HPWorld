import { Stage } from './stages';
import { DOOR_RADIUS, INTERACT_RADIUS } from './world';
import type { GameState } from '../systems/GameState';
import type { RoomId } from './rooms';

export type InteractionKind =
  | 'text'
  | 'notice'
  | 'exit'
  | 'window'
  | 'wall'
  | 'st_door'
  | 'margo';

export interface InteractionDef {
  id: string;
  room: RoomId;
  x: number;
  radius: number;
  /** 交互提示气泡的底边参考 y（物件顶部附近）。 */
  promptY: number;
  kind: InteractionKind;
  enabled: (state: GameState) => boolean;
  getPrompt: (state: GameState) => string;
  getText?: (state: GameState) => string;
}

const always = (): boolean => true;
const lateStage = (state: GameState): boolean =>
  state.stage === Stage.S4_RETURN ||
  state.stage === Stage.S5_EVENING ||
  state.stage === Stage.S6_COMPLETE;

export const INTERACTIONS: InteractionDef[] = [
  // 场景 A：斯莱特林公共休息室
  {
    id: 'cr_dorm',
    room: 'common_room',
    x: 84,
    radius: INTERACT_RADIUS,
    promptY: 128,
    kind: 'text',
    enabled: always,
    getPrompt: () => '查看',
    getText: () => '楼梯通向二年级宿舍。现在上去也没什么可做的。',
  },
  {
    id: 'cr_fireplace',
    room: 'common_room',
    x: 288,
    radius: 48,
    promptY: 160,
    kind: 'text',
    enabled: always,
    getPrompt: () => '烤烤火',
    getText: (state) => {
      if (state.stage === Stage.S6_COMPLETE) {
        return '炉火把影子拉得很长。今天这个时间，休息室里没几个人。';
      }
      if (state.stage === Stage.S5_EVENING) {
        return '炉火比早上更旺了。';
      }
      return '炉火噼啪作响，把石墙烘出一小圈暖意。';
    },
  },
  {
    id: 'cr_sofa',
    room: 'common_room',
    x: 600,
    radius: DOOR_RADIUS,
    promptY: 216,
    kind: 'text',
    enabled: always,
    getPrompt: () => '看看',
    getText: () =>
      '墨绿色的皮沙发上留着昨夜的温度。挂毯上的中世纪斯莱特林们正忙着互相授予勋章。',
  },
  {
    id: 'cr_chess',
    room: 'common_room',
    x: 720,
    radius: INTERACT_RADIUS,
    promptY: 208,
    kind: 'text',
    enabled: always,
    getPrompt: () => '看看棋局',
    getText: () => '棋盘上的棋子正在休战。一枚黑骑士警惕地瞪了你一眼。',
  },
  {
    id: 'cr_window',
    room: 'common_room',
    x: 928,
    radius: 56,
    promptY: 104,
    kind: 'window',
    enabled: always,
    getPrompt: (state) =>
      state.stage === Stage.S5_EVENING ? '在窗前待一会儿' : '望向湖面',
    getText: (state) =>
      state.stage === Stage.S6_COMPLETE
        ? '巨乌贼已经游远了。湖水里只剩下一盏绿色的灯光。'
        : '绿色的湖水贴着窗玻璃，一串气泡缓缓升上去。远处好像有什么大东西翻了个身。',
  },
  {
    id: 'cr_notice',
    room: 'common_room',
    x: 1128,
    radius: INTERACT_RADIUS,
    promptY: 152,
    kind: 'notice',
    enabled: always,
    getPrompt: () => '查看公告栏',
  },
  {
    id: 'cr_exit',
    room: 'common_room',
    x: 1216,
    radius: DOOR_RADIUS,
    promptY: 128,
    kind: 'exit',
    enabled: always,
    getPrompt: () => '推开石门',
  },

  // 场景 B：地窖走廊
  {
    id: 'co_stairs',
    room: 'dungeon_corridor',
    x: 88,
    radius: 48,
    promptY: 64,
    kind: 'text',
    enabled: always,
    getPrompt: () => '看看石阶',
    getText: () => '石阶向上通往门厅，大厅就在门厅另一侧。今天先不去了。',
  },
  {
    id: 'co_wall',
    room: 'dungeon_corridor',
    x: 240,
    radius: DOOR_RADIUS,
    promptY: 128,
    kind: 'wall',
    enabled: always,
    getPrompt: () => '对石墙说话',
  },
  {
    id: 'co_tapestry',
    room: 'dungeon_corridor',
    x: 480,
    radius: INTERACT_RADIUS,
    promptY: 128,
    kind: 'text',
    enabled: always,
    getPrompt: () => '看看挂毯',
    getText: () =>
      '一幅褪色的挂毯：一位斯莱特林用蛇语让一头毒角兽安静下来。线脚已经松了。',
  },
  {
    id: 'co_armor',
    room: 'dungeon_corridor',
    x: 736,
    radius: INTERACT_RADIUS,
    promptY: 192,
    kind: 'text',
    enabled: always,
    getPrompt: () => '看看盔甲',
    getText: () => '一套积灰的盔甲。你经过时，它的头盔好像微微偏了一下。',
  },
  {
    id: 'co_basin',
    room: 'dungeon_corridor',
    x: 976,
    radius: 48,
    promptY: 136,
    kind: 'text',
    enabled: always,
    getPrompt: () => '看看水槽',
    getText: () => '石像鬼的嘴里滴着冰水，在石槽里敲出规律的声响。',
  },
  {
    id: 'co_potions_door',
    room: 'dungeon_corridor',
    x: 1296,
    radius: DOOR_RADIUS,
    promptY: 136,
    kind: 'text',
    enabled: always,
    getPrompt: () => '查看教室门',
    getText: () =>
      '门锁着。门缝里渗出冷掉的甘草味，还有极轻的咕嘟声。今天没有魔药课。',
  },
  {
    id: 'co_storeroom_door',
    room: 'dungeon_corridor',
    x: 1824,
    radius: DOOR_RADIUS,
    promptY: 160,
    kind: 'text',
    enabled: always,
    getPrompt: () => '查看',
    getText: (state) =>
      state.stage === Stage.S1_CORRIDOR
        ? '门缝里透出橙红色的光，还有一股硫磺味。里面有什么东西在动。'
        : '玛戈还在里面收拾。她说过数完第二遍就回宿舍。',
  },

  // 场景 C：旧魔药储藏室
  {
    id: 'st_door',
    room: 'old_storeroom',
    x: 32,
    radius: 48,
    promptY: 160,
    kind: 'st_door',
    enabled: (state) =>
      state.stage === Stage.S3_CAPTURE ||
      state.stage === Stage.S4_RETURN ||
      state.stage === Stage.S5_EVENING ||
      state.stage === Stage.S6_COMPLETE,
    getPrompt: () => '回到走廊',
  },
  {
    id: 'st_brazier',
    room: 'old_storeroom',
    x: 280,
    radius: 48,
    promptY: 188,
    kind: 'text',
    enabled: lateStage,
    getPrompt: () => '看看火盆',
    getText: () => '铜火盆里的炭还温着。火蜥蜴留下的那点火星，已经熄了。',
  },
  {
    id: 'st_shelf',
    room: 'old_storeroom',
    x: 140,
    radius: 48,
    promptY: 144,
    kind: 'text',
    enabled: lateStage,
    getPrompt: () => '看看木架',
    getText: () => '架子上排着泡在药水里的东西。第三层那瓶绿色的，你决定不碰。',
  },
  {
    id: 'st_crate',
    room: 'old_storeroom',
    x: 448,
    radius: 48,
    promptY: 208,
    kind: 'text',
    enabled: lateStage,
    getPrompt: () => '看看木箱',
    getText: () => '破了个洞的木箱。标签上写着：火蜥蜴 ×3（活体）。',
  },
  {
    id: 'st_margo',
    room: 'old_storeroom',
    x: 576,
    radius: DOOR_RADIUS,
    promptY: 192,
    kind: 'margo',
    enabled: lateStage,
    getPrompt: () => '和玛戈说话',
  },
];

export const NOTICE_PANEL_TEXT = [
  '本 周 口 令',
  '   Ambition',
  '   —— 入口石墙 · 口令每两周更换',
  '',
  '失 物 招 领',
  '   左手手套一只（只有左手）。',
  '   失主请到地窖走廊认领。',
  '',
  '提 醒',
  '   旧储藏室本周由教授清点上锁，',
  '   非上课时间请勿入内。',
].join('\n');
