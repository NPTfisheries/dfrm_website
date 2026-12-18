import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef } from '@angular/core';
import type { ILoadingOverlayAngularComp } from 'ag-grid-angular';
import type { ILoadingOverlayParams } from 'ag-grid-community';

interface TemplateLoadingOverlayParams extends ILoadingOverlayParams {
  content: TemplateRef<unknown>;
}

@Component({
  selector: 'app-data-grid-loading-overlay',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: '<ng-container [ngTemplateOutlet]="content" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridLoadingOverlayComponent implements ILoadingOverlayAngularComp {
  content: TemplateRef<unknown> | null = null;

  agInit(params: TemplateLoadingOverlayParams): void {
    this.content = params.content;
  }
}
