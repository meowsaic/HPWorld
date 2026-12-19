import Phaser from 'phaser';
import { ATLAS } from '../assets/animations';
import {
  DIALOGUE_SCRIPTS,
  type DialogueChoice,
  type DialogueNode,
  type DialogueScript,
  type DialogueScriptId,
  type Speaker,
} from '../data/dialogue';
import { COLORS, DIALOGUE_BOX, UI_FONT_FAMILY, UI_FONT_SIZE } from '../data/world';
import { gameState } from './GameState';

export interface DialogueHooks {
  onNode?: (node: DialogueNode) => void;
  onEffect?: (effect: 'grant_item', node: DialogueNode) => void;
  onEnd?: (ending: string) => void;
}

/** 按 36 个全角字符（576px / 16px）折行；ASCII 按半格计算。 */
export function wrapCjk(text: string, maxUnits = 36): string {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let current = '';
    let units = 0;
    for (const ch of paragraph) {
      const width = ch.charCodeAt(0) < 0x2e80 ? 0.5 : 1;
      if (units + width > maxUnits && current.length > 0) {
        lines.push(current);
        current = '';
        units = 0;
      }
      current += ch;
      units += width;
    }
    lines.push(current);
  }
  return lines.join('\n');
}

interface ChoiceView {
  highlight: Phaser.GameObjects.Image;
  cursor: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

/** 对话框、名字标签与选项列表；支持脚本分支与简单文本。 */
export class DialogueManager {
  private readonly boxImage: Phaser.GameObjects.Image;
  private readonly boxTall: Phaser.GameObjects.Graphics;
  private readonly nameTab: Phaser.GameObjects.Image;
  private readonly nameText: Phaser.GameObjects.Text;
  private readonly bodyText: Phaser.GameObjects.Text;
  private readonly choiceViews: ChoiceView[] = [];

  private active = false;
  private script: DialogueScript | null = null;
  private currentNode: DialogueNode | null = null;
  private currentChoices: DialogueChoice[] = [];
  private selectedIndex = 0;
  private hooks: DialogueHooks = {};

  constructor(scene: Phaser.Scene) {
    // 608x92 使用整图；4 项选项时加高到 608x108，用 Graphics 绘制以兼容 Canvas/WebGL
    this.boxImage = scene.add
      .image(DIALOGUE_BOX.x, DIALOGUE_BOX.y, ATLAS.ui, 'dialogue_box')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(100)
      .setVisible(false);

    this.boxTall = scene.add.graphics().setDepth(100).setVisible(false);
    this.drawTallBox();

    this.nameTab = scene.add
      .image(DIALOGUE_BOX.x, DIALOGUE_BOX.y - 28, ATLAS.ui, 'name_tab')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(101)
      .setVisible(false);

    this.nameText = scene.add
      .text(DIALOGUE_BOX.x + 72, DIALOGUE_BOX.y - 14, '', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.warmName,
      })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(102)
      .setVisible(false);

    this.bodyText = scene.add
      .text(DIALOGUE_BOX.textX, DIALOGUE_BOX.textY, '', {
        fontFamily: UI_FONT_FAMILY,
        fontSize: `${UI_FONT_SIZE}px`,
        color: COLORS.body,
        lineSpacing: 4,
      })
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(102)
      .setVisible(false);

    for (let i = 0; i < 4; i++) {
      const highlight = scene.add
        .image(DIALOGUE_BOX.x + 16, 0, ATLAS.ui, 'choice_hl')
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(101)
        .setVisible(false);
      const cursor = scene.add
        .image(DIALOGUE_BOX.x + 20, 0, ATLAS.ui, 'cursor')
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(102)
        .setVisible(false);
      const label = scene.add
        .text(0, 0, '', {
          fontFamily: UI_FONT_FAMILY,
          fontSize: `${UI_FONT_SIZE}px`,
          color: COLORS.body,
        })
        .setOrigin(0, 0.5)
        .setScrollFactor(0)
        .setDepth(102)
        .setVisible(false);
      this.choiceViews.push({ highlight, cursor, label });
    }
  }

  isActive(): boolean {
    return this.active;
  }

  isChoice(): boolean {
    return this.active && this.currentChoices.length > 0;
  }

  isCancellable(): boolean {
    return Boolean(this.currentNode?.cancellable);
  }

  startScript(scriptId: DialogueScriptId, hooks: DialogueHooks = {}): void {
    this.script = DIALOGUE_SCRIPTS[scriptId] as DialogueScript;
    this.hooks = hooks;
    this.active = true;
    this.showNode(this.script.start);
  }

  startSimple(speaker: Speaker | undefined, text: string, hooks: DialogueHooks = {}): void {
    this.script = {
      start: 'simple',
      nodes: {
        simple: { id: 'simple', speaker, text, ending: 'SIMPLE' },
      },
    };
    this.hooks = hooks;
    this.active = true;
    this.showNode('simple');
  }

  advance(): void {
    if (!this.active || this.isChoice() || !this.currentNode) {
      return;
    }
    const node = this.currentNode;
    if (node.ending) {
      this.finish(node.ending);
    } else if (node.next) {
      this.showNode(node.next);
    } else {
      this.finish('END');
    }
  }

