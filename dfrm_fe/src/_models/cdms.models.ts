export interface CdmsDatastore {
  Id: number;
  Name: string;
  TablePrefix?: string;
}

export interface CdmsQaStatus {
  Id: number;
  Name: string;
}

export interface CdmsFieldMeta {
  Id?: number;
  Description?: string;
  DataType?: string;
  PossibleValues?: unknown;
  Units?: string | null;
}

export interface CdmsDatasetField {
  Id?: number;
  FieldRoleId?: number;
  OrderIndex?: number | null;
  Label?: string;
  DbColumnName?: string;
  ControlType?: string;
  PossibleValues?: unknown;
  Field?: CdmsFieldMeta | null;
}

export interface CdmsDatasetConfig {
  SpecifyActivityListFields?: boolean;
  ActivityListFields?: string[];
}

export interface CdmsDataset {
  Id: number;
  ProjectId: number;
  DatastoreId?: number | null;
  Name: string;
  Description?: string | null;
  CreateDateTime?: string | null;
  Config?: string | CdmsDatasetConfig | null;
  Datastore?: CdmsDatastore | null;
  Fields?: CdmsDatasetField[] | null;
  QAStatuses?: CdmsQaStatus[] | null;
  RowQAStatuses?: CdmsQaStatus[] | null;
}

export type CdmsActivityRow = Record<string, unknown>;

export interface CdmsActivityRecord {
  Id?: number;
  ActivityDate?: string | null;
  Description?: string | null;
  Location?: { Id?: number; Label?: string } | null;
  Instrument?: { Name?: string; SerialNumber?: string } | null;
  ActivityQAStatus?: {
    QAStatusId?: number;
    QAStatus?: CdmsQaStatus | null;
    User?: { Fullname?: string } | null;
    Comments?: string | null;
  } | null;
  [key: string]: unknown;
}

export interface CdmsActivityHeader extends Record<string, unknown> {
  Activity?: CdmsActivityRecord | null;
  ByUser?: { Id?: number; Fullname?: string } | null;
}

export interface CdmsActivityData {
  Dataset?: CdmsDataset | null;
  Header?: CdmsActivityHeader | null;
  Details?: CdmsActivityRow[] | null;
}

export interface CdmsHeaderSummaryItem {
  label: string;
  value: string;
}
