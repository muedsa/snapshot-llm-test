// B06 case metadata: ten everyday information problems reinvented.
export const CASES = [
  { id: 'case-01', title: '药品说明书 · 一看就懂', file: 'med-leaflet', dims: [900, 1200], minBody: 16, required: ['这是什么药', '怎么吃', '常见副作用', '什么时候找医生'], problem: '说明书常是小字密集的法律文本，患者找不到“怎么吃”和“什么时候该就医”。', assumption: true },
  { id: 'case-02', title: '电费账单 · 为什么变了', file: 'power-bill', dims: [1000, 1300], minBody: 14, required: ['本期用电', '上月对比', '阶梯电价', '应付金额'], problem: '账单数字多、比较难，用户不知道为何比上月贵。', assumption: true, dataChecks: ['total cents = base + tier1 + tier2', 'kWh and tier ranges consistent'] },
  { id: 'case-03', title: '租约要点 · 五条看懂', file: 'lease-terms', dims: [1200, 900], minBody: 14, required: ['押金', '维修', '提前解约', '续租', '宠物'], problem: '租约是长文合同，关键义务藏在条款里。', assumption: true },
  { id: 'case-04', title: '换乘卡', file: 'transfer-card', dims: [800, 1100], minBody: 16, required: ['换乘', '站台', '分钟', '第 1 步', '第 2 步', '第 3 步'], problem: '站内换乘信息分散，乘客赶时间时看错站台。', assumption: true, dataChecks: ['walking minutes plus waiting equal the total buffer'] },
  { id: 'case-05', title: '营养标签对比', file: 'nutrition', dims: [900, 900], minBody: 14, required: ['每 100 g', '每份', '能量', '钠', '高', '低'], problem: '“每 100g”与“每份”混用，难以比较两种吃法。', assumption: true, dataChecks: ['per-serving values = per-100g * serving/100 (rounded)'] },
  { id: 'case-06', title: '检查预约单', file: 'appointment', dims: [700, 1000], minBody: 16, required: ['预约', '日期', '地点', '空腹', '带好'], problem: '预约单上日期、地点、准备事项混在一起，患者容易漏做准备。', assumption: true },
  { id: 'case-07', title: '保险免赔额 · 谁付多少', file: 'deductible', dims: [1100, 850], minBody: 14, required: ['免赔额', '自付', '保险支付', '共付比例'], problem: '免赔额与共付比例的组合难以理解，用户不知道一笔费用自己付多少。', assumption: true, dataChecks: ['example splits: self-pay = min(total, deductible) + max(0, total - deductible) * copay'] },
  { id: 'case-08', title: '快递取件卡', file: 'parcel-pickup', dims: [600, 900], minBody: 16, required: ['取件码', '柜机位置', '营业时间', '取件截止'], problem: '取件短信字段混乱，用户跑错柜机或错过截止。', assumption: true },
  { id: 'case-09  ', title: '家长通知 · 先做三件事', file: 'school-notice', dims: [800, 1050], minBody: 16, required: ['要做的三件事', '回复', '带', '截止'], problem: '学校通知把行动事项埋在长段落里。', assumption: true },
  { id: 'case-10', title: '洗衣机错误代码 E3', file: 'error-code', dims: [700, 1000], minBody: 16, required: ['E3', '先做', '原因', '报修'], problem: '错误代码没有解释，用户只能搜论坛或直接报修。', assumption: true },
];
