import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { GridApi } from 'ag-grid-community';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';

import { DataGridComponent } from 'src/_components/data-grid/data-grid.component';
import type {
  CdmsActivityData,
  CdmsActivityRow,
  CdmsDataset,
  CdmsHeaderSummaryItem,
} from 'src/_models/cdms.models';
import type { GridConfig } from 'src/_models/data-grid.models';
import { CdmsService } from 'src/_services/cdms.service';
import {
  buildActivityDetailsGridConfig,
  buildActivityHeaderSummary,
  buildDatasetActivitiesGridConfig,
  buildDatasetsGridConfig,
  getActivityDisplayLabel,
  getActivityId,
} from 'src/_utilities/cdms-grid.utils';

@Component({
  selector: 'app-cdms-project-data',
  standalone: true,
  imports: [CommonModule, DataGridComponent],
  templateUrl: './cdms-project-data.component.html',
  styleUrls: ['./cdms-project-data.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CdmsProjectDataComponent {
  private readonly cdmsService = inject(CdmsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly cdmsProjectId = input.required<string>();
  readonly projectName = input<string>('');

  readonly datasets = signal<CdmsDataset[]>([]);
  readonly datasetsLoading = signal<boolean>(false);
  readonly datasetsError = signal<string>('');
  readonly datasetsRestricted = signal<boolean>(false);

  readonly selectedDataset = signal<CdmsDataset | null>(null);
  readonly activities = signal<CdmsActivityRow[]>([]);
  readonly activitiesLoading = signal<boolean>(false);
  readonly activitiesError = signal<string>('');
  readonly activitiesRestricted = signal<boolean>(false);
  readonly activitiesGridConfig = signal<GridConfig<CdmsActivityRow> | null>(null);

  readonly selectedActivityId = signal<number | null>(null);
  readonly selectedActivityLabel = signal<string>('');
  readonly activityHeaderSummary = signal<CdmsHeaderSummaryItem[]>([]);
  readonly activityDetails = signal<CdmsActivityRow[]>([]);
  readonly activityDetailsLoading = signal<boolean>(false);
  readonly activityDetailsError = signal<string>('');
  readonly activityDetailsRestricted = signal<boolean>(false);
  readonly activityDetailsGridConfig = signal<GridConfig<CdmsActivityRow> | null>(null);

  private datasetsGridApi?: GridApi<CdmsDataset>;
  private activitiesGridApi?: GridApi<CdmsActivityRow>;

  readonly datasetsGridConfig: GridConfig<CdmsDataset> = {
    ...buildDatasetsGridConfig({
      getSelectedDatasetId: () => this.selectedDataset()?.Id ?? null,
      onSelectDataset: (dataset) =>
        this.selectDataset(dataset).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(),
    }),
    onGridReady: (event) => {
      this.datasetsGridApi = event.api;
    },
  };

  constructor() {
    effect(() => {
      const projectId = this.cdmsProjectId()?.trim();
      if (projectId) {
        this.loadDatasets(projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
      }
    });
  }

  private loadDatasets(projectId: string): Observable<CdmsDataset[]> {
    this.clearSelectedDataset();

    this.datasets.set([]);
    this.datasetsError.set('');
    this.datasetsRestricted.set(false);
    this.datasetsLoading.set(true);

    return this.cdmsService.getProjectDatasets(projectId).pipe(
      tap((rows) => this.datasets.set(Array.isArray(rows) ? rows : [])),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401 || err.status === 403) {
          this.datasetsRestricted.set(true);
        } else {
          this.datasetsError.set('Unable to load CDMS datasets for this project right now.');
        }
        return EMPTY;
      }),
      finalize(() => this.datasetsLoading.set(false)),
    );
  }

  selectDataset(dataset: CdmsDataset): Observable<CdmsActivityRow[]> {
    this.clearSelectedActivity();
    this.selectedDataset.set(dataset);
    this.datasetsGridApi?.redrawRows();

    this.activitiesGridApi = undefined;
    this.activities.set([]);
    this.activitiesError.set('');
    this.activitiesRestricted.set(false);
    this.activitiesGridConfig.set(
      buildDatasetActivitiesGridConfig(dataset, {
        getSelectedActivityId: () => this.selectedActivityId(),
        onSelectActivity: (row) => this.selectActivity(row).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(),
        onGridReady: (event) => {
          this.activitiesGridApi = event.api;
        },
      }),
    );
    this.activitiesLoading.set(true);

    return this.cdmsService.getDatasetActivitiesView(dataset.Id).pipe(
      tap((rows) => {
        if (this.selectedDataset()?.Id !== dataset.Id) {
          return;
        }
        this.activities.set(Array.isArray(rows) ? rows : []);
      }),
      catchError((err: HttpErrorResponse) => {
        if (this.selectedDataset()?.Id !== dataset.Id) {
          return EMPTY;
        }
        if (err.status === 401 || err.status === 403) {
          this.activitiesRestricted.set(true);
        } else {
          this.activitiesError.set('Unable to load activity records for this dataset right now.');
        }
        return EMPTY;
      }),
      finalize(() => {
        if (this.selectedDataset()?.Id === dataset.Id) {
          this.activitiesLoading.set(false);
        }
      }),
    );
  }

  selectActivity(row: CdmsActivityRow): Observable<CdmsActivityData> {
    const activityId = getActivityId(row);
    if (!activityId) {
      return EMPTY;
    }

    this.selectedActivityId.set(activityId);
    this.selectedActivityLabel.set(getActivityDisplayLabel(row));
    this.activitiesGridApi?.redrawRows();

    this.activityHeaderSummary.set([]);
    this.activityDetails.set([]);
    this.activityDetailsError.set('');
    this.activityDetailsRestricted.set(false);
    this.activityDetailsGridConfig.set(
      buildActivityDetailsGridConfig(this.selectedDataset(), []),
    );
    this.activityDetailsLoading.set(true);

    return this.cdmsService.getDatasetActivityData(activityId).pipe(
      tap((data) => {
        if (this.selectedActivityId() !== activityId) {
          return;
        }
        const details = Array.isArray(data?.Details) ? data.Details : [];
        const dataset = data?.Dataset ?? this.selectedDataset();
        this.activityHeaderSummary.set(buildActivityHeaderSummary(data, this.selectedDataset()));
        this.activityDetails.set(details);
        this.activityDetailsGridConfig.set(buildActivityDetailsGridConfig(dataset, details));
      }),
      catchError((err: HttpErrorResponse) => {
        if (this.selectedActivityId() !== activityId) {
          return EMPTY;
        }
        if (err.status === 401 || err.status === 403) {
          this.activityDetailsRestricted.set(true);
        } else {
          this.activityDetailsError.set('Unable to load detail records for this activity right now.');
        }
        return EMPTY;
      }),
      finalize(() => {
        if (this.selectedActivityId() === activityId) {
          this.activityDetailsLoading.set(false);
        }
      }),
    );
  }

  clearSelectedDataset(): void {
    this.clearSelectedActivity();
    this.activitiesGridApi = undefined;
    this.selectedDataset.set(null);
    this.activities.set([]);
    this.activitiesError.set('');
    this.activitiesRestricted.set(false);
    this.activitiesLoading.set(false);
    this.activitiesGridConfig.set(null);
    this.datasetsGridApi?.redrawRows();
  }

  clearSelectedActivity(): void {
    this.selectedActivityId.set(null);
    this.selectedActivityLabel.set('');
    this.activityHeaderSummary.set([]);
    this.activityDetails.set([]);
    this.activityDetailsError.set('');
    this.activityDetailsRestricted.set(false);
    this.activityDetailsLoading.set(false);
    this.activityDetailsGridConfig.set(null);
    this.activitiesGridApi?.redrawRows();
  }
}
