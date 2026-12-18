import type { ColDef, GridReadyEvent, RowClickedEvent } from 'ag-grid-community';
import type {
  CdmsActivityData,
  CdmsActivityHeader,
  CdmsActivityRow,
  CdmsDataset,
  CdmsDatasetConfig,
  CdmsDatasetField,
  CdmsHeaderSummaryItem,
  CdmsQaStatus,
} from 'src/_models/cdms.models';
import type { GridConfig } from 'src/_models/data-grid.models';

const HEADER_FIELD_ROLE_ID = 1;
const DETAIL_FIELD_ROLE_ID = 2;
const DEFAULT_ACTIVITY_LIST_FIELDS = ['ActivityDate', 'LocationId', 'QAStatusId', 'UserId'];
const INTERNAL_DETAIL_COLUMNS = new Set([
  'Id',
  'ActivityId',
  'RowId',
  'ByUserId',
  'EffDt',
  'RowStatus',
]);

export function getActivityId(row: CdmsActivityRow | undefined): number | null {
  if (!row) {
    return null;
  }
  const candidate = row['ActivityId'] ?? row['Id'];
  const id = Number(candidate);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function getActivityDisplayLabel(row: CdmsActivityRow | undefined): string {
  if (!row) {
    return 'Activity';
  }
  const dateText = formatGridDate(row['ActivityDate']);
  const locationText = formatPlainValue(row['LocationLabel']);
  if (dateText && locationText) {
    return `${dateText} — ${locationText}`;
  }
  if (dateText) {
    return dateText;
  }
  const id = getActivityId(row);
  return id ? `Activity #${id}` : 'Activity';
}

export function buildDatasetsGridConfig(options: {
  getSelectedDatasetId: () => number | null;
  onSelectDataset: (dataset: CdmsDataset) => void;
}): GridConfig<CdmsDataset> {
  return {
    embedded: true,
    gridHeight: 340,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 25, 50],
    footerText: (count) => `Total datasets: ${count}`,
    noDataMessage: 'No public datasets found for this project.',
    getRowId: (params) => String(params.data.Id),
    rowClassRules: {
      'cdms-dataset-row--selected': (params) =>
        params.data?.Id != null && params.data.Id === options.getSelectedDatasetId(),
    },
    onRowClicked: (event: RowClickedEvent<CdmsDataset>) => {
      if (event.data) {
        options.onSelectDataset(event.data);
      }
    },
    defaultColDef: {
      sortable: true,
      resizable: true,
      filter: 'agTextColumnFilter',
    },
    columnDefs: [
      {
        headerName: 'Dataset Name',
        field: 'Name',
        flex: 2,
        minWidth: 200,
        sort: 'asc',
      },
      {
        headerName: 'Datastore',
        minWidth: 160,
        flex: 1.2,
        valueGetter: (params) => params.data?.Datastore?.Name ?? '',
      },
      {
        headerName: 'Description',
        field: 'Description',
        flex: 2.5,
        minWidth: 220,
      },
      {
        headerName: 'Created',
        field: 'CreateDateTime',
        width: 135,
        filter: 'agDateColumnFilter',
        filterParams: { comparator: compareActivityDates },
        valueGetter: (params) => parseGridDate(params.data?.CreateDateTime),
        valueFormatter: (params) => formatGridDate(params.data?.CreateDateTime),
      },
    ],
  };
}

export function buildDatasetActivitiesGridConfig(
  dataset: CdmsDataset,
  options?: {
    getSelectedActivityId?: () => number | null;
    onSelectActivity?: (row: CdmsActivityRow) => void;
    onGridReady?: (event: GridReadyEvent<CdmsActivityRow>) => void;
  },
): GridConfig<CdmsActivityRow> {
  return {
    embedded: true,
    gridHeight: 380,
    pagination: true,
    paginationPageSize: 25,
    paginationPageSizeSelector: [10, 25, 50, 100],
    columnDefs: buildActivityColumns(dataset),
    defaultColDef: {
      sortable: true,
      resizable: true,
      filter: 'agTextColumnFilter',
    },
    rowClassRules: options?.getSelectedActivityId
      ? {
          'cdms-row--selected': (params) => {
            const rowId = getActivityId(params.data);
            return rowId !== null && rowId === options.getSelectedActivityId?.();
          },
        }
      : undefined,
    onGridReady: options?.onGridReady,
    onRowClicked: options?.onSelectActivity
      ? (event: RowClickedEvent<CdmsActivityRow>) => {
          if (event.data) {
            options.onSelectActivity?.(event.data);
          }
        }
      : undefined,
    footerText: (count) => `Total activities: ${count}`,
    noDataMessage: 'No activity records found for this dataset.',
  };
}

