import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppModule } from '../../app.module';
import { DataEntryComponent } from './data-entry.component';

describe('DataEntryComponent', () => {
    let component: DataEntryComponent;
    let fixture: ComponentFixture<DataEntryComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [provideHttpClientTesting()],
        });

        fixture = TestBed.createComponent(DataEntryComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/lookups').flush([]);
        http.expectOne('/api/v1/locations').flush([]);
        http.expectOne('/api/v1/instruments').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
