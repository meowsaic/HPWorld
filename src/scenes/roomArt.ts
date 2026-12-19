import Phaser from 'phaser';
import { ANIM, ATLAS } from '../assets/animations';
import { GAME_HEIGHT, GAME_WIDTH, TILE_SIZE } from '../data/world';

function tile(
  scene: Phaser.Scene,
  atlas: string,
  frame: string,
  col: number,
  row: number,
  depth = 0,
): Phaser.GameObjects.Image {
  return scene.add
    .image(col * TILE_SIZE, row * TILE_SIZE, atlas, frame)
    .setOrigin(0, 0)
    .setDepth(depth);
}

function bottomStrip(scene: Phaser.Scene, width: number): void {
  scene.add
    .rectangle(0, 352, width, GAME_HEIGHT - 352, 0x090a14)
    .setOrigin(0, 0)
    .setDepth(1);
}

export interface CommonRoomArt {
  squid: Phaser.GameObjects.Image;
}

export function buildCommonRoomArt(scene: Phaser.Scene, evening: boolean): CommonRoomArt {
  const cols = 40;
  const wallFrames = ['wall_a', 'wall_b', 'wall_c', 'wall_d'];

  // 拱顶与上层墙面
  for (let c = 0; c < cols; c++) {
    tile(scene, ATLAS.tilesCommonRoom, c % 3 === 0 ? 'vault_b' : 'vault_a', c, 0);
    tile(scene, ATLAS.tilesCommonRoom, wallFrames[(c * 3 + 1) % 4], c, 1);
  }

  // 主墙面
  for (let r = 2; r <= 6; r++) {
    for (let c = 0; c < cols; c++) {
      const h = (c * 7 + r * 13 + c * r * 5) % 17;
      let frame = wallFrames[(c + r * 2) % 4];
      if (h === 0) frame = 'wall_damp_a';
      else if (h === 1) frame = 'wall_damp_b';
      else if (h === 2) frame = 'wall_moss';
      else if (h === 3) frame = 'wall_crack';
      tile(scene, ATLAS.tilesCommonRoom, frame, c, r);
    }
  }

  // 墙裙
  for (let c = 0; c < cols; c++) {
    tile(scene, ATLAS.tilesCommonRoom, c % 2 === 0 ? 'wall_base_a' : 'wall_base_b', c, 7);
  }

  // 地面顶面：壁炉前铁格栅 + 墨绿地毯
  for (let c = 0; c < cols; c++) {
    let frame = ['floor_top_a', 'floor_top_b', 'floor_top_c'][(c * 5 + 2) % 3];
    if (c === 7) frame = 'carpet_l';
    else if (c === 8) frame = 'grate';
    else if (c > 8 && c < 33) frame = 'carpet_m';
    else if (c === 33) frame = 'carpet_r';
    tile(scene, ATLAS.tilesCommonRoom, frame, c, 8);
  }
  for (let r = 9; r <= 10; r++) {
    for (let c = 0; c < cols; c++) {
      tile(scene, ATLAS.tilesCommonRoom, (c + r) % 2 === 0 ? 'floor_fill_a' : 'floor_fill_b', c, r);
    }
  }
  bottomStrip(scene, 1280);

  // 高石柱（壁炉两侧与沙发区）
  for (const pillarCol of [5, 13, 22]) {
    tile(scene, ATLAS.tilesCommonRoom, 'pillar_a', pillarCol, 2, 1);
    for (let r = 3; r <= 6; r++) {
      tile(scene, ATLAS.tilesCommonRoom, 'pillar_b', pillarCol, r, 1);
    }
    tile(scene, ATLAS.tilesCommonRoom, 'pillar_c', pillarCol, 7, 1);
  }

  // 宿舍拱门
  scene.add.image(36, 128, ATLAS.propsCommonRoom, 'dorm_arch').setOrigin(0, 0).setDepth(5);

  // 壁炉与炉火
  scene.add
    .image(224, 160, ATLAS.propsCommonRoom, 'fireplace_mantel')
    .setOrigin(0, 0)
    .setDepth(8);
  scene.add
    .sprite(288, 251, ATLAS.propsCommonRoom, 'fire_0')
    .setOrigin(0.5, 1)
    .setDepth(9)
    .play(ANIM.propFire);

  // 高背椅、沙发、棋桌
  scene.add.image(172, 200, ATLAS.propsCommonRoom, 'armchair_a').setOrigin(0, 0).setDepth(10);
  scene.add.image(356, 200, ATLAS.propsCommonRoom, 'armchair_b').setOrigin(0, 0).setDepth(10);
  scene.add.image(520, 216, ATLAS.propsCommonRoom, 'sofa_a').setOrigin(0, 0).setDepth(10);
  scene.add.image(616, 216, ATLAS.propsCommonRoom, 'sofa_b').setOrigin(0, 0).setDepth(10);
  scene.add.image(688, 208, ATLAS.propsCommonRoom, 'table_chess').setOrigin(0, 0).setDepth(11);

  // 挂毯与骷髅置物架
  scene.add.image(508, 112, ATLAS.propsCommonRoom, 'tapestry_a').setOrigin(0, 0).setDepth(4);
  scene.add.image(616, 112, ATLAS.propsCommonRoom, 'tapestry_b').setOrigin(0, 0).setDepth(4);
  scene.add.image(736, 144, ATLAS.propsCommonRoom, 'skull_shelf').setOrigin(0, 0).setDepth(4);

  // 三盏绿灯吊灯
  for (const lampX of [464, 760, 1000]) {
    scene.add
      .sprite(lampX - 16, 64, ATLAS.propsCommonRoom, 'lamp_green_0')
      .setOrigin(0, 0)
      .setDepth(5)
      .play(ANIM.propLamp);
  }

  // 三扇湖景窗：湖景在后、窗框在前，窗间用石柱条遮住缝隙，巨乌贼只在窗洞内可见
  for (const cx of [816, 928, 1040]) {
    scene.add
      .sprite(cx - 40, 112, ATLAS.propsCommonRoom, 'lake_view_0')
      .setOrigin(0, 0)
      .setDepth(4)
      .play(ANIM.propLake);
    scene.add
      .image(cx - 48, 104, ATLAS.propsCommonRoom, 'window_frame')
      .setOrigin(0, 0)
      .setDepth(6);
  }
  for (const gapX of [864, 976]) {
    scene.add.rectangle(gapX, 104, 16, 136, 0x202e37).setOrigin(0, 0).setDepth(7);
    scene.add.rectangle(gapX, 104, 2, 136, 0x394a50).setOrigin(0, 0).setDepth(7);
  }

  const squid = scene.add
    .sprite(1024, 164, ATLAS.propsCommonRoom, 'squid_0')
    .setOrigin(0.5, 0.5)
    .setDepth(5)
    .setVisible(false);
  squid.play(ANIM.propSquid);

  // 公告栏与入口石门（内侧）
  scene.add.image(1096, 152, ATLAS.propsCommonRoom, 'noticeboard').setOrigin(0, 0).setDepth(4);
  scene.add.image(1184, 128, ATLAS.propsCommonRoom, 'entry_wall_open').setOrigin(0, 0).setDepth(5);

  if (evening) {
    scene.add.image(0, 0, ATLAS.overlayEvening).setOrigin(0, 0).setDepth(30);
  }

  return { squid };
}

