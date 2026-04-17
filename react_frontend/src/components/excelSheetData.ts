export type RuleKey =
  | 'rule_6'
  | 'rule_7'
  | 'rule_8'
  | 'rule_9'
  | 'rule_10'
  | 'rule_11'
  | 'rule_12'
  | 'rule_13'
  | 'rule_14'
  | 'rule_15'
  | 'rule_16'
  | 'rule_17'
  | 'rule_18'
  | 'rule_20'
  | 'rule_21'
  | 'rule_22'
  | 'rule_23'
  | 'rule_24'
  | 'rule_25'
  | 'rule_26'
  | 'rule_27'
  | 'rule_28'
  | 'rule_31'
  | 'rule_32'
  | 'rule_33'
  | 'rule_34'
  | 'rule_35'
  | 'rule_36'
  | 'rule_38'
  | 'rule_39';

export type Rules = Record<RuleKey, number>;

export interface UrbanSheetRow {
  row: number;
  law: string;
  item: string;
  subItem: string;
  standard: string;
  defaultPercent: number;
  calcNote: string;
  uiNote: string;
  ruleKey?: RuleKey;
  options?: number[];
  isSubtotal?: boolean;
  isTotal?: boolean;
}

export interface BuildingSheetRow {
  row: number;
  group: string;
  item: string;
  note: string;
}

export const DEFAULT_RULES: Rules = {
  rule_6: 0,
  rule_7: 0.08,
  rule_8: 0,
  rule_9: 0,
  rule_10: 0,
  rule_11: 0.06,
  rule_12: 0.06,
  rule_13: 0.03,
  rule_14: 0.02,
  rule_15: 0.05,
  rule_16: 0,
  rule_17: 0,
  rule_18: 0,
  rule_20: 0,
  rule_21: 0.01,
  rule_22: 0,
  rule_23: 0.03,
  rule_24: 0,
  rule_25: 0,
  rule_26: 0.01,
  rule_27: 0,
  rule_28: 0.02,
  rule_31: 0.3,
  rule_32: 0,
  rule_33: 0,
  rule_34: 0,
  rule_35: 0,
  rule_36: 0,
  rule_38: 0,
  rule_39: 0,
};

