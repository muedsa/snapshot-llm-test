// B05 case metadata: Pillight (smart pill organizer + companion app).
export const CASES = [
  { id: 'case-01', title: '药盒设备说明', file: 'device', dims: [1200, 900], minBody: 14, required: ['分药灯', '七格药仓', '指示灯', '长按 3 秒', 'USB-C'] },
  { id: 'case-02', title: '今日服药', file: 'today', dims: [390, 844], minBody: 16, required: ['今天', '早上', '晚上', '已服', '待服'], dataChecks: ['dose counts equal the rows'] },
  { id: 'case-03', title: '相互作用警告', file: 'interaction', dims: [390, 844], minBody: 16, required: ['相互作用', '华法林', '布洛芬', '出血', '联系药师'] },
  { id: 'case-04', title: '药房标签扫描', file: 'scan', dims: [390, 844], minBody: 16, required: ['扫描标签', '用法', '有效期', '加入'] },
  { id: 'case-05', title: '家属状态', file: 'family', dims: [430, 932], minBody: 16, required: ['妈妈', '今日', '已服', '未服', '电话'] },
  { id: 'case-06', title: '就诊摘要', file: 'visit-summary', dims: [794, 1123], minBody: 12, required: ['就诊摘要', '用药清单', '相互作用', '药师', '示例'] },
  { id: 'case-07', title: '夜间大字号', file: 'night', dims: [390, 844], minBody: 18, required: ['夜间', '下一剂', '晚上 8:00', '稍后提醒', '已服'], dataChecks: ['next dose time matches the schedule'] },
  { id: 'case-08', title: '服药历史', file: 'history', dims: [800, 600], minBody: 14, required: ['服药历史', '本周', '依从率', '漏服'], dataChecks: ['adherence = taken / planned (2dp)'] },
  { id: 'case-09', title: '缺药补货', file: 'refill', dims: [390, 844], minBody: 16, required: ['补货', '剩余', '药房', '预计'] },
  { id: 'case-10', title: '开箱卡', file: 'unboxing', dims: [1000, 700], minBody: 14, required: ['开箱', '三步开始', '充电', '装药', '家属绑定'] },
];
