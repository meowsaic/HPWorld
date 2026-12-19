import Phaser from 'phaser';
import { ANIM, ATLAS } from '../assets/animations';
import {
  ST_DOOR_LOCKED_TEXT,
  ST_MARGO_FIRST_TALK,
  ST_MARGO_RETALK,
  ST_MARGO_S6_TALK,
  type DialogueNode,
  type DialogueScriptId,
} from '../data/dialogue';
import { INTERACTIONS, type InteractionDef } from '../data/interactions';
import { ROOMS, type RoomConfig, type RoomEnterData, type RoomId } from '../data/rooms';
import { STAGE_GOALS, Stage } from '../data/stages';
import {
  CAMERA_DEADZONE_WIDTH,
  FLOOR_Y,
  GAME_HEIGHT,
  INPUT_DEBOUNCE_MS,
  WALK_SPEED,
} from '../data/world';
import { DialogueManager, type DialogueHooks } from '../systems/DialogueManager';
import { gameState } from '../systems/GameState';
import { EndingCard } from '../ui/EndingCard';
import { Hud } from '../ui/Hud';
import { NoticePanel } from '../ui/NoticePanel';
import { PauseMenu } from '../ui/PauseMenu';

interface PressState {
  advance: boolean;
  up: boolean;
  down: boolean;
  cancel: boolean;
  cast: boolean;
  retry: boolean;
  digits: boolean[];
}

/** 三个可探索场景的公共基类：玩家移动、相机、交互、对话与常驻 UI。 */
export abstract class RoomScene extends Phaser.Scene {
  protected readonly roomId: RoomId;
  protected readonly room: RoomConfig;

  protected player!: Phaser.GameObjects.Sprite;
  protected margo?: Phaser.GameObjects.Sprite;
  protected facing: 1 | -1 = 1;

  protected locked = false;
  protected transitioning = false;
  protected paused = false;
  protected clock = 0;
  protected actionLockUntil = 0;
  protected lastAdvanceAt = -9999;
  protected nearestInteraction: InteractionDef | null = null;

  protected dialogue!: DialogueManager;
  protected hud!: Hud;
  protected notice!: NoticePanel;
  protected pauseMenu!: PauseMenu;
  protected endingCard!: EndingCard;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private keyJ!: Phaser.Input.Keyboard.Key;
  private keyR!: Phaser.Input.Keyboard.Key;
  private keyEsc!: Phaser.Input.Keyboard.Key;
  private digitKeys: Phaser.Input.Keyboard.Key[] = [];

  constructor(key: string, roomId: RoomId) {
    super(key);
    this.roomId = roomId;
    this.room = ROOMS[roomId];
  }

