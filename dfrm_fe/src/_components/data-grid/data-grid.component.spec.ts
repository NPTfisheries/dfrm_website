import { describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataGridComponent } from 'src/_components/data-grid/data-grid.component';
import type { GridConfig } from 'src/_models/data-grid.models';

interface SampleRow {
  id: number;
  name: string;
}

describe('DataGridComponent', () => {
  function createGrid(
    config: GridConfig<SampleRow>,
    inputs: { rowData?: SampleRow[]; loading?: boolean; error?: string } = {},
  ): ComponentFixture<DataGridComponent<SampleRow>> {
    TestBed.configureTestingModule({
      imports: [DataGridComponent],
    });

    const fixture = TestBed.createComponent(DataGridComponent<SampleRow>);
    fixture.componentRef.setInput('config', config);
    if (inputs.rowData !== undefined) {
      fixture.componentRef.setInput('rowData', inputs.rowData);
    }
    if (inputs.loading !== undefined) {
      fixture.componentRef.setInput('loading', inputs.loading);
    }
    if (inputs.error !== undefined) {
      fixture.componentRef.setInput('error', inputs.error);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('should render title, subtitle, toolbar button, and custom footer message', () => {
    const onExport = vi.fn();
    const fixture = createGrid(
      {
        title: 'Datasets',
        subtitle: 'Public CDMS datasets',
        topRightButtons: [{ label: 'Export', onClick: onExport }],
        columnDefs: [{ field: 'name', headerName: 'Name' }],
        footerText: (count) => `Total datasets: ${count}`,
      },
      { rowData: [{ id: 1, name: 'Test Data' }] },
    );

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.data-grid__title')?.textContent?.trim()).toBe('Datasets');
    expect(el.querySelector('.data-grid__subtitle')?.textContent?.trim()).toBe('Public CDMS datasets');
    expect(el.querySelector('.data-grid__footer')?.textContent?.trim()).toBe('Total datasets: 1');

    const button = el.querySelector('.data-grid__actions button') as HTMLButtonElement;
    button.click();
    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it('should render error alert instead of grid when error is set', () => {
    const fixture = createGrid(
      { columnDefs: [{ field: 'name', headerName: 'Name' }] },
      { error: 'Unable to load records.' },
    );

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.data-grid__error')?.textContent?.trim()).toBe('Unable to load records.');
    expect(el.querySelector('ag-grid-angular')).toBeNull();
  });

  it('should render custom no-data message when rowData is empty and not loading', () => {
    const fixture = createGrid(
      {
        columnDefs: [{ field: 'name', headerName: 'Name' }],
        noDataMessage: 'No datasets available.',
      },
      { rowData: [], loading: false },
    );

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.data-grid__status')?.textContent?.trim()).toBe('No datasets available.');
  });
});