export const URBAN_SHEET_ROWS: UrbanSheetRow[] = [
  { row: 6, law: '都市更新建築容積獎勵辦法', item: '第五條', subItem: '', standard: '實施容積管制前已興建完成之合法建築物，其原建築容積高於基準容積者，得依原建築容積建築，或依原建築基地基準容積之10%給予獎勵容積。', defaultPercent: 0, calcNote: '視個案狀況，應以使照存根面積打折估算；原容積應請建築師依據使照竣工圖核算並簽證後函請建管單位確認是否高於基準容積。', uiNote: '獎勵值填空', ruleKey: 'rule_6' },
  { row: 7, law: '', item: '第六條', subItem: '', standard: '都市更新事業計畫範圍內之建築物符合下列情形之一者，依原建築基地基準容積一定比率給予獎勵容積：1.經建築主管機關依建築法規、災害防救法規通知限期拆除、逕予強制拆除或評估有危險之虞應限期補強或拆除：10%。2.經結構安全性能評估結果未達最低等級：8%。', defaultPercent: 0.08, calcNote: '視個案狀況，以有謄本或使用執照之建築物經結構初評未達最低等級計算。', uiNote: '獎勵值下拉表單（10%、8%）', ruleKey: 'rule_7', options: [0.1, 0.08] },
  { row: 8, law: '', item: '第七條', subItem: '', standard: '依主管機關公告提供指定之社會福利設施或其他公益設施，建築物及其土地產權無償登記為公有者，除不計入容積外，其獎勵額度以基準容積之30%為上限。', defaultPercent: 0, calcNote: '視個案狀況，並應以主管機關公告指定之社會福利設施或其他公益設施為主。', uiNote: '獎勵值填空', ruleKey: 'rule_8' },
  { row: 9, law: '', item: '第八條', subItem: '', standard: '協助取得及開闢都市更新事業計畫範圍內或其周邊公共設施用地，產權登記為公有者，其獎勵額度以基準容積之15%為上限。', defaultPercent: 0, calcNote: '視個案狀況，協助取得及開闢道路用地應取得土地捐贈同意書。', uiNote: '獎勵值填空', ruleKey: 'rule_9' },
  { row: 10, law: '', item: '第九條', subItem: '', standard: '都市更新事業計畫範圍內之古蹟、歷史建築、紀念建築及聚落建築群，辦理整體性保存、修復、再利用及管理維護者，除不計入容積外，並得依該建築物實際面積之1.5倍，給予獎勵容積。', defaultPercent: 0, calcNote: '視個案區位是否涉及古蹟、歷史建築等。', uiNote: '獎勵值填空', ruleKey: 'rule_10' },
  { row: 11, law: '', item: '第十條', subItem: '', standard: '取得候選綠建築證書，依下列等級給予獎勵容積：鑽石級10%、黃金級8%、銀級6%、銅級4%、合格級2%。', defaultPercent: 0.06, calcNote: '暫以取得綠建築銀級候選證書估計。', uiNote: '獎勵值下拉表單（10%、8%、6%、4%、2%）', ruleKey: 'rule_11', options: [0.1, 0.08, 0.06, 0.04, 0.02] },
  { row: 12, law: '', item: '第十一條', subItem: '', standard: '取得候選智慧建築證書，依下列等級給予獎勵容積：鑽石級10%、黃金級8%、銀級6%、銅級4%、合格級2%。', defaultPercent: 0.06, calcNote: '暫以取得智慧建築銀級候選證書估計。', uiNote: '獎勵值下拉表單（10%、8%、6%、4%、2%）', ruleKey: 'rule_12', options: [0.1, 0.08, 0.06, 0.04, 0.02] },
  { row: 13, law: '', item: '第十二條', subItem: '', standard: '採無障礙環境設計者，依下列規定給予獎勵容積：1.取得無障礙住宅建築標章5%。2.依住宅性能評估實施辦法辦理新建住宅性能評估之無障礙環境，第一級4%、第二級3%。', defaultPercent: 0.03, calcNote: '暫以無障礙環境第二級估計。', uiNote: '獎勵值下拉表單（5%、4%、3%）', ruleKey: 'rule_13', options: [0.05, 0.04, 0.03] },
  { row: 14, law: '', item: '第十三條', subItem: '', standard: '採建築物耐震設計者，依下列規定給予獎勵容積：1.取得耐震設計標章10%。2.依住宅性能評估實施辦法辦理新建住宅性能評估之結構安全性能，第一級6%、第二級4%、第三級2%。', defaultPercent: 0.02, calcNote: '暫以結構安全性能第三級估計。', uiNote: '獎勵值下拉表單（10%、6%、4%、2%）', ruleKey: 'rule_14', options: [0.1, 0.06, 0.04, 0.02] },
  { row: 15, law: '', item: '第十四條', subItem: '', standard: '本辦法108.5.15修正條文施行日起一定期間內，擬訂都市更新事業計畫報核者，劃定應實施更新地區者給予5%，未經劃定者給予3.5%。', defaultPercent: 0.05, calcNote: '視個案基地區位是否位於更新地區而定。', uiNote: '獎勵值下拉表單（5%、3.5%）', ruleKey: 'rule_15', options: [0.05, 0.035] },
  { row: 16, law: '', item: '第十五條', subItem: '', standard: '都市更新事業計畫範圍重建區段含一個以上完整計畫街廓或土地面積達一定規模以上者，依規定給予獎勵容積。', defaultPercent: 0, calcNote: '視個案基地區位與面積規模而定。', uiNote: '獎勵值填空', ruleKey: 'rule_16' },
  { row: 17, law: '', item: '第十六條', subItem: '', standard: '更新前門牌戶達二十戶以上，並經全體土地及合法建築物所有權人同意以協議合建方式實施者，給予基準容積5%獎勵容積。', defaultPercent: 0, calcNote: '視個案狀況而定。', uiNote: '獎勵值下拉表單（5%）', ruleKey: 'rule_17', options: [0.05] },
  { row: 18, law: '', item: '第十七條', subItem: '', standard: '處理占有他人土地之舊違章建築戶，依實測面積給予獎勵容積，其獎勵額度以基準容積20%為上限。', defaultPercent: 0, calcNote: '視個案狀況而定，舊違章戶認定以民國77年8月1日以前興建完成者為限。', uiNote: '獎勵值填空', ruleKey: 'rule_18' },
  { row: 19, law: '', item: '小計', subItem: '', standard: '', defaultPercent: 0.3, calcNote: '', uiNote: '', isSubtotal: true },
  { row: 20, law: '臺北市都市更新建築容積獎勵辦法', item: '一、都市環境之貢獻', subItem: '建築規劃設計(一)', standard: '符合退縮、人行通道、開放空間、半戶外空間、建築量體設計等條件者，符合3項給1%、4項給2%、5項以上給3%。', defaultPercent: 0, calcNote: '視個案狀況與建築師檢討結果而定。', uiNote: '獎勵值下拉表單（2%、3%）', ruleKey: 'rule_20', options: [0, 0.02, 0.03] },
  { row: 21, law: '', item: '', subItem: '建築規劃設計(二)', standard: '基地設置雨水流出抑制設施，達法定雨水貯留量二倍以上，給予1%獎勵。', defaultPercent: 0.01, calcNote: '暫以基地設置雨水流出抑制設施估算。', uiNote: '獎勵值下拉表單（1%）', ruleKey: 'rule_21', options: [0, 0.01] },
  { row: 22, law: '', item: '', subItem: '建築規劃設計(三)', standard: '沿街面留設供人行走之地面道路或騎樓且具延續性者，依實際留設面積給予獎勵。', defaultPercent: 0, calcNote: '視個案狀況與建築師設計內容而定。', uiNote: '獎勵值填空', ruleKey: 'rule_22' },
  { row: 23, law: '', item: '', subItem: '建築規劃設計(四)', standard: '符合臺北市都市更新及爭議處理審議會建築設計類別全部審議原則者，給予3%。', defaultPercent: 0.03, calcNote: '暫以3%估算。', uiNote: '獎勵值下拉表單（3%）', ruleKey: 'rule_23', options: [0, 0.03] },
  { row: 24, law: '', item: '', subItem: '建築規劃設計(五)', standard: '建築物採屋頂平臺綠化及立面垂直綠化，綠覆率達規定1.6倍以上者，依級距給予2%、3%、4%。', defaultPercent: 0, calcNote: '視個案狀況與建築師設計內容而定。', uiNote: '獎勵值下拉表單（2%、3%、4%）', ruleKey: 'rule_24', options: [0, 0.02, 0.03, 0.04] },
  { row: 25, law: '', item: '', subItem: '改善都市環境', standard: '協助同一街廓或毗鄰街廓整修順平騎樓或無遮簷人行道，整修一棟建築物給予0.25%獎勵。', defaultPercent: 0, calcNote: '視個案狀況與建築師設計內容而定。', uiNote: '獎勵值下拉表單（0.25%）', ruleKey: 'rule_25', options: [0, 0.0025] },
  { row: 26, law: '', item: '二、新技術之應用', subItem: '新技術應用', standard: '提供充電汽車及機車停車位，其數量達法定停車位總數量3%以上者，給予1%獎勵。', defaultPercent: 0.01, calcNote: '暫以提供足量充電車位估算。', uiNote: '獎勵值下拉表單（1%）', ruleKey: 'rule_26', options: [0, 0.01] },
  { row: 27, law: '', item: '三、有助於都市更新事業之實施', subItem: '促進都市更新(一)', standard: '提供經費予本市都市更新基金，有助於推動都市更新事業之實施，依公式換算獎勵容積。', defaultPercent: 0, calcNote: '視個案狀況。', uiNote: '獎勵值填空', ruleKey: 'rule_27' },
  { row: 28, law: '', item: '', subItem: '促進都市更新(二)', standard: '更新單元內現有合法建築物屋齡達30年以上且條件符合者，四層給2%、五層給4%。', defaultPercent: 0.02, calcNote: '暫以四層樓且無設置電梯、法停低於戶數7/10以下估算。', uiNote: '獎勵值下拉表單（2%、4%）', ruleKey: 'rule_28', options: [0, 0.02, 0.04] },
  { row: 29, law: '', item: '小計', subItem: '', standard: '', defaultPercent: 0.07, calcNote: '', uiNote: '', isSubtotal: true },
  { row: 30, law: '都更容獎總計', item: '', subItem: '', standard: '', defaultPercent: 0.37, calcNote: '上限為法定容積50%或原建築容積+法定容積30%。', uiNote: '', isTotal: true },
  { row: 31, law: '臺北市防災型都市更新細部計畫', item: '', subItem: '', standard: '民國63年以前之建物，或經結構安全性能評估結果ID值小於0.35之建築物，依各建築物原建築基地面積計算獎勵值。', defaultPercent: 0.3, calcNote: '視個案狀況，由結構技師評估。', uiNote: '獎勵值填空', ruleKey: 'rule_31' },
  { row: 32, law: '臺北市大眾運輸導向(TOD)開發許可獎勵', item: '', subItem: '△D1', standard: '移設捷運設施或增設捷運出入口，容積獎勵按設施所占樓地板面積換算。', defaultPercent: 0, calcNote: '視個案狀況及基地區位。', uiNote: '獎勵值填空', ruleKey: 'rule_32' },
  { row: 33, law: '', item: '', subItem: '△D2', standard: '設置自行車轉乘停放空間，依實際留設面積給予容積獎勵。', defaultPercent: 0, calcNote: '基地提供公共自行車或公眾使用一般自行車停車空間時可評估。', uiNote: '獎勵值填空', ruleKey: 'rule_33' },
  { row: 34, law: '', item: '', subItem: '△D3', standard: '留設友善人行空間，標準級與進階級擇一，依符合項次可申請不同級距獎勵。', defaultPercent: 0, calcNote: '視個案狀況與建築師設計內容而定。', uiNote: '獎勵值填空', ruleKey: 'rule_34' },
  { row: 35, law: '', item: '', subItem: '△D4', standard: '回饋公益設施空間。', defaultPercent: 0, calcNote: '', uiNote: '獎勵值填空', ruleKey: 'rule_35' },
  { row: 36, law: '', item: '', subItem: '△D5', standard: '繳納代金（應繳納本容積獎勵值50%之回饋代金）。', defaultPercent: 0, calcNote: '', uiNote: '獎勵值填空', ruleKey: 'rule_36' },
  { row: 37, law: '', item: '', subItem: '小計', standard: '', defaultPercent: 0, calcNote: '上限為第一級場站核心區(30%)、一般區(15%)；第二級場站核心區(20%)、一般區(10%)', uiNote: '', isSubtotal: true },
  { row: 38, law: '容積移轉', item: '', subItem: '', standard: '上限為基準容積30%，實施都市更新地區、整體開發地區或面臨永久性空地可酌增至40%。', defaultPercent: 0, calcNote: '視個案狀況與設計內容而定。', uiNote: '獎勵值填空', ruleKey: 'rule_38' },
  { row: 39, law: '增額容積', item: '', subItem: '', standard: '一般區上限為基準容積40%，核心區上限為基準容積50%。', defaultPercent: 0, calcNote: '視個案狀況與設計內容而定。', uiNote: '獎勵值填空', ruleKey: 'rule_39' },
  // { row: 40, law: '合計', item: '', subItem: '', standard: '', defaultPercent: 0.37, calcNote: '', uiNote: '', isTotal: true },
];

