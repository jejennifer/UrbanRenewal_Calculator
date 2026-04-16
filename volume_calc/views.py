from __future__ import annotations

from numbers import Real
from pathlib import Path

from django.conf import settings
from django.views.generic import TemplateView
from openpyxl import load_workbook


def _format_cell(value, *, is_percent: bool = False):
    if value is None:
        return ''
    if isinstance(value, Real) and is_percent:
        return f'{float(value) * 100:.2f}%'
    if isinstance(value, Real) and float(value).is_integer():
        return str(int(value))
    if isinstance(value, Real):
        return f'{float(value):.2f}'
    return str(value)


def _is_red_font(cell) -> bool:
    color = cell.font.color if cell.font else None
    if color is None:
        return False
    if color.type == 'rgb' and color.rgb:
        return color.rgb.upper().endswith('FF0000')
    if color.type == 'indexed' and color.indexed in (2, 10):
        return True
    return False


def _build_sheet_payload(
    ws_formula,
    ws_value,
    sheet_key: str,
    title: str,
    hidden_display_cols: set[int] | None = None,
):
    hidden_display_cols = hidden_display_cols or set()
    max_row = 0
    max_col = 0

    # Find used range based on either formula source or cached value source.
    for r in range(1, ws_formula.max_row + 1):
        for c in range(1, ws_formula.max_column + 1):
            vf = ws_formula.cell(r, c).value
            vv = ws_value.cell(r, c).value
            if vf is not None or vv is not None:
                max_row = max(max_row, r)
                max_col = max(max_col, c)

    headers = [f'欄位 {i + 1}' for i in range(max_col) if (i + 1) not in hidden_display_cols]
    tables = []
    current_table_title = "預設"
    current_table_rows = []
    formulas = {}
    cell_values = {}
    input_cells = []
    percent_cells = []

    for r in range(1, max_row + 1):
        a_val = ws_value.cell(r, 1).value
        if a_val is not None and str(a_val).strip() != '':
            new_title = str(a_val).strip()
            if current_table_rows:
                tables.append({'title': current_table_title, 'rows': current_table_rows})
                current_table_rows = []
            current_table_title = new_title

        row_cells = []
        is_empty_row = True
        for c in range(1, max_col + 1):
            cell_f = ws_formula.cell(r, c)
            cell_v = ws_value.cell(r, c)
            addr = cell_f.coordinate

            formula = cell_f.value if isinstance(cell_f.value, str) and cell_f.value.startswith('=') else ''
            # For formula cells, use cached computed value as initial display.
            raw_value = cell_v.value if formula else cell_f.value
            is_input = _is_red_font(cell_f) and not formula and isinstance(raw_value, (int, float))
            number_format = str(cell_f.number_format or '')
            is_percent = '%' in number_format

            if formula:
                formulas[addr] = formula
            cell_values[addr] = raw_value
            if is_input:
                input_cells.append(addr)
            if is_percent:
                percent_cells.append(addr)

            if raw_value is not None and str(raw_value).strip() != '':
                is_empty_row = False

            if c not in hidden_display_cols:
                row_cells.append(
                    {
                        'address': addr,
                        'display': _format_cell(raw_value, is_percent=is_percent),
                        'is_input': is_input,
                        'is_formula': bool(formula),
                        'is_percent': is_percent,
                    }
                )

        # Apply specific user overrides for the Building Volume sheets
        if sheet_key in ('taipei', 'new_taipei'):
            row_label = str(ws_value.cell(r, 2).value or '')
            
            # Rule 1: Delete "土地使用分區2"
            if '土地使用分區2' in row_label:
                continue
                
            # Rule 2: Rename "土地使用分區1" to "土地使用分區" and zero out 45% and 80%
            if '土地使用分區1' in row_label:
                for cell in row_cells:
                    if '土地使用分區1' in cell['display']:
                        cell['display'] = cell['display'].replace('土地使用分區1', '土地使用分區')
                        if cell['address'] in cell_values and isinstance(cell_values[cell['address']], str):
                            cell_values[cell['address']] = cell_values[cell['address']].replace('土地使用分區1', '土地使用分區')
                
                for c_idx in range(1, max_col + 1):
                    addr = ws_value.cell(r, c_idx).coordinate
                    val = cell_values.get(addr)
                    if isinstance(val, (int, float)) and (abs(val - 0.45) < 0.0001 or abs(val - 0.8) < 0.0001):
                        cell_values[addr] = 0
                        for cell in row_cells:
                            if cell['address'] == addr:
                                cell['display'] = '0.00%' if cell['is_percent'] else '0'
                        
            # Rule 3: Change Statutory Building Coverage Ratio default from 0.45 (45.00%) to 0.00%
            if '法定建蔽率/容積率' in row_label:
                for c_idx in range(1, max_col + 1):
                    addr = ws_value.cell(r, c_idx).coordinate
                    if isinstance(cell_values.get(addr), (int, float)) and abs(cell_values[addr] - 0.45) < 0.0001:
                        cell_values[addr] = 0
                        for cell in row_cells:
                            if cell['address'] == addr:
                                cell['display'] = '0.00%' if cell['is_percent'] else '0'

        if not is_empty_row:
            current_table_rows.append(row_cells)

    if current_table_rows:
        tables.append({'title': current_table_title, 'rows': current_table_rows})

    # Remove the specific card requested by user
    tables = [t for t in tables if t['title'].replace(" ", "") != '建築量體分析表']

    # Remove the "量體分析項目" header-only card (it just contains column titles)
    tables = [t for t in tables if t['title'].replace(" ", "").replace("\u3000", "") != '量體分析項目']

    # Merge the 4 target cards into one combined table with group rowspan
    merge_targets = ['建築基地', '允建總容積', '地上層建築面積', '地下層建築面積']
    merged_groups = []
    remaining_tables = []
    for table in tables:
        if table['title'] in merge_targets:
            merged_groups.append({
                'name': table['title'],
                'rowspan': len(table['rows']),
                'rows': table['rows'],
            })
        else:
            remaining_tables.append(table)
    tables = remaining_tables

    # Sort merged groups to match the original Excel order
    target_order = {name: i for i, name in enumerate(merge_targets)}
    merged_groups.sort(key=lambda g: target_order.get(g['name'], 999))

    # Build flat row list with group info for template rendering
    merged_volume_table = None
    if merged_groups:
        merged_rows = []
        for group in merged_groups:
            for i, row in enumerate(group['rows']):
                merged_rows.append({
                    'cells': row,
                    'group_name': group['name'] if i == 0 else '',
                    'group_rowspan': group['rowspan'] if i == 0 else 0,
                })
        merged_volume_table = {
            'column_headers': ['量體分析項目', '', '平方公尺', '坪', '其他/合計', '', '計算式說明'],
            'rows': merged_rows,
        }
    # Split remaining tables: some go before the merged table, rest after
    before_merged = {'分回比例', '個案基本資料'}
    tables_before = [t for t in tables if t['title'] in before_merged]
    tables_after = [t for t in tables if t['title'] not in before_merged]

    return {
        'key': sheet_key,
        'title': title,
        'headers': headers,
        'tables_before': tables_before,
        'tables_after': tables_after,
        'merged_volume_table': merged_volume_table,
        'engine': {
            'key': sheet_key,
            'title': title,
            'row_count': max_row,
            'col_count': max_col,
            'formulas': formulas,
            'cell_values': cell_values,
            'input_cells': input_cells,
            'percent_cells': percent_cells,
        },
    }


