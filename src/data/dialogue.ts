import type { GameState } from '../systems/GameState';

export type Speaker = 'margo' | 'narration';

export interface DialogueChoice {
  label: string;
  next: string;
  rapport?: number;
}

export interface DialogueNode {
  id: string;
  speaker?: Speaker;
  text?: string | ((state: GameState) => string);
  next?: string;
  choices?: DialogueChoice[];
  /** 选项节点是否允许 Esc 放弃（仅 D3 口令选择）。 */
  cancellable?: boolean;
  /** 进入节点时触发的一次性效果。 */
  effect?: 'grant_item';
  /** 该节点关闭时结束对话并上报对应结束标记。 */
  ending?: string;
}

export interface DialogueScript {
  start: string;
  nodes: Record<string, DialogueNode>;
}

function choiceNode(id: string, choices: DialogueChoice[], cancellable = false): DialogueNode {
  return { id, choices, cancellable };
}

const d1Nodes: Record<string, DialogueNode> = {
  D1_01: {
    id: 'D1_01',
    speaker: 'margo',
    text: '站住。别再往前走了——除非你想被烤熟。',
    next: 'D1_02',
  },
  D1_02: {
    id: 'D1_02',
    speaker: 'narration',
    text: '旧储藏室的门缝里透出橙红色的火光，门板上全是新鲜焦痕。一个三年级模样的斯莱特林女生抱着黄铜罐守在门口，袍角沾着灰。',
    next: 'D1_03',
  },
  D1_03: {
    id: 'D1_03',
    speaker: 'margo',
    text: '二年级的？正好。过来帮个忙。',
    next: 'C1',
  },
  C1: choiceNode('C1', [
    { label: '「什么忙？先说清楚。」', next: 'D1_04A', rapport: 1 },
    { label: '「你是……三年级的那位？我在魔药课上见过你。」', next: 'D1_04B' },
    { label: '「有危险的话，我为什么要帮？」', next: 'D1_04C', rapport: 1 },
  ]),
  D1_04A: {
    id: 'D1_04A',
    speaker: 'margo',
    text: '不错。斯莱特林该有的样子——先问代价，再谈交情。',
    next: 'D1_05',
  },
  D1_04B: {
    id: 'D1_04B',
    speaker: 'margo',
    text: '……你观察力不错。可惜现在不是叙旧的时候。',
    next: 'D1_05',
  },
  D1_04C: {
    id: 'D1_04C',
    speaker: 'margo',
    text: '问得好。因为弄丢它的人是我，而看见它跑出来的人——现在是你了。',
    next: 'D1_05',
  },
  D1_05: {
    id: 'D1_05',
    speaker: 'margo',
    text: '我昨晚替教授清点旧储藏室的耗材。箱子里三只火蜥蜴，今早只剩两只。第三只顶开箱盖，躲进去了。',
    next: 'D1_06',
  },
  D1_06: {
    id: 'D1_06',
    speaker: 'margo',
    text: '它离开火源最多撑六个钟头。可这屋里堆着羊皮纸、干荨麻和半桶朗姆酒——它一受惊就喷火星。',
    next: 'C2',
  },
  C2: choiceNode('C2', [
    { label: '「为什么不直接告诉教授？」', next: 'D1_07A' },
    { label: '「所以你要把它抓回罐子里。」', next: 'D1_07B' },
    { label: '「听起来你已经有计划了。要我做什么？」', next: 'D1_07C' },
  ]),
  D1_07A: {
    id: 'D1_07A',
    speaker: 'margo',
    text: '因为我不想开学第三周就换来一句“连三只蜥蜴都数不清”。而且弄丢一只，要赔三个加隆。',
    next: 'D1_08',
  },
  D1_07B: {
    id: 'D1_07B',
    speaker: 'margo',
    text: '观察力不错。它喜欢往热的地方钻，我就把铜火盆留在了里面。只要有人把它从火盆边赶开，我就能用罐子扣住它。',
    next: 'D1_08',
  },
  D1_07C: {
    id: 'D1_07C',
    speaker: 'margo',
    text: '障碍咒。把它往门口逼，别伤着它——活的才值钱。何况它只是吓坏了。',
    next: 'D1_08',
  },
  D1_08: {
    id: 'D1_08',
    speaker: 'margo',
    text: '我一只手要扶罐子，腾不出手施咒。你负责念咒，我负责扣罐子。它喷火星之前会先鼓腮——看见它鼓腮，就往旁边让。',
    next: 'D1_09',
  },
  D1_09: {
    id: 'D1_09',
    speaker: 'margo',
    text: '放心，不白干。抓完它，我有东西给你。',
    next: 'C3',
  },
  C3: choiceNode('C3', [
    { label: '「成交。速战速决。」', next: 'D1_10A' },
    { label: '「你确定它不会把我们都点着？」', next: 'D1_10B', rapport: 1 },
    { label: '「它才那么小。别弄疼它。」', next: 'D1_10C', rapport: 1 },
  ]),
  D1_10A: {
    id: 'D1_10A',
    speaker: 'margo',
    text: '这才像话。跟紧我。',
    next: 'D1_11',
  },
  D1_10B: {
    id: 'D1_10B',
    speaker: 'margo',
    text: '真要烧起来，我至少会先保住药瓶。……开玩笑的。大概。',
    next: 'D1_11',
  },
  D1_10C: {
    id: 'D1_10C',
    speaker: 'margo',
    text: '……行吧。你这种斯莱特林倒不多见。放心，我要的是活的。',
    next: 'D1_11',
  },
  D1_11: {
    id: 'D1_11',
    speaker: 'margo',
    text: '咒语是“障碍重重”——Impedimenta。念清楚，杖尖对着它前面的地砖打。走。',
    ending: 'D1',
  },
};

