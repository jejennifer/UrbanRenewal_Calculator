import React, { useMemo, useState } from 'react';
import { INITIAL_STATE } from '../types';
import type { VolumeCalcState } from '../types';
import { useVolumeMath } from '../hooks/useVolumeMath';
import {
  BUILDING_SHEET_ROWS,
  DEFAULT_RULES,
  URBAN_SHEET_ROWS,
} from './excelSheetData';
import type { BuildingSheetRow, RuleKey, Rules, UrbanSheetRow } from './excelSheetData';

type RightTab = 'limits' | 'urban' | 'building';
type CellValue = { a: string; b: string; c: string; d: string };
type InputField = {
  name: keyof VolumeCalcState;
  label: string;
  inputType?: 'number' | 'text' | 'percent';
};

const formatNum = (num: number, decimals = 2) =>
  Number.isFinite(num) ? num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }) : '0';

const formatSmart = (num: number) => formatNum(num, Number.isInteger(num) ? 0 : 2);
const toPing = (sqm: number) => sqm * 0.3025;
const formatPercent = (value: number) => `${formatSmart(value * 100)}%`;

const getUrbanPercent = (
  row: UrbanSheetRow,
  rules: Rules,
  subtotal1: number,
  subtotal2: number,
  urbanTotal: number,
  todTotal: number,
  grandTotal: number,
) => {
  if (row.row === 19) return subtotal1;
  if (row.row === 29) return subtotal2;
  if (row.row === 30) return urbanTotal;
  if (row.row === 37) return todTotal;
  if (row.row === 40) return grandTotal;
  return row.ruleKey ? rules[row.ruleKey] : row.defaultPercent;
};

