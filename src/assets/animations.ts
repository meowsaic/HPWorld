import type Phaser from 'phaser';

export const ATLAS = {
  player: 'player',
  margo: 'margo',
  salamander: 'salamander',
  tilesCommonRoom: 'tiles_commonroom',
  tilesCorridor: 'tiles_corridor',
  tilesStoreroom: 'tiles_storeroom',
  propsCommonRoom: 'props_commonroom',
  propsCorridor: 'props_corridor',
  propsStoreroom: 'props_storeroom',
  vfx: 'vfx',
  ui: 'ui',
  overlayEvening: 'overlay_commonroom_evening',
} as const;

export const ART_ROOT = 'assets/art';

export const ANIM = {
  playerIdle: 'player-idle',
  playerWalk: 'player-walk',
  playerCast: 'player-cast',
  playerHurt: 'player-hurt',
  margoIdle: 'margo-idle',
  margoTalk: 'margo-talk',
  margoWalk: 'margo-walk',
  margoAction: 'margo-action',
  salaIdle: 'sala-idle',
  salaHop: 'sala-hop',
  salaTelegraph: 'sala-telegraph',
  salaSpit: 'sala-spit',
  salaHurt: 'sala-hurt',
  salaCalm: 'sala-calm',
  propFire: 'prop-fire',
  propLake: 'prop-lake',
  propSquid: 'prop-squid',
  propLamp: 'prop-lamp',
  propTorch: 'prop-torch',
  propDrip: 'prop-drip',
  propStoreroomAjar: 'prop-storeroom-ajar',
  propPuddle: 'prop-puddle',
  propBrazierFire: 'prop-brazier-fire',
  vfxImpedimenta: 'vfx-impedimenta',
  vfxEmber: 'vfx-ember',
  vfxHit: 'vfx-hit',
  vfxDust: 'vfx-dust',
  vfxHeal: 'vfx-heal',
} as const;

interface AnimDef {
  key: string;
  atlas: string;
  frames: readonly string[];
  fps: number;
  loop: boolean;
}

