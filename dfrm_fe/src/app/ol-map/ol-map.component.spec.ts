import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppModule } from '../app.module';
import { OlMapComponent } from './ol-map.component';

describe('OlMapComponent', () => {
    let component: OlMapComponent;
    let fixture: ComponentFixture<OlMapComponent>;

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

        fixture = TestBed.createComponent(OlMapComponent);
        fixture.componentRef.setInput('facilities', []);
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