export function buildCorridorArt(scene: Phaser.Scene): {
  entryWallOpen: Phaser.GameObjects.Image;
} {
  const cols = 60;
  const wallFrames = ['wall_a', 'wall_b', 'wall_c', 'wall_d'];
  const ribCols = new Set([9, 10, 19, 20, 29, 30, 39, 40, 49, 50]);

  for (let c = 0; c < cols; c++) {
    const vault = ['vault_a', 'vault_b', 'vault_c'][(c * 2 + 1) % 3];
    tile(scene, ATLAS.tilesCorridor, vault, c, 0);
    if (ribCols.has(c)) {
      const frame = c % 2 === 1 ? 'arch_rib_l' : 'arch_rib_r';
      tile(scene, ATLAS.tilesCorridor, frame, c, 1);
    } else {
      tile(scene, ATLAS.tilesCorridor, wallFrames[(c * 3 + 2) % 4], c, 1);
    }
  }

  for (let r = 2; r <= 6; r++) {
    for (let c = 0; c < cols; c++) {
      const h = (c * 11 + r * 17 + c * r * 3) % 19;
      let frame = wallFrames[(c * 3 + r) % 4];
      if (h === 0 || h === 1) frame = h === 0 ? 'wall_damp_a' : 'wall_damp_b';
      else if (h === 2 || h === 3) frame = h === 2 ? 'wall_moss_a' : 'wall_moss_b';
      else if (h === 4) frame = 'wall_crack_a';
      else if (h === 5) frame = 'wall_crack_b';
      tile(scene, ATLAS.tilesCorridor, frame, c, r);
    }
  }

  for (let c = 0; c < cols; c++) {
    tile(scene, ATLAS.tilesCorridor, c % 2 === 0 ? 'wall_base_a' : 'wall_base_b', c, 7);
  }

  // 地面顶面：水洼、碎石、右端焦痕
  for (let c = 0; c < cols; c++) {
    let frame = ['floor_top_a', 'floor_top_b', 'floor_top_c'][(c * 3 + 1) % 3];
    if (c === 35) frame = 'puddle_a';
    else if (c === 36) frame = 'puddle_b';
    else if (c === 44 || c === 46) frame = 'rubble_a';
    else if (c === 45) frame = 'rubble_b';
    else if (c === 48 || c === 52 || c === 55 || c === 57) frame = 'scorch_floor_a';
    else if (c === 49 || c === 54 || c === 58) frame = 'scorch_floor_b';
    tile(scene, ATLAS.tilesCorridor, frame, c, 8);
  }
  for (let r = 9; r <= 10; r++) {
    for (let c = 0; c < cols; c++) {
      tile(scene, ATLAS.tilesCorridor, (c + r) % 2 === 0 ? 'floor_fill_a' : 'floor_fill_b', c, r);
    }
  }
  bottomStrip(scene, 1920);

  // 左端上行石阶与路牌
  scene.add.image(24, 64, ATLAS.propsCorridor, 'stairs_up').setOrigin(0, 0).setDepth(5);
  scene.add.image(160, 204, ATLAS.propsCorridor, 'sign_direction').setOrigin(0, 0).setDepth(8);

  // 入口石墙滑开后的通道（初始隐藏）
  const entryWallOpen = scene.add
    .image(208, 128, ATLAS.propsCommonRoom, 'entry_wall_open')
    .setOrigin(0, 0)
    .setDepth(7)
    .setVisible(false);

  // 火把（904 处不点亮）
  for (const torchX of [360, 640, 1220]) {
    scene.add
      .sprite(torchX - 8, 128, ATLAS.propsCorridor, 'torch_lit_0')
      .setOrigin(0, 0)
      .setDepth(5)
      .play(ANIM.propTorch);
  }
  scene.add.image(896, 136, ATLAS.propsCorridor, 'torch_unlit').setOrigin(0, 0).setDepth(5);

  // 挂毯、盔甲、石像鬼水槽
  scene.add.image(448, 128, ATLAS.propsCorridor, 'tapestry_faded').setOrigin(0, 0).setDepth(4);
  scene.add.image(720, 192, ATLAS.propsCorridor, 'armor').setOrigin(0, 0).setDepth(8);
  scene.add.image(944, 136, ATLAS.propsCorridor, 'basin_gargoyle').setOrigin(0, 0).setDepth(4);
  scene.add
    .sprite(968, 190, ATLAS.propsCorridor, 'basin_drip_0')
    .setOrigin(0, 0)
    .setDepth(5)
    .play(ANIM.propDrip);

  // 地面水洼动画（瓦片水洼之外的叠加反光）
  scene.add
    .sprite(1120, 240, ATLAS.propsCorridor, 'puddle_0')
    .setOrigin(0, 0)
    .setDepth(7)
    .play(ANIM.propPuddle);

  // 魔药课教室门与门牌
  scene.add.image(1264, 136, ATLAS.propsCorridor, 'sign_potions').setOrigin(0, 0).setDepth(5);
  scene.add.image(1264, 160, ATLAS.propsCorridor, 'door_potions').setOrigin(0, 0).setDepth(6);

  // 旧储藏室半掩门（门缝火光闪烁）
  scene.add
    .sprite(1792, 160, ATLAS.propsCorridor, 'door_storeroom_ajar_0')
    .setOrigin(0, 0)
    .setDepth(6)
    .play(ANIM.propStoreroomAjar);

  return { entryWallOpen };
}

