# HPWorld

> 说明：这是一个个人哈利波特同人项目。
>
> This is a personal Harry Potter fan project.

哈利波特题材的横版像素游戏，基于 **Phaser 4 + TypeScript + Vite** 搭建。

当前已实现 **Slice 01「地窖里的火蜥蜴」**（斯莱特林视角）：从标题界面开始，在公共休息室、地窖走廊、旧魔药储藏室三个场景中完成「调查 → 对话分支 → 轻战斗捕获 → 口令回屋 → 傍晚结局」的完整闭环。

## 操作方式

| 行为 | 键位 |
| --- | --- |
| 左右移动 | `A` / `D` 或 `←` / `→` |
| 交互 / 推进对话 / 确认 | `E` 或 `Space` 或 `Enter` |
| 选择选项 | `W` / `S` 或 `↑` / `↓` 移动光标，`E` 确认；`1`–`4` 直选 |
| 施放障碍咒 | `J`（仅场景 C 战斗中有效） |
| 暂停 / 操作说明 / 回到标题 | `Esc` |
| 通关卡 | `E` 再逛一会儿，`R` 回到标题 |
| 口令选择 | `Esc` 放弃，可反复重选 |

## 技术栈与版本

| 依赖 | 版本 | 说明 |
| --- | --- | --- |
| Phaser | 4.3.0 | npm `latest`（2026-12-19 确认），实际安装版本，见 `package-lock.json` |
| Vite | 8.4.4 | 开发服务器与生产构建 |
| TypeScript | 7.1.2 | 严格模式，`tsc --noEmit` 类型检查 |
| Node.js | ^20.19.0 或 >=22.12.0 | Vite 8 的运行要求；实际验证环境为 Node 22.23.4 / npm 10.9.9 |

## 环境要求

- Node.js 20.19+ 或 22.12+（推荐 22 LTS 及以上）
- npm（随 Node.js 安装）
- 桌面浏览器（Chrome / Edge / Firefox；WebGL 优先，Phaser 4.3 起不可用时自动回退 Canvas）

## 安装

```bash
npm install
```

## 运行

```bash
npm run dev
```

开发服务器监听 `0.0.0.0:5173`（本机访问 `http://localhost:5173/`；已在 `vite.config.ts` 固定端口并设置 `allowedHosts: true` 以支持代理域名预览）。打开首页即进入标题界面，按 `E` / `Enter` 开始。

## 构建

```bash
npm run build       # 类型检查 + 打包到 dist/
npm run preview     # 本地预览 dist/ 构建产物
npm run typecheck   # 仅执行 TypeScript 类型检查
npm run prepare:art # 将 public/assets/art 的交付 JSON 转换为 Phaser 图集 JSON
```

## 美术素材与字体

美术交付的 29 个 P0 文件已原样复制到 `public/assets/art/`（`characters/`、`tiles/`、`props/`、`vfx/`、`ui/`、`overlays/`、`fonts/` 及 `style-guide.md`、`REPORT.md`、`preview.png`），对应关系如下：

- 角色：`player`（32×64，idle/walk/cast/hurt）、`margo`（32×64，idle/talk/walk/action）、`salamander`（32×32，idle/hop/telegraph/spit/hurt/calm）；锚点均为帧底部中心，向右绘制、向左水平翻转。
- 瓦片：三套 32×32 瓦片图集（公共休息室 / 走廊 / 储藏室）。
- 道具：三套场景道具图集，含壁炉、湖景窗、巨乌贼、绿灯、火把、石像鬼水槽、门、火盆、黄铜罐、药架、木箱等。
- VFX / UI：`impedimenta`、`ember`、`hit`、`dust`、`heal`；心形 HUD、键帽、光标、对话框、名字标签、公告栏、通关卡、选项高亮、教学横幅、标题字。
- 傍晚光照：`overlay_commonroom_evening.png`（1280×360）。
- 字体：**GNU Unifont 16.0.04**（`fonts/unifont-16.0.04.otf`，附 `OFL-Unifont.txt` 与 `LICENSE-Unifont.txt`），在 `main.ts` 中通过 `FontFace` 加载，字号 16px、行高 20px、每行 36 个全角字符。

美术交付的图集 JSON 使用简化帧格式（`frames: { name: {x,y,w,h} }`），而 Phaser 的 `load.atlas` 需要 TexturePacker JSON Hash 格式。因此仓库保留原交付文件不动，由 `scripts/prepare-art.mjs` 读取原 JSON 生成 Phaser 兼容图集到 `public/assets/atlas/*.json`；PNG 仍从 `public/assets/art/` 加载。替换美术素材后执行 `npm run prepare:art` 即可（帧名、尺寸与 JSON 保持一致）。

