import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, UrlSegment } from '@angular/router';

import { AppModule } from '../app.module';
import { FacilityDetailComponent } from './facility-detail.component';

describe('FacilityDetailComponent', () => {
    let component: FacilityDetailComponent;
    let fixture: ComponentFixture<FacilityDetailComponent>;

    beforeEach(async () => {
        vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { url: [new UrlSegment('facilities', {}), new UrlSegment('test-facility', {})] } },
                },
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(FacilityDetailComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/facilities').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
        vi.restoreAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
