import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';

import { InputCoordinates } from 'src/_inputs/input-geometry';
import { AppModule } from '../../app.module';
import { GeometryWidgetComponent } from './geometry-widget.component';

describe('GeometryWidgetComponent', () => {
    let component: GeometryWidgetComponent;
    let fixture: ComponentFixture<GeometryWidgetComponent>;

    beforeEach(() => {
        // jsdom does not implement the resize observer OpenLayers uses to track the map container.
        vi.stubGlobal('ResizeObserver', class {
            observe() {}
            unobserve() {}
            disconnect() {}
        });

        TestBed.configureTestingModule({
            imports: [AppModule],
        });

        fixture = TestBed.createComponent(GeometryWidgetComponent);
        fixture.componentRef.setInput('input', new InputCoordinates({ key: 'geometry', label: 'Geometry' }));
        fixture.componentRef.setInput('form', new FormGroup({ geometry: new FormControl('') }));
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        component?.map?.dispose();
        vi.unstubAllGlobals();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
