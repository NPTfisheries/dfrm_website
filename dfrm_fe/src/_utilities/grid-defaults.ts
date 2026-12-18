import type { ColDef } from 'ag-grid-community';

export const GRID_DEFAULTS = {
  defaultHeightPx: 450,
  defaultPageSize: 25,
  pageSizeSelector: [10, 25, 50, 100],
  tooltipDelayMs: 200,
  defaultThemeClass: 'ag-theme-quartz-dark',
} as const;

export function gridColumnDefaults<T>(): ColDef<T> {
  return {
    sortable: true,
    resizable: true,
    filter: true,
    wrapText: false,
    autoHeight: false,
    tooltipValueGetter: (params) => String(params.valueFormatted ?? params.value ?? ''),
  };
}