export function buildActivityDetailsGridConfig(
  dataset: CdmsDataset | null | undefined,
  details: CdmsActivityRow[],
): GridConfig<CdmsActivityRow> {
  const statusLookup = buildQaStatusLookup(dataset?.RowQAStatuses ?? dataset?.QAStatuses);
  const detailFields = getOrderedFields(dataset, DETAIL_FIELD_ROLE_ID).filter(
    (field) => field.ControlType !== 'hidden',
  );

  const columnDefs = detailFields.length
    ? detailFields.map((field) => buildDetailColumn(field, statusLookup))
    : buildFallbackDetailColumns(details);

  return {
    embedded: true,
    gridHeight: 420,
    pagination: true,
    paginationPageSize: 25,
    paginationPageSizeSelector: [10, 25, 50, 100],
    columnDefs,
    defaultColDef: {
      sortable: true,
      resizable: true,
      filter: 'agTextColumnFilter',
    },
    footerText: (count) => `Total records: ${count}`,
    noDataMessage: 'No detail records found for this activity.',
  };
}

export function buildActivityHeaderSummary(
  data: CdmsActivityData | null | undefined,
  fallbackDataset?: CdmsDataset | null,
): CdmsHeaderSummaryItem[] {
  const header = data?.Header;
  if (!header) {
    return [];
  }

  const dataset = data?.Dataset ?? fallbackDataset;
  const statusLookup = buildQaStatusLookup(dataset?.QAStatuses);
  const headerFields = getOrderedFields(dataset, HEADER_FIELD_ROLE_ID).filter(
    (field) => field.ControlType !== 'hidden' && field.ControlType !== 'activity-text',
  );

  const items: CdmsHeaderSummaryItem[] = [];
  for (const field of headerFields) {
    const value = formatHeaderFieldValue(header, field, statusLookup);
    if (value) {
      items.push({ label: formatFieldHeader(field), value });
    }
  }

  const byUser = header.ByUser?.Fullname?.trim();
  if (byUser && !items.some((item) => item.label.toLowerCase() === 'by user')) {
    items.push({ label: 'By User', value: byUser });
  }

  return items;
}

function buildActivityColumns(dataset: CdmsDataset): ColDef<CdmsActivityRow>[] {
  const fieldNames = resolveActivityListFields(dataset);
  const statusLookup = buildQaStatusLookup(dataset.QAStatuses);
  const headerFields = (Array.isArray(dataset.Fields) ? dataset.Fields : [])
    .filter(
      (field) =>
        field.FieldRoleId === HEADER_FIELD_ROLE_ID &&
        !!field.DbColumnName &&
        fieldNames.has(field.DbColumnName),
    )
    .sort(
      (left, right) =>
        (left.OrderIndex ?? Number.MAX_SAFE_INTEGER) - (right.OrderIndex ?? Number.MAX_SAFE_INTEGER),
    );

  const columns: ColDef<CdmsActivityRow>[] = headerFields.length
    ? headerFields.map((field) => buildFieldColumn(field, statusLookup))
    : buildFallbackActivityColumns();

  if (headerFields.length && columns[0]) {
    columns[0].sort = 'asc';
  }

  if (!columns.some((col) => col.field === 'UserFullname')) {
    columns.push({
      headerName: 'By User',
      field: 'UserFullname',
      minWidth: 170,
      flex: 1,
      filter: 'agTextColumnFilter',
    });
  }

  return columns;
}

