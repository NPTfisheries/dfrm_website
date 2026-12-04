import { beforeEach, describe, expect, it } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvasiveSpeciesComponent } from './invasive-species.component';

describe('InvasiveSpeciesComponent', () => {
    let component: InvasiveSpeciesComponent;
    let fixture: ComponentFixture<InvasiveSpeciesComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [InvasiveSpeciesComponent]
        });
        fixture = TestBed.createComponent(InvasiveSpeciesComponent);
        fixture.componentRef.setInput('invasive', {
            common_name: 'Zebra mussel',
            species_name: 'Dreissena polymorpha',
            species_image: '/media/images/test-species.jpg',
            image1: '/media/images/test-species-habitat.jpg',
            image2: '/media/images/test-species-shell.jpg',
        });
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
