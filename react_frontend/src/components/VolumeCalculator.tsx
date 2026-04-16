import React, { useMemo, useState } from 'react';
import { INITIAL_STATE } from '../types';
import type { VolumeCalcState } from '../types';
import { useVolumeMath } from '../hooks/useVolumeMath';
import { DEFAULT_RULES, URBAN_ROWS } from './urbanRules';
import type { RuleKey, Rules } from './urbanRules';

type RightTab = 'limits' | 'urban' | 'building';

const formatNum = (num: number, decimals = 2) =>
  num.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const toPing = (sqm: number) => sqm * 0.3025;

const VolumeCalculator: React.FC = () => {
  const [state, setState] = useState<VolumeCalcState>(INITIAL_STATE);
  const [rules, setRules] = useState<Rules>(DEFAULT_RULES);
  const [activeRightTab, setActiveRightTab] = useState<RightTab>('limits');
  const results = useVolumeMath(state);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setState((prev) => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
  };

  const handleRuleChange = (key: RuleKey, value: string) => {
    setRules((prev) => ({ ...prev, [key]: parseFloat(value) || 0 }));
  };

  const resetAll = () => {
    setState(INITIAL_STATE);
    setRules(DEFAULT_RULES);
    setActiveRightTab('limits');
  };

  const statutoryVolume = results.statutoryVolume;
  const originalVolume = results.allowedTotalVolume;
  const totalRewardPercent = useMemo(() => Object.values(rules).reduce((s, v) => s + v, 0), [rules]);
  const totalRewardArea = statutoryVolume * (totalRewardPercent / 100);
  const capOneTotal = originalVolume * 1.2;
  const capOneApply = Math.max(0, capOneTotal - originalVolume);
  const capTwoTotal = originalVolume + statutoryVolume * 0.3;
  const capTwoApply = Math.max(0, capTwoTotal - statutoryVolume);
  const capThreeTotal = statutoryVolume * 1.5;
  const capThreeApply = Math.max(0, capThreeTotal - statutoryVolume);
  const maxAllowedReward = Math.max(capOneApply, capTwoApply, capThreeApply);

  return (
    <div className="product-shell min-h-screen px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[96vw] space-y-8 2xl:max-w-[1800px]">
        <div className="product-card flex items-center justify-between rounded-xl px-6 py-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">容積獎勵試算工具</h1>
            <p className="mt-1 text-base text-slate-500">React 版沿用原先的左側輸入與右側三頁籤版型。</p>
          </div>
          <button type="button" onClick={resetAll} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
            重設表單
          </button>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
          <div className="space-y-8 xl:col-span-3">
            <div className="product-card overflow-hidden rounded-xl">
              <div className="section-head border-b border-gray-200 px-6 py-4">
                <h2 className="text-2xl font-semibold text-slate-900">輸入條件</h2>
              </div>
              <div className="grid grid-cols-1 gap-6 p-6">
                {[
                  ['baseArea', '基地面積 (m²)'],
                  ['landlordRatio', '地主分配比例'],
                  ['landUseOneCoverage', '建蔽率 (%)'],
                  ['landUseOneFAR', '容積率 (%)'],
                  ['urbanRenewalBonusRatio', '都更獎勵 (%)'],
                  ['excavationRatio', '開挖率 (%)'],
                ].map(([name, label]) => (
                  <div className="space-y-2" key={name}>
                    <label className="block text-sm font-medium text-slate-700">{label}</label>
                    <input type="number" step="0.01" name={name} value={state[name as keyof VolumeCalcState] as number} onChange={handleInputChange} className="block h-11 w-full rounded-lg border border-gray-300 bg-slate-50 pl-3 pr-3 hover:bg-white focus:border-primary focus:ring-primary sm:text-sm" />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-indigo-100 bg-indigo-50 px-6 py-4">
                <span className="text-sm font-medium text-indigo-900">法定容積</span>
                <span className="text-xl font-bold text-indigo-700">{formatNum(statutoryVolume)} m²</span>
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
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {['計算方式', '原容積', '法定容積', '係數', '上限總量', '可申請獎勵', '備註'].map((h) => <th key={h} className="px-6 py-3 text-left font-medium uppercase tracking-wider text-slate-500">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[
                        ['原容積 1.2 倍', capOneTotal, capOneApply, '方案一', 1.2],
                        ['原容積 + 法定容積 0.3 倍', capTwoTotal, capTwoApply, '方案二', 0.3],
                        ['法定容積 + 法定容積 0.5 倍', capThreeTotal, capThreeApply, '方案三', 0.5],
                      ].map(([name, total, apply, note, factor]) => (
                        <tr key={String(name)} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-900">{name}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{formatNum(originalVolume)}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{formatNum(statutoryVolume)}</td>
                          <td className="px-6 py-4 text-right text-slate-600">{factor}</td>
                          <td className="px-6 py-4 text-right font-semibold text-slate-900">{formatNum(total as number)}</td>
                          <td className="px-6 py-4 text-right font-bold text-primary">{formatNum(apply as number)}</td>
                          <td className="px-6 py-4 text-slate-500 text-xs">{note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between border-t border-gray-200 bg-slate-100 px-6 py-4">
                  <span className="text-sm font-semibold text-slate-700">最大允許獎勵容積</span>
                  <span className="text-xl font-bold text-slate-900">{formatNum(maxAllowedReward)} m²</span>
                </div>
              </div>
            )}

            {activeRightTab === 'urban' && (
              <div className="product-card overflow-hidden rounded-xl">
                <div className="overflow-x-auto overflow-y-visible">
                  <table className="urban-reward-table min-w-full table-auto divide-y divide-gray-200 text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {['類別', '項目', '獎勵內容', '備註', '比例(%)', '獎勵面積(m²)'].map((h) => <th key={h} className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-slate-500">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {URBAN_ROWS.map((row, index) => {
                        const showCategory = index === 0 || URBAN_ROWS[index - 1].category !== row.category;
                        const rowSpan = URBAN_ROWS.filter((item) => item.category === row.category).length;
                        const area = statutoryVolume * (rules[row.key] / 100);
                        return (
                          <tr key={row.key} className="hover:bg-slate-50 focus-within:bg-slate-50 transition-colors">
                            {showCategory && <td rowSpan={rowSpan} className="px-4 py-3 text-center align-middle text-xs font-medium text-slate-900"><span className="vertical-label">{row.category}</span></td>}
                            <td className="px-4 py-3 text-center align-middle text-xs font-medium text-slate-700 whitespace-nowrap">{row.name}</td>
                            <td className="px-4 py-3 text-left align-middle text-xs leading-relaxed text-slate-600">{row.description}</td>
                            <td className="px-4 py-3 text-left align-middle text-xs leading-relaxed text-slate-500">{row.note}</td>
                            <td className="px-4 py-3 align-middle text-center w-28">
                              {row.options ? (
                                <select value={rules[row.key]} onChange={(e) => handleRuleChange(row.key, e.target.value)} className="block w-full rounded-md border-gray-300 text-center shadow-sm focus:border-primary focus:ring-primary sm:text-sm">
                                  {row.options.map((option) => <option key={option} value={option}>{option}%</option>)}
                                </select>
                              ) : (
                                <div className="relative">
                                  <input type="number" step="0.01" value={rules[row.key]} onChange={(e) => handleRuleChange(row.key, e.target.value)} className="block w-full rounded-md border-gray-300 text-center shadow-sm focus:border-primary focus:ring-primary sm:text-sm" />
                                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none"><span className="text-gray-500 sm:text-sm">%</span></div>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center text-slate-900 font-semibold align-middle text-xs">{formatNum(area)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-6 py-4 bg-indigo-600 border-t border-indigo-700 flex items-center justify-between text-white rounded-b-xl">
                  <span className="font-semibold">合計</span>
                  <div className="flex items-center gap-8 text-right">
                    <div><div className="text-xs text-indigo-100">總獎勵比例</div><div className="text-2xl font-bold tracking-tight">{formatNum(totalRewardPercent)}%</div></div>
                    <div><div className="text-xs text-indigo-100">獎勵面積</div><div className="text-2xl font-bold tracking-tight">{formatNum(totalRewardArea)} m²</div></div>
                  </div>
                </div>
              </div>
            )}

            {activeRightTab === 'building' && (
              <div className="product-card overflow-hidden rounded-xl shadow-sm border border-gray-100">
                <div className="section-head px-6 py-4 border-b border-gray-200 bg-slate-50/50">
                  <h2 className="text-lg font-semibold text-slate-900">建築量體總表</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full table-auto text-sm divide-y divide-gray-200">
                    <thead className="bg-slate-50">
                      <tr>
                        {['分類', '項目', '平方公尺', '坪數', '說明'].map((h) => <th key={h} className="px-5 py-3 text-center font-medium tracking-wider text-slate-500 whitespace-nowrap">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[
                        ['基地條件', '基地面積', state.baseArea, toPing(state.baseArea), '由左側輸入條件帶入。'],
                        ['基地條件', '法定建築面積', state.baseArea * state.landUseOneCoverage, toPing(state.baseArea * state.landUseOneCoverage), '基地面積乘以建蔽率。'],
                        ['容積', '法定容積', statutoryVolume, toPing(statutoryVolume), '基地面積乘以容積率。'],
                        ['容積', '都更獎勵面積', totalRewardArea, toPing(totalRewardArea), '依都更獎勵頁籤各項比例合計。'],
                        ['容積', '允建總容積', results.allowedTotalVolume, toPing(results.allowedTotalVolume), '供後續量體估算使用。'],
                        ['地上量體', '地上總樓地板面積', results.totalAboveGroundArea, toPing(results.totalAboveGroundArea), '含梯廳、機房、陽台與屋突估算。'],
                        ['地下量體', '地下一層面積', results.basementSingleFloorArea, toPing(results.basementSingleFloorArea), '基地面積乘以開挖率。'],
                        ['地下量體', '地下需求面積', results.excavationAreaEstimate, toPing(results.excavationAreaEstimate), '停車與地下機房需求的估算值。'],
                      ].map(([group, name, sqm, ping, note]) => (
                        <tr key={String(name)} className="hover:bg-slate-50 transition-colors">
                          <td className="px-5 py-3 text-center text-slate-700">{group}</td>
                          <td className="px-5 py-3 text-center text-slate-700">{name}</td>
                          <td className="px-5 py-3 text-center text-slate-700">{formatNum(sqm as number)}</td>
                          <td className="px-5 py-3 text-center text-slate-700">{formatNum(ping as number)}</td>
                          <td className="px-5 py-3 text-left text-slate-700">{note}</td>
                        </tr>
                      ))}
                      <tr className="bg-amber-50/70 hover:bg-amber-50 transition-colors">
                        <td className="px-5 py-3 text-center font-semibold text-slate-900">地下量體</td>
                        <td className="px-5 py-3 text-center font-semibold text-slate-900">推估地下樓層</td>
                        <td className="px-5 py-3 text-center font-semibold text-amber-700">B{results.excavationLayers}</td>
                        <td className="px-5 py-3 text-center text-slate-700">-</td>
                        <td className="px-5 py-3 text-left text-slate-700">地下需求面積除以單層面積後向上取整。</td>
                      </tr>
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