  moveCursor(direction: number): void {
    if (!this.isChoice()) {
      return;
    }
    const count = this.currentChoices.length;
    this.selectedIndex = (this.selectedIndex + direction + count) % count;
    this.refreshChoiceHighlight();
  }

  confirmChoice(index?: number): void {
    if (!this.isChoice()) {
      return;
    }
    const target = index ?? this.selectedIndex;
    const choice = this.currentChoices[target];
    if (!choice) {
      return;
    }
    if (choice.rapport) {
      gameState.addRapport(choice.rapport);
    }
    this.hideChoices();
    this.showNode(choice.next);
  }

  cancel(): void {
    if (!this.isCancellable()) {
      return;
    }
    this.finish('D3_CANCEL');
  }

  private showNode(id: string): void {
    if (!this.script) {
      this.finish('END');
      return;
    }
    const node = this.script.nodes[id];
    if (!node) {
      console.warn(`Missing dialogue node: ${id}`);
      this.finish('END');
      return;
    }

    this.currentNode = node;
    this.hooks.onNode?.(node);
    if (node.effect) {
      this.hooks.onEffect?.(node.effect, node);
    }

    this.hideChoices();

    if (node.choices && node.choices.length > 0) {
      this.showChoices(node.choices);
      return;
    }

    this.setBoxLayout(DIALOGUE_BOX.y, DIALOGUE_BOX.height);
    this.bodyText.setVisible(true);

    if (node.speaker === 'margo') {
      this.nameTab.setVisible(true);
      this.nameText.setText('玛戈').setVisible(true);
      this.bodyText.setColor(COLORS.body);
    } else {
      this.nameTab.setVisible(false);
      this.nameText.setVisible(false);
      this.bodyText.setColor(COLORS.narration);
    }

    const rawText = typeof node.text === 'function' ? node.text(gameState) : (node.text ?? '');
    this.bodyText.setText(wrapCjk(rawText, 36));
  }

  private showChoices(choices: DialogueChoice[]): void {
    this.currentChoices = choices;
    this.selectedIndex = 0;

    const tall = choices.length >= 4;
    const boxY = tall ? DIALOGUE_BOX.tallY : DIALOGUE_BOX.y;
    const boxH = tall ? DIALOGUE_BOX.tallHeight : DIALOGUE_BOX.height;
    this.setBoxLayout(boxY, boxH);

    this.nameTab.setVisible(false);
    this.nameText.setVisible(false);
    this.bodyText.setVisible(false);

    const rowHeight = 20;
    const top = boxY + (boxH - choices.length * rowHeight) / 2;
    for (let i = 0; i < 4; i++) {
      const view = this.choiceViews[i];
      const choice = choices[i];
      if (!choice) {
        view.highlight.setVisible(false);
        view.cursor.setVisible(false);
        view.label.setVisible(false);
        continue;
      }
      const centerY = top + i * rowHeight + rowHeight / 2;
      view.highlight.setPosition(DIALOGUE_BOX.x + 16, centerY - 12).setVisible(true);
      view.cursor.setPosition(DIALOGUE_BOX.x + 20, centerY - 8).setVisible(true);
      view.label.setPosition(DIALOGUE_BOX.x + 44, centerY).setText(choice.label).setVisible(true);
    }
    this.refreshChoiceHighlight();
  }

  private refreshChoiceHighlight(): void {
    for (let i = 0; i < this.currentChoices.length; i++) {
      const view = this.choiceViews[i];
      const selected = i === this.selectedIndex;
      view.highlight.setVisible(selected);
      view.cursor.setVisible(selected);
    }
  }

  private drawTallBox(): void {
    const x = DIALOGUE_BOX.x;
    const y = DIALOGUE_BOX.tallY;
    const w = DIALOGUE_BOX.width;
    const h = DIALOGUE_BOX.tallHeight;
    this.boxTall.clear();
    this.boxTall.fillStyle(0x10141f, 0.92);
    this.boxTall.fillRect(x, y, w, h);
    this.boxTall.lineStyle(2, 0xa8b5b2, 1);
    this.boxTall.strokeRect(x + 1, y + 1, w - 2, h - 2);
    this.boxTall.lineStyle(1, 0x25562e, 1);
    this.boxTall.strokeRect(x + 5, y + 5, w - 10, h - 10);
  }

  private setBoxLayout(y: number, height: number): void {
    const tall = height > DIALOGUE_BOX.height;
    this.boxImage.setVisible(!tall);
    this.boxTall.setVisible(tall);
    // 名字标签贴在对话框左上沿上方，避免遮挡正文
    this.nameTab.setPosition(DIALOGUE_BOX.x, y - 28);
    this.nameText.setPosition(DIALOGUE_BOX.x + 72, y - 14);
  }

  private hideChoices(): void {
    this.currentChoices = [];
    for (const view of this.choiceViews) {
      view.highlight.setVisible(false);
      view.cursor.setVisible(false);
      view.label.setVisible(false);
    }
  }

  private finish(ending: string): void {
    const onEnd = this.hooks.onEnd;
    this.active = false;
    this.currentNode = null;
    this.script = null;
    this.hooks = {};
    this.hideChoices();
    this.boxImage.setVisible(false);
    this.boxTall.setVisible(false);
    this.nameTab.setVisible(false);
    this.nameText.setVisible(false);
    this.bodyText.setVisible(false);
    onEnd?.(ending);
  }
}
