import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  Injector,
  TemplateRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { AgGridModule } from 'ag-grid-angular';
import type { ColDef, GridApi, GridReadyEvent, RowClickedEvent } from 'ag-grid-community';

import { DataGridLoadingOverlayComponent } from 'src/_components/data-grid-loading-overlay/data-grid-loading-overlay.component';
import type { GridConfig } from 'src/_models/data-grid.models';
import { GRID_DEFAULTS, gridColumnDefaults } from 'src/_utilities/grid-defaults';

@Component({
  selector: 'app-data-grid',
  standalone: true,
  imports: [CommonModule, AgGridModule],
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridComponent<T> {
  private readonly injector = inject(Injector);

  readonly config = input.required<GridConfig<T>>();
  readonly rowData = input<T[]>([]);
  readonly loading = input<boolean>(false);
  readonly error = input<string>('');
  readonly loadingOverlayContent = input<TemplateRef<unknown> | undefined>(undefined);

  readonly templateLoadingOverlay = DataGridLoadingOverlayComponent;
  protected readonly gridDefaults = GRID_DEFAULTS;

  readonly loadingOverlayTemplate = `
    <div class="data-grid__loading-overlay" role="status" aria-live="polite" aria-label="Loading data">
      <img class="data-grid__loading-image" src="assets/FASTFISH.gif" alt="" />
      <span class="data-grid__loading-text">Loading data...</span>
    </div>
  `;

  readonly defaultColDef = computed<ColDef<T>>(() => ({
    ...gridColumnDefaults<T>(),
    ...this.config().defaultColDef,
  }));

  readonly gridThemeClass = computed<string>(
    () => this.config().themeClass ?? this.gridDefaults.defaultThemeClass,
  );

  readonly paginationEnabled = computed<boolean>(() => this.config().pagination ?? true);

  readonly paginationPageSize = computed<number>(
    () => this.config().paginationPageSize ?? this.gridDefaults.defaultPageSize,
  );

  readonly paginationPageSizeSelector = computed<number[] | boolean>(
    () => this.config().paginationPageSizeSelector ?? [...this.gridDefaults.pageSizeSelector],
  );

  readonly footerMessage = computed<string>(() => {
    const count = this.rowData().length;
    const footerText = this.config().footerText;
    return footerText ? footerText(count) : `Total items: ${count}`;
  });

  private gridApi?: GridApi<T>;

  constructor() {
    effect(() => {
      this.loading();
      this.error();
      this.rowData();
      this.syncOverlayState();
    });
  }

  onGridReady(event: GridReadyEvent<T>): void {
    this.gridApi = event.api;
    this.sizeColumnsToFit();
    this.syncOverlayState();
    this.config().onGridReady?.(event);
  }

  onRowClicked(event: RowClickedEvent<T>): void {
    this.config().onRowClicked?.(event);
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.sizeColumnsToFit();
  }

  private sizeColumnsToFit(): void {
    if (!this.gridApi) {
      return;
    }

    // Fitting widths disables flex, which already adapts to container and scrollbar changes.
    const hasFlexibleColumns = this.gridApi.getColumnState().some((column) => (column.flex ?? 0) > 0);
    if (hasFlexibleColumns) {
      return;
    }

    afterNextRender(() => this.gridApi?.sizeColumnsToFit(), { injector: this.injector });
  }

  private syncOverlayState(): void {
    if (!this.gridApi) {
      return;
    }

    const showLoading = !this.error() && this.loading();
    this.gridApi.setGridOption('loading', showLoading);
    if (!showLoading) {
      this.gridApi.hideOverlay();
    }
  }
}