const scNodes: Record<string, DialogueNode> = {
  SC_01: {
    id: 'SC_01',
    speaker: 'narration',
    text: '门在身后合上，木楔咔哒一声卡紧。旧储藏室里堆满木箱、干草药和落灰的药瓶，空气里全是硫磺味。',
    next: 'SC_02',
  },
  SC_02: {
    id: 'SC_02',
    speaker: 'margo',
    text: '看见了吗？火盆边上。它一紧张就鼓腮——鼓完腮，火星就来了。我数三下。',
    next: 'SC_03',
  },
  SC_03: {
    id: 'SC_03',
    speaker: 'narration',
    text: '玛戈抱着黄铜罐退到房间另一头，蹲下身，掀开罐盖。火蜥蜴从火盆沿探出头，腮帮慢慢鼓了起来。',
    ending: 'D1_5',
  },
};

const d2Nodes: Record<string, DialogueNode> = {
  D2_01: {
    id: 'D2_01',
    speaker: 'narration',
    text: '火蜥蜴蜷在黄铜罐底，尾巴尖还亮着一小簇火苗。玛戈拧紧罐盖，长长地出了一口气。',
    next: 'D2_02',
  },
  D2_02: {
    id: 'D2_02',
    speaker: 'margo',
    text: '三只。一只不少。',
    next: 'D2_03',
  },
  D2_03: {
    id: 'D2_03',
    speaker: 'margo',
    text: '……你的障碍咒，比我想的准。',
    next: 'C4',
  },
  C4: choiceNode('C4', [
    { label: '「说好的报酬呢？」', next: 'D2_04A', rapport: 1 },
    { label: '「它没事就好。」', next: 'D2_04B', rapport: 1 },
    { label: '「刚才那下，你是故意让我打的吧。」', next: 'D2_04C', rapport: 1 },
  ]),
  D2_04A: {
    id: 'D2_04A',
    speaker: 'margo',
    text: '啧，记得比我还清楚。行——至少你不装，跟你打交道省心。',
    next: 'D2_05',
  },
  D2_04B: {
    id: 'D2_04B',
    speaker: 'margo',
    text: '……你这人有点怪。不过，谢了。',
    next: 'D2_05',
  },
  D2_04C: {
    id: 'D2_04C',
    speaker: 'margo',
    text: '你猜。一个人施咒，总比两个人手忙脚乱强。',
    next: 'D2_05',
  },
  D2_05: {
    id: 'D2_05',
    speaker: 'margo',
    text: '（从腰间取下一只小药瓶，递过来）拿着。治疗疖子药水，我自己配的——比课本上的方子少熬十分钟，效果一样。别在课上用，丢人。',
    effect: 'grant_item',
    next: 'D2_06',
  },
  D2_06: {
    id: 'D2_06',
    speaker: 'margo',
    text: '还有，今天的事只有你和我知道。要是传出去半个字……',
    next: 'C5',
  },
  C5: choiceNode('C5', [
    { label: '「放心，我嘴严。」', next: 'D2_07A' },
    { label: '「那要看你给的药水好不好用了。」', next: 'D2_07B' },
    { label: '「你打算怎么谢我第二次？」', next: 'D2_07C' },
  ]),
  D2_07A: {
    id: 'D2_07A',
    speaker: 'margo',
    text: '最好是这样。',
    next: 'D2_08',
  },
  D2_07B: {
    id: 'D2_07B',
    speaker: 'margo',
    text: '不好用就回来找我。我给你换一瓶“更有效”的。',
    next: 'D2_08',
  },
  D2_07C: {
    id: 'D2_07C',
    speaker: 'margo',
    text: '……得寸进尺。我喜欢。',
    next: 'D2_08',
  },
  D2_08: {
    id: 'D2_08',
    speaker: 'margo',
    text: (state) =>
      state.read_noticeboard
        ? '回吧。口令记住了吧？『Ambition』。墙可不认脸。'
        : '回吧。口令是『Ambition』——下次出门前先看一眼公告栏，别指望每次都有我。',
    next: 'D2_09',
  },
  D2_09: {
    id: 'D2_09',
    speaker: 'narration',
    text: '玛戈把黄铜罐塞进木箱，用膝盖压上箱盖，又用脚尖踢开了门边的木楔。门开了一道缝，走廊的冷风灌进来。',
    ending: 'D2',
  },
};

