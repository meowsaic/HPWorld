import { Stage } from '../data/stages';

/** 切片内全局状态；无存档，标题开始/回到标题时重置。 */
export class GameState {
  stage: Stage = Stage.S0_MORNING;
  read_noticeboard = false;
  margo_met = false;
  sal_captured = false;
  rapport = 0;
  cure_for_boils = 0;
  margo_retalk_index = 0;
  play_time = 0;
  timerRunning = false;

  reset(): void {
    this.stage = Stage.S0_MORNING;
    this.read_noticeboard = false;
    this.margo_met = false;
    this.sal_captured = false;
    this.rapport = 0;
    this.cure_for_boils = 0;
    this.margo_retalk_index = 0;
    this.play_time = 0;
    this.timerRunning = false;
  }

  addRapport(amount: number): void {
    this.rapport = Math.max(0, Math.min(3, this.rapport + amount));
  }

  get isPartner(): boolean {
    return this.rapport >= 2;
  }

  get endingTierLabel(): string {
    return this.isPartner ? '搭档' : '点头之交';
  }

  get formattedPlayTime(): string {
    const total = Math.max(0, Math.floor(this.play_time));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
}

export const gameState = new GameState();