export const BUILDING_SHEET_ROWS: BuildingSheetRow[] = [
  { row: 2, group: '分回比例', item: '地主分回比例', note: '' },
  { row: 3, group: '', item: '公司分回比例', note: '' },
  { row: 4, group: '個案基本資料', item: '基地面積', note: '' },
  // { row: 5, group: '', item: '法定建蔽率/容積率', note: '' },
  { row: 6, group: '', item: '法定建蔽率', note: '' },
  { row: 7, group: '', item: '容積率', note: '' },
  { row: 8, group: '', item: '規劃開挖率', note: '' },
  // { row: 9, group: '', item: '土地使用分區1', note: '' },
  // { row: 10, group: '', item: '土地使用分區2', note: '' },
  { row: 11, group: '', item: '面前道路寬度', note: '' },
  { row: 12, group: '建築基地', item: '可用基地面積', note: '' },
  { row: 13, group: '', item: '法定騎樓面積', note: '視個案情形' },
  { row: 14, group: '', item: '法定建築面積', note: '' },
  { row: 15, group: '', item: '實設建築面積', note: '(地上樓板面積－屋突面積) / 設計樓層' },
  { row: 16, group: '允建總容積', item: '基準容積', note: '' },
  { row: 17, group: '', item: '容積移轉(需費用)', note: '' },
  { row: 18, group: '', item: '防災/危老獎勵值', note: '' },
  { row: 19, group: '', item: '都市更新獎勵容積', note: '都更獎勵50%+道路容移0%+防災20%' },
  { row: 20, group: '', item: '其他土管獎勵容積', note: '' },
  { row: 21, group: '', item: '獎勵容積總合', note: '' },
  { row: 22, group: '', item: '允建總容積', note: '獎勵上限50%，基準容積+容移增加容積+土管獎勵容積' },
  { row: 23, group: '地上層建築面積', item: '機房免計容積', note: '(可建總容積)×15%' },
  { row: 24, group: '', item: '梯廳免計容積面積', note: '(可建總容積+機房免計容積)/0.95×5%' },
  { row: 25, group: '', item: '1F車道 + 人行步道面積', note: '' },
  { row: 26, group: '', item: '屋突總面積', note: '(可用基地面積×規劃建蔽率)/8×屋突樓層數' },
  { row: 27, group: '', item: '陽台面積', note: '(可建總容積+機房免計容積)/0.95×10%' },
  { row: 28, group: '', item: '不計入容積雨遮', note: '可建總容積×雨遮所占總容積比例' },
  { row: 29, group: '地下層建築面積', item: '汽車停車位', note: '以可建總容積推估車位數' },
  { row: 30, group: '', item: '機車位 / 腳踏車位', note: '以可建總容積推估機車與腳踏車位' },
  { row: 31, group: '', item: '汽車位面積', note: '停車位數量×停車位面積' },
  { row: 32, group: '', item: '機車位面積', note: '機車位數量×機車位面積' },
  { row: 33, group: '', item: '腳踏車位面積', note: '腳踏車位數量×1.48㎡' },
  { row: 34, group: '', item: '地下層單層面積', note: '可用基地面積×規劃開挖率' },
  { row: 35, group: '', item: '地下層樓梯間面積', note: '' },
  { row: 36, group: '', item: '地下層機房', note: '可建總容積×地下層機房比例' },
  { row: 37, group: '', item: '地下室可增設公設面積', note: '地下室開挖層數×地下层單層面積－地下室開挖面積概估' },
  { row: 38, group: '', item: '地下室開挖面積概估', note: '機車位面積+汽車位面積+地下層機房' },
  { row: 39, group: '', item: '地下室開挖層數', note: '地下室開挖面積概估 / 地下层單層面積' },
  { row: 40, group: '地上樓地板面積', item: '', note: '法定騎樓+允建總容積+梯廳+(1F車道+人行步道)+機房+屋突' },
  { row: 41, group: '地下樓地板面積', item: '', note: '地下层單層面積×地下室開挖層數' },
  { row: 42, group: '總樓地板面積', item: '', note: '地上樓地板面積+地下樓地板面積' },
  { row: 43, group: '總銷售面積', item: '', note: '法定騎樓+允建總容積+梯廳+機房+屋突+陽台+機車位+地下樓梯間+地下層機房' },
  { row: 44, group: '公設面積', item: '', note: '梯廳+(1F車道+人行步道)+機房+屋突+機車位+地下樓梯間+地下層機房' },
  { row: 45, group: '容積坪效', item: '', note: '登記銷售產權面積 / 可建總容積' },
  { row: 46, group: '土地坪效', item: '', note: '登記銷售產權面積 / 基地面積' },
  { row: 47, group: '產品概述', item: '預估基本樓層', note: '(地上樓地板面積－屋突總面積) / 法定建築面積' },
  { row: 48, group: '', item: '設計樓層', note: '' },
  { row: 49, group: '', item: '單層面積', note: '(總樓地板面積+公設面積) / 設計樓層' },
  { row: 50, group: '', item: '預估戶數', note: '' },
  { row: 51, group: '', item: '建方分得車位', note: '預計採平面' },
  { row: 52, group: '', item: '地主分得車位', note: '' },
  { row: 53, group: '', item: '合計車位', note: '' },
];
