import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { CdmsActivityData, CdmsDataset } from 'src/_models/cdms.models';
import { CdmsProjectDataComponent } from 'src/app/detail-page/cdms-project-data/cdms-project-data.component';
import { environment } from 'src/environments/environment';

describe('CdmsProjectDataComponent', () => {
  let fixture: ComponentFixture<CdmsProjectDataComponent>;
  let component: CdmsProjectDataComponent;
  let http: HttpTestingController;

  const sampleDatasets: CdmsDataset[] = [
    {
      Id: 101,
      ProjectId: 42,
      Name: 'Adult Weir',
      Description: 'Weir trapping records',
      Datastore: { Id: 1, Name: 'AdultWeir' },
      Fields: [
        { FieldRoleId: 1, OrderIndex: 1, Label: 'Activity Date', DbColumnName: 'ActivityDate', ControlType: 'activity-date' },
        { FieldRoleId: 2, OrderIndex: 1, Label: 'Species', DbColumnName: 'Species', ControlType: 'text' },
      ],
    },
    {
      Id: 102,
      ProjectId: 42,
      Name: 'Spawning Surveys',
      Description: 'Redd survey records',
      Datastore: { Id: 2, Name: 'SpawningGroundSurvey' },
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CdmsProjectDataComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CdmsProjectDataComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  function initWithDatasets(projectId = '42', rows: CdmsDataset[] = sampleDatasets): void {
    fixture.componentRef.setInput('cdmsProjectId', projectId);
    fixture.detectChanges();

    http.expectOne(`${environment.cdmsApiUrl}project/getprojectdatasets/${projectId}`).flush(rows);
    fixture.detectChanges();
  }

  it('should load project datasets on init and display dataset count badge', () => {
    initWithDatasets();

    const el = fixture.nativeElement as HTMLElement;
    expect(component.datasets()).toHaveLength(2);
    expect(component.datasetsLoading()).toBe(false);
    expect(el.textContent).toContain('2 Datasets');
  });

  it('should load activities when a dataset is selected and clear them on close', () => {
    initWithDatasets();

    component.selectDataset(sampleDatasets[0]).subscribe();
    http
      .expectOne(`${environment.cdmsApiUrl}activity/getdatasetactivitiesview/101`)
      .flush([{ ActivityId: 501, ActivityDate: '2026-06-01', LocationLabel: 'Site A' }]);
    fixture.detectChanges();

    expect(component.selectedDataset()?.Id).toBe(101);
    expect(component.activities()).toHaveLength(1);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('1 Activity');

    component.clearSelectedDataset();
    fixture.detectChanges();

    expect(component.selectedDataset()).toBeNull();
    expect(component.activities()).toEqual([]);
  });

  it('should show restricted notice when dataset activities return 401', () => {
    initWithDatasets();

    component.selectDataset(sampleDatasets[0]).subscribe();
    http
      .expectOne(`${environment.cdmsApiUrl}activity/getdatasetactivitiesview/101`)
      .flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(component.activitiesRestricted()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Activity data is restricted for this dataset.',
    );
  });

  it('should load activity header summary and detail records when an activity is selected', () => {
    initWithDatasets();

    component.selectDataset(sampleDatasets[0]).subscribe();
    http
      .expectOne(`${environment.cdmsApiUrl}activity/getdatasetactivitiesview/101`)
      .flush([{ ActivityId: 501, ActivityDate: '2026-06-01', LocationLabel: 'Site A' }]);
    fixture.detectChanges();

    component
      .selectActivity({ ActivityId: 501, ActivityDate: '2026-06-01', LocationLabel: 'Site A' })
      .subscribe();

    const response: CdmsActivityData = {
      Dataset: sampleDatasets[0],
      Header: {
        Activity: { Id: 501, ActivityDate: '2026-06-01' },
        ByUser: { Id: 1, Fullname: 'Alex Biologist' },
      },
      Details: [{ Id: 1, Species: 'Chinook' }, { Id: 2, Species: 'Steelhead' }],
    };
    http.expectOne(`${environment.cdmsApiUrl}activity/getdatasetactivitydata/501`).flush(response);
    fixture.detectChanges();

    expect(component.selectedActivityId()).toBe(501);
    expect(component.activityDetails()).toHaveLength(2);
    expect(component.activityHeaderSummary().some((item) => item.value === 'Alex Biologist')).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('2 Records');
  });

  it('should ignore stale activity responses when a newer dataset is selected', () => {
    initWithDatasets();

    component.selectDataset(sampleDatasets[0]).subscribe();
    const firstReq = http.expectOne(`${environment.cdmsApiUrl}activity/getdatasetactivitiesview/101`);

    component.selectDataset(sampleDatasets[1]).subscribe();
    const secondReq = http.expectOne(`${environment.cdmsApiUrl}activity/getdatasetactivitiesview/102`);

    secondReq.flush([{ ActivityId: 902, LocationLabel: 'Second Dataset Site' }]);
    firstReq.flush([{ ActivityId: 901, LocationLabel: 'Stale First Dataset Site' }]);
    fixture.detectChanges();

    expect(component.selectedDataset()?.Id).toBe(102);
    expect(component.activities()).toEqual([{ ActivityId: 902, LocationLabel: 'Second Dataset Site' }]);
  });
});
