import type {
  ColDef,
  GetRowIdFunc,
  GridOptions,
  GridReadyEvent,
  RowClickedEvent,
  RowDataUpdatedEvent,
  RowDoubleClickedEvent,
  RowSelectionOptions,
  SelectionChangedEvent,
  SelectionColumnDef,
} from 'ag-grid-community';

export interface GridConfig<T> {
  /** Render flat inside a parent container instead of drawing a raised panel. */
  embedded?: boolean;
  title?: string;
  subtitle?: string;
  topMessage?: string;
  topMessageOnly?: boolean;
  topRightButtons?: GridToolbarButton[];
  columnDefs: ColDef<T>[];
  defaultColDef?: ColDef<T>;
  pagination?: boolean;
  paginationPageSize?: number;
  paginationPageSizeSelector?: number[] | boolean;
  suppressMultiSort?: boolean;
  gridHeight?: number;
  domLayout?: 'normal' | 'autoHeight';
  themeClass?: string;
  footerText?: (count: number) => string;
  showFooterWhileLoading?: boolean;
  noDataMessage?: string;
  getRowStyle?: GridOptions<T>['getRowStyle'];
  rowClassRules?: GridOptions<T>['rowClassRules'];
  getRowId?: GetRowIdFunc<T>;
  selection?: RowSelectionOptions<T>;
  selectionColumnDef?: SelectionColumnDef;
  suppressCellFocus?: boolean;
  stopEditingWhenCellsLoseFocus?: boolean;
  onGridReady?: (event: GridReadyEvent<T>) => void;
  onRowClicked?: (event: RowClickedEvent<T>) => void;
  onRowDoubleClicked?: (event: RowDoubleClickedEvent<T>) => void;
  onSelectionChanged?: (event: SelectionChangedEvent<T>) => void;
  onRowDataUpdated?: (event: RowDataUpdatedEvent<T>) => void;
  onModelUpdated?: GridOptions<T>['onModelUpdated'];
  onCellValueChanged?: GridOptions<T>['onCellValueChanged'];
  onCellFocused?: GridOptions<T>['onCellFocused'];
  onFilterModified?: GridOptions<T>['onFilterModified'];
  onFilterChanged?: GridOptions<T>['onFilterChanged'];
}

export interface GridToolbarButton {
  label: string;
  onClick: () => void;
  title?: string;
  ariaLabel?: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}
