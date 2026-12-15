import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

import { ProjectFilterComponent } from './project-filter.component';
import { environment } from 'src/environments/environment';

describe('ProjectFilterComponent', () => {
    let component: ProjectFilterComponent;
    let fixture: ComponentFixture<ProjectFilterComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [ProjectFilterComponent],
            imports: [FormsModule, NgSelectModule],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        });

        fixture = TestBed.createComponent(ProjectFilterComponent);
        fixture.componentRef.setInput('selectedDataset', 1);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne(`${environment.cdmsApiUrl}dataset/getdatasetslist`).flush([{ Id: 1, DatastoreId: 1, ProjectName: 'Test Project' }]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