function resolveActivityListFields(dataset: CdmsDataset): Set<string> {
  const config = parseDatasetConfig(dataset.Config);
  const configuredFields =
    config?.SpecifyActivityListFields && Array.isArray(config.ActivityListFields)
      ? config.ActivityListFields
      : DEFAULT_ACTIVITY_LIST_FIELDS;
  return new Set(configuredFields);
}

function buildFieldColumn(
  field: CdmsDatasetField,
  statusLookup: Map<number, string>,
): ColDef<CdmsActivityRow> {
  const fieldName = field.DbColumnName!;
  const label = field.Label || fieldName;
  const headerName = field.Field?.Units ? `${label} (${field.Field.Units})` : label;
  const isDate = ['activity-date', 'date', 'datetime'].includes(field.ControlType || '');

  return {
    headerName,
    field: fieldName,
    minWidth: 150,
    flex: 1,
    filter: isDate ? 'agDateColumnFilter' : 'agTextColumnFilter',
    filterParams: isDate ? { comparator: compareActivityDates } : undefined,
    valueGetter: (params) =>
      isDate
        ? parseGridDate(params.data?.[fieldName])
        : formatActivityValue(params.data, field, statusLookup),
    valueFormatter: isDate
      ? (params) => formatActivityValue(params.data, field, statusLookup)
      : undefined,
  };
}

function buildFallbackActivityColumns(): ColDef<CdmsActivityRow>[] {
  return [
    {
      headerName: 'Activity Date',
      field: 'ActivityDate',
      minWidth: 140,
      flex: 1,
      sort: 'desc',
      filter: 'agDateColumnFilter',
      filterParams: { comparator: compareActivityDates },
      valueGetter: (params) => parseGridDate(params.data?.['ActivityDate']),
      valueFormatter: (params) => formatGridDate(params.data?.['ActivityDate']),
    },
    {
      headerName: 'Location',
      field: 'LocationLabel',
      minWidth: 180,
      flex: 1.5,
    },
    {
      headerName: 'Description',
      field: 'Description',
      minWidth: 200,
      flex: 2,
    },
  ];
}

function getOrderedFields(
  dataset: CdmsDataset | null | undefined,
  roleId: number,
): CdmsDatasetField[] {
  return (Array.isArray(dataset?.Fields) ? dataset.Fields : [])
    .filter((field) => field.FieldRoleId === roleId && !!field.DbColumnName)
    .sort(
      (left, right) =>
        (left.OrderIndex ?? Number.MAX_SAFE_INTEGER) - (right.OrderIndex ?? Number.MAX_SAFE_INTEGER),
    );
}

function formatFieldHeader(field: CdmsDatasetField): string {
  const label = field.Label || field.DbColumnName || '';
  return field.Field?.Units ? `${label} (${field.Field.Units})` : label;
}

function isNumericField(field: CdmsDatasetField): boolean {
  if (field.ControlType === 'number' || field.ControlType === 'currency') {
    return true;
  }
  const dataType = (field.Field?.DataType || '').toLowerCase();
  return ['int', 'integer', 'float', 'double', 'decimal', 'numeric', 'number'].includes(dataType);
}

function buildDetailColumn(
  field: CdmsDatasetField,
  statusLookup: Map<number, string>,
): ColDef<CdmsActivityRow> {
  const fieldName = field.DbColumnName!;
  const isDate = ['activity-date', 'date', 'datetime'].includes(field.ControlType || '');
  const isNumeric = !isDate && isNumericField(field);
  const filter = resolveDetailFilter(isDate, isNumeric);

  return {
    headerName: formatFieldHeader(field),
    field: fieldName,
    minWidth: 150,
    flex: 1,
    filter,
    filterParams: isDate ? { comparator: compareActivityDates } : undefined,
    valueGetter: (params) => resolveDetailValue(params.data, field, statusLookup, isDate, isNumeric),
    valueFormatter:
      isDate || isNumeric
        ? (params) => formatDetailFieldValue(params.data, field, statusLookup)
        : undefined,
  };
}

