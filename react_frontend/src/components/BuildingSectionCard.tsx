import type { ReactNode } from 'react';
import type { BuildingSheetRow } from './excelSheetData';

type BuildingValueKey = 'a' | 'b' | 'c' | 'd';
type BuildingCellValue = Record<BuildingValueKey, string>;

type BuildingSectionCardProps = {
  section: {
    title: string;
    rows: BuildingSheetRow[];
  };
  getValue: (row: BuildingSheetRow) => BuildingCellValue;
  renderValue: (row: BuildingSheetRow, key: BuildingValueKey, value: string) => ReactNode;
};

const FULL_HEADERS = ['項目', '數值一', '數值二', '數值三', '數值四', '備註'];

const BuildingSectionCard = ({ section, getValue, renderValue }: BuildingSectionCardProps) => {
  const isShareSection = section.title === '分回比例';
  const isProjectInfoSection = section.title === '個案基本資料';

  const headers = isProjectInfoSection
    ? ['項目', '數值一', '數值三']
    : FULL_HEADERS;


  const cardClassName = `product-card overflow-hidden rounded-xl border border-gray-100 shadow-sm ${isShareSection ? 'building-share-card' : ''}`;
  const headerClassName = isShareSection
    ? 'section-head border-b border-gray-200 bg-slate-50/50 px-6 py-3'
    : 'section-head border-b border-gray-200 bg-slate-50/50 px-6 py-4';
  const titleClassName = 'text-base font-semibold text-slate-900';
  const cellClassName = isShareSection
    ? 'px-5 py-2 text-center text-slate-700'
    : 'px-5 py-3 text-center text-slate-700';

  return (
    <div className={cardClassName}>
      <div className={headerClassName}>
        <h3 className={titleClassName}>{section.title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto divide-y divide-gray-200 text-sm">
          {!isShareSection && !isProjectInfoSection && (
            <thead className="bg-slate-50">
              <tr>
                {headers.map((header) => (
                  <th key={header} className="px-5 py-3 text-center font-medium tracking-wider text-slate-500 whitespace-nowrap">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-gray-200 bg-white">
            {section.rows.map((row) => {
              const value = getValue(row);
              return (
                <tr key={row.row} className="hover:bg-slate-50">
                  <td className={cellClassName}>{row.item || section.title}</td>
                  <td className={cellClassName}>{renderValue(row, 'a', value.a)}</td>
                  {isProjectInfoSection && (
                    <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'c', value.c)}</td>
                  )}
                  {!isShareSection && !isProjectInfoSection && (
                    <>
                      <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'b', value.b)}</td>
                      <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'c', value.c)}</td>
                      <td className="px-5 py-3 text-center text-slate-700">{renderValue(row, 'd', value.d)}</td>
                      <td className="px-5 py-3 text-left text-slate-700">{row.note}</td>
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