const ANIM_DEFS: AnimDef[] = [
  {
    key: ANIM.playerIdle,
    atlas: ATLAS.player,
    frames: ['idle_0', 'idle_1', 'idle_2', 'idle_3'],
    fps: 6,
    loop: true,
  },
  {
    key: ANIM.playerWalk,
    atlas: ATLAS.player,
    frames: ['walk_0', 'walk_1', 'walk_2', 'walk_3', 'walk_4', 'walk_5'],
    fps: 10,
    loop: true,
  },
  {
    key: ANIM.playerCast,
    atlas: ATLAS.player,
    frames: ['cast_0', 'cast_1', 'cast_2'],
    fps: 12,
    loop: false,
  },
  {
    key: ANIM.playerHurt,
    atlas: ATLAS.player,
    frames: ['hurt_0'],
    fps: 5,
    loop: false,
  },
  {
    key: ANIM.margoIdle,
    atlas: ATLAS.margo,
    frames: ['idle_0', 'idle_1', 'idle_2', 'idle_3'],
    fps: 5,
    loop: true,
  },
  {
    key: ANIM.margoTalk,
    atlas: ATLAS.margo,
    frames: ['talk_0', 'talk_1', 'talk_2', 'talk_3'],
    fps: 8,
    loop: true,
  },
  {
    key: ANIM.margoWalk,
    atlas: ATLAS.margo,
    frames: ['walk_0', 'walk_1', 'walk_2', 'walk_3', 'walk_4', 'walk_5'],
    fps: 10,
    loop: true,
  },
  {
    key: ANIM.margoAction,
    atlas: ATLAS.margo,
    frames: ['action_0', 'action_1', 'action_2', 'action_3'],
    fps: 8,
    loop: false,
  },
  {
    key: ANIM.salaIdle,
    atlas: ATLAS.salamander,
    frames: ['idle_0', 'idle_1'],
    fps: 4,
    loop: true,
  },
  {
    key: ANIM.salaHop,
    atlas: ATLAS.salamander,
    frames: ['hop_0', 'hop_1', 'hop_2', 'hop_3'],
    fps: 12,
    loop: false,
  },
  {
    key: ANIM.salaTelegraph,
    atlas: ATLAS.salamander,
    frames: ['telegraph_0', 'telegraph_1'],
    fps: 4,
    loop: true,
  },
  {
    key: ANIM.salaSpit,
    atlas: ATLAS.salamander,
    frames: ['spit_0', 'spit_1'],
    fps: 12,
    loop: false,
  },
  {
    key: ANIM.salaHurt,
    atlas: ATLAS.salamander,
    frames: ['hurt_0', 'hurt_1'],
    fps: 12,
    loop: false,
  },
  {
    key: ANIM.salaCalm,
    atlas: ATLAS.salamander,
    frames: ['calm_0', 'calm_1'],
    fps: 3,
    loop: true,
  },
  {
    key: ANIM.propFire,
    atlas: ATLAS.propsCommonRoom,
    frames: ['fire_0', 'fire_1', 'fire_2', 'fire_3'],
    fps: 8,
    loop: true,
  },
  {
    key: ANIM.propLake,
    atlas: ATLAS.propsCommonRoom,
    frames: ['lake_view_0', 'lake_view_1', 'lake_view_2', 'lake_view_3'],
    fps: 2,
    loop: true,
  },
  {
    key: ANIM.propSquid,
    atlas: ATLAS.propsCommonRoom,
    frames: ['squid_0', 'squid_1'],
    fps: 1,
    loop: true,
  },
  {
    key: ANIM.propLamp,
    atlas: ATLAS.propsCommonRoom,
    frames: ['lamp_green_0', 'lamp_green_1'],
    fps: 3,
    loop: true,
  },
  {
    key: ANIM.propTorch,
    atlas: ATLAS.propsCorridor,
    frames: ['torch_lit_0', 'torch_lit_1', 'torch_lit_2', 'torch_lit_3'],
    fps: 10,
    loop: true,
  },
  {
    key: ANIM.propDrip,
    atlas: ATLAS.propsCorridor,
    frames: ['basin_drip_0', 'basin_drip_1'],
    fps: 4,
    loop: true,
  },
  {
    key: ANIM.propStoreroomAjar,
    atlas: ATLAS.propsCorridor,
    frames: ['door_storeroom_ajar_0', 'door_storeroom_ajar_1'],
    fps: 6,
    loop: true,
  },
  {
    key: ANIM.propPuddle,
    atlas: ATLAS.propsCorridor,
    frames: ['puddle_0', 'puddle_1'],
    fps: 2,
    loop: true,
  },
  {
    key: ANIM.propBrazierFire,
    atlas: ATLAS.propsStoreroom,
    frames: ['brazier_fire_0', 'brazier_fire_1', 'brazier_fire_2', 'brazier_fire_3'],
    fps: 10,
    loop: true,
  },
  {
    key: ANIM.vfxImpedimenta,
    atlas: ATLAS.vfx,
    frames: ['impedimenta_0', 'impedimenta_1', 'impedimenta_2', 'impedimenta_3'],
    fps: 16,
    loop: false,
  },
  {
    key: ANIM.vfxEmber,
    atlas: ATLAS.vfx,
    frames: ['ember_0', 'ember_1'],
    fps: 10,
    loop: true,
  },
  {
    key: ANIM.vfxHit,
    atlas: ATLAS.vfx,
    frames: ['hit_0', 'hit_1', 'hit_2'],
    fps: 16,
    loop: false,
  },
  {
    key: ANIM.vfxDust,
    atlas: ATLAS.vfx,
    frames: ['dust_0', 'dust_1', 'dust_2'],
    fps: 12,
    loop: false,
  },
  {
    key: ANIM.vfxHeal,
    atlas: ATLAS.vfx,
    frames: ['heal_0', 'heal_1', 'heal_2'],
    fps: 12,
    loop: false,
  },
];

/** 在 BootScene 中一次性注册全部动画；全局 Animation Manager 需避免重复创建。 */
export function createAnimations(scene: Phaser.Scene): void {
  for (const def of ANIM_DEFS) {
    if (scene.anims.exists(def.key)) {
      continue;
    }
    scene.anims.create({
      key: def.key,
      frames: def.frames.map((frame) => ({ key: def.atlas, frame })),
      frameRate: def.fps,
      repeat: def.loop ? -1 : 0,
    });
  }
}
