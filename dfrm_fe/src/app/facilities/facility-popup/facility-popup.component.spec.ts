import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { FacilityPopupComponent } from './facility-popup.component';

describe('FacilityPopupComponent', () => {
    let component: FacilityPopupComponent;
    let fixture: ComponentFixture<FacilityPopupComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [FacilityPopupComponent],
            providers: [NgbActiveModal, provideRouter([])],
        });

        fixture = TestBed.createComponent(FacilityPopupComponent);
        fixture.componentRef.setInput('facility', {
            name: 'Test Facility',
            slug: 'test-facility',
            img_card: { image: '/media/images/default.jpg' },
        });
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
