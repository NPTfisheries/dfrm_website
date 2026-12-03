import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { AppModule } from '../../app.module';
import { ActivityViewComponent } from './activity-view.component';

describe('ActivityViewComponent', () => {
    let component: ActivityViewComponent;
    let fixture: ComponentFixture<ActivityViewComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } },
                },
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ActivityViewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/activities/1').flush({
            id: 1,
            task: { id: 1, name: 'Test Task', task_type: { id: 2 } },
            header: {},
            detail: [],
        });
        http.expectOne('/api/v1/fields?task_type=2').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