const VolumeCalculator: React.FC = () => {
  const [state, setState] = useState<VolumeCalcState>(INITIAL_STATE);
  const [rules, setRules] = useState<Rules>(DEFAULT_RULES);
  const [activeRightTab, setActiveRightTab] = useState<RightTab>('limits');

  const subtotal1 = useMemo(
    () =>
      ([
        'rule_6',
        'rule_7',
        'rule_8',
        'rule_9',
        'rule_10',
        'rule_11',
        'rule_12',
        'rule_13',
        'rule_14',
        'rule_15',
        'rule_16',
        'rule_17',
        'rule_18',
      ] as RuleKey[]).reduce((sum, key) => sum + rules[key], 0),
    [rules],
  );

  const subtotal2 = useMemo(
    () =>
      ([
        'rule_20',
        'rule_21',
        'rule_22',
        'rule_23',
        'rule_24',
        'rule_25',
        'rule_26',
        'rule_27',
        'rule_28',
      ] as RuleKey[]).reduce((sum, key) => sum + rules[key], 0),
    [rules],
  );

  const todTotal = useMemo(
    () =>
      (['rule_32', 'rule_33', 'rule_34', 'rule_35', 'rule_36'] as RuleKey[]).reduce(
        (sum, key) => sum + rules[key],
        0,
      ),
    [rules],
  );

  const urbanTotal = subtotal1 + subtotal2;
  const grandTotal = urbanTotal + todTotal + rules.rule_38 + rules.rule_39;

  const effectiveState = useMemo(
    () => ({ ...state, urbanRenewalBonusRatio: urbanTotal }),
    [state, urbanTotal],
  );
  const results = useVolumeMath(effectiveState);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, inputType: InputField['inputType'] = 'number') => {
    const { name, value } = e.target;
    const nextValue = inputType === 'text'
      ? value
      : inputType === 'percent'
        ? (parseFloat(value) || 0) / 100
        : parseFloat(value) || 0;
    setState((prev) => ({ ...prev, [name]: nextValue }));
  };

  const handleRuleChange = (key: RuleKey, value: string) => {
    setRules((prev) => ({ ...prev, [key]: parseFloat(value) || 0 }));
  };

  const handleRulePercentInputChange = (key: RuleKey, value: string) => {
    setRules((prev) => ({ ...prev, [key]: (parseFloat(value) || 0) / 100 }));
  };

  const resetAll = () => {
    setState(INITIAL_STATE);
    setRules(DEFAULT_RULES);
    setActiveRightTab('limits');
  };

  const statutoryVolume = results.statutoryVolume;
  const allowedTotalVolume = results.allowedTotalVolume;
  const totalRewardPercent = grandTotal;
  const totalRewardArea = statutoryVolume * totalRewardPercent;
  const originalBuildingVolume = state.existingBuildingVolume;
  const capOneTotal = originalBuildingVolume * 1.2;
  const capOneApply = Math.max(0, capOneTotal - originalBuildingVolume);
  const capTwoTotal = originalBuildingVolume + statutoryVolume * 0.3;
  const capTwoApply = Math.max(0, capTwoTotal - statutoryVolume);
  const capThreeTotal = statutoryVolume * 1.5;
  const capThreeApply = Math.max(0, capThreeTotal - statutoryVolume);
  const maxAllowedReward = Math.max(capOneApply, capTwoApply, capThreeApply);

  const weightedCoverage = state.siteArea
    ? (state.landUseOneArea * state.coverageRatio) / state.siteArea
    : 0;
  const usableBaseArea = state.landUseOneArea;
  const designFloors = 12;
  const legalArcadeArea = 0;
  const firstFloorDrivewayArea = 0;
  const legalBuildingArea = state.siteArea * weightedCoverage;
  const roofArea = (state.siteArea * state.coverageRatio) / 8 * state.roofProj樓層;
  const carCount = Math.ceil((allowedTotalVolume + results.machineRoomExemption + results.staircaseExemption) / 120);
  const scooterBikeCount = Math.ceil((allowedTotalVolume + results.machineRoomExemption + results.staircaseExemption) / 100);
  const carSpaceArea = carCount * 40;
  const scooterArea = scooterBikeCount * 4;
  const bikeArea = 20 * 1.48;
  const basementSingleFloorArea = results.basementSingleFloorArea;
  const basementMachineRoom = allowedTotalVolume * 0.05;
  const basementStairArea = usableBaseArea * weightedCoverage / 8 * results.excavationLayers;
  const basementCommonArea = Math.max(0, results.excavationLayers * basementSingleFloorArea - results.excavationAreaEstimate);
  const aboveGroundFloorArea =
    legalArcadeArea +
    allowedTotalVolume +
    results.staircaseExemption +
    firstFloorDrivewayArea +
    results.machineRoomExemption +
    roofArea;
  const belowGroundFloorArea = basementSingleFloorArea * results.excavationLayers;
  const totalFloorArea = aboveGroundFloorArea + belowGroundFloorArea;
  const saleableArea =
    legalArcadeArea +
    allowedTotalVolume +
    results.machineRoomExemption +
    results.staircaseExemption +
    roofArea +
    results.balconyArea +
    scooterArea +
    basementStairArea +
    basementMachineRoom;
  const commonArea =
    results.machineRoomExemption +
    results.staircaseExemption +
    firstFloorDrivewayArea +
    roofArea +
    scooterArea +
    bikeArea +
    basementStairArea +
    basementMachineRoom;
  const actualBuildingArea =
    (legalArcadeArea +
      allowedTotalVolume +
      results.machineRoomExemption +
      results.staircaseExemption +
      firstFloorDrivewayArea) /
    designFloors;
  const estimatedFloors = actualBuildingArea ? (aboveGroundFloorArea - roofArea) / actualBuildingArea : 0;
  const floorEfficiency = allowedTotalVolume ? toPing(saleableArea) / toPing(allowedTotalVolume) : 0;
  const landEfficiency = state.siteArea ? toPing(saleableArea) / toPing(state.siteArea) : 0;
  const singleFloorArea = designFloors ? (toPing(totalFloorArea) + toPing(commonArea)) / designFloors : 0;
  const estimatedUnits = (designFloors - 1) * 8;
  const builderParking = Math.floor((carCount + 16) * (1 - state.existingBuildingVolume));
  const landlordParking = carCount + 16 - builderParking;

  const getBuildingValue = (row: BuildingSheetRow): CellValue => {
    switch (row.row) {
      case 2:
        return { a: formatPercent(state.existingBuildingVolume), b: '', c: '', d: '' };
      case 3:
        return { a: formatPercent(1 - state.existingBuildingVolume), b: '', c: '', d: '' };
      case 4:
        return { a: formatSmart(state.siteArea), b: '', c: formatSmart(toPing(state.siteArea)), d: '' };
      case 5:
        return { a: formatPercent(weightedCoverage), b: '', c: formatPercent(results.statutoryFAR), d: '' };
      case 6:
        return { a: formatSmart(state.landUseOneArea), b: formatPercent(state.coverageRatio), c: formatPercent(state.floorAreaRatio), d: formatPercent(state.excavationRatio) };
      case 7:
        return { a: formatSmart(Math.max(0, state.siteArea - state.landUseOneArea)), b: '0%', c: '0%', d: '' };
      case 8:
        return { a: formatSmart(state.roadWidth), b: '', c: `○○街(${formatSmart(state.roadWidth)}M)`, d: '' };
      case 10:
        return { a: formatSmart(usableBaseArea), b: formatSmart(toPing(usableBaseArea)), c: '', d: '' };
      case 11:
        return { a: '0', b: '0', c: '', d: '' };
      case 12:
        return { a: formatSmart(legalBuildingArea), b: formatSmart(toPing(legalBuildingArea)), c: formatPercent(weightedCoverage), d: '' };
      case 13:
        return { a: formatSmart(actualBuildingArea), b: formatSmart(toPing(actualBuildingArea)), c: formatPercent(usableBaseArea ? actualBuildingArea / usableBaseArea : 0), d: '' };
      case 14:
        return { a: formatSmart(statutoryVolume), b: formatSmart(toPing(statutoryVolume)), c: formatPercent(results.statutoryFAR), d: '' };
      case 15:
        return { a: formatSmart(statutoryVolume * state.transferBonusRatio), b: formatSmart(toPing(statutoryVolume * state.transferBonusRatio)), c: formatPercent(state.transferBonusRatio), d: '' };
      case 16:
        return { a: formatSmart(statutoryVolume * state.disasterBonusRatio), b: formatSmart(toPing(statutoryVolume * state.disasterBonusRatio)), c: formatPercent(state.disasterBonusRatio), d: '' };
      case 17:
        return { a: formatSmart(statutoryVolume * urbanTotal), b: formatSmart(toPing(statutoryVolume * urbanTotal)), c: formatPercent(urbanTotal), d: '' };
      case 18:
        return { a: formatSmart(statutoryVolume * state.otherBonusRatio), b: formatSmart(toPing(statutoryVolume * state.otherBonusRatio)), c: formatPercent(state.otherBonusRatio), d: '' };
      case 19:
        return { a: formatSmart(results.totalBonusArea), b: formatSmart(toPing(results.totalBonusArea)), c: formatPercent(state.disasterBonusRatio + urbanTotal + state.otherBonusRatio), d: '' };
      case 20:
        return { a: formatSmart(allowedTotalVolume), b: formatSmart(toPing(allowedTotalVolume)), c: formatSmart(1 + state.transferBonusRatio + state.disasterBonusRatio + urbanTotal + state.otherBonusRatio), d: '' };
      case 21:
        return { a: formatSmart(results.machineRoomExemption), b: formatSmart(toPing(results.machineRoomExemption)), c: formatPercent(state.machineRoomRatio), d: '' };
      case 22:
        return { a: formatSmart(results.staircaseExemption), b: formatSmart(toPing(results.staircaseExemption)), c: formatPercent(state.staircaseRatio), d: '' };
      case 23:
        return { a: '0', b: '0', c: '', d: '' };
      case 24:
        return { a: formatSmart(roofArea), b: formatSmart(toPing(roofArea)), c: formatSmart(state.roofProj樓層), d: '' };
      case 25:
        return { a: formatSmart(results.balconyArea), b: formatSmart(toPing(results.balconyArea)), c: formatPercent(state.balconyRatio), d: '' };
      case 26:
        return { a: '0', b: '0', c: '0%', d: '' };
      case 27:
        return { a: formatSmart(carCount), b: '16', c: formatSmart(carCount + 16), d: '' };
      case 28:
        return { a: formatSmart(scooterBikeCount), b: '20', c: formatSmart(scooterBikeCount + 20), d: '' };
      case 29:
        return { a: formatSmart(carSpaceArea), b: formatSmart(toPing(carSpaceArea)), c: '40', d: '' };
      case 30:
        return { a: formatSmart(scooterArea), b: formatSmart(toPing(scooterArea)), c: '4', d: '' };
      case 31:
        return { a: formatSmart(bikeArea), b: formatSmart(toPing(bikeArea)), c: '1.48', d: '' };
      case 32:
        return { a: formatSmart(basementSingleFloorArea), b: formatSmart(toPing(basementSingleFloorArea)), c: formatSmart(results.excavationLayers), d: '' };
      case 33:
        return { a: formatSmart(basementStairArea), b: formatSmart(toPing(basementStairArea)), c: '', d: '' };
      case 34:
        return { a: formatSmart(basementMachineRoom), b: formatSmart(toPing(basementMachineRoom)), c: '5%', d: '' };
      case 35:
        return { a: formatSmart(basementCommonArea), b: formatSmart(toPing(basementCommonArea)), c: basementCommonArea > 0 ? 'OK' : '公設比有誤', d: basementSingleFloorArea && results.excavationLayers ? formatPercent(basementCommonArea / (basementSingleFloorArea * results.excavationLayers)) : '' };
      case 36:
        return { a: formatSmart(results.excavationAreaEstimate), b: formatSmart(toPing(results.excavationAreaEstimate)), c: '', d: '' };
      case 37:
        return { a: formatSmart(results.excavationAreaEstimate / basementSingleFloorArea), b: formatSmart(results.excavationLayers), c: '', d: '' };
      case 38:
        return { a: formatSmart(aboveGroundFloorArea), b: formatSmart(toPing(aboveGroundFloorArea)), c: '', d: '' };
      case 39:
        return { a: formatSmart(belowGroundFloorArea), b: formatSmart(toPing(belowGroundFloorArea)), c: '', d: '' };
      case 40:
        return { a: formatSmart(totalFloorArea), b: formatSmart(toPing(totalFloorArea)), c: '', d: '' };
      case 41:
        return { a: formatSmart(saleableArea), b: formatSmart(toPing(saleableArea)), c: formatSmart(toPing(saleableArea) * 1.03), d: '' };
      case 42:
        return { a: formatSmart(commonArea), b: formatSmart(toPing(commonArea)), c: saleableArea ? formatPercent(commonArea / saleableArea) : '', d: '' };
      case 43:
        return { a: formatSmart(floorEfficiency), b: '', c: '', d: '' };
      case 44:
        return { a: formatSmart(landEfficiency), b: '', c: '', d: '' };
      case 45:
        return { a: formatSmart(estimatedFloors), b: formatSmart(Math.ceil(estimatedFloors)), c: '', d: '' };
      case 46:
        return { a: formatSmart(designFloors), b: '', c: '', d: '' };
      case 47:
        return { a: '8', b: formatSmart(singleFloorArea), c: formatSmart(singleFloorArea / 8), d: '' };
      case 48:
        return { a: formatSmart(estimatedUnits), b: '', c: '', d: '' };
      case 49:
        return { a: formatSmart(builderParking), b: '', c: '', d: '' };
      case 50:
        return { a: formatSmart(landlordParking), b: '', c: '', d: '' };
      case 51:
        return { a: formatSmart(builderParking + landlordParking), b: '', c: estimatedUnits ? formatSmart((builderParking + landlordParking) / estimatedUnits) : '', d: '' };
      default:
        return { a: '', b: '', c: '', d: '' };
    }
  };

  const inputFields: InputField[] = [
    { name: 'siteArea', label: '基地面積 (㎡)' },
    { name: 'existingBuildingVolume', label: '建物原容積(㎡)' },
    { name: 'landUseZone', label: '土地使用分區', inputType: 'text' },
    { name: 'floorAreaRatio', label: '容積率(%)', inputType: 'percent' },
    // { name: 'transferBonusRatio', label: '法定容積' },
    // { name: 'disasterBonusRatio', label: '防災/危老比例' },
    // { name: 'otherBonusRatio', label: '其他土管比例' },
    // { name: 'excavationRatio', label: '規劃開挖率' },
  ];

  return (
    <div className="product-shell min-h-screen px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[96vw] space-y-8 2xl:max-w-[1800px]">
        <div className="product-card flex items-center justify-between rounded-xl px-6 py-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">臺北市都市更新建築容積獎勵計算平台</h1>
            <p className="mt-1 text-base text-slate-500">本表依照臺北市都市更新相關法規進行計算</p>
          </div>
          <button type="button" onClick={resetAll} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            重設表單
          </button>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
          <div className="space-y-8 xl:col-span-3">
            <div className="product-card overflow-hidden rounded-xl">
              <div className="section-head border-b border-gray-200 px-6 py-4">
                <h2 className="text-2xl font-semibold text-slate-900">基地基本資料</h2>
              </div>
              <div className="grid grid-cols-1 gap-6 p-6">
                {inputFields.map((field) => (
                  <div className="space-y-2" key={field.name}>
                    <label className="block text-sm font-medium text-slate-700">{field.label}</label>
                    <input
                      type={field.inputType === 'text' ? 'text' : 'number'}
                      step="0.01"
                      name={field.name}
                      value={field.inputType === 'percent' ? Number(state[field.name]) * 100 : state[field.name]}
                      onChange={(event) => handleInputChange(event, field.inputType)}
                      className="block h-11 w-full rounded-lg border border-gray-300 bg-slate-50 px-3 hover:bg-white focus:border-primary focus:ring-primary sm:text-sm"
                    />
                  </div>
                ))}
                {/* <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">都更獎勵總計</label>
                  <div className="flex h-11 items-center rounded-lg border border-gray-200 bg-slate-100 px-3 text-sm font-semibold text-slate-700">
                    {formatPercent(urbanTotal)}
                  </div>
                </div> */}
              </div>
              <div className="flex items-center justify-between border-t border-indigo-100 bg-indigo-50 px-6 py-4">
                <span className="text-sm font-medium text-indigo-900">法定容積(基地面積×容積率)</span>
                <span className="text-xl font-bold text-indigo-700">{formatSmart(statutoryVolume)} ㎡</span>
              </div>
            </div>
          </div>

          <div className="space-y-6 xl:col-span-9">
            <div className="product-card rounded-xl px-3 py-3">
              <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                {[
                  ['limits', '可申請獎勵上限'],
                  ['urban', '都更獎勵'],
                  ['building', '建築量體'],
                ].map(([key, label]) => (
                  <button key={key} type="button" onClick={() => setActiveRightTab(key as RightTab)} className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${activeRightTab === key ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {activeRightTab === 'limits' && (
              <div className="product-card overflow-hidden rounded-xl">
                <div className="overflow-x-auto">
                  <table className="reward-limit-table min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {['法規規定項目', '原容積', '法定容積', '獎勵加成', '允建上限總容積', '本案可申請', '說明'].map((h) => (
                          <th key={h} className="px-6 py-3 text-center font-medium tracking-wider text-slate-500">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {[
                        ['1.2倍原容積', capOneTotal, capOneApply, 1.2, '乘以 1.2'],
                        ['原容積+0.3倍法定容積', capTwoTotal, capTwoApply, 0.3, '加計 30%'],
                        ['法定容積+0.5倍法定容積', capThreeTotal, capThreeApply, 0.5, '法定 150%'],
                      ].map(([name, total, apply, factor, note]) => (
                        <tr key={String(name)} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-900">{name}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{formatSmart(originalBuildingVolume)}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{formatSmart(statutoryVolume)}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{factor}</td>
                          <td className="px-6 py-4 text-right font-semibold text-slate-900">{formatSmart(total as number)}</td>
                          <td className="px-6 py-4 text-right font-bold text-primary">{formatSmart(apply as number)}</td>
                          <td className="px-6 py-4 text-xs text-slate-500">{note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between border-t border-gray-200 bg-slate-100 px-6 py-4">
                  <span className="text-sm font-semibold text-slate-700">合計允建容積上限(本案可申請的最大總容積)</span>
                  <span className="text-xl font-bold text-slate-900">{formatSmart(maxAllowedReward)} ㎡</span>
                </div>
              </div>
            )}

            {activeRightTab === 'urban' && (
              <div className="product-card overflow-hidden rounded-xl">
                <div className="overflow-x-auto">
                  <table className="urban-reward-table w-full table-fixed divide-y divide-gray-200 text-sm">
                    <colgroup>
                      <col className="w-10" />
                      <col className="w-28" />
                      <col className="w-48" />
                      <col />
                      <col className="w-36" />
                      <col className="w-32" />
                      <col />
                    </colgroup>
                    <thead className="bg-slate-50">
                      <tr>
                        <th rowSpan={2} className="urban-law-header px-4 py-3 text-center text-xs font-medium tracking-wider text-slate-500">法規</th>
                        <th rowSpan={2} colSpan={2} className="px-4 py-3 text-center text-xs font-medium tracking-wider text-slate-500">獎勵項目</th>
                        <th rowSpan={2} className="px-4 py-3 text-center text-xs font-medium tracking-wider text-slate-500">獎勵基準</th>
                        <th colSpan={2} className="px-4 py-3 text-center text-xs font-medium tracking-wider text-slate-500">擬申請獎勵值</th>
                        <th rowSpan={2} className="px-4 py-3 text-center text-xs font-medium tracking-wider text-slate-500">核計說明</th>
                      </tr>
                      <tr>
                        <th className="urban-apply-header px-4 py-3 text-center text-xs font-medium tracking-wider text-slate-500">獎勵額度(%)</th>
                        <th className="urban-apply-header px-4 py-3 text-center text-xs font-medium tracking-wider text-slate-500">獎勵面積(㎡)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {URBAN_SHEET_ROWS.map((row) => {
                        const percent = getUrbanPercent(row, rules, subtotal1, subtotal2, urbanTotal, todTotal, grandTotal);
                        const area = statutoryVolume * percent;
                        const mergeSubtotalBlankStandard = Boolean(row.isSubtotal && !row.standard);
                        const mergeUrbanTotalBlankStandard = row.row === 30 && !row.standard;
                        const optionValues = row.options?.includes(0) ? row.options : row.options ? [0, ...row.options] : [];
                        return (
                          <tr key={row.row} className={`${row.isSubtotal || row.isTotal ? 'bg-slate-50' : 'hover:bg-slate-50'} ${row.row >= 27 && row.row < 29 ? 'urban-implementation-row' : ''}`}>
                            {row.row === 6 && (
                              <td
                                rowSpan={URBAN_SHEET_ROWS.filter((item) => item.row >= 6 && item.row < 20).length}
                                className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-900"
                              >
                                <span className="vertical-label">都市更新建築容積獎勵辦法</span>
                              </td>
                            )}
                            {row.row === 20 && (
                              <td
                                rowSpan={URBAN_SHEET_ROWS.filter((item) => item.row >= 20 && item.row < 30).length}
                                className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-900"
                              >
                                <span className="vertical-label">臺北市都市更新建築容積獎勵辦法</span>
                              </td>
                            )}
                            {row.row === 32 && (
                              <td
                                colSpan={2}
                                rowSpan={URBAN_SHEET_ROWS.filter((item) => item.row >= 32 && item.row < 38).length}
                                className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-900"
                              >
                                <span className="vertical-label">臺北市大眾運輸導向(TOD)開發許可獎勵</span>
                              </td>
                            )}
                            {(row.row < 6 || row.row === 40) && (
                              <td className="px-4 py-3 align-top text-xs font-medium text-slate-900">{row.law}</td>
                            )}
                            {row.row === 30 || row.row === 31 || row.row === 38 || row.row === 39 ? (
                              <td colSpan={mergeUrbanTotalBlankStandard ? 4 : 3} className={`px-4 py-3 align-middle text-center text-xs font-medium text-slate-700 ${row.row === 31 ? 'whitespace-nowrap' : ''}`}>
                                {row.law}
                              </td>
                            ) : row.row === 32 ? (
                              <td className="px-4 py-3 align-middle text-center text-xs text-slate-700 whitespace-nowrap">{row.subItem}</td>
                            ) : row.row === 37 ? (
                              <td colSpan={mergeSubtotalBlankStandard ? 2 : 1} className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-700">
                                {row.subItem}
                              </td>
                            ) : row.row > 32 && row.row < 38 ? (
                              <td className="px-4 py-3 align-middle text-center text-xs text-slate-700 whitespace-nowrap">{row.subItem}</td>
                            ) : row.row === 20 ? (
                              <>
                                <td
                                  rowSpan={URBAN_SHEET_ROWS.filter((item) => item.row >= 20 && item.row < 26).length}
                                  className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-700"
                                >
                                  <span className="vertical-label urban-section-label">{row.item}</span>
                                </td>
                                <td className="px-4 py-3 align-middle text-center text-xs text-slate-700 whitespace-nowrap">{row.subItem}</td>
                              </>
                            ) : row.row > 20 && row.row < 26 ? (
                              <td className="px-4 py-3 align-middle text-center text-xs text-slate-700 whitespace-nowrap">{row.subItem}</td>
                            ) : row.row === 26 ? (
                              <td colSpan={2} className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-700">
                                {row.item}
                              </td>
                            ) : row.row === 27 ? (
                              <>
                                <td
                                  rowSpan={URBAN_SHEET_ROWS.filter((item) => item.row >= 27 && item.row < 29).length}
                                  className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-700"
                                >
                                  <span className="vertical-label urban-section-label">{row.item}</span>
                                </td>
                                <td className="px-4 py-3 align-middle text-center text-xs text-slate-700 whitespace-nowrap">{row.subItem}</td>
                              </>
                            ) : row.row > 27 && row.row < 29 ? (
                              <td className="px-4 py-3 align-middle text-center text-xs text-slate-700 whitespace-nowrap">{row.subItem}</td>
                            ) : (row.row >= 6 && row.row <= 18) || row.isSubtotal || row.isTotal ? (
                              <td colSpan={mergeSubtotalBlankStandard ? 3 : 2} className="px-4 py-3 align-middle text-center text-xs font-medium text-slate-700">
                                {row.item}
                              </td>
                            ) : (
                              <>
                                <td className="px-4 py-3 align-top text-xs font-medium text-slate-700">{row.item}</td>
                                <td className="px-4 py-3 align-top text-xs text-slate-700">{row.subItem}</td>
                              </>
                            )}
                            {!mergeSubtotalBlankStandard && !mergeUrbanTotalBlankStandard && (
                              <td className="urban-standard-cell px-4 py-3 align-top text-xs leading-relaxed text-slate-600">{row.standard}</td>
                            )}
                            <td className="urban-reward-value-cell px-4 py-3 align-middle text-xs">
                              {row.ruleKey ? (
                                row.options ? (
                                  <select value={rules[row.ruleKey]} onChange={(e) => handleRuleChange(row.ruleKey as RuleKey, e.target.value)} className="block w-full rounded-md border-gray-300 text-center shadow-sm focus:border-primary focus:ring-primary sm:text-sm">
                                    {optionValues.map((option) => (
                                      <option key={option} value={option}>{formatPercent(option)}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <div className="relative">
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={formatSmart(rules[row.ruleKey] * 100)}
                                      onChange={(e) => handleRulePercentInputChange(row.ruleKey as RuleKey, e.target.value)}
                                      className="block w-full rounded-md border-gray-300 px-3 py-2 pr-8 text-center shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                                    />
                                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-500">%</span>
                                  </div>
                                )
                              ) : (
                                <div className="text-center font-semibold text-slate-700">{formatPercent(percent)}</div>
                              )}
                            </td>
                            <td className="urban-reward-area-cell px-4 py-3 align-middle text-center text-xs font-semibold text-slate-900">{formatSmart(area)}</td>
                            <td className="urban-calc-note-cell px-4 py-3 align-top text-left text-xs leading-relaxed text-slate-500">{row.calcNote}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between rounded-b-xl border-t border-indigo-700 bg-indigo-600 px-6 py-4 text-white">
                  <span className="font-semibold">合計</span>
                  <div className="flex items-center gap-8 text-right">
                    <div>
                      <div className="text-xs text-indigo-100">獎勵額度(%)</div>
                      <div className="text-2xl font-bold tracking-tight">{formatPercent(totalRewardPercent)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-indigo-100">獎勵面積(㎡)</div>
                      <div className="text-2xl font-bold tracking-tight">{formatSmart(totalRewardArea)} ㎡</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeRightTab === 'building' && (
              <div className="product-card overflow-hidden rounded-xl border border-gray-100 shadow-sm">
                <div className="section-head border-b border-gray-200 bg-slate-50/50 px-6 py-4">
                  <h2 className="text-lg font-semibold text-slate-900">建築量體分析表</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full table-auto divide-y divide-gray-200 text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {['分類', '項目', '數值一', '數值二', '數值三', '數值四', '備註'].map((h) => (
                          <th key={h} className="px-5 py-3 text-center font-medium tracking-wider text-slate-500 whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {BUILDING_SHEET_ROWS.map((row) => {
                        const value = getBuildingValue(row);
                        return (
                          <tr key={row.row} className="hover:bg-slate-50">
                            <td className="px-5 py-3 text-center text-slate-700">{row.group}</td>
                            <td className="px-5 py-3 text-center text-slate-700">{row.item}</td>
                            <td className="px-5 py-3 text-center text-slate-700">{value.a}</td>
                            <td className="px-5 py-3 text-center text-slate-700">{value.b}</td>
                            <td className="px-5 py-3 text-center text-slate-700">{value.c}</td>
                            <td className="px-5 py-3 text-center text-slate-700">{value.d}</td>
                            <td className="px-5 py-3 text-left text-slate-700">{row.note}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolumeCalculator;