## 目录结构

```text
.
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── scripts/
│   └── prepare-art.mjs              # 交付 JSON -> Phaser JSON Hash 图集
├── public/assets/
│   ├── art/                         # 美术交付原件（29 个文件，含字体与许可证）
│   └── atlas/                       # prepare-art 生成的 Phaser 图集 JSON（11 个）
└── src/
    ├── main.ts                      # 入口：加载 Unifont、创建游戏、窗口变化重算整数缩放
    ├── gameConfig.ts                # Phaser 4 配置：640x360、pixelArt/roundPixels、整数缩放
    ├── assets/animations.ts         # 图集 key、动画 key 与全部动画注册
    ├── data/
    │   ├── world.ts                 # 640x360 基准、字体/UI/相机/输入常量
    │   ├── stages.ts                # S0–S6 阶段枚举与目标文案
    │   ├── rooms.ts                 # 三场景尺寸、可走范围与场景 key
    │   ├── interactions.ts          # 19 个交互物件定义与公告栏文案
    │   └── dialogue.ts              # D1/短过场/D2/D3/D4 对话脚本与固定文案
    ├── systems/
    │   ├── GameState.ts             # 阶段、默契、物品、标记、用时等全局状态
    │   └── DialogueManager.ts       # 对话/旁白/选项 UI、折行、脚本推进与默契累加
    ├── ui/
    │   ├── Hud.ts                   # 目标文字、心形 HUD、E 提示气泡、教学横幅、获得物品提示
    │   ├── NoticePanel.ts           # 公告栏面板
    │   ├── PauseMenu.ts             # 暂停 / 操作说明菜单
    │   └── EndingCard.ts            # 通关卡
    └── scenes/
        ├── BootScene.ts             # 预加载全部图集、注册动画
        ├── TitleScene.ts            # 标题界面（复用 A 傍晚背景）
        ├── RoomScene.ts             # 公共基类：移动、相机、交互、对话输入、暂停/转场
        ├── CommonRoomScene.ts       # 场景 A 公共休息室（1280x360，清晨/傍晚）
        ├── CorridorScene.ts         # 场景 B 地窖走廊（1920x360，D1/D3 石墙）
        ├── StoreroomScene.ts        # 场景 C 旧储藏室（640x360，过场/战斗/捕获）
        └── roomArt.ts               # 三个场景的瓦片/道具/装饰拼装
```

## 已实现内容（按设计文档）

### 场景与相机

- 逻辑分辨率 **640×360**，瓦片 **32×32**；`render: { pixelArt: true, roundPixels: true }`，`Phaser.Scale.NONE + MAX_ZOOM` 实现窗口内最大整数倍缩放并居中，`main.ts` 监听 `RESIZE` 重算倍率。
- **A 公共休息室 1280×360**（`x ∈ [48, 1232]`）：宿舍拱门、壁炉与炉火、高背椅、沙发与挂毯、巫师棋桌、三扇湖景窗（气泡/游鱼动画）、三盏绿灯、公告栏、入口石门；`S5`/`S6` 叠加 `overlay_commonroom_evening.png` 形成傍晚光照。
- **B 地窖走廊 1920×360**（`x ∈ [32, 1888]`）：上行石阶与路牌、入口石墙（正确口令后显示滑开通路）、火把（含未点燃）、褪色挂毯、盔甲、石像鬼水槽与水滴、水洼、魔药课教室门、半掩的旧储藏室门、焦痕/碎石/青苔。
- **C 旧魔药储藏室 640×360**（`x ∈ [40, 544]`，相机固定不滚动）：木门、药瓶木架、悬挂草药、铜火盆与火焰、麻袋、木桶、破洞木箱/整箱、黄铜罐（开/合盖）、玛戈与火蜥蜴。
- 相机：仅横向跟随，纵向固定；死区 192×360（左右各 96px），`lerp 0.12` 平滑跟随，范围夹紧在场景边界内。
- 转场：黑屏淡出 0.25s → 切换场景并设置出生点/朝向 → 淡入 0.25s，期间输入锁定。连接 L1–L5 与出生点/朝向均按文档实现（A→B `(304,256)` 朝右、B→A `(1176,256)` 朝左、D1 后自动进 C `(72,256)` 朝右、C→B `(1760,256)` 朝左、`co_stairs` 仅路标文本）。

### 状态与流程