function resolveDetailFilter(isDate: boolean, isNumeric: boolean): string {
  if (isDate) {
    return 'agDateColumnFilter';
  }
  if (isNumeric) {
    return 'agNumberColumnFilter';
  }
  return 'agTextColumnFilter';
}

function resolveDetailValue(
  row: CdmsActivityRow | undefined,
  field: CdmsDatasetField,
  statusLookup: Map<number, string>,
  isDate: boolean,
  isNumeric: boolean,
): unknown {
  const fieldName = field.DbColumnName!;
  if (isDate) {
    return parseGridDate(row?.[fieldName]);
  }
  if (isNumeric) {
    const raw = row?.[fieldName];
    if (raw === null || raw === undefined || raw === '') {
      return null;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : raw;
  }
  return formatDetailFieldValue(row, field, statusLookup);
}

function buildFallbackDetailColumns(details: CdmsActivityRow[]): ColDef<CdmsActivityRow>[] {
  const firstRow = details[0];
  if (!firstRow) {
    return [];
  }
  return Object.keys(firstRow)
    .filter((key) => !INTERNAL_DETAIL_COLUMNS.has(key))
    .map((key) => ({
      headerName: key,
      field: key,
      minWidth: 150,
      flex: 1,
      valueGetter: (params) => formatPlainValue(params.data?.[key]),
    }));
}

function formatDetailFieldValue(
  row: CdmsActivityRow | undefined,
  field: CdmsDatasetField,
  statusLookup: Map<number, string>,
): string {
  if (!row || !field.DbColumnName) {
    return '';
  }

  const rawValue = row[field.DbColumnName];
  if (field.DbColumnName === 'QAStatusId' || field.ControlType === 'qa-status-select') {
    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return '';
    }
    const qaId = Number(rawValue);
    return statusLookup.get(qaId) || formatPlainValue(rawValue);
  }

  if (field.ControlType === 'currency' && rawValue !== null && rawValue !== undefined && rawValue !== '') {
    const amount = Number(rawValue);
    if (Number.isFinite(amount)) {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }
  }

  const optionText = tryFormatOptionValue(rawValue, field);
  if (optionText !== null) {
    return optionText;
  }

  return formatActivityValue(row, field, statusLookup);
}

function formatHeaderFieldValue(
  header: CdmsActivityHeader,
  field: CdmsDatasetField,
  statusLookup: Map<number, string>,
): string {
  const activity = header.Activity;
  const fieldName = field.DbColumnName!;

  if (field.ControlType === 'activity-date') {
    return formatGridDate(activity?.ActivityDate ?? header[fieldName]);
  }
  if (field.ControlType === 'location-select') {
    return formatPlainValue(activity?.Location?.Label ?? header['LocationLabel'] ?? header[fieldName]);
  }
  if (field.ControlType === 'instrument-select' && activity?.Instrument?.Name) {
    const serial = activity.Instrument.SerialNumber ? ` (SN:${activity.Instrument.SerialNumber})` : '';
    return `${activity.Instrument.Name}${serial}`;
  }
  if (field.ControlType === 'qa-status-select') {
    return formatHeaderQaStatus(activity, header[fieldName], statusLookup);
  }
  if (field.ControlType === 'qa-status-comment') {
    return formatPlainValue(activity?.ActivityQAStatus?.Comments ?? header[fieldName]);
  }

  const optionText = tryFormatOptionValue(header[fieldName], field);
  if (optionText !== null) {
    return optionText;
  }

  return formatActivityValue(header, field, statusLookup);
}

function formatHeaderQaStatus(
  activity: CdmsActivityHeader['Activity'],
  fallbackRaw: unknown,
  statusLookup: Map<number, string>,
): string {
  const status = activity?.ActivityQAStatus;
  if (status?.QAStatus?.Name) {
    const reviewer = status.User?.Fullname ? ` (${status.User.Fullname})` : '';
    return `${status.QAStatus.Name}${reviewer}`;
  }
  const qaId = Number(status?.QAStatusId ?? fallbackRaw);
  return Number.isFinite(qaId) && statusLookup.has(qaId)
    ? statusLookup.get(qaId)!
    : formatPlainValue(fallbackRaw);
}

