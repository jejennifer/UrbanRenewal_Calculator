import type { ReactNode } from 'react';
import type { BuildingSheetRow } from './excelSheetData';

type BuildingValueKey = 'a' | 'b' | 'c' | 'd';
type BuildingCellValue = Record<BuildingValueKey, string>;

type BuildingSectionCardProps = {
  section: {
    title: string;
    rows: BuildingSheetRow[];
  };
  leadingSection?: {
    title: string;
    rows: BuildingSheetRow[];
  };
  getValue: (row: BuildingSheetRow) => BuildingCellValue;
  renderValue: (row: BuildingSheetRow, key: BuildingValueKey, value: string) => ReactNode;
};

const FULL_HEADERS = ['項目', '數值一', '數值二', '數值三', '數值四', '備註'];

const BuildingSectionCard = ({ section, leadingSection, getValue, renderValue }: BuildingSectionCardProps) => {
  const isShareSection = section.title === '分回比例';
  const isProjectInfoSection = section.title === '個案基本資料';
  const isAllowedVolumeSection = section.title === '允建總容積';
  const isBuildingSiteSection = section.title === '建築基地';
  const isAboveGroundAreaSection = section.title === '地上層建築面積';
  const isSummarySection = section.title === '樓地板面積與坪效';
  const isProductOverviewSection = section.title === '產品概述';
  const hidesHeaderAndValueD = isAllowedVolumeSection || isBuildingSiteSection || isAboveGroundAreaSection || isSummarySection || isProductOverviewSection;

  const mergedValueRows = new Set([50, 51, 52]);
  const headers = isProjectInfoSection
    ? ['項目', '數值一', '數值三']
    : FULL_HEADERS;


  const cardClassName = `product-card overflow-hidden rounded-xl border border-gray-100 shadow-sm ${isShareSection ? 'building-share-card' : ''}`;
  const headerClassName = 'section-head border-b border-gray-200 bg-slate-50/50 px-6 py-4';
  const titleClassName = 'text-base font-semibold text-slate-900';
  const cellClassName = 'px-5 py-3 text-center text-slate-700';
  const getRowLabel = (row: BuildingSheetRow) => row.item || row.group || section.title;

  if (isShareSection) {
    return (
      <div className={cardClassName}>
        <div className={headerClassName}>
          <h3 className={titleClassName}>{section.title}</h3>
        </div>
        <div className="divide-y divide-gray-200 bg-white text-sm">
          {section.rows.map((row) => {
            const value = getValue(row);
            return (
              <div className="hover:bg-slate-50" key={row.row}>
                <div className={cellClassName}>{row.item || section.title}</div>
                <div className={cellClassName}>
                  {renderValue(row, 'a', value.a)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (isProjectInfoSection && leadingSection) {
    return (
      <div className={cardClassName}>
        <div className={headerClassName}>
          <h3 className={titleClassName}>{section.title}</h3>
        </div>
        <div className="grid grid-cols-1 items-start justify-center gap-6 bg-white p-4 xl:grid-cols-[auto_auto]">
          <div className="overflow-x-auto">
            <table className="building-section-table w-auto table-auto text-sm">
              <tbody className="bg-white">
                <tr className="bg-slate-50">
                  <td className="px-5 py-3 text-left font-semibold text-slate-900" colSpan={2}>{leadingSection.title}</td>
                </tr>
                {leadingSection.rows.map((row) => {
                  const value = getValue(row);
                  return (
                    <tr key={row.row} className="hover:bg-slate-50">
                      <td className={cellClassName}>{row.item || leadingSection.title}</td>
                      <td className={cellClassName}>{renderValue(row, 'a', value.a)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto">
            <table className="building-section-table w-auto table-auto text-sm">
              <tbody className="bg-white">
                {section.rows.map((row) => {
                  const value = getValue(row);
                  return (
                    <tr key={row.row} className="hover:bg-slate-50">
                      <td className={cellClassName}>{row.item || section.title}</td>
                      <td className={cellClassName}>{renderValue(row, 'a', value.a)}</td>
                      <td className={cellClassName}>{renderValue(row, 'c', value.c)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cardClassName}>
      <div className={headerClassName}>
        <h3 className={titleClassName}>{section.title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="building-section-table building-section-table-full w-full table-auto text-sm">
          <tbody className="divide-y divide-gray-200 bg-white">
            {isProjectInfoSection && leadingSection && (
              <>
                <tr className="bg-slate-50">
                  <td className="px-5 py-3 text-left font-semibold text-slate-900" colSpan={3}>{leadingSection.title}</td>
                </tr>
                {leadingSection.rows.map((row) => {
                  const value = getValue(row);
                  return (
                    <tr key={row.row} className="hover:bg-slate-50">
                      <td className={cellClassName}>{row.item || leadingSection.title}</td>
                      <td className={cellClassName}>{renderValue(row, 'a', value.a)}</td>
                      <td className={cellClassName} />
                    </tr>
                  );
                })}
              </>
            )}
            {section.rows.map((row) => {
              const value = getValue(row);
              const isMergedRow = mergedValueRows.has(row.row);
              return (
                <tr key={row.row} className="hover:bg-slate-50">
                  <td className={cellClassName}>{getRowLabel(row)}</td>
                  {isMergedRow ? (
                    <>
                      <td className={cellClassName} colSpan={3}>{renderValue(row, 'a', value.a)}</td>
                      {!hidesHeaderAndValueD && (
                        <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'd', value.d)}</td>
                      )}
                      <td className="px-5 py-3 text-left text-slate-700">{row.note}</td>
                    </>
                  ) : (
                    <>
                      <td className={cellClassName}>{renderValue(row, 'a', value.a)}</td>
                      {isProjectInfoSection && (
                        <td className={cellClassName}>{renderValue(row, 'c', value.c)}</td>
                      )}
                      {!isShareSection && !isProjectInfoSection && (
                        <>
                          <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'b', value.b)}</td>
                          <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'c', value.c)}</td>
                          {!hidesHeaderAndValueD && (
                            <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'd', value.d)}</td>
                          )}
                          <td className="px-5 py-3 text-left text-slate-700">{row.note}</td>
                        </>
                      )}
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BuildingSectionCard;