- 阶段 `S0_MORNING → S1_CORRIDOR → S2_QUEST_ACCEPTED → S3_CAPTURE → S4_RETURN → S5_EVENING → S6_COMPLETE`，只前进不后退；目标文案随阶段更新，战斗/对话/过场/暂停时隐藏目标。
- 状态变量：`stage`、`read_noticeboard`、`margo_met`、`sal_captured`、`rapport`（0–3）、`inventory.cure_for_boils`（仅 D2_05 发放一次）、`play_time`（标题开始计时，暂停与通关卡时停止）、`margo_retalk_index`。无存档，刷新或回到标题全部归零。
- 触发器：`tr_first_corridor`、`tr_meet_margo`（`x ≥ 1568`）、`tr_enter_storeroom`、`tr_capture`、`tr_evening`（`S4 → S5`）、`tr_ending`、`tr_player_down`。

### 交互与对话

- 19 个交互物件（A 7 / B 7 / C 5），进入半径（默认 44px，门类 52px）才显示 `E` 键帽与动词，同一时刻只显示最近一个；全部文本与启用阶段按设计文档 4.6 实现。
- 公告栏面板（544×264）显示口令 `Ambition` 与三则内容，首次打开置 `read_noticeboard = true`，`E` 关闭，可重复查看。
- 对话框 608×92（16px Unifont，最多 3 行，每行 36 全角字符，自动折行防溢出）；4 项选项/对话时加高至 608×108（`y=240`）；名字标签显示“玛戈”，旁白隐藏；`W/S/↑/↓` 循环光标、`E` 确认、`1`–`4` 直选；推进键 150ms 去抖。
- 完整脚本：D1（D1_01–D1_11，选择点 C1/C2/C3）、短过场 SC_01–SC_03、D2（D2_01–D2_09，选择点 C4/C5，D2_05 发药，D2_08 按公告栏读取分支）、D3 口令（可 Esc 放弃、3 个错误口令彩蛋 + 提示项）、D4 结局（E1、E2 按 `rapport ≥ 2` 分支）、玛戈三段复聊文本。
- 默契校验：C1 选 1/3、C3 选 2/3、C4 任意各 +1，最低 1、最高 3；结局评级与通关卡“搭档 / 点头之交”一致。
- 通关卡（480×240）显示用时、默契、治疗疖子药水 ×1；`E` 再逛一会儿进入 `S6` 保留傍晚自由探索，`R` 回到标题并清空状态。
- 暂停菜单（`Esc`）：继续 / 操作说明 / 回到标题；暂停时不累计 `play_time`；对话中忽略 `Esc`（D3 口令选择除外）；战斗中允许暂停。

### 轻战斗（场景 C）

- 玩家 3 格体力（心形 HUD），障碍咒 `J`：冷却 0.55s，弹体 380 px/s、存活 0.6s（约 228px），命中盒按 20×12（中心位于脚底上方 22px）判定，朝玩家当前朝向发射；首次施咒隐藏教学横幅。
- 火蜥蜴 3 点 HP，在 `[296, 536]` 内每 1.6±0.4s 跳跃 40–72px（玩家贴近 48px 内优先向远处跳）；战斗开始 1.2s 后首次攻击，之后每 2.4s 一次：先鼓腮 0.5s（`telegraph` 动画，预兆可辨），再喷出火星弹（140 px/s、存活 2.0s、朝玩家方向水平飞行）；鼓腮期间被命中会打断本次攻击。
- 命中：火蜥蜴扣 1 HP、击退 52px、硬直 0.35s、闪白 + 受击帧；第 3 次命中立即锁定输入并播放约 1.2s 捕获演出（跃向罐口 `(576,224)` → 玛戈合盖 → 进入 D2）。
- 玩家受击：扣 1 心、无敌 1.0s、沿弹体方向击退 20px、闪白 + 受击帧；体力归零淡出 0.4s 后重生于 `(72,256)`、体力回满、火蜥蜴回满 3 点并复位 `(312,256)`，不弹 Game Over、不影响阶段与物品。
- 短过场用 `talk`/`walk`/`action`/`hop` 动画演出，最后一句后 0.4s 才允许操作与施咒。

## Phaser 4 与 Phaser 3 的差异说明

本项目按 Phaser 4.3.0 的官方类型定义与内置文档实现，未照搬 Phaser 3 写法：

- 从 4.1 起支持 `import Phaser from 'phaser'`；`pixelArt`、`roundPixels` 配置在 `render` 下（v4 默认 `roundPixels: false`）。
- 整数缩放使用 `Phaser.Scale.NONE` + `Phaser.Scale.MAX_ZOOM`；`FIT` 会忽略 `zoom` 按任意倍率缩放。
- `NineSlice` 在 Canvas 渲染器下不绘制（WebGL only），因此对话框正文使用整图 `dialogue_box`，4 项选项加高框使用 `Graphics` 绘制，保证 WebGL 与 Canvas 回退都正常显示。
- `setTintFill` 已移除，闪白使用 `setTint(0xffffff).setTintMode(Phaser.TintModes.FILL)`；`this.anims` 为全局单例，创建前用 `exists` 判重；`Phaser.AUTO` 在 4.3 中支持 WebGL 失败时回退 Canvas。
- 未使用 v3 已移除/变更的 API（`preFX/postFX`、`setPipeline`、`Geom.Point`、`Phaser.Math.PI2`、`Structs.Set` 等）。

