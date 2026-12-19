export type RoomId = 'common_room' | 'dungeon_corridor' | 'old_storeroom';
export type RoomSceneKey = 'CommonRoom' | 'Corridor' | 'Storeroom';

export interface RoomConfig {
  id: RoomId;
  key: RoomSceneKey;
  width: number;
  minX: number;
  maxX: number;
}

export const ROOMS: Record<RoomId, RoomConfig> = {
  common_room: {
    id: 'common_room',
    key: 'CommonRoom',
    width: 1280,
    minX: 48,
    maxX: 1232,
  },
  dungeon_corridor: {
    id: 'dungeon_corridor',
    key: 'Corridor',
    width: 1920,
    minX: 32,
    maxX: 1888,
  },
  old_storeroom: {
    id: 'old_storeroom',
    key: 'Storeroom',
    width: 640,
    minX: 40,
    maxX: 544,
  },
};

export interface RoomEnterData {
  spawnX: number;
  facing: 1 | -1;
}