def _load_building_mass_data(excel_path: Path):
    wb_formula = load_workbook(excel_path, data_only=False)
    wb_value = load_workbook(excel_path, data_only=True)

    sheet_defs = [
        (2, 'taipei', '北市建築量體', {1, 8, 9}),
        (3, 'new_taipei', '新北建築量體', {1, 8, 9, 10}),
    ]

    sheets = []
    for idx, key, title, hidden_cols in sheet_defs:
        sheets.append(
            _build_sheet_payload(
                wb_formula.worksheets[idx],
                wb_value.worksheets[idx],
                key,
                title,
                hidden_display_cols=hidden_cols,
            )
        )

    external_values = {}
    for ws in wb_value.worksheets:
        for r in range(1, ws.max_row + 1):
            for c in range(1, ws.max_column + 1):
                val = ws.cell(r, c).value
                if val is not None:
                    external_values[f'{ws.title}!{ws.cell(r, c).coordinate}'] = val

    engine_payload = {
        'sheets': {sheet['key']: sheet['engine'] for sheet in sheets},
        'external_values': external_values,
    }

    return sheets, engine_payload


class CalculatorView(TemplateView):
    template_name = 'volume_calc/calculator.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['default_base_area'] = 0
        context['default_original_volume'] = 0
        context['default_zone_type'] = ''
        context['default_volume_ratio'] = 0

        context['building_mass_sheets'] = []
        context['building_mass_error'] = ''
        context['building_mass_engine'] = {}

        try:
            reference_dir = Path(settings.BASE_DIR) / 'reference'
            excel_files = sorted(reference_dir.glob('*.xlsx'))
            if not excel_files:
                raise FileNotFoundError('No Excel file found in reference folder.')

            sheets, engine_payload = _load_building_mass_data(excel_files[0])
            context['building_mass_sheets'] = sheets
            context['building_mass_engine'] = engine_payload
        except Exception as exc:
            context['building_mass_error'] = f'讀取建築量體工作表失敗：{exc}'

        return context