export interface StoreroomArt {
  jar: Phaser.GameObjects.Image;
}

export function buildStoreroomArt(scene: Phaser.Scene): StoreroomArt {
  const cols = 20;
  const wallFrames = ['wall_a', 'wall_b', 'wall_c'];

  // 天花板木梁
  for (let c = 0; c < cols; c++) {
    let frame = c % 2 === 0 ? 'beam_a' : 'beam_b';
    if (c === 0 || c === cols - 1) frame = 'beam_end';
    tile(scene, ATLAS.tilesStoreroom, frame, c, 0);
  }

  // 暖棕石墙与焦痕
  for (let r = 1; r <= 6; r++) {
    for (let c = 0; c < cols; c++) {
      const h = (c * 5 + r * 7 + c * r * 2) % 13;
      let frame = wallFrames[(c * 2 + r) % 3];
      if (c === 8 && r >= 3 && r <= 4) frame = 'wall_scorch_a';
      else if (c === 9 && r === 4) frame = 'wall_scorch_b';
      else if (c === 13 && r === 5) frame = 'wall_scorch_a';
      else if (c === 14 && r === 5) frame = 'wall_scorch_b';
      else if (h === 0) frame = 'wall_crack';
      tile(scene, ATLAS.tilesStoreroom, frame, c, r);
    }
  }
  for (let c = 0; c < cols; c++) {
    tile(scene, ATLAS.tilesStoreroom, 'wall_base', c, 7);
  }

  // 木地板与焦痕/羊皮纸
  for (let c = 0; c < cols; c++) {
    let frame = ['floor_wood_a', 'floor_wood_b', 'floor_wood_c'][(c * 2 + 1) % 3];
    if (c === 3) frame = 'paper_scrap';
    else if (c === 8) frame = 'scorch_a';
    else if (c === 9) frame = 'scorch_b';
    else if (c === 13) frame = 'scorch_b';
    else if (c === 14) frame = 'scorch_a';
    tile(scene, ATLAS.tilesStoreroom, frame, c, 8);
  }
  for (let r = 9; r <= 10; r++) {
    for (let c = 0; c < cols; c++) {
      tile(scene, ATLAS.tilesStoreroom, 'floor_fill_a', c, r);
    }
  }
  bottomStrip(scene, GAME_WIDTH);

  // 左侧木门（内侧）
  scene.add.image(0, 160, ATLAS.propsCorridor, 'door_storeroom_closed').setOrigin(0, 0).setDepth(6);

  // 药瓶木架、悬挂草药、墙面焦痕
  scene.add.image(92, 144, ATLAS.propsStoreroom, 'shelf_jars').setOrigin(0, 0).setDepth(5);
  scene.add.image(200, 72, ATLAS.propsStoreroom, 'herbs_hanging').setOrigin(0, 0).setDepth(5);
  scene.add.image(312, 132, ATLAS.propsStoreroom, 'scorch_wall_a').setOrigin(0, 0).setDepth(4);
  scene.add.image(432, 148, ATLAS.propsStoreroom, 'scorch_wall_b').setOrigin(0, 0).setDepth(4);

  // 铜火盆与火焰
  scene.add.image(256, 200, ATLAS.propsStoreroom, 'brazier').setOrigin(0, 0).setDepth(8);
  scene.add
    .sprite(280, 228, ATLAS.propsStoreroom, 'brazier_fire_0')
    .setOrigin(0.5, 1)
    .setDepth(9)
    .play(ANIM.propBrazierFire);

  // 麻袋、碎屑、木桶、破洞木箱、右下角杂物
  scene.add.image(320, 224, ATLAS.propsStoreroom, 'sack').setOrigin(0, 0).setDepth(7);
  scene.add.image(312, 240, ATLAS.propsStoreroom, 'floor_debris').setOrigin(0, 0).setDepth(6);
  scene.add.image(392, 208, ATLAS.propsStoreroom, 'barrel').setOrigin(0, 0).setDepth(7);
  scene.add.image(472, 208, ATLAS.propsStoreroom, 'crate_whole').setOrigin(0, 0).setDepth(7);
  scene.add.image(424, 208, ATLAS.propsStoreroom, 'crate_broken').setOrigin(0, 0).setDepth(8);
  scene.add.image(604, 208, ATLAS.propsStoreroom, 'barrel').setOrigin(0, 0).setDepth(7);

  // 黄铜罐（开/关两态），底部落在 y=256，罐口约 y=224
  const jar = scene.add
    .image(560, 224, ATLAS.propsStoreroom, 'brass_jar_open')
    .setOrigin(0, 0)
    .setDepth(21);

  return { jar };
}

/** 标题界面复用场景 A 傍晚画面。 */
export function buildTitleBackdrop(scene: Phaser.Scene): void {
  buildCommonRoomArt(scene, true);
  scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x090a14, 0.55).setOrigin(0, 0).setDepth(50);
}
