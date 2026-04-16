export type RuleKey =
  | 'rule_0'
  | 'rule_1'
  | 'rule_5'
  | 'rule_6'
  | 'rule_7'
  | 'rule_8'
  | 'rule_9'
  | 'rule_14'
  | 'rule_15'
  | 'rule_17'
  | 'rule_18'
  | 'rule_19';

export type Rules = Record<RuleKey, number>;

export interface UrbanRuleRow {
  category: string;
  name: string;
  description: string;
  note: string;
  key: RuleKey;
  options?: number[];
}

export const DEFAULT_RULES: Rules = {
  rule_0: 0,
  rule_1: 8,
  rule_5: 6,
  rule_6: 6,
  rule_7: 3,
  rule_8: 2,
  rule_9: 5,
  rule_14: 0,
  rule_15: 1,
  rule_17: 3,
  rule_18: 0,
  rule_19: 0,
};

export const URBAN_ROWS: UrbanRuleRow[] = [
  { category: '法定都更獎勵', name: '原建築容積獎勵', description: '依更新前原有建築容積條件估算可申請獎勵比例。', note: '作為都更獎勵的起始項目。', key: 'rule_0' },
  { category: '法定都更獎勵', name: '結構安全評估', description: '依建物耐震、危老或結構安全評估結果套用固定比例。', note: '常見級距 0%、8%、10%。', key: 'rule_1', options: [0, 8, 10] },
  { category: '法定都更獎勵', name: '開放空間', description: '配置可供公眾使用之開放空間可取得獎勵。', note: '採固定級距選項。', key: 'rule_5', options: [0, 2, 4, 6, 8, 10] },
  { category: '法定都更獎勵', name: '公益設施', description: '提供公益性或社會福利設施之獎勵。', note: '採固定級距選項。', key: 'rule_6', options: [0, 2, 4, 6, 8, 10] },
  { category: '法定都更獎勵', name: '規模獎勵', description: '基地整合規模愈完整，可取得較高獎勵。', note: '常見級距 0%、3%、4%、5%。', key: 'rule_7', options: [0, 3, 4, 5] },
  { category: '法定都更獎勵', name: '公共設施改善', description: '配合公共設施整理與改善工程之加成。', note: '常見級距 0%、2%、4%、6%、10%。', key: 'rule_8', options: [0, 2, 4, 6, 10] },
  { category: '法定都更獎勵', name: '時程獎勵', description: '於鼓勵期間內完成更新可取得額外獎勵。', note: '常見級距 0%、3.5%、5%。', key: 'rule_9', options: [0, 3.5, 5] },
  { category: '高低比與整體設計', name: '高低比獎勵 A', description: '對應基地條件、道路寬度與高低比控制之獎勵級距。', note: '常見選項 0%、2%、3%。', key: 'rule_14', options: [0, 2, 3] },
  { category: '高低比與整體設計', name: '高低比獎勵 B', description: '符合特定高低比條件時追加的輔助獎勵。', note: '常見選項 0%、1%。', key: 'rule_15', options: [0, 1] },
  { category: '高低比與整體設計', name: '整體設計獎勵', description: '整體開發設計完整、界面改善佳時可取得額外加成。', note: '常見選項 0%、3%。', key: 'rule_17', options: [0, 3] },
  { category: '高低比與整體設計', name: '道路條件修正', description: '配合道路條件與基地深度修正後之獎勵。', note: '常見選項 0%、2%、3%、4%。', key: 'rule_18', options: [0, 2, 3, 4] },
  { category: '高低比與整體設計', name: '小面積基地修正', description: '對小面積基地或特殊街廓條件提供微幅調整。', note: '常見選項 0%、0.25%。', key: 'rule_19', options: [0, 0.25] },
];
