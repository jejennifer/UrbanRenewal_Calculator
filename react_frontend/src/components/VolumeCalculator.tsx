import React, { useMemo, useState } from 'react';
import { INITIAL_STATE } from '../types';
import type { VolumeCalcState } from '../types';
import { useVolumeMath } from '../hooks/useVolumeMath';
import BuildingSectionCard from './BuildingSectionCard';
import {
  BUILDING_SHEET_ROWS,
  DEFAULT_RULES,
  URBAN_SHEET_ROWS,
} from './excelSheetData';
import type { BuildingSheetRow, RuleKey, Rules, UrbanSheetRow } from './excelSheetData';

type RightTab = 'limits' | 'urban' | 'building';
type CellValue = { a: string; b: string; c: string; d: string };
type BuildingValueKey = keyof CellValue;
type InputField = {
  name: keyof VolumeCalcState;
  label: string;
  inputType?: 'number' | 'text' | 'percent';
};
type BuildingInputCell = {
  field: keyof VolumeCalcState;
  inputType?: 'number' | 'percent';
};

const formatNum = (num: number, decimals = 2) =>
  Number.isFinite(num) ? num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }) : '0';

const formatSmart = (num: number) => formatNum(num, Number.isInteger(num) ? 0 : 2);
const toPing = (sqm: number) => sqm * 0.3025;
const formatPercent = (value: number) => `${formatSmart(value * 100)}%`;
const formatPercentInputValue = (value: number) => Number((value * 100).toFixed(2));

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

  const selectNumberInput = (event: React.FocusEvent<HTMLInputElement>) => {
    event.currentTarget.select();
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

  const c4 = state.siteArea;
  const e4 = toPing(c4);
  const c6 = c4;
  const c7 = c4 - c6;
  const d7 = 0;
  const e7 = 0;
  const c5 = c4 ? (c6 * state.coverageRatio + c7 * d7) / c4 : 0;
  const e5 = c4 ? (c6 * state.floorAreaRatio + c7 * e7) / c4 : 0;
  const c10 = c6;
  const d10 = toPing(c10);
  const c11 = state.legalArcadeArea;
  const d11 = toPing(c11);
  const e12 = state.coverageRatio;
  const c12 = Math.min(c4 * c5, c10 * e12);
  const d12 = toPing(c12);
  const c14 = c4 * e5;
  const d14 = toPing(c14);
  const c15 = c14 * state.transferBonusRatio;
  const d15 = toPing(c15);
  const c16 = c14 * state.disasterBonusRatio;
  const d16 = toPing(c16);
  const c17 = c14 * state.buildingUrbanRenewalBonusRatio;
  const d17 = toPing(c17);
  const c18 = c14 * state.otherBonusRatio;
  const d18 = toPing(c18);
  const e19 = state.disasterBonusRatio + state.buildingUrbanRenewalBonusRatio + state.otherBonusRatio;
  const c19 = c14 * e19;
  const d19 = toPing(c19);
  const c20 = c14 + c15 + c19;
  const d20 = toPing(c20);
  const e20 = e5 * (1 + state.transferBonusRatio + e19);
  const c21 = c20 * state.machineRoomRatio;
  const d21 = toPing(c21);
  const c22 = ((c20 + c21) / 0.95) * state.staircaseRatio;
  const d22 = toPing(c22);
  const c23 = 0;
  const d23 = toPing(c23);
  const c13 = state.buildingDesignFloors ? (c11 + c20 + c21 + c22 + c23) / state.buildingDesignFloors : 0;
  const d13 = toPing(c13);
  const e13 = c10 ? c13 / c10 : 0;
  const c24 = c10 * e13 * (1 / 8) * state.roofProj樓層;
  const d24 = toPing(c24);
  const c25 = ((c20 + c21) / 0.95) * state.balconyRatio;
  const d25 = toPing(c25);
  const c26 = c20 * state.rainShieldRatio;
  const d26 = toPing(c26);
  const c27 = Math.ceil((c20 + c21 + c22) / 120);
  const d27 = state.customCarParkingSpaces;
  const e27 = c27 + d27;
  const c28 = Math.ceil((c20 + c21 + c22) / 100);
  const d28 = state.extraScooterBikeSpaces;
  const e28 = c28 + d28;
  const c29 = e27 * state.carParkingAreaPerSpace;
  const d29 = toPing(c29);
  const c30 = c28 * state.scooterParkingAreaPerSpace;
  const d30 = toPing(c30);
  const c31 = d28 * state.bikeParkingAreaPerSpace;
  const d31 = toPing(c31);
  const c32 = c10 * state.excavationRatio;
  const c34 = c20 * state.basementMachineRoomRatio;
  const c36 = c34 + c29 + c30;
  const c37 = c32 ? c36 / c32 : 0;
  const d37 = Math.ceil(c37);
  const e32 = d37;
  const d32 = toPing(c32);
  const c33 = (c10 * c5 / 8) * e32;
  const d33 = toPing(c33);
  const d34 = toPing(c34);
  const c35 = d37 * c32 - c36;
  const d35 = toPing(c35);
  const e35 = Math.ceil((c35 + c36) / c32) - d37 === 0 ? 'OK' : '公設比有誤';
  const f35 = c32 && d37 ? c35 / (c32 * d37) : 0;
  const d36 = toPing(c36);
  const c38 = c11 + c20 + c22 + c23 + c21 + c24;
  const d38 = toPing(c38);
  const c39 = c32 * e32;
  const d39 = toPing(c39);
  const c40 = c38 + c39;
  const d40 = toPing(c40);
  const c41 = c11 + c20 + c21 + c22 + c24 + c25 + c30 + c33 + c34;
  const d41 = toPing(c41);
  const e41 = d41 * 1.03;
  const c42 = c21 + c22 + c23 + c24 + c30 + c31 + c33 + c34;
  const d42 = toPing(c42);
  const e42 = c41 + c26 ? c42 / (c41 + c26) : 0;
  const c43 = d20 ? e41 / d20 : 0;
  const c44 = e4 ? e41 / e4 : 0;
  const c45 = Math.round(((c38 - c24) / c13) * 100) / 100;
  const d45 = Math.ceil(c45);
  const d47 = state.buildingDesignFloors ? (d40 + d42) / state.buildingDesignFloors : 0;
  const d46 = state.unitsPerTypicalFloor ? d47 / state.unitsPerTypicalFloor : 0;
  const e47 = Math.round((d47 / state.unitsPerTypicalFloor) * 10) / 10;
  const c48 = (state.buildingDesignFloors - 1) * state.unitsPerTypicalFloor;
  const c49 = Math.floor(e27 * (1 - state.ownerShareRatio));
  const c50 = e27 - c49;
  const c51 = c49 + c50;
  const e51 = c48 ? c51 / c48 : 0;

  const getBuildingValue = (row: BuildingSheetRow): CellValue => {
    switch (row.row) {
      case 2:
        return { a: formatPercent(state.ownerShareRatio), b: '', c: '', d: '' };
      case 3:
        return { a: formatPercent(1 - state.ownerShareRatio), b: '', c: '', d: '' };
      case 4:
        return { a: `${formatSmart(c4)} ㎡`, b: '', c: ` = ${formatSmart(e4)} 坪`, d: '' };
      case 5:
        return { a: formatPercent(c5), b: '', c: formatPercent(e5), d: '' };
      case 6:
        return { a: formatPercent(state.coverageRatio), b: '', c: '', d: '' };
      case 9:
        return { a: formatSmart(c6), b: formatPercent(state.coverageRatio), c: formatPercent(state.floorAreaRatio), d: formatPercent(state.excavationRatio) };
      case 10:
        return { a: formatSmart(c7), b: formatPercent(d7), c: formatPercent(e7), d: '' };
      case 11:
        return { a: `${formatSmart(state.roadWidth)} m`, b: '', c: `○○街(${formatSmart(state.roadWidth)} m)`, d: '' };
      case 12:
        return { a: `${formatSmart(c10)} ㎡`, b: `= ${formatSmart(d10)} 坪`, c: '', d: '' };
      case 13:
        return { a: `${formatSmart(c11)} ㎡`, b: `= ${formatSmart(d11)} 坪`, c: '', d: '' };
      case 14:
        return { a: `${formatSmart(c12)} ㎡`, b: `= ${formatSmart(d12)} 坪`, c: formatPercent(e12), d: '' };
      case 15:
        return { a: `${formatSmart(c13)} ㎡`, b: `= ${formatSmart(d13)} 坪`, c: formatPercent(e13), d: '' };
      case 16:
        return { a: `${formatSmart(c14)} ㎡`, b: `= ${formatSmart(d14)} 坪`, c: formatPercent(e5), d: '' };
      case 17:
        return { a: `${formatSmart(c15)} ㎡`, b: `= ${formatSmart(d15)} 坪`, c: formatPercent(state.transferBonusRatio), d: '' };
      case 18:
        return { a: `${formatSmart(c16)} ㎡`, b: `= ${formatSmart(d16)} 坪`, c: formatPercent(state.disasterBonusRatio), d: '' };
      case 19:
        return { a: `${formatSmart(c17)} ㎡`, b: `= ${formatSmart(d17)} 坪`, c: formatPercent(state.buildingUrbanRenewalBonusRatio), d: '' };
      case 20:
        return { a: `${formatSmart(c18)} ㎡`, b: `= ${formatSmart(d18)} 坪`, c: formatPercent(state.otherBonusRatio), d: '' };
      case 21:
        return { a: `${formatSmart(c19)} ㎡`, b: `= ${formatSmart(d19)} 坪`, c: formatPercent(e19), d: '' };
      case 22:
        return { a: `${formatSmart(c20)} ㎡`, b: `= ${formatSmart(d20)} 坪`, c: formatPercent(e20), d: '' };
      case 23:
        return { a: `${formatSmart(c21)} ㎡`, b: `= ${formatSmart(d21)} 坪`, c: formatPercent(state.machineRoomRatio), d: '' };
      case 24:
        return { a: `${formatSmart(c22)} ㎡`, b: `= ${formatSmart(d22)} 坪`, c: formatPercent(state.staircaseRatio), d: '' };
      case 25:
        return { a: `${formatSmart(c23)} ㎡`, b: `= ${formatSmart(d23)} 坪`, c: '', d: '' };
      case 26:
        return { a: `${formatSmart(c24)} ㎡`, b: `= ${formatSmart(d24)} 坪`, c: formatSmart(state.roofProj樓層), d: '' };
      case 27:
        return { a: `${formatSmart(c25)} ㎡`, b: `= ${formatSmart(d25)} 坪`, c: formatPercent(state.balconyRatio), d: '' };
      case 28:
        return { a: `${formatSmart(c26)} ㎡`, b: `= ${formatSmart(d26)} 坪`, c: formatPercent(state.rainShieldRatio), d: '' };
      case 29:
        return { a: `法定 ${formatSmart(c27)} 位`, b: `自設 ${formatSmart(d27)} 位`, c: `合計 ${formatSmart(e27)} 位`, d: '' };
      case 30:
        return { a: `法定 ${formatSmart(c28)} 位`, b: `自設 ${formatSmart(d28)} 位`, c: `合計 ${formatSmart(e28)} 位`, d: '' };
      case 31:
        
        return { a: `${formatSmart(c29)} ㎡`, b: `= ${formatSmart(d29)} 坪`, c:  `${formatSmart(state.carParkingAreaPerSpace)}㎡`, d: '' };
      case 32:
        return { a: `${formatSmart(c30)} ㎡`, b: `= ${formatSmart(d30)} 坪`, c: `${formatSmart(state.scooterParkingAreaPerSpace)}㎡`, d: '' };
      case 33:
        return { a: `${formatSmart(c31)} ㎡`, b: `= ${formatSmart(d31)} 坪`, c: `${formatSmart(state.bikeParkingAreaPerSpace)}㎡`, d: '' };
      case 34:
        return { a: `${formatSmart(c32)} ㎡`, b: `= ${formatSmart(d32)} 坪`, c: `地下 ${formatSmart(e32)} 層`, d: '' };
      case 35:
        return { a: `${formatSmart(c33)} ㎡`, b: `= ${formatSmart(d33)} 坪`, c: '', d: '' };
      case 36:
        return { a: `${formatSmart(c34)} ㎡`, b: `= ${formatSmart(d34)} 坪`, c: formatPercent(state.basementMachineRoomRatio), d: '' };
      case 37:
        return { a: `${formatSmart(c35)} ㎡`, b: `= ${formatSmart(d35)} 坪`, c: e35, d: formatPercent(f35) };
      case 38:
        return { a: `${formatSmart(c36)} ㎡`, b: `= ${formatSmart(d36)} 坪`, c: '', d: '' };
      case 39:
        return { a: `${formatSmart(c37)} 層`, b: `取整數 ${formatSmart(d37)} 層`, c: '', d: '' };
      case 40:
        return { a: `${formatSmart(c38)} ㎡`, b: `= ${formatSmart(d38)} 坪`, c: '', d: '' };
      case 41:
        return { a: `${formatSmart(c39)} ㎡`, b: `= ${formatSmart(d39)} 坪`, c: '', d: '' };
      case 42:
        return { a: `${formatSmart(c40)} ㎡`, b: `= ${formatSmart(d40)} 坪`, c: '', d: '' };
      case 43:
        return { a: `${formatSmart(c41)} ㎡`, b: `= ${formatSmart(d41)} 坪`, c: `${formatSmart(e41)} 坪`, d: '' };
      case 44:
        return { a: `${formatSmart(c42)} ㎡`, b: `= ${formatSmart(d42)} 坪`, c: formatPercent(e42), d: '' };
      case 45:
        return { a: '' , b: '', c: formatSmart(c43), d: '' };
      case 46:
        return { a: '' , b: '', c: formatSmart(c44), d: '' };
      case 47:
        return { a: `${formatSmart(c45)} 層`, b: `取整數 ${formatSmart(d45)} 層`, c: '', d: '' };
      case 48:
        return { a: formatSmart(state.buildingDesignFloors), b: `坪數規劃： ${formatSmart(d46)}`, c: '', d: '' };
      case 49:
        return { a: formatSmart(state.unitsPerTypicalFloor), b: `${formatSmart(d47)} 坪`, c: `每戶 ${formatSmart(e47)} 坪`, d: '' };
      case 50:
        return { a: `${formatSmart(c48)} 戶`, b: '', c: '', d: '' };
      case 51:
        return { a: `${formatSmart(c49)} 位`, b: '', c: '', d: '' };
      case 52:
        return { a: `${formatSmart(c50)} 位`, b: '', c: '', d: '' };
      case 53:
        return { a: `${formatSmart(c51)} 位`, b: '', c: `${formatSmart(e51)} 位/戶`, d: '' };
      default:
        return { a: '', b: '', c: '', d: '' };
    }
  };

  const inputFields: InputField[] = [
    { name: 'siteArea', label: '基地面積 (㎡)' },
    { name: 'existingBuildingVolume', label: '建物原容積(㎡)' },
    { name: 'landUseZone', label: '土地使用分區', inputType: 'text' },
    { name: 'floorAreaRatio', label: '容積率(%)', inputType: 'percent' },
  ];

  const summarySectionTitle = '樓地板面積與坪效';
  const mergedSummaryGroups = new Set([
    '地上樓地板面積',
    '地下樓地板面積',
    '總樓地板面積',
    '總銷售面積',
    '公設面積',
    '容積坪效',
    '土地坪效',
  ]);

  const buildingSections = BUILDING_SHEET_ROWS.reduce<Array<{ title: string; rows: BuildingSheetRow[] }>>(
    (sections, row) => {
      const title = row.group && mergedSummaryGroups.has(row.group) ? summarySectionTitle : row.group;
      if (title && (sections.length === 0 || sections[sections.length - 1].title !== title)) {
        sections.push({ title, rows: [] });
      } else if (sections.length === 0) {
        sections.push({ title: '其他', rows: [] });
      }
      sections[sections.length - 1].rows.push(row);
      return sections;
    },
    [],
  );
  const shareRatioSection = buildingSections.find((section) => section.title === '分回比例');
  const projectInfoSection = buildingSections.find((section) => section.title === '個案基本資料');
  const remainingBuildingSections = buildingSections.filter(
    (section) => !['分回比例', '個案基本資料'].includes(section.title),
  );
  const buildingInputCells: Partial<Record<number, Partial<Record<BuildingValueKey, BuildingInputCell>>>> = {
    2: { a: { field: 'ownerShareRatio', inputType: 'percent' } },
    6: { a: { field: 'coverageRatio', inputType: 'percent' }, },
    7: { a: { field: 'floorAreaRatio', inputType: 'percent' }, },
    8: { a: { field: 'excavationRatio', inputType: 'percent' }, },
    11: { a: { field: 'roadWidth' } },
    14: { a: { field: 'legalArcadeArea' } },
    17: { c: { field: 'transferBonusRatio', inputType: 'percent' } },
    18: { c: { field: 'disasterBonusRatio', inputType: 'percent' } },
    19: { c: { field: 'buildingUrbanRenewalBonusRatio', inputType: 'percent' } },
    20: { c: { field: 'otherBonusRatio', inputType: 'percent' } },
    29: { b: { field: 'customCarParkingSpaces' } },
    30: { b: { field: 'extraScooterBikeSpaces' } },
    31: { c: { field: 'carParkingAreaPerSpace' } },
    48: { a: { field: 'buildingDesignFloors' } },
    49: { a: { field: 'unitsPerTypicalFloor' } },
  };
  const renderBuildingValue = (row: BuildingSheetRow, key: BuildingValueKey, value: string) => {
    const input = buildingInputCells[row.row]?.[key];
    if (!input) {
      return value;
    }
    const fieldValue = state[input.field];
    const displayValue = input.inputType === 'percent' ? formatPercentInputValue(Number(fieldValue)) : fieldValue;
    const suffix = input.inputType === 'percent' ? '%' : input.field === 'roadWidth' ? 'm' : '';
    const hasCountSuffix = ['customCarParkingSpaces', 'extraScooterBikeSpaces'].includes(input.field);
    const isCarAreaField = input.field === 'carParkingAreaPerSpace';
    const isDesignFloorField = input.field === 'buildingDesignFloors';
    const isSingleFloorUnitsField = input.field === 'unitsPerTypicalFloor';
    const prefixText = isSingleFloorUnitsField ? '假設單層' : hasCountSuffix ? '自設' : '';
    const suffixText = isDesignFloorField ? '層' : isSingleFloorUnitsField ? '戶' : hasCountSuffix ? '位' : isCarAreaField ? '㎡' : suffix;

    return (
      <div className="flex items-center justify-center gap-2">
        {prefixText && <span className="text-sm font-medium text-slate-600">{prefixText}</span>}
        <div className="relative flex-1 min-w-[4rem]">
          <input
            type="number"
            step="0.01"
            value={displayValue}
            onChange={(event) => handleInputChange(event, input.inputType)}
            onFocus={selectNumberInput}
            name={input.field}
            className={`block w-full rounded-md border-gray-300 px-2 py-1.5 text-center text-sm shadow-sm focus:border-primary focus:ring-primary ${suffixText ? 'pr-7' : ''}`}
          />
          {suffixText && (
            <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-sm font-medium text-slate-500">{suffixText}</span>
          )}
        </div>
      </div>
    );
  };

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
                      value={field.inputType === 'percent' ? formatPercentInputValue(Number(state[field.name])) : state[field.name]}
                      onChange={(event) => handleInputChange(event, field.inputType)}
                      onFocus={field.inputType === 'text' ? undefined : selectNumberInput}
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
                                      onFocus={selectNumberInput}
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
              <div className="space-y-5">
                <div className="product-card rounded-xl border border-gray-100 px-6 py-4 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900">建築量體分析表</h2>
                  <p className="mt-1 text-sm text-slate-500">依分類拆成卡片顯示，方便逐段檢視建築量體試算結果。</p>
                </div>
                {projectInfoSection && (
                  <BuildingSectionCard
                    section={projectInfoSection}
                    leadingSection={shareRatioSection}
                    getValue={getBuildingValue}
                    renderValue={renderBuildingValue}
                  />
                )}
                {remainingBuildingSections.map((section) => (
                  <BuildingSectionCard
                    key={section.title}
                    section={section}
                    getValue={getBuildingValue}
                    renderValue={renderBuildingValue}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolumeCalculator;
