import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppModule } from '../../app.module';
import { ActivitiesPageComponent } from './activities-page.component';

describe('ActivitiesPageComponent', () => {
    let component: ActivitiesPageComponent;
    let fixture: ComponentFixture<ActivitiesPageComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [provideHttpClientTesting()],
        });

        fixture = TestBed.createComponent(ActivitiesPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/activities').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
