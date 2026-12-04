import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailMapComponent } from './detail-map.component';

describe('DetailMapComponent', () => {
    let component: DetailMapComponent;
    let fixture: ComponentFixture<DetailMapComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [DetailMapComponent]
        });
        fixture = TestBed.createComponent(DetailMapComponent);
        fixture.componentRef.setInput('facility', {
            name: 'Test Facility',
            location: {
                geometry: {
                    type: 'Point',
                    coordinates: [-116.5, 45.75],
                },
            },
        });
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        // Leaflet's document and window listeners outlive the Angular fixture.
        component?.['map']?.remove();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
