import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppModule } from '../app.module';
import { InvasivesComponent } from './invasives.component';

describe('InvasivesComponent', () => {
    let component: InvasivesComponent;
    let fixture: ComponentFixture<InvasivesComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [AppModule],
            providers: [provideHttpClientTesting()],
        });

        fixture = TestBed.createComponent(InvasivesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/lookups').flush([{ id: 1, name: 'Invertebrates', object_type: 'Invasive' }]);
        http.expectOne('/api/v1/invasives').flush([]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
