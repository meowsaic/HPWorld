export enum Stage {
  S0_MORNING = 'S0_MORNING',
  S1_CORRIDOR = 'S1_CORRIDOR',
  S2_QUEST_ACCEPTED = 'S2_QUEST_ACCEPTED',
  S3_CAPTURE = 'S3_CAPTURE',
  S4_RETURN = 'S4_RETURN',
  S5_EVENING = 'S5_EVENING',
  S6_COMPLETE = 'S6_COMPLETE',
}

export const STAGE_GOALS: Record<Stage, string> = {
  [Stage.S0_MORNING]: '离开休息室（公告栏在出口旁）',
  [Stage.S1_CORRIDOR]: '沿走廊去看看尽头的火光',
  [Stage.S2_QUEST_ACCEPTED]: '进入旧储藏室，帮玛戈抓回火蜥蜴',
  [Stage.S3_CAPTURE]: '用障碍咒（J）命中火蜥蜴 3 次',
  [Stage.S4_RETURN]: '回斯莱特林公共休息室',
  [Stage.S5_EVENING]: '去湖景窗前待一会儿',
  [Stage.S6_COMPLETE]: '切片已完成 · 可自由探索',
};

export function isEveningStage(stage: Stage): boolean {
  return stage === Stage.S5_EVENING || stage === Stage.S6_COMPLETE;
}
