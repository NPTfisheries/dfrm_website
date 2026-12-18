import { describe, expect, it } from 'vitest';
import type { ValueGetterParams } from 'ag-grid-community';

import type { CdmsActivityData, CdmsActivityRow, CdmsDataset } from 'src/_models/cdms.models';
import {
  buildActivityDetailsGridConfig,
  buildActivityHeaderSummary,
  buildDatasetActivitiesGridConfig,
  getActivityDisplayLabel,
  getActivityId,
} from 'src/_utilities/cdms-grid.utils';

function getterParams(data: CdmsActivityRow): ValueGetterParams<CdmsActivityRow> {
  return { data } as ValueGetterParams<CdmsActivityRow>;
}

describe('cdms-grid.utils', () => {
  it('should prefer ActivityId over Id when resolving activity IDs', () => {
    expect(getActivityId({ Id: 99, ActivityId: 501 })).toBe(501);
    expect(getActivityId({ Id: 42 })).toBe(42);
    expect(getActivityId({ Id: 0 })).toBeNull();
    expect(getActivityId(undefined)).toBeNull();
  });

  it('should format activity display label from date and location', () => {
    const label = getActivityDisplayLabel({
      ActivityId: 12,
      ActivityDate: '2026-05-10',
      LocationLabel: 'Clearwater Weir',
    });

    expect(label).toContain('Clearwater Weir');
    expect(label).toContain('2026');
  });

  it('should build activity columns from dataset config and format location and QA status', () => {
    const dataset: CdmsDataset = {
      Id: 10,
      ProjectId: 5,
      Name: 'Weir Trapping',
      Config: JSON.stringify({
        SpecifyActivityListFields: true,
        ActivityListFields: ['ActivityDate', 'LocationId', 'QAStatusId'],
      }),
      QAStatuses: [{ Id: 2, Name: 'Approved' }],
      Fields: [
        { FieldRoleId: 1, OrderIndex: 1, Label: 'Survey Date', DbColumnName: 'ActivityDate', ControlType: 'activity-date' },
        { FieldRoleId: 1, OrderIndex: 2, Label: 'Site', DbColumnName: 'LocationId', ControlType: 'location-select' },
        { FieldRoleId: 1, OrderIndex: 3, Label: 'QA Status', DbColumnName: 'QAStatusId', ControlType: 'qa-status-select' },
      ],
    };

    const config = buildDatasetActivitiesGridConfig(dataset);
    const colFields = config.columnDefs.map((col) => col.field);

    expect(colFields).toEqual(['ActivityDate', 'LocationId', 'QAStatusId', 'UserFullname']);

    const siteCol = config.columnDefs[1];
    const qaCol = config.columnDefs[2];
    const siteGetter = siteCol.valueGetter as (params: ValueGetterParams<CdmsActivityRow>) => unknown;
    const qaGetter = qaCol.valueGetter as (params: ValueGetterParams<CdmsActivityRow>) => unknown;

    expect(siteGetter(getterParams({ LocationId: 7, LocationLabel: 'Trap A' }))).toBe('Trap A');
    expect(qaGetter(getterParams({ QAStatusId: 2 }))).toBe('Approved');
  });

  it('should fall back to default activity columns when dataset has no field metadata', () => {
    const dataset: CdmsDataset = { Id: 11, ProjectId: 5, Name: 'Minimal Dataset', Fields: [] };

    const config = buildDatasetActivitiesGridConfig(dataset);

    expect(config.columnDefs.map((col) => col.field)).toEqual([
      'ActivityDate',
      'LocationLabel',
      'Description',
      'UserFullname',
    ]);
  });

  it('should build detail columns from role-2 fields excluding hidden fields and format RowQAStatuses and options', () => {
    const dataset: CdmsDataset = {
      Id: 10,
      ProjectId: 5,
      Name: 'Weir Trapping',
      RowQAStatuses: [{ Id: 3, Name: 'Verified' }],
      Fields: [
        { FieldRoleId: 2, OrderIndex: 1, Label: 'Fork Length', DbColumnName: 'ForkLength', ControlType: 'number', Field: { Units: 'mm', DataType: 'int' } },
        { FieldRoleId: 2, OrderIndex: 2, Label: 'Origin', DbColumnName: 'Origin', ControlType: 'select', Field: { PossibleValues: JSON.stringify({ NAT: 'Natural', HAT: 'Hatchery' }) } },
        { FieldRoleId: 2, OrderIndex: 3, Label: 'Row QA', DbColumnName: 'QAStatusId', ControlType: 'qa-status-select' },
        { FieldRoleId: 2, OrderIndex: 4, Label: 'Internal', DbColumnName: 'SecretId', ControlType: 'hidden' },
      ],
    };

    const config = buildActivityDetailsGridConfig(dataset, []);

    expect(config.columnDefs.map((col) => col.headerName)).toEqual([
      'Fork Length (mm)',
      'Origin',
      'Row QA',
    ]);
    expect(config.columnDefs[0].filter).toBe('agNumberColumnFilter');

    const originGetter = config.columnDefs[1].valueGetter as (params: ValueGetterParams<CdmsActivityRow>) => unknown;
    const qaGetter = config.columnDefs[2].valueGetter as (params: ValueGetterParams<CdmsActivityRow>) => unknown;

    expect(originGetter(getterParams({ Origin: 'NAT' }))).toBe('Natural');
    expect(qaGetter(getterParams({ QAStatusId: 3 }))).toBe('Verified');
  });

  it('should build fallback detail columns from row keys excluding internal audit columns', () => {
    const config = buildActivityDetailsGridConfig(null, [
      { Id: 1, ActivityId: 5, RowId: 2, ByUserId: 3, EffDt: '2026-01-01', RowStatus: 0, Species: 'Chinook', Count: 4 },
    ]);

    expect(config.columnDefs.map((col) => col.field)).toEqual(['Species', 'Count']);
  });

  it('should build header summary items from visible header fields and append By User', () => {
    const data: CdmsActivityData = {
      Dataset: {
        Id: 10,
        ProjectId: 5,
        Name: 'Weir',
        Fields: [
          { FieldRoleId: 1, OrderIndex: 1, Label: 'Survey Date', DbColumnName: 'ActivityDate', ControlType: 'activity-date' },
          { FieldRoleId: 1, OrderIndex: 2, Label: 'Site', DbColumnName: 'LocationId', ControlType: 'location-select' },
          { FieldRoleId: 1, OrderIndex: 3, Label: 'Hidden Field', DbColumnName: 'HiddenCol', ControlType: 'hidden' },
          { FieldRoleId: 1, OrderIndex: 4, Label: 'Water Temp', DbColumnName: 'WaterTemp', ControlType: 'number', Field: { Units: 'C' } },
        ],
      },
      Header: {
        Activity: {
          Id: 501,
          ActivityDate: '2026-06-15',
          Location: { Id: 1, Label: 'South Fork' },
        },
        ByUser: { Id: 8, Fullname: 'Jane Doe' },
        WaterTemp: 12.5,
        HiddenCol: 'skip-me',
      },
      Details: [],
    };

    const summary = buildActivityHeaderSummary(data);

    expect(summary).toEqual([
      { label: 'Survey Date', value: expect.stringContaining('2026') },
      { label: 'Site', value: 'South Fork' },
      { label: 'Water Temp (C)', value: '12.5' },
      { label: 'By User', value: 'Jane Doe' },
    ]);
  });
});