function tryFormatOptionValue(rawValue: unknown, field: CdmsDatasetField): string | null {
  const possibleValues = field.PossibleValues ?? field.Field?.PossibleValues;
  if (!possibleValues || rawValue === null || rawValue === undefined || rawValue === '') {
    return null;
  }

  const options = tryParseJson(possibleValues);
  if (!options || typeof options !== 'object') {
    return null;
  }

  const parsedRaw = tryParseJson(rawValue);
  const values = Array.isArray(parsedRaw) ? parsedRaw : [parsedRaw];
  return values.map((entry) => resolveOptionLabel(entry, options)).join(', ');
}

function resolveOptionLabel(value: unknown, options: unknown): string {
  if (Array.isArray(options)) {
    const matched = options.find((entry) => {
      if (entry && typeof entry === 'object') {
        const obj = entry as Record<string, unknown>;
        return formatPlainValue(obj['Id'] ?? obj['ID']) === formatPlainValue(value);
      }
      return formatPlainValue(entry) === formatPlainValue(value);
    });
    if (matched && typeof matched === 'object') {
      const obj = matched as Record<string, unknown>;
      return formatPlainValue(obj['Label'] ?? obj['LABEL'] ?? obj['Name'] ?? value);
    }
    return formatPlainValue(value);
  }

  const map = options as Record<string, unknown>;
  const key = formatPlainValue(value);
  return key in map ? formatPlainValue(map[key]) : key;
}

function tryParseJson(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function parseDatasetConfig(
  config: string | CdmsDatasetConfig | null | undefined,
): CdmsDatasetConfig | null {
  if (!config) {
    return null;
  }
  if (typeof config === 'string') {
    try {
      return JSON.parse(config) as CdmsDatasetConfig;
    } catch {
      return null;
    }
  }
  return config;
}

function buildQaStatusLookup(statuses: CdmsQaStatus[] | null | undefined): Map<number, string> {
  const lookup = new Map<number, string>();
  if (!Array.isArray(statuses)) {
    return lookup;
  }
  for (const status of statuses) {
    const id = Number(status.Id);
    if (Number.isFinite(id) && status.Name) {
      lookup.set(id, status.Name);
    }
  }
  return lookup;
}

function formatActivityValue(
  activity: CdmsActivityRow | undefined,
  field: CdmsDatasetField,
  statusLookup: Map<number, string>,
): string {
  if (!activity || !field.DbColumnName) {
    return '';
  }

  const rawValue = activity[field.DbColumnName];
  if (field.ControlType === 'location-select') {
    return formatPlainValue(activity['LocationLabel'] ?? rawValue);
  }

  if (field.ControlType === 'qa-status-select') {
    const qaId = Number(rawValue);
    return statusLookup.get(qaId) || formatPlainValue(rawValue);
  }

  if (
    field.ControlType === 'activity-date' ||
    field.ControlType === 'date' ||
    field.ControlType === 'datetime'
  ) {
    return formatGridDate(rawValue);
  }

  if (field.ControlType === 'time') {
    const date = new Date(`1970-01-01T${rawValue ?? ''}`);
    return Number.isNaN(date.getTime())
      ? formatPlainValue(rawValue)
      : date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  return formatPlainValue(rawValue);
}

function formatPlainValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (Array.isArray(value)) {
    return value
      .map((entry) => formatPlainValue(entry))
      .filter((entry) => !!entry)
      .join(', ');
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return typeof parsed === 'object' || Array.isArray(parsed) ? formatPlainValue(parsed) : value;
    } catch {
      return value;
    }
  }
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return `${value}`;
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return '';
}

function parseGridDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value) {
    return null;
  }
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatGridDate(value: unknown): string {
  const date = parseGridDate(value);
  return date ? date.toLocaleDateString('en-US') : formatPlainValue(value);
}

function compareActivityDates(filterDate: Date, cellDate: Date | null): number {
  if (!cellDate) {
    return -1;
  }
  const day = new Date(cellDate.getFullYear(), cellDate.getMonth(), cellDate.getDate());
  return Math.sign(day.getTime() - filterDate.getTime());
}