const d3Nodes: Record<string, DialogueNode> = {
  D3_00: {
    id: 'D3_00',
    speaker: 'narration',
    text: '冰凉的石墙沉默着，像在等一句话。',
    next: 'D3_C',
  },
  D3_C: choiceNode(
    'D3_C',
    [
      { label: '「Ambition。」', next: 'D3_OK' },
      { label: '「Aspiration。」', next: 'D3_WA2' },
      { label: '「Pure-blood。」', next: 'D3_WA3' },
      { label: '「……我忘了。」', next: 'D3_HINT' },
    ],
    true,
  ),
  D3_OK: {
    id: 'D3_OK',
    speaker: 'narration',
    text: '石墙无声地滑开，露出一道低矮的通道。绿色的光从里面漫出来。',
    ending: 'D3_OK',
  },
  D3_WA2: {
    id: 'D3_WA2',
    speaker: 'narration',
    text: '石墙纹丝不动。黑暗里传来一声极轻的、像蛇一样的嘶声。',
    next: 'D3_C',
  },
  D3_WA3: {
    id: 'D3_WA3',
    speaker: 'narration',
    text: '石墙毫无反应。口令早就换了——公告栏上写得很清楚。',
    next: 'D3_C',
  },
  D3_HINT: {
    id: 'D3_HINT',
    speaker: 'narration',
    text: '你努力回想公告栏上的那行字。第一个音节是“Am”……',
    next: 'D3_C',
  },
};

const d4Nodes: Record<string, DialogueNode> = {
  E1: {
    id: 'E1',
    speaker: 'narration',
    text: '窗外的湖水已经暗成墨绿色。一串气泡从窗棂边升上去，紧接着，一片比窗框还宽的阴影缓缓滑过——是那只巨乌贼。',
    next: 'E2',
  },
  E2: {
    id: 'E2',
    speaker: 'narration',
    text: (state) =>
      state.isPartner
        ? '宿舍楼梯口传来一声轻咳。玛戈抱着一摞书探出头，冲你晃了晃手里的空药瓶：『喂。明天魔药课，帮我占个靠前的位子。』没等你回答，她就缩回去了。'
        : '休息室里只有炉火在噼啪作响。你摸了摸袍子口袋里的那瓶药水，想起储藏室里那句别扭的『谢了』。',
    ending: 'D4',
  },
};

export const DIALOGUE_SCRIPTS = {
  D1: { start: 'D1_01', nodes: d1Nodes },
  D1_5: { start: 'SC_01', nodes: scNodes },
  D2: { start: 'D2_01', nodes: d2Nodes },
  D3: { start: 'D3_00', nodes: d3Nodes },
  D4: { start: 'E1', nodes: d4Nodes },
} satisfies Record<string, DialogueScript>;

export type DialogueScriptId = keyof typeof DIALOGUE_SCRIPTS;

/** 交互文本与提示固定文案。 */
export const D1_TUTORIAL_HINT = 'J：施放【障碍重重】。命中火蜥蜴 3 次，把它逼进黄铜罐。';
export const SC_TUTORIAL_BANNER = 'A/D 移动 · J 障碍咒 · 看到鼓腮就躲开';

export const ST_MARGO_FIRST_TALK =
  '还没走？门在左边。别碰架子上的瓶子——尤其别碰第三层那瓶绿色的。';
export const ST_MARGO_RETALK = '赶紧回去。我还要再数一遍。';
export const ST_MARGO_S6_TALK =
  '还不回去？……算了，随你。别碰第三层那瓶绿色的。';

export const ST_DOOR_LOCKED_TEXT = '门被木楔牢牢卡住了。得先把火蜥蜴的事解决。';