  create(data: RoomEnterData): void {
    this.transitioning = true;
    this.locked = false;
    this.paused = false;
    this.clock = 0;
    this.actionLockUntil = 0;
    this.lastAdvanceAt = -9999;
    this.nearestInteraction = null;
    this.margo = undefined;

    this.setupInput();
    this.onBeforeBuild();
    this.buildWorld();
    this.spawnPlayer(data);
    this.setupCamera();

    this.dialogue = new DialogueManager(this);
    this.hud = new Hud(this);
    this.notice = new NoticePanel(this);
    this.pauseMenu = new PauseMenu(this);
    this.endingCard = new EndingCard(this);

    this.onRoomReady();
    this.updateHud();

    this.cameras.main.fadeIn(250, 9, 10, 20);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
      this.transitioning = false;
    });
  }

  update(time: number, delta: number): void {
    const press = this.readPresses();
    const dt = Math.min(delta / 1000, 0.25);

    if (gameState.timerRunning && !this.paused && !this.endingCard.isOpen()) {
      gameState.play_time += dt;
    }

    if (this.endingCard.isOpen()) {
      this.hud.hidePrompt();
      if (press.advance) {
        this.handleEndingContinue();
      } else if (press.retry) {
        this.handleBackToTitle();
      }
      this.updateHud();
      return;
    }

    if (this.paused) {
      if (press.cancel) {
        if (!this.pauseMenu.back()) {
          this.resumeGame();
        }
      } else if (press.up) {
        this.pauseMenu.move(-1);
      } else if (press.down) {
        this.pauseMenu.move(1);
      } else if (press.advance) {
        const action = this.pauseMenu.confirm();
        if (action === 'continue') {
          this.resumeGame();
        } else if (action === 'title') {
          this.handleBackToTitle();
        }
      }
      return;
    }

    if (this.notice.isOpen()) {
      this.hud.hidePrompt();
      if (press.advance || press.cancel) {
        this.notice.hide();
      }
      this.updateHud();
      return;
    }

    if (this.dialogue.isActive()) {
      this.hud.hidePrompt();
      this.handleDialogueInput(time, press);
      this.updateHud();
      return;
    }

    if (this.transitioning || this.locked) {
      this.hud.hidePrompt();
      this.updateHud();
      return;
    }

    if (press.cancel) {
      this.openPause();
      return;
    }

    this.clock += dt;
    this.updatePlayerMovement(time, dt);
    this.onUpdate(time, dt);

    if (this.locked || this.transitioning || this.dialogue.isActive() || this.notice.isOpen()) {
      this.hud.hidePrompt();
      this.updateHud();
      return;
    }

    this.updateInteractionPrompt();
    if (press.advance && this.nearestInteraction && this.consumeDebounce(time)) {
      this.executeInteraction(this.nearestInteraction);
    }
    if (press.cast) {
      this.onCastPressed(time);
    }
    this.updateHud();
  }

  /** 进入场景前根据阶段修正状态（例如 B 首次进入、A 傍晚切换）。 */
  protected onBeforeBuild(): void {}

  protected abstract buildWorld(): void;

  protected onRoomReady(): void {}

  /** 每帧活动状态下的子类逻辑（触发器、战斗等）。 */
  protected onUpdate(_time: number, _dt: number): void {}

  protected onCastPressed(_time: number): void {}

  protected onEndingStart(): void {}

  protected isCombatHudVisible(): boolean {
    return false;
  }

  protected getHearts(): number {
    return 3;
  }

  protected startScript(
    scriptId: DialogueScriptId,
    hooks: {
      onNode?: (node: DialogueNode) => void;
      onEnd?: (ending: string) => void;
    } = {},
  ): void {
    const wrapped: DialogueHooks = {
      onNode: (node) => {
        this.applySpeakerAnimation(node.speaker);
        hooks.onNode?.(node);
      },
      onEffect: (effect, node) => {
        this.handleDialogueEffect(effect, node);
      },
      onEnd: (ending) => {
        this.applySpeakerAnimation(undefined);
        hooks.onEnd?.(ending);
      },
    };
    this.dialogue.startScript(scriptId, wrapped);
  }

  protected startSimple(
    speaker: 'margo' | 'narration' | undefined,
    text: string,
    onEnd?: (ending: string) => void,
  ): void {
    this.dialogue.startSimple(speaker, text, {
      onNode: (node) => this.applySpeakerAnimation(node.speaker),
      onEnd: (ending) => {
        this.applySpeakerAnimation(undefined);
        onEnd?.(ending);
      },
    });
  }

  protected transitionTo(sceneKey: string, data: RoomEnterData): void {
    if (this.transitioning) {
      return;
    }
    this.transitioning = true;
    this.hud.hidePrompt();
    this.cameras.main.fadeOut(250, 9, 10, 20);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(sceneKey, data);
    });
  }

  protected goToTitle(): void {
    if (this.transitioning) {
      return;
    }
    this.transitioning = true;
    this.hud.hidePrompt();
    this.cameras.main.fadeOut(200, 9, 10, 20);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('Title');
    });
  }

  protected playVfxOnce(animKey: string, x: number, y: number, depth = 26, lifeMs = 350): void {
    const sprite = this.add.sprite(x, y, ATLAS.vfx, 'hit_0').setDepth(depth);
    sprite.play(animKey);
    this.time.delayedCall(lifeMs, () => sprite.destroy());
  }

  protected addMargo(x: number, facing: 1 | -1, playIdle = true): Phaser.GameObjects.Sprite {
    const sprite = this.add
      .sprite(x, FLOOR_Y, ATLAS.margo, 'idle_0')
      .setOrigin(0.5, 1)
      .setDepth(20);
    sprite.setFlipX(facing < 0);
    if (playIdle) {
      sprite.play(ANIM.margoIdle);
    }
    this.margo = sprite;
    return sprite;
  }

  protected resetMovementInput(): void {
    this.cursors.left.reset();
    this.cursors.right.reset();
    this.cursors.up.reset();
    this.cursors.down.reset();
    this.keyA.reset();
    this.keyD.reset();
    this.keyW.reset();
    this.keyS.reset();
  }

  private setupInput(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('Keyboard input is not available');
    }
    this.cursors = keyboard.createCursorKeys();
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyE = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keyEnter = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.keyJ = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.keyR = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    this.keyEsc = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.digitKeys = [
      Phaser.Input.Keyboard.KeyCodes.ONE,
      Phaser.Input.Keyboard.KeyCodes.TWO,
      Phaser.Input.Keyboard.KeyCodes.THREE,
      Phaser.Input.Keyboard.KeyCodes.FOUR,
    ].map((code) => keyboard.addKey(code));
  }

  private readPresses(): PressState {
    const e = Phaser.Input.Keyboard.JustDown(this.keyE);
    const enter = Phaser.Input.Keyboard.JustDown(this.keyEnter);
    const space = Phaser.Input.Keyboard.JustDown(this.cursors.space);
    const upCursor = Phaser.Input.Keyboard.JustDown(this.cursors.up);
    const downCursor = Phaser.Input.Keyboard.JustDown(this.cursors.down);
    const w = Phaser.Input.Keyboard.JustDown(this.keyW);
    const s = Phaser.Input.Keyboard.JustDown(this.keyS);
    const digits = this.digitKeys.map((key) => Phaser.Input.Keyboard.JustDown(key));
    return {
      advance: e || enter || space,
      up: upCursor || w,
      down: downCursor || s,
      cancel: Phaser.Input.Keyboard.JustDown(this.keyEsc),
      cast: Phaser.Input.Keyboard.JustDown(this.keyJ),
      retry: Phaser.Input.Keyboard.JustDown(this.keyR),
      digits,
    };
  }

  private spawnPlayer(data: RoomEnterData): void {
    const spawnX = data?.spawnX ?? 100;
    this.facing = data?.facing ?? 1;
    this.player = this.add
      .sprite(spawnX, FLOOR_Y, ATLAS.player, 'idle_0')
      .setOrigin(0.5, 1)
      .setDepth(20);
    this.player.setFlipX(this.facing < 0);
    this.player.play(ANIM.playerIdle);
  }

  private setupCamera(): void {
    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.room.width, GAME_HEIGHT);
    camera.startFollow(this.player, true, 0.12, 0.12);
    camera.setDeadzone(CAMERA_DEADZONE_WIDTH, GAME_HEIGHT);
    camera.centerOn(this.player.x, this.player.y);
  }

  private updatePlayerMovement(time: number, dt: number): void {
    const left = this.cursors.left.isDown || this.keyA.isDown;
    const right = this.cursors.right.isDown || this.keyD.isDown;
    let direction = 0;
    if (right && !left) direction = 1;
    else if (left && !right) direction = -1;

    if (direction !== 0) {
      this.facing = direction as 1 | -1;
      this.player.setFlipX(this.facing < 0);
      this.player.x = Phaser.Math.Clamp(
        this.player.x + direction * WALK_SPEED * dt,
        this.room.minX,
        this.room.maxX,
      );
    }

    if (time < this.actionLockUntil) {
      return;
    }
    if (direction !== 0) {
      this.player.play(ANIM.playerWalk, true);
    } else {
      this.player.play(ANIM.playerIdle, true);
    }
  }

  private updateInteractionPrompt(): void {
    let best: InteractionDef | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const def of INTERACTIONS) {
      if (def.room !== this.roomId || !def.enabled(gameState)) {
        continue;
      }
      const distance = Math.abs(this.player.x - def.x);
      if (distance <= def.radius && distance < bestDistance) {
        best = def;
        bestDistance = distance;
      }
    }
    this.nearestInteraction = best;
    if (best) {
      this.hud.showPrompt(best.x, best.promptY, best.getPrompt(gameState));
    } else {
      this.hud.hidePrompt();
    }
  }

  private executeInteraction(def: InteractionDef): void {
    switch (def.kind) {
      case 'text': {
        const text = def.getText?.(gameState);
        if (text) {
          this.startSimple('narration', text);
        }
        break;
      }
      case 'notice': {
        this.hud.hidePrompt();
        this.notice.show();
        gameState.read_noticeboard = true;
        break;
      }
      case 'window': {
        if (gameState.stage === Stage.S5_EVENING) {
          this.startEnding();
        } else {
          this.startSimple('narration', def.getText?.(gameState) ?? '');
        }
        break;
      }
      case 'exit': {
        if (gameState.stage === Stage.S0_MORNING) {
          gameState.stage = Stage.S1_CORRIDOR;
        }
        this.transitionTo('Corridor', { spawnX: 304, facing: 1 });
        break;
      }
      case 'wall': {
        this.startWallPassword();
        break;
      }
      case 'st_door': {
        if (gameState.stage === Stage.S3_CAPTURE) {
          this.startSimple('narration', ST_DOOR_LOCKED_TEXT);
        } else {
          this.transitionTo('Corridor', { spawnX: 1760, facing: -1 });
        }
        break;
      }
      case 'margo': {
        this.handleMargoTalk();
        break;
      }
    }
  }

  private startWallPassword(): void {
    this.startScript('D3', {
      onEnd: (ending) => {
        if (ending === 'D3_OK') {
          this.onWallOpened();
        }
      },
    });
  }

  /** 默认直接转场；走廊场景覆盖以播放石墙滑开演出。 */
  protected onWallOpened(): void {
    this.transitionTo('CommonRoom', { spawnX: 1176, facing: -1 });
  }

  private handleMargoTalk(): void {
    let text: string;
    if (gameState.stage === Stage.S6_COMPLETE) {
      text = ST_MARGO_S6_TALK;
    } else if (gameState.margo_retalk_index === 0) {
      text = ST_MARGO_FIRST_TALK;
      gameState.margo_retalk_index = 1;
    } else {
      text = ST_MARGO_RETALK;
      gameState.margo_retalk_index = Math.min(2, gameState.margo_retalk_index + 1);
    }
    this.startSimple('margo', text);
  }

  private startEnding(): void {
    this.locked = true;
    this.hud.hidePrompt();
    this.onEndingStart();
    this.startScript('D4', {
      onEnd: (ending) => {
        if (ending === 'D4') {
          gameState.timerRunning = false;
          this.endingCard.show(gameState.formattedPlayTime, gameState.endingTierLabel);
        } else {
          this.locked = false;
        }
      },
    });
  }

  private handleEndingContinue(): void {
    this.endingCard.hide();
    gameState.stage = Stage.S6_COMPLETE;
    this.locked = false;
    this.updateHud();
  }

  private openPause(): void {
    this.paused = true;
    this.hud.hidePrompt();
    this.pauseMenu.show();
  }

  private resumeGame(): void {
    this.paused = false;
    this.pauseMenu.hide();
  }

  private handleBackToTitle(): void {
    this.paused = false;
    this.pauseMenu.hide();
    this.endingCard.hide();
    this.notice.hide();
    gameState.reset();
    this.goToTitle();
  }

  private handleDialogueInput(time: number, press: PressState): void {
    if (this.dialogue.isChoice()) {
      if (press.up) {
        this.dialogue.moveCursor(-1);
      }
      if (press.down) {
        this.dialogue.moveCursor(1);
      }
      if (press.cancel) {
        this.dialogue.cancel();
        return;
      }
      let direct = -1;
      for (let i = 0; i < press.digits.length; i++) {
        if (press.digits[i]) {
          direct = i;
        }
      }
      if (direct >= 0) {
        this.lastAdvanceAt = time;
        this.dialogue.confirmChoice(direct);
      } else if (press.advance && this.consumeDebounce(time)) {
        this.dialogue.confirmChoice();
      }
      return;
    }
    if (press.advance && this.consumeDebounce(time)) {
      this.dialogue.advance();
    }
  }

  private consumeDebounce(time: number): boolean {
    if (time - this.lastAdvanceAt < INPUT_DEBOUNCE_MS) {
      return false;
    }
    this.lastAdvanceAt = time;
    return true;
  }

  private applySpeakerAnimation(speaker: 'margo' | 'narration' | undefined): void {
    if (!this.margo || !this.margo.active) {
      return;
    }
    if (speaker === 'margo') {
      this.margo.play(ANIM.margoTalk, true);
    } else {
      const current = this.margo.anims.currentAnim?.key;
      if (current === ANIM.margoTalk) {
        this.margo.play(ANIM.margoIdle, true);
      }
    }
  }

  private handleDialogueEffect(effect: 'grant_item', _node: DialogueNode): void {
    if (effect === 'grant_item' && gameState.cure_for_boils === 0) {
      gameState.cure_for_boils = 1;
      this.hud.showItemToast('获得：治疗疖子药水 ×1', 1500);
      this.playVfxOnce(ANIM.vfxHeal, this.player.x, FLOOR_Y - 32, 27, 400);
    }
  }

  private updateHud(): void {
    if (!this.hud) {
      return;
    }
    const combatHearts = this.isCombatHudVisible();
    const goalVisible =
      !this.dialogue.isActive() &&
      !this.endingCard.isOpen() &&
      !this.notice.isOpen() &&
      !this.paused &&
      !combatHearts &&
      !this.locked &&
      !this.transitioning;
    this.hud.setGoal(STAGE_GOALS[gameState.stage], goalVisible);
    this.hud.setHearts(this.getHearts(), combatHearts);
  }
}
