// Shared, consistent product facts for every Pillight screen.
export const DATA = {
  product: '分药灯',
  brand: 'Pillight',
  patient: { name: '王秀兰', age: 72, id: 'P-2041' },
  family: { relation: '女儿', name: '王蕾', phone: '138 **** 2041' },
  meds: [
    { id: 'M1', name: '氨氯地平', dose: '5 mg', schedule: '早上 8:00', kind: '处方' },
    { id: 'M2', name: '二甲双胍', dose: '0.5 g', schedule: '早晚餐后', kind: '处方' },
    { id: 'M3', name: '阿托伐他汀', dose: '20 mg', schedule: '晚上 8:00', kind: '处方' },
    { id: 'M4', name: '华法林', dose: '3 mg', schedule: '晚上 8:00', kind: '处方' },
    { id: 'M5', name: '布洛芬', dose: '200 mg', schedule: '按需 · 头痛', kind: '非处方' },
  ],
  today: [
    { slot: '早上 8:00', items: ['氨氯地平 5 mg', '二甲双胍 0.5 g'], taken: true },
    { slot: '晚上 8:00', items: ['阿托伐他汀 20 mg', '华法林 3 mg'], taken: false },
  ],
  // interaction (sample content, not medical advice)
  interaction: { pair: ['华法林', '布洛芬'], risk: '出血风险可能增加', detail: '华法林本身有抗凝作用，布洛芬（非甾体抗炎药）可能增加出血风险。请先咨询药师或医生，不要自行停药。', pharmacist: '临川市第一医院 · 用药咨询 09:00–17:00' },
  // weekly adherence sample (7 days, planned doses per day, taken)
  week: [
    { day: '一', planned: 4, taken: 4 }, { day: '二', planned: 4, taken: 4 }, { day: '三', planned: 4, taken: 3 },
    { day: '四', planned: 4, taken: 4 }, { day: '五', planned: 4, taken: 4 }, { day: '六', planned: 4, taken: 4 },
    { day: '日', planned: 4, taken: 2 },
  ],
  night: { nextDose: '晚上 8:00', remaining: '2 粒', now: '21:40' },
  scan: { label: { drug: '阿托伐他汀钙片', dose: '20 mg', usage: '每晚 1 片，口服', valid: '2027-05-31', qty: '30 片' } },
  refill: [
    { med: '二甲双胍', left: 6, days: 3 },
    { med: '华法林', left: 9, days: 9 },
  ],
};

export const T = {
  paper: '#FBF7EF', ink: '#22262B', muted: '#6B7280', faint: '#9AA0A8', line: '#E4DCCD',
  green: '#2E7D5B', greenSoft: '#E3EFE7', amber: '#E8A23A', amberSoft: '#FBEED7',
  red: '#C0392B', redSoft: '#F7E3DF', panel: '#F1EAE0', white: '#FFFFFF', dark: '#14181D',
};
