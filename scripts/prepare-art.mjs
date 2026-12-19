// 将美术交付的简化图集 JSON（frames: { name: {x,y,w,h} }）转换为
// Phaser TexturePacker JSON Hash 格式，输出到 public/assets/atlas/。
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const artDir = path.join(root, 'public/assets/art');
const outDir = path.join(root, 'public/assets/atlas');

const atlases = [
  ['player', 'characters/player.json'],
  ['margo', 'characters/margo.json'],
  ['salamander', 'characters/salamander.json'],
  ['tiles_commonroom', 'tiles/tiles_commonroom.json'],
  ['tiles_corridor', 'tiles/tiles_corridor.json'],
  ['tiles_storeroom', 'tiles/tiles_storeroom.json'],
  ['props_commonroom', 'props/props_commonroom.json'],
  ['props_corridor', 'props/props_corridor.json'],
  ['props_storeroom', 'props/props_storeroom.json'],
  ['vfx', 'vfx/vfx.json'],
  ['ui', 'ui/ui.json'],
];

fs.mkdirSync(outDir, { recursive: true });

for (const [key, rel] of atlases) {
  const srcPath = path.join(artDir, rel);
  const src = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
  const frames = {};

  for (const [name, raw] of Object.entries(src.frames)) {
    const f = raw.frame ?? raw;
    frames[name] = {
      frame: { x: f.x, y: f.y, w: f.w, h: f.h },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: f.w, h: f.h },
      sourceSize: { w: f.w, h: f.h },
    };
  }

  const size = src.meta?.atlasSize ?? { w: 0, h: 0 };
  const out = {
    frames,
    meta: {
      app: 'hpworld-prepare-art',
      image: src.image,
      format: 'RGBA8888',
      size,
      scale: '1',
    },
  };

  fs.writeFileSync(path.join(outDir, `${key}.json`), JSON.stringify(out, null, 2) + '\n');
  console.log(`${key}: ${Object.keys(frames).length} frames`);
}