## 验证记录（2026-12-19）

**结论：Slice 01 主流程、两条结局分支、口令门、轻战斗与 Canvas/WebGL 双渲染路径均验证通过，无控制台错误。**

| 检查项 | 命令 / 方式 | 结果 |
| --- | --- | --- |
| 安装 | `npm install` | 通过，新增 19 个包，无 peer 依赖冲突 |
| 类型检查 | `npm run typecheck`（`tsc --noEmit`） | 通过，0 错误 |
| 生产构建 | `npm run build`（`tsc --noEmit && vite build`） | 通过，产出 `dist/index.html`、`dist/assets/index-DQBQBBlO.js`（1,607.89 kB / gzip 432.19 kB）及素材副本；仅有 Phaser 单包 >500 kB 体积提示 |
| 构建产物实测 | `npm run preview` + 无头 Chromium 打开 | 页面与素材 200；标题 → `E` → 公共休息室 → 对话正常；Unifont 加载成功；canvas 640×360 按 2× 显示；控制台 0 错误 |
| 开发服务器 | `npm run dev` | 正常启动于 `http://127.0.0.1:5173/`（Vite 8.4.4，约 0.25s ready） |
| 主线走查（WebGL） | 无头 Chromium（`WebGL \| Web Audio`）自动走查，50 项断言 | 50/50 通过：标题 → A 清晨（336 朝右）→ 读公告栏 → 出 A 到 B → D3 错选 Aspiration/Pure-blood/提示/正确 `Ambition` → 回 A 仍清晨 → 再出 A → D1（C1=1、C2=2、C3=2，默契 2）→ C 短过场 → 战斗（受击扣心 → 0 心重生重置 → 3 次命中捕获）→ D2（C4=2、C5=2，默契 3，D2_05 药水 ×1，D2_08 已读分支）→ 玛戈复聊两次不重复给药 → 火盆 → 门回 B → 石墙口令回 A 傍晚 → 壁炉傍晚新文本 → 湖景窗结局（搭档文本 + 通关卡：用时/搭档/治疗疖子药水 ×1）→ 再逛一会儿 S6 复访文本 → 暂停/操作说明/回到标题状态归零 → 重开回到 A 出生点 |
| 副线走查（WebGL） | 不读公告栏，D1 选 C1=2、C2=1、C3=1，C4=1，共 24 项断言 | 24/24 通过：默契终值 1；D2_08 走未读分支（直接告知口令）；D3 可按 Esc 放弃；结局为“点头之交”文本与通关卡评级；暂停“继续”恢复游戏；战斗捕捉到鼓腮预兆截图 |
| Canvas 回退与缩放 | `window.FORCE_CANVAS = true`，9 项断言 | 9/9 通过：`Phaser.CANVAS` 渲染标题/场景/对话；1280×720 → 2×、1920×1080 → 3× 整数铺满；1000×700 → 1× 居中 `(180,170)`；窗口恢复后自动重算 |
| 交互表完整性 | 运行时读取 `INTERACTIONS` | 共 19 个：公共休息室 7、走廊 7、储藏室 5 |
| 控制台 | 全部浏览器流程 | `consoleErrors: []`（无 error/warning） |

验证截图与脚本为本地临时测试产物，不随仓库提交。当前实现中 P1 项（音频 BGM/SFX、玛戈战斗口头气泡、额外光照叠加层、鼠标点击选项）未实现，不影响 Slice 01 核心流程；S6 后经走廊回到储藏室的路径按设计未开放（`co_storeroom_door` 仅文本），但相关 S4+ 交互与 `st_margo` 的 S6 复访文本均已实现。

## 当前假设与待确认

- 逻辑分辨率 `640×360`、32×32 瓦片、玩家速度 `150 px/s` 按设计文档执行；数值集中在 `src/data/`。
- 美术交付 JSON 为简化格式，通过 `scripts/prepare-art.mjs` 生成 Phaser 图集 JSON，原交付文件保持不变；正式素材更新后需重跑 `npm run prepare:art`。
- 美术交付中部分瓦片/道具装饰帧尚未摆入场景（如部分门框/铁件/木饰面瓦片），后续可继续丰富场景层次。
- 音频素材（P1）尚未交付与接入；玛戈战斗口头气泡按文档可省略，当前未做。
