import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Facility } from 'src/_models/interfaces';
import { FacilitiesComponent } from './facilities.component';

@Component({
    selector: 'app-ol-map',
    template: '',
})
class OlMapStubComponent {
    @Input() facilities: Facility[] = [];
}

describe('FacilitiesComponent', () => {
    let component: FacilitiesComponent;
    let fixture: ComponentFixture<FacilitiesComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [FacilitiesComponent],
            imports: [OlMapStubComponent],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents();

        fixture = TestBed.createComponent(FacilitiesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const http = TestBed.inject(HttpTestingController);
        http.expectOne('/api/v1/facilities').flush([{ id: 1, name: 'Test Facility', display: true }]);
        fixture.detectChanges();
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
